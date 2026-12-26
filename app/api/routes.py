"""
api/routes.py

REST API for Sentinel AI: dataset validation, background training with live
progress, model metrics, prediction, explainability and report downloads.
"""

from __future__ import annotations

import io
from pathlib import Path
from typing import Optional

import pandas as pd
from fastapi import (
    APIRouter,
    HTTPException,
    UploadFile,
    File,
    Form,
)
from fastapi.responses import FileResponse, StreamingResponse

from app.api.schemas import (
    StatusResponse,
    ValidationResponse,
    DatasetInfoResponse,
    ProcessedDatasetInfo,
    TrainResponse,
    JobResponse,
    JobResultResponse,
    MetricsResponse,
    PredictionRequest,
    PredictionResponse,
    PredictCsvResponse,
    BatchSummary,
)
from app.config import (
    BASE_FEATURES,
    TARGET_COLUMN,
    RECONSTRUCTION_ERROR_COLUMN,
    MODEL_NAME,
    MODEL_VERSION,
    MAX_PREVIEW_ROWS,
)
from app.dataset import (
    load_csv,
    normalize_columns,
    validate_dataset,
    build_preview,
    check_upload_size,
)
from app.state import app_state
from app.inference import (
    build_prediction_response,
    build_batch_summary,
    find_flagged_transactions,
)
from app.explainability import explain_prediction
from app.report_service import (
    generate_investigation_report,
    latest_report_path,
)


router = APIRouter()


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def _read_upload(file: UploadFile) -> pd.DataFrame:
    """Read, size-check and parse an uploaded CSV file."""

    raw = file.file.read()
    check_upload_size(len(raw))
    try:
        dataframe = load_csv(io.BytesIO(raw))
    except Exception as exc:  # noqa: BLE001
        raise HTTPException(status_code=400, detail=f"Could not parse CSV: {exc}")
    if dataframe.shape[0] == 0:
        raise HTTPException(status_code=400, detail="The uploaded CSV is empty.")
    return dataframe


def _require_pipeline():
    pipeline = app_state.ensure_pipeline_loaded()
    if not pipeline.is_trained:
        raise HTTPException(
            status_code=409,
            detail="No trained model is available. Please train a model first.",
        )
    return pipeline


def _require_dataset():
    if app_state.dataset.dataframe is None:
        raise HTTPException(
            status_code=409,
            detail="No dataset has been uploaded. Please upload a dataset first.",
        )
    return app_state.dataset


# ---------------------------------------------------------------------------
# Health / status
# ---------------------------------------------------------------------------

@router.get("/", response_model=StatusResponse)
def home():
    pipeline = app_state.ensure_pipeline_loaded()
    ds = app_state.dataset
    return StatusResponse(
        status="Sentinel AI API is running.",
        model=MODEL_NAME,
        version=MODEL_VERSION,
        trained=pipeline.is_trained,
        threshold=pipeline.artifacts.threshold if pipeline.is_trained else None,
        feature_count=len(pipeline.artifacts.feature_names) if pipeline.is_trained else None,
        dataset_loaded=ds.dataframe is not None,
        dataset_rows=ds.rows or None,
    )


@router.get("/api/status", response_model=StatusResponse)
def status():
    return home()


# ---------------------------------------------------------------------------
# Dataset
# ---------------------------------------------------------------------------

@router.post("/api/datasets/upload", response_model=ValidationResponse)
async def upload_dataset(file: UploadFile = File(...)):
    """Upload and validate a dataset (dataset workspace)."""

    dataframe = _read_upload(file)
    dataframe = normalize_columns(dataframe)
    report = validate_dataset(dataframe, filename=file.filename or "")

    if not report.valid:
        # Still return the report so the client can show the errors.
        return ValidationResponse(**report.to_dict())

    preview = build_preview(dataframe)
    app_state.set_dataset(
        name=file.filename or "dataset.csv",
        dataframe=dataframe,
        validation=report.to_dict(),
        preview=preview,
    )
    app_state.add_history(
        {
            "type": "dataset_upload",
            "name": file.filename,
            "rows": report.rows,
            "columns": report.columns,
            "has_target": report.has_target,
            "at": report_rows_ts(),
        }
    )
    return ValidationResponse(**report.to_dict())


def report_rows_ts():
    import time
    return time.time()


