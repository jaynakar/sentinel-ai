"""
dataset.py

Dataset loading, schema validation and feature/target separation.

Supports the original ``creditcard.csv`` schema:

    Time, V1, V2, ..., V28, Amount, Class

``Class`` is the fraud target (1 = fraud, 0 = legitimate) and is optional when
the goal is pure prediction on unlabeled data.
"""

from __future__ import annotations

import io
from dataclasses import dataclass, field
from typing import List, Optional

import numpy as np
import pandas as pd

from app.config import (
    BASE_FEATURES,
    TARGET_COLUMN,
    RECONSTRUCTION_ERROR_COLUMN,
    MAX_UPLOAD_BYTES,
    MAX_PREVIEW_ROWS,
)


# ---------------------------------------------------------------------------
# Dataclasses
# ---------------------------------------------------------------------------

@dataclass
class DatasetReport:
    """Structured validation report for an uploaded dataset."""

    valid: bool = True
    errors: List[str] = field(default_factory=list)
    warnings: List[str] = field(default_factory=list)

    rows: int = 0
    columns: int = 0
    column_names: List[str] = field(default_factory=list)

    has_target: bool = False
    missing_target: bool = False

    missing_values: int = 0
    missing_by_column: dict = field(default_factory=dict)

    duplicate_rows: int = 0
    non_numeric_columns: List[str] = field(default_factory=list)

    fraud_count: int = 0
    legitimate_count: int = 0
    fraud_rate: Optional[float] = None

    feature_columns: List[str] = field(default_factory=list)

    def to_dict(self) -> dict:
        return {
            "valid": self.valid,
            "errors": self.errors,
            "warnings": self.warnings,
            "rows": self.rows,
            "columns": self.columns,
            "column_names": self.column_names,
            "has_target": self.has_target,
            "missing_target": self.missing_target,
            "missing_values": self.missing_values,
            "missing_by_column": self.missing_by_column,
            "duplicate_rows": self.duplicate_rows,
            "non_numeric_columns": self.non_numeric_columns,
            "fraud_count": self.fraud_count,
            "legitimate_count": self.legitimate_count,
            "fraud_rate": self.fraud_rate,
            "feature_columns": self.feature_columns,
        }


# ---------------------------------------------------------------------------
# Loading
# ---------------------------------------------------------------------------

def load_csv(source) -> pd.DataFrame:
    """
    Load a CSV from a file path, file-like object or raw bytes.

    Parameters
    ----------
    source : str | Path | bytes | IO
        Location or handle of the CSV file.

    Returns
    -------
    pandas.DataFrame
    """

    if isinstance(source, (bytes, bytearray)):
        source = io.BytesIO(source)

    dataframe = pd.read_csv(source)
    return dataframe


def normalize_columns(dataframe: pd.DataFrame) -> pd.DataFrame:
    """
    Normalise column names: strip whitespace and uppercase the target column
    name variants so ``class``/``Class``/``CLASS`` all map to ``Class``.
    """

    dataframe = dataframe.copy()
    dataframe.columns = [str(c).strip() for c in dataframe.columns]

    # Map common target-column spellings onto the canonical name.
    rename_map = {}
    for col in dataframe.columns:
        if col.lower() == TARGET_COLUMN.lower() and col != TARGET_COLUMN:
            rename_map[col] = TARGET_COLUMN
    if rename_map:
        dataframe = dataframe.rename(columns=rename_map)

    return dataframe


# ---------------------------------------------------------------------------
# Validation
# ---------------------------------------------------------------------------

