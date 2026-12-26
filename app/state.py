"""
state.py

Application-level state: the active trained pipeline, the most recently
uploaded dataset, and the background job manager.

A single shared instance is created at startup so all API routes operate on
the same in-memory pipeline and dataset context.
"""

from __future__ import annotations

import time
from dataclasses import dataclass, field
from pathlib import Path
from typing import Optional

import pandas as pd

from app.pipeline import SentinelPipeline
from app.job_manager import JobManager
from app.config import REPORTS_DIR
from app.research_model import ResearchModel


@dataclass
class DatasetContext:
    """Holds information about the most recently loaded dataset."""

    name: str = ""
    path: Optional[str] = None
    rows: int = 0
    columns: int = 0
    has_target: bool = False
    validation: dict = field(default_factory=dict)
    preview: dict = field(default_factory=dict)
    loaded_at: Optional[float] = None
    dataframe: Optional[pd.DataFrame] = field(default=None, repr=False)

    def to_dict(self) -> dict:
        return {
            "name": self.name,
            "path": self.path,
            "rows": self.rows,
            "columns": self.columns,
            "has_target": self.has_target,
            "validation": self.validation,
            "preview": self.preview,
            "loaded_at": self.loaded_at,
        }


class AppState:
    """Singleton-style container for shared application state."""

    def __init__(self):
        # Original research model — the default/primary model for inference.
        self.research_model = ResearchModel()
        # Experimental (newly-trained) pipeline — trained on uploaded data.
        self.pipeline = SentinelPipeline()
        self.jobs = JobManager(self.pipeline)
        self.dataset: DatasetContext = DatasetContext()
        self.history: list = []
        self._processed_research_path: Optional[str] = None

    # ------------------------------------------------------------------
    # Research model (original trained weights)
    # ------------------------------------------------------------------

    def ensure_research_model_loaded(self) -> ResearchModel:
        """Load the original research model from disk if not already loaded."""

        if not self.research_model.is_loaded:
            self.research_model.load()
        return self.research_model

    # ------------------------------------------------------------------
    # Experimental pipeline
    # ------------------------------------------------------------------

    def ensure_pipeline_loaded(self) -> SentinelPipeline:
        """Load a persisted experimental pipeline from disk if one exists."""

        if not self.pipeline.is_trained:
            from app.config import (
                SCALER_PATH, AUTOENCODER_MODEL_PATH, XGBOOST_MODEL_PATH,
                PIPELINE_META_PATH,
            )
            if all(
                p.exists()
                for p in (SCALER_PATH, AUTOENCODER_MODEL_PATH, XGBOOST_MODEL_PATH)
            ):
                try:
                    self.pipeline.load()
                except Exception:
                    pass
        return self.pipeline

    # ------------------------------------------------------------------
    # Dataset
    # ------------------------------------------------------------------

    def set_dataset(
        self,
        name: str,
        dataframe: pd.DataFrame,
        validation: dict,
        preview: dict,
    ) -> DatasetContext:
        # Invalidate the cached processed dataset for the previous upload.
        self._processed_research_path = None
        self.dataset = DatasetContext(
            name=name,
            rows=dataframe.shape[0],
            columns=dataframe.shape[1],
            has_target=validation.get("has_target", False),
            validation=validation,
            preview=preview,
            loaded_at=time.time(),
            dataframe=dataframe,
        )
        return self.dataset

    def add_history(self, entry: dict) -> None:
        self.history.insert(0, entry)
        # Keep the most recent 20 entries.
        self.history = self.history[:20]


# Shared singleton instance used by the API layer.
app_state = AppState()