@router.get("/api/dataset", response_model=DatasetInfoResponse)
def get_dataset():
    ds = _require_dataset()
    return DatasetInfoResponse(
        name=ds.name,
        rows=ds.rows,
        columns=ds.columns,
        has_target=ds.has_target,
        validation=ds.validation,
        preview=ds.preview,
        loaded_at=ds.loaded_at,
    )


@router.get("/api/dataset/processed", response_model=ProcessedDatasetInfo)
def get_processed_dataset():
    """Return info + preview of the processed dataset with Reconstruction_error."""

    pipeline = _require_pipeline()
    info = pipeline.artifacts.training_info
    path = info.get("processed_dataset_path")
    if not path or not Path(path).exists():
        raise HTTPException(status_code=404, detail="No processed dataset available.")

    df = pd.read_csv(path)
    preview = build_preview(df, max_rows=MAX_PREVIEW_ROWS)
    return ProcessedDatasetInfo(
        filename=Path(path).name,
        rows=df.shape[0],
        columns=list(df.columns),
        feature_columns=pipeline.artifacts.feature_names,
        has_reconstruction_error=RECONSTRUCTION_ERROR_COLUMN in df.columns,
        preview=preview,
    )


@router.get("/api/dataset/processed/download")
def download_processed_dataset():
    """Download the processed dataset CSV (with Reconstruction_error)."""

    pipeline = _require_pipeline()
    info = pipeline.artifacts.training_info
    path = info.get("processed_dataset_path")
    if not path or not Path(path).exists():
        raise HTTPException(status_code=404, detail="No processed dataset available.")
    return FileResponse(
        path=path,
        media_type="text/csv",
        filename=Path(path).name,
    )


# ---------------------------------------------------------------------------
# Training
# ---------------------------------------------------------------------------

@router.post("/api/train", response_model=TrainResponse)
async def train(file: Optional[UploadFile] = File(None)):
    """
    Start a background training job.

    If a new file is supplied it is uploaded and validated first; otherwise the
    most recently uploaded dataset is used.
    """

    if file is not None:
        dataframe = _read_upload(file)
        dataframe = normalize_columns(dataframe)
        report = validate_dataset(dataframe, filename=file.filename or "")
        if not report.valid:
            raise HTTPException(
                status_code=400,
                detail="Dataset validation failed: " + "; ".join(report.errors),
            )
        preview = build_preview(dataframe)
        app_state.set_dataset(
            name=file.filename or "dataset.csv",
            dataframe=dataframe,
            validation=report.to_dict(),
            preview=preview,
        )
    else:
        dataframe = _require_dataset().dataframe

    if not app_state.dataset.validation.get("has_target", False):
        raise HTTPException(
            status_code=400,
            detail="Training requires a dataset with the 'Class' target column.",
        )

    job_id = app_state.jobs.start_training(dataframe)
    app_state.add_history(
        {
            "type": "train",
            "job_id": job_id,
            "at": report_rows_ts(),
        }
    )
    return TrainResponse(job_id=job_id, status="running", message="Training started.")


@router.get("/api/jobs", response_model=list)
def list_jobs():
    return app_state.jobs.list_jobs()


@router.get("/api/jobs/{job_id}", response_model=JobResponse)
def get_job(job_id: str):
    job = app_state.jobs.get_job(job_id)
    if job is None:
        raise HTTPException(status_code=404, detail="Job not found.")
    return JobResponse(**job.to_dict())


@router.get("/api/jobs/{job_id}/result", response_model=JobResultResponse)
def get_job_result(job_id: str):
    job = app_state.jobs.get_job(job_id)
    if job is None:
        raise HTTPException(status_code=404, detail="Job not found.")
    data = job.to_dict()
    data["result"] = job.result
    return JobResultResponse(**data)


# ---------------------------------------------------------------------------
# Metrics / explainability
# ---------------------------------------------------------------------------

@router.get("/api/metrics", response_model=MetricsResponse)
def get_metrics():
    pipeline = _require_pipeline()
    a = pipeline.artifacts
    return MetricsResponse(
        trained=True,
        metrics=a.metrics,
        curves=a.curves,
        threshold_sweep=a.threshold_sweep,
        chosen_threshold=a.threshold,
        feature_importance=a.feature_importance,
        autoencoder=a.autoencoder_info,
        training_info=a.training_info,
    )