def validate_dataset(dataframe: pd.DataFrame, filename: str = "") -> DatasetReport:
    """
    Validate an uploaded dataset against the expected schema.

    The check is intentionally strict about the *required* feature columns but
    tolerant about column ordering and the presence/absence of ``Class``.

    Parameters
    ----------
    dataframe : pandas.DataFrame
    filename : str
        Original filename (used only for error messages).

    Returns
    -------
    DatasetReport
    """

    report = DatasetReport()
    report.column_names = list(dataframe.columns)
    report.rows, report.columns = dataframe.shape

    # --- Empty dataset ------------------------------------------------------
    if report.rows == 0:
        report.valid = False
        report.errors.append("The uploaded file contains no data rows.")
        return report

    # --- Duplicate column names -------------------------------------------
    duplicated_cols = dataframe.columns[dataframe.columns.duplicated()].tolist()
    if duplicated_cols:
        report.errors.append(
            f"Duplicate column names detected: {duplicated_cols}"
        )

    # --- Required feature columns -------------------------------------------
    present = set(dataframe.columns)
    required = set(BASE_FEATURES)
    missing_required = [c for c in BASE_FEATURES if c not in present]

    if missing_required:
        report.errors.append(
            "Missing required columns: " + ", ".join(missing_required)
        )

    extra_columns = [
        c for c in dataframe.columns
        if c not in required and c != TARGET_COLUMN
    ]
    if extra_columns:
        report.warnings.append(
            "Ignoring unexpected columns: " + ", ".join(extra_columns)
        )

    # --- Target column -----------------------------------------------------
    if TARGET_COLUMN in present:
        report.has_target = True
    else:
        report.missing_target = True
        report.warnings.append(
            "No 'Class' target column found — the dataset will be used for "
            "prediction only (unlabeled mode)."
        )

    # --- Missing values -----------------------------------------------------
    missing_total = int(dataframe.isnull().values.sum())
    report.missing_values = missing_total
    report.missing_by_column = {
        col: int(dataframe[col].isnull().sum())
        for col in dataframe.columns
        if dataframe[col].isnull().sum() > 0
    }
    if missing_total > 0:
        report.warnings.append(
            f"{missing_total} missing value(s) detected; they will be "
            "handled during preprocessing."
        )

    # --- Duplicate rows ----------------------------------------------------
    report.duplicate_rows = int(dataframe.duplicated().sum())
    if report.duplicate_rows > 0:
        report.warnings.append(
            f"{report.duplicate_rows} duplicate row(s) detected; they will "
            "be removed during preprocessing."
        )

    # --- Numeric validation ------------------------------------------------
    feature_cols = [c for c in BASE_FEATURES if c in present]
    non_numeric = []
    for col in feature_cols:
        series = dataframe[col]
        # A column is non-numeric if it cannot be coerced to float.
        coerced = pd.to_numeric(series, errors="coerce")
        if coerced.isnull().sum() > series.isnull().sum():
            non_numeric.append(col)

    if report.has_target:
        target_series = pd.to_numeric(dataframe[TARGET_COLUMN], errors="coerce")
        if target_series.isnull().sum() > dataframe[TARGET_COLUMN].isnull().sum():
            report.errors.append(
                "Column 'Class' contains non-numeric values."
            )

    report.non_numeric_columns = non_numeric
    if non_numeric:
        report.errors.append(
            "Non-numeric data in columns: " + ", ".join(non_numeric)
        )

    # --- Target value sanity ----------------------------------------------
    if report.has_target:
        unique_targets = pd.to_numeric(
            dataframe[TARGET_COLUMN], errors="coerce"
        ).dropna().unique()
        invalid_targets = [v for v in unique_targets if v not in (0, 1)]
        if invalid_targets:
            report.errors.append(
                "Column 'Class' contains values other than 0/1: "
                + ", ".join(str(v) for v in invalid_targets[:10])
            )
        else:
            report.fraud_count = int(
                pd.to_numeric(dataframe[TARGET_COLUMN], errors="coerce").sum()
            )
            report.legitimate_count = report.rows - report.fraud_count
            report.fraud_rate = report.fraud_count / report.rows

    # --- Feature columns (in canonical order) -----------------------------
    report.feature_columns = [c for c in BASE_FEATURES if c in present]

    if report.errors:
        report.valid = False

    return report


# ---------------------------------------------------------------------------
# Feature / target separation
# ---------------------------------------------------------------------------

def split_features_target(
    dataframe: pd.DataFrame,
) -> tuple[pd.DataFrame, Optional[pd.Series]]:
    """
    Separate features from the target.

    Features are returned in canonical order (Time, V1..V28, Amount). Any
    ``Reconstruction_error`` column already present is preserved so the
    augmented matrix keeps its structure.

    Returns
    -------
    (X, y)
        X is a DataFrame; y is a Series or None when the target is absent.
    """

    dataframe = normalize_columns(dataframe)

    feature_cols = [c for c in BASE_FEATURES if c in dataframe.columns]

    # Preserve an existing Reconstruction_error column if present.
    if RECONSTRUCTION_ERROR_COLUMN in dataframe.columns:
        feature_cols.append(RECONSTRUCTION_ERROR_COLUMN)

    X = dataframe[feature_cols].copy()

    y = None
    if TARGET_COLUMN in dataframe.columns:
        y = pd.to_numeric(dataframe[TARGET_COLUMN], errors="coerce").astype(
            "Int64"
        )

    return X, y


def build_preview(dataframe: pd.DataFrame, max_rows: int = MAX_PREVIEW_ROWS) -> dict:
    """
    Build a JSON-serializable preview of the dataset (head rows + dtypes).
    """

    preview_df = dataframe.head(max_rows).copy()
    # Round floats for readable preview output.
    for col in preview_df.columns:
        if pd.api.types.is_float_dtype(preview_df[col]):
            preview_df[col] = preview_df[col].round(4)

    return {
        "columns": list(dataframe.columns),
        "dtypes": {
            col: str(dataframe[col].dtype) for col in dataframe.columns
        },
        "rows": int(dataframe.shape[0]),
        "preview": preview_df.fillna("").astype(str).values.tolist(),
    }


def check_upload_size(file_bytes: int) -> None:
    """Raise ValueError if the upload exceeds the configured size limit."""

    if file_bytes > MAX_UPLOAD_BYTES:
        raise ValueError(
            f"File exceeds the maximum allowed size of "
            f"{MAX_UPLOAD_BYTES // (1024 * 1024)} MB."
        )
