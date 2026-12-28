"""
api/routes.py

REST API for Sentinel AI.

Two models are exposed and clearly distinguished:

* **Original Research Model** — the default/primary model. Built from the
  original trained Autoencoder + XGBoost artifacts (``autoencoder_tuned_model.h5``,
  ``xgb_hybrid_final.json``). Used for all prediction and inference by default.
  Its verified evaluation is the documented historical result from the research
  notebook (provenance-tagged); it is never presented as a freshly generated
  live result unless independently reproduced.

* **Experimental Model** — an optional, newly-trained pipeline (SentinelPipeline)
  trained on uploaded data. Available for comparison; never the default unless it
  demonstrates a genuine, reproducible improvement.

Endpoints: dataset upload/validation, processed dataset, background training,
metrics, prediction, explainability, research evaluation, reports, history.
"""

from __future__ import annotations

import io
import time
from pathlib import Path
from typing import Optional

import numpy as np
import pandas as pd
from fastapi import (
    APIRouter,
    HTTPException,
    UploadFile,
    File,
)
from fastapi.responses import FileResponse

from app.api.schemas import (
    StatusResponse,
    ValidationResponse,
    DatasetInfoResponse,
    ProcessedDatasetInfo,
    TrainResponse,
    JobResponse,
    JobResultResponse,
    MetricsResponse,
    ResearchEvaluation,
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
    RESEARCH_MODEL_NAME,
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
)
from app.explainability import explain_prediction, feature_importance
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


def _require_research_model():
    """Return the loaded original research model (default/primary model)."""

    rm = app_state.ensure_research_model_loaded()
    if not rm.is_loaded:
        raise HTTPException(
            status_code=503,
            detail=(
                "Original research model is not available: "
                f"{rm.load_error}"
            ),
        )
    return rm


def _require_pipeline():
    """Return the experimental pipeline (requires a trained experimental model)."""

    pipeline = app_state.ensure_pipeline_loaded()
    if not pipeline.is_trained:
        raise HTTPException(
            status_code=409,
            detail="No trained experimental model is available.",
        )
    return pipeline


def _require_dataset():
    if app_state.dataset.dataframe is None:
        raise HTTPException(
            status_code=409,
            detail="No dataset has been uploaded. Please upload a dataset first.",
        )
    return app_state.dataset


def _research_shap_explanation(rm, features: list) -> Optional[dict]:
    """Build a SHAP explanation for a single transaction using the research model."""

    try:
        hybrid_row, _ = rm.get_hybrid_row(features)
        return explain_prediction(rm.predictor, rm.feature_names(), hybrid_row)
    except Exception:
        return None


# ---------------------------------------------------------------------------
# Health / status
# ---------------------------------------------------------------------------

@router.get("/", response_model=StatusResponse)
def home():
    rm = app_state.ensure_research_model_loaded()
    pipeline = app_state.ensure_pipeline_loaded()
    ds = app_state.dataset
    return StatusResponse(
        status="Sentinel AI API is running.",
        model=RESEARCH_MODEL_NAME,
        version="1.0 (research)",
        trained=rm.is_loaded,
        threshold=rm.threshold if rm.is_loaded else None,
        feature_count=rm.feature_count() if rm.is_loaded else None,
        dataset_loaded=ds.dataframe is not None,
        dataset_rows=ds.rows or None,
        active_model="original_research",
        model_source="original_research",
        research_loaded=rm.is_loaded,
        research_threshold=rm.threshold if rm.is_loaded else None,
        experimental_trained=pipeline.is_trained,
        scaler_status=rm.scaler_status() if rm.is_loaded else None,
        feature_order=rm.feature_names() if rm.is_loaded else None,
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
            "at": time.time(),
        }
    )
    return ValidationResponse(**report.to_dict())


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