@router.get("/api/explain/importance", response_model=list)
def get_feature_importance():
    pipeline = _require_pipeline()
    a = pipeline.artifacts
    return a.feature_importance


@router.post("/api/explain", response_model=dict)
def explain_single(request: PredictionRequest):
    """Explain a single prediction from raw base features."""

    pipeline = _require_pipeline()
    a = pipeline.artifacts
    if len(request.features) != len(BASE_FEATURES):
        raise HTTPException(
            status_code=400,
            detail=f"Expected {len(BASE_FEATURES)} base features, "
            f"received {len(request.features)}.",
        )
    row_df = pd.DataFrame([request.features], columns=list(BASE_FEATURES))
    result = pipeline.predict(row_df)
    recon_err = float(result["reconstruction_errors"][0])
    hybrid = result["feature_names"]
    # Rebuild the augmented row for SHAP.
    import numpy as np
    from app.hybrid import build_feature_matrix
    hybrid_row = build_feature_matrix(row_df, result["reconstruction_errors"])
    explanation = explain_prediction(a.predictor, hybrid, hybrid_row)
    return explanation


# ---------------------------------------------------------------------------
# Prediction
# ---------------------------------------------------------------------------

@router.post("/api/predict", response_model=PredictionResponse)
def predict_single(request: PredictionRequest):
    pipeline = _require_pipeline()
    a = pipeline.artifacts
    if len(request.features) != len(BASE_FEATURES):
        raise HTTPException(
            status_code=400,
            detail=f"Expected {len(BASE_FEATURES)} base features, "
            f"received {len(request.features)}.",
        )

    row_df = pd.DataFrame([request.features], columns=list(BASE_FEATURES))
    result = pipeline.predict(row_df, threshold=a.threshold)

    prob = float(result["probabilities"][0])
    pred = int(result["predictions"][0])
    recon_err = float(result["reconstruction_errors"][0])

    # Build a SHAP explanation for the augmented row.
    explanation = None
    try:
        import numpy as np
        from app.hybrid import build_feature_matrix
        hybrid_row = build_feature_matrix(row_df, result["reconstruction_errors"])
        explanation = explain_prediction(a.predictor, result["feature_names"], hybrid_row)
    except Exception:
        explanation = None

    response = build_prediction_response(
        row_number=0,
        prediction=pred,
        probability=prob,
        threshold=a.threshold,
        recon_error=recon_err,
        explanation=explanation,
    )
    return PredictionResponse(**response)


@router.post("/api/predict-csv", response_model=PredictCsvResponse)
async def predict_csv(file: UploadFile = File(...)):
    """Predict on an uploaded (optionally unlabeled) transaction CSV."""

    pipeline = _require_pipeline()
    a = pipeline.artifacts
    dataframe = _read_upload(file)
    dataframe = normalize_columns(dataframe)

    result = pipeline.predict(dataframe, threshold=a.threshold)

    probs = result["probabilities"]
    preds = result["predictions"]
    recon_errs = result["reconstruction_errors"]
    feature_names = result["feature_names"]

    predictions = []
    flagged = []
    for i, (prob, pred, re) in enumerate(zip(probs, preds, recon_errs)):
        resp = build_prediction_response(
            row_number=i + 1,
            prediction=int(pred),
            probability=float(prob),
            threshold=a.threshold,
            recon_error=float(re),
        )
        predictions.append(PredictionResponse(**resp))
        if int(pred) == 1:
            flagged.append(resp)

    summary = build_batch_summary([p.model_dump() for p in predictions])

    # Generate an investigation report from the flagged transactions.
    report_url = None
    try:
        report_path = generate_investigation_report(
            summary,
            flagged,
            a.metrics,
            a.training_info,
        )
        report_url = f"/api/reports/latest"
    except Exception:
        report_url = None

    return PredictCsvResponse(
        summary=BatchSummary(**summary),
        predictions=predictions,
        flagged_transactions=flagged,
        report_url=report_url,
    )


# ---------------------------------------------------------------------------
# Reports / history
# ---------------------------------------------------------------------------

@router.get("/api/reports/latest")
def download_latest_report():
    path = latest_report_path()
    if path is None or not path.exists():
        raise HTTPException(status_code=404, detail="No investigation report found.")
    return FileResponse(
        path=str(path),
        media_type="application/pdf",
        filename=path.name,
    )


@router.get("/api/history")
def get_history():
    return app_state.history
