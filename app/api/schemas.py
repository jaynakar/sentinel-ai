"""
api/schemas.py

Pydantic models describing the request/response contracts for the Sentinel AI
API.
"""

from __future__ import annotations

from typing import List, Optional

from pydantic import BaseModel, Field


# ---------------------------------------------------------------------------
# Status / health
# ---------------------------------------------------------------------------

class StatusResponse(BaseModel):
    status: str
    model: str
    version: str
    trained: bool
    threshold: Optional[float] = None
    feature_count: Optional[int] = None
    dataset_loaded: bool = False
    dataset_rows: Optional[int] = None
    # Model distinction
    active_model: str = "original_research"
    model_source: str = "original_research"
    research_loaded: bool = False
    research_threshold: Optional[float] = None
    experimental_trained: bool = False
    # Honest scaler provenance (original saved scaler is corrupted; exact original
    # statistics unavailable until scaler_all.joblib / Kaggle data is supplied).
    scaler_status: Optional[dict] = None
    feature_order: Optional[List[str]] = None


# ---------------------------------------------------------------------------
# Dataset
# ---------------------------------------------------------------------------

class ValidationResponse(BaseModel):
    valid: bool
    errors: List[str] = []
    warnings: List[str] = []
    rows: int
    columns: int
    column_names: List[str] = []
    has_target: bool
    missing_target: bool
    missing_values: int
    missing_by_column: dict = {}
    duplicate_rows: int
    non_numeric_columns: List[str] = []
    fraud_count: int = 0
    legitimate_count: int = 0
    fraud_rate: Optional[float] = None
    feature_columns: List[str] = []


class DatasetInfoResponse(BaseModel):
    name: str
    rows: int
    columns: int
    has_target: bool
    validation: dict
    preview: dict
    loaded_at: Optional[float] = None


class ProcessedDatasetInfo(BaseModel):
    filename: str
    rows: int
    columns: List[str]
    feature_columns: List[str]
    has_reconstruction_error: bool
    preview: dict


# ---------------------------------------------------------------------------
# Training / jobs
# ---------------------------------------------------------------------------

class TrainResponse(BaseModel):
    job_id: str
    status: str
    message: str


class JobResponse(BaseModel):
    id: str
    status: str
    phase: str
    progress: float
    message: str
    error: Optional[str] = None
    created_at: float
    finished_at: Optional[float] = None
    has_result: bool


class JobResultResponse(BaseModel):
    id: str
    status: str
    phase: str
    progress: float
    message: str
    error: Optional[str] = None
    result: Optional[dict] = None


# ---------------------------------------------------------------------------
# Metrics / explainability
# ---------------------------------------------------------------------------

class ResearchEvaluation(BaseModel):
    model_source: str = "original_research"
    evaluation_status: str = "documented_historical"
    metrics: dict
    provenance: dict


class MetricsResponse(BaseModel):
    trained: bool
    metrics: dict
    curves: dict
    threshold_sweep: List[dict] = []
    chosen_threshold: Optional[float] = None
    feature_importance: List[dict] = []
    autoencoder: dict
    training_info: dict
    # Model distinction
    active_model: str = "original_research"
    model_source: str = "original_research"
    evaluation_status: str = "documented_historical"
    research_evaluation: Optional[ResearchEvaluation] = None
    experimental: Optional[dict] = None
    provenance: Optional[dict] = None
    comparison: Optional[dict] = None


class ExplanationResponse(BaseModel):
    method: str
    base_value: float
    contributions: List[dict]


# ---------------------------------------------------------------------------
# Prediction
# ---------------------------------------------------------------------------

class PredictionRequest(BaseModel):
    features: List[float] = Field(..., description="30 base feature values in canonical order")


class PredictionResponse(BaseModel):
    status: str
    row_number: int
    prediction_code: int
    label: str
    fraud_probability: float
    confidence: float
    risk_level: str
    threshold: float
    reconstruction_error: float
    model: str
    model_source: str = "original_research"
    explanation: Optional[dict] = None


class BatchSummary(BaseModel):
    total_transactions: int
    fraud_detected: int
    legitimate_transactions: int
    fraud_rate: float
    average_confidence: float
    highest_risk: str


class PredictCsvResponse(BaseModel):
    summary: BatchSummary
    predictions: List[PredictionResponse]
    flagged_transactions: List[dict] = []
    report_url: Optional[str] = None