def _get_processed_path():
    """Return the path to the processed dataset, preferring the research model."""

    rm = app_state.ensure_research_model_loaded()
    if rm.is_loaded and app_state.dataset.dataframe is not None:
        # Reuse a previously generated processed dataset for the current upload.
        cache = getattr(app_state, "_processed_research_path", None)
        if cache and Path(cache).exists() and Path(cache).is_file():
            return Path(cache)
        path = rm.generate_processed_dataset(app_state.dataset.dataframe)
        app_state._processed_research_path = str(path)
        return path

    # Fallback to experimental pipeline's saved processed dataset.
    pipeline = app_state.ensure_pipeline_loaded()
    if pipeline.is_trained:
        info = pipeline.artifacts.training_info
        path = info.get("processed_dataset_path")
        if path and Path(path).exists():
            return Path(path)
    return None


@router.get("/api/dataset/processed", response_model=ProcessedDatasetInfo)
def get_processed_dataset():
    """Return info + preview of the processed dataset with Reconstruction_error."""

    path = _get_processed_path()
    if path is None or not path.exists():
        raise HTTPException(status_code=404, detail="No processed dataset available.")

    df = pd.read_csv(path)
    preview = build_preview(df, max_rows=MAX_PREVIEW_ROWS)
    rm = app_state.ensure_research_model_loaded()
    return ProcessedDatasetInfo(
        filename=path.name,
        rows=df.shape[0],
        columns=list(df.columns),
        feature_columns=(
            rm.feature_names() if rm.is_loaded else list(BASE_FEATURES)
        ),
        has_reconstruction_error=RECONSTRUCTION_ERROR_COLUMN in df.columns,
        preview=preview,
    )


@router.get("/api/dataset/processed/download")
def download_processed_dataset():
    """Download the processed dataset CSV (with Reconstruction_error)."""

    path = _get_processed_path()
    if path is None or not path.exists():
        raise HTTPException(status_code=404, detail="No processed dataset available.")
    return FileResponse(
        path=str(path),
        media_type="text/csv",
        filename=path.name,
    )


# ---------------------------------------------------------------------------
# Training (experimental model)
# ---------------------------------------------------------------------------

