"""
job_manager.py

Background execution of long-running training jobs with live, real progress
reporting.

Each training request creates a job that runs in a background thread. The
pipeline reports genuine phase-based progress (validate → preprocess →
autoencoder → reconstruction → xgboost → evaluate → complete), which the
frontend polls so progress indicators always reflect actual backend state.
"""

from __future__ import annotations

import threading
import time
import uuid
from dataclasses import dataclass, field
from typing import Callable, Dict, Optional

import pandas as pd

from app.pipeline import SentinelPipeline


@dataclass
class Job:
    id: str
    status: str = "pending"  # pending | running | complete | error
    phase: str = "queued"
    progress: float = 0.0
    message: str = "Queued for execution."
    result: Optional[dict] = None
    error: Optional[str] = None
    created_at: float = field(default_factory=time.time)
    finished_at: Optional[float] = None

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "status": self.status,
            "phase": self.phase,
            "progress": round(self.progress, 2),
            "message": self.message,
            "error": self.error,
            "created_at": self.created_at,
            "finished_at": self.finished_at,
            "has_result": self.result is not None,
        }


class JobManager:
    """Thread-safe manager for background training jobs."""

    def __init__(self, pipeline: SentinelPipeline):
        self.pipeline = pipeline
        self._jobs: Dict[str, Job] = {}
        self._lock = threading.Lock()

    def start_training(self, dataframe: pd.DataFrame) -> str:
        """
        Launch a background training job.

        Returns the job id immediately; the actual training runs in a thread.
        """

        job_id = uuid.uuid4().hex[:12]
        job = Job(id=job_id)

        with self._lock:
            self._jobs[job_id] = job

        thread = threading.Thread(
            target=self._run_training,
            args=(job_id, dataframe),
            daemon=True,
        )
        thread.start()
        return job_id

    def _run_training(self, job_id: str, dataframe: pd.DataFrame) -> None:
        job = self._jobs[job_id]
        job.status = "running"
        job.phase = "starting"
        job.progress = 1.0
        job.message = "Starting training pipeline..."

        def progress(phase: str, pct: float, message: str) -> None:
            job.phase = phase
            job.progress = pct
            job.message = message

        try:
            result = self.pipeline.fit(
                dataframe, progress=progress, save=True
            )
            job.result = result
            job.status = "complete"
            job.progress = 100.0
            job.phase = "complete"
            job.message = "Training completed successfully."
            job.finished_at = time.time()
        except Exception as exc:  # noqa: BLE001
            job.status = "error"
            job.phase = "error"
            job.error = str(exc)
            job.message = "Training failed."
            job.finished_at = time.time()

    def get_job(self, job_id: str) -> Optional[Job]:
        with self._lock:
            return self._jobs.get(job_id)

    def list_jobs(self) -> list:
        with self._lock:
            return [job.to_dict() for job in self._jobs.values()]