@router.post("/api/train", response_model=TrainResponse)
async def train(file: Optional[UploadFile] = File(None)):
    """
    Start a background training job for the **experimental** model.

    The original research model is never retrained.  This trains an optional,
    newly-trained pipeline on uploaded data for comparison.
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
            "type": "train_experimental",
            "job_id": job_id,
            "at": time.time(),
        }
    )
    return TrainResponse(
        job_id=job_id,
        status="running",
        message="Experimental model training started. Original research model remains the default.",
    )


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
    """
    Return metrics for the active (default = original research) model, plus a
    side-by-side comparison with the experimental model when available.

    The research model's metrics are the *documented historical evaluation*
    (provenance-tagged) unless independently reproduced.  They are never
    presented as freshly generated live results.
    """

    rm = app_state.ensure_research_model_loaded()
    research_doc = rm.documented_evaluation()
    research_metrics = research_doc["metrics"]

    # Experimental model metrics (if trained).
    experimental = None
    pipeline = app_state.ensure_pipeline_loaded()
    if pipeline.is_trained:
        a = pipeline.artifacts
        experimental = {
            "trained": True,
            "metrics": a.metrics,
            "curves": a.curves,
            "threshold_sweep": a.threshold_sweep,
            "chosen_threshold": a.threshold,
            "feature_importance": a.feature_importance,
            "autoencoder": a.autoencoder_info,
            "training_info": a.training_info,
        }

    # Build comparison of key metrics (research documented vs experimental).
    comparison = None
    if experimental:
        comparison = {
            "original_research": {
                "precision": research_metrics["precision"],
                "recall": research_metrics["recall"],
                "f1": research_metrics["f1"],
                "roc_auc": research_metrics["roc_auc"],
                "pr_auc": research_metrics["pr_auc"],
                "threshold": research_metrics["threshold"],
                "confusion_matrix": research_metrics["confusion_matrix"],
                "evaluation_status": "documented_historical",
            },
            "experimental": {
                "precision": experimental["metrics"].get("precision"),
                "recall": experimental["metrics"].get("recall"),
                "f1": experimental["metrics"].get("f1"),
                "roc_auc": experimental["metrics"].get("roc_auc"),
                "pr_auc": experimental["metrics"].get("pr_auc"),
                "threshold": experimental.get("chosen_threshold"),
                "confusion_matrix": experimental["metrics"].get("confusion_matrix"),
                "evaluation_status": "experimental_trained",
            },
        }

    return MetricsResponse(
        trained=rm.is_loaded,
        # Active model = original research (default). Curves/sweep/importance
        # are empty for the documented evaluation (not reproduced without the
        # original dataset); the experimental model supplies them when trained.
        metrics=research_metrics,
        curves=(experimental["curves"] if experimental else {}),
        threshold_sweep=(experimental["threshold_sweep"] if experimental else []),
        chosen_threshold=research_metrics["threshold"],
        feature_importance=(
            experimental["feature_importance"] if experimental else []
        ),
        autoencoder=experimental["autoencoder"] if experimental else {},
        training_info=experimental["training_info"] if experimental else {},
        active_model="original_research",
        model_source="original_research",
        evaluation_status="documented_historical",
        research_evaluation=ResearchEvaluation(
            model_source="original_research",
            evaluation_status="documented_historical",
            metrics=research_metrics,
            provenance=research_doc["provenance"],
        ),
        experimental=experimental,
        provenance=research_doc["provenance"],
        comparison=comparison,
    )


@router.get("/api/explain/importance", response_model=list)
def get_feature_importance():
    """Feature importance for the active (research) model via native SHAP."""

    rm = _require_research_model()
    # Use the uploaded dataset's scaled features as the SHAP sample when
    # available; otherwise fall back to the experimental pipeline's importance.
    X_sample = None
    if app_state.dataset.dataframe is not None and TARGET_COLUMN in app_state.dataset.dataframe.columns:
        df = app_state.dataset.dataframe
        # Fit scaler on a train split (no leakage), scale all, build hybrid.
        X = df.drop(columns=[TARGET_COLUMN])
        from sklearn.model_selection import train_test_split
        from app.config import RANDOM_STATE, TEST_SIZE
        if len(X) > 50:
            X_tr, _, _, _ = train_test_split(
                X, df[TARGET_COLUMN], test_size=TEST_SIZE,
                stratify=df[TARGET_COLUMN], random_state=RANDOM_STATE,
            )
            rm.fit_scaler(X_tr)
        scaled = rm._scale(df.iloc[: min(2000, len(df))])
        hybrid = np.column_stack((scaled, rm._reconstruction_error(scaled)))
        X_sample = hybrid

    try:
        return feature_importance(rm.predictor, rm.feature_names(), X_sample)
    except Exception:
        # Fallback to experimental importance if available.
        pipeline = app_state.ensure_pipeline_loaded()
        if pipeline.is_trained:
            return pipeline.artifacts.feature_importance
        return []


@router.post("/api/explain", response_model=dict)
def explain_single(request: PredictionRequest):
    """Explain a single prediction from raw base features (research model)."""

    rm = _require_research_model()
    if len(request.features) != len(BASE_FEATURES):
        raise HTTPException(
            status_code=400,
            detail=f"Expected {len(BASE_FEATURES)} base features, "
            f"received {len(request.features)}.",
        )
    return _research_shap_explanation(rm, request.features) or {
        "method": "unavailable",
        "base_value": 0.0,
        "contributions": [],
    }


# ---------------------------------------------------------------------------
# Research evaluation
# ---------------------------------------------------------------------------

@router.get("/api/research/evaluation", response_model=ResearchEvaluation)
def get_research_evaluation():
    """Documented verified historical evaluation + provenance (research model)."""

    rm = app_state.ensure_research_model_loaded()
    doc = rm.documented_evaluation()
    return ResearchEvaluation(
        model_source=doc["model_source"],
        evaluation_status=doc["evaluation_status"],
        metrics=doc["metrics"],
        provenance=doc["provenance"],
    )


@router.post("/api/research/evaluate", response_model=dict)
def evaluate_research_on_dataset():
    """
    Run the original research evaluation methodology on the uploaded dataset.

    Uses an untouched stratified test split (random_state=42, test_size=0.2) and
    the original trained weights.  Returns real metrics computed from the original
    model.  This is the reproducible verification path — run it against the
    original Kaggle dataset to confirm the documented results.
    """

    rm = _require_research_model()
    ds = _require_dataset()
    if not ds.has_target:
        raise HTTPException(
            status_code=400,
            detail="Evaluation requires a dataset with the 'Class' target column.",
        )
    df = ds.dataframe
    try:
        result = rm.evaluate(df)
        result["model_source"] = "original_research"
        result["evaluation_status"] = "reproduced"
        # Compare with documented.
        documented = rm.documented_evaluation()["metrics"]
        result["documented"] = documented
        result["matches_documented"] = (
            abs(result["precision"] - documented["precision"]) < 0.02
            and abs(result["recall"] - documented["recall"]) < 0.02
            and abs(result["roc_auc"] - documented["roc_auc"]) < 0.02
        )
        return result
    except Exception as exc:  # noqa: BLE001
        raise HTTPException(status_code=500, detail=f"Evaluation failed: {exc}")


# ---------------------------------------------------------------------------
# Prediction (default: original research model)
# ---------------------------------------------------------------------------

@router.post("/api/predict", response_model=PredictionResponse)
def predict_single(request: PredictionRequest):
    rm = _require_research_model()
    if len(request.features) != len(BASE_FEATURES):
        raise HTTPException(
            status_code=400,
            detail=f"Expected {len(BASE_FEATURES)} base features, "
            f"received {len(request.features)}.",
        )

    result = rm.predict_single(request.features)
    prob = result["fraud_probability"]
    pred = result["prediction_code"]
    recon_err = result["reconstruction_error"]

    explanation = _research_shap_explanation(rm, request.features)

    response = build_prediction_response(
        row_number=0,
        prediction=pred,
        probability=prob,
        threshold=rm.threshold,
        recon_error=recon_err,
        explanation=explanation,
    )
    response["model"] = RESEARCH_MODEL_NAME
    response["model_source"] = "original_research"
    return PredictionResponse(**response)


@router.post("/api/predict-csv", response_model=PredictCsvResponse)
async def predict_csv(file: UploadFile = File(...)):
    """Predict on an uploaded (optionally unlabeled) transaction CSV (research model)."""

    rm = _require_research_model()
    dataframe = _read_upload(file)
    dataframe = normalize_columns(dataframe)

    results = rm.predict_dataframe(dataframe)

    predictions = []
    flagged = []
    for i, r in enumerate(results):
        resp = build_prediction_response(
            row_number=i + 1,
            prediction=r.prediction_code,
            probability=r.fraud_probability,
            threshold=rm.threshold,
            recon_error=r.reconstruction_error or 0.0,
        )
        resp["model"] = RESEARCH_MODEL_NAME
        resp["model_source"] = "original_research"
        predictions.append(PredictionResponse(**resp))
        if r.prediction_code == 1:
            flagged.append(resp)

    summary = build_batch_summary([p.model_dump() for p in predictions])

    # Generate an investigation report from the flagged transactions.
    report_url = None
    try:
        documented = rm.documented_evaluation()["metrics"]
        report_path = generate_investigation_report(
            summary,
            flagged,
            documented,
            {"model_name": RESEARCH_MODEL_NAME, "model_version": "1.0 (research)"},
        )
        report_url = "/api/reports/latest"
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
