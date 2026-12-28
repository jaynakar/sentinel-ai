"""
config.py

Global configuration for Sentinel AI.

Defines filesystem paths, dataset schema constants and model hyper-parameters
used across the backend. All paths are resolved relative to the project root so
the application works regardless of the working directory.
"""

from pathlib import Path

# ============================================================================
# Project Root
# ============================================================================

BASE_DIR = Path(__file__).resolve().parent.parent

# ============================================================================
# Data directories
# ============================================================================

DATA_DIR = BASE_DIR / "data"

RAW_DATA_DIR = DATA_DIR / "raw"
PROCESSED_DATA_DIR = DATA_DIR / "processed"
UPLOAD_DIR = DATA_DIR / "uploads"
RUNS_DIR = DATA_DIR / "runs"

for _dir in (RAW_DATA_DIR, PROCESSED_DATA_DIR, UPLOAD_DIR, RUNS_DIR):
    _dir.mkdir(parents=True, exist_ok=True)

# ============================================================================
# Models directory (persisted artifacts)
# ============================================================================

MODELS_DIR = BASE_DIR / "models"

# --- Original research artifacts (PRESERVED — never modified or deleted) ---
# These are the trained weights from the original academic research project.
AUTOENCODER_RESEARCH_PATH = MODELS_DIR / "autoencoder" / "autoencoder_tuned_model.h5"
RESEARCH_XGBOOST_PATH = MODELS_DIR / "xgboost" / "xgb_hybrid_final.json"
RESEARCH_RF_PATH = MODELS_DIR / "random_forest" / "rf_hybrid_final.joblib"
RESEARCH_SCALER_PATH = MODELS_DIR / "scalers" / "scaler_hybrid_final.joblib"

# --- Experimental / newly-trained pipeline artifacts (separate from original) ---
# The SentinelPipeline (experimental training) writes here so the original
# research artifacts above are never overwritten.
EXPERIMENTAL_DIR = MODELS_DIR / "experimental"

AUTOENCODER_MODEL_PATH = EXPERIMENTAL_DIR / "autoencoder" / "autoencoder.keras"
SCALER_PATH = EXPERIMENTAL_DIR / "scalers" / "preprocessor.joblib"
XGBOOST_MODEL_PATH = EXPERIMENTAL_DIR / "xgboost" / "xgboost.json"
PIPELINE_META_PATH = EXPERIMENTAL_DIR / "pipeline_meta.json"

for _dir in (
    MODELS_DIR / "autoencoder",
    MODELS_DIR / "xgboost",
    MODELS_DIR / "scalers",
    MODELS_DIR / "random_forest",
    EXPERIMENTAL_DIR / "autoencoder",
    EXPERIMENTAL_DIR / "xgboost",
    EXPERIMENTAL_DIR / "scalers",
):
    _dir.mkdir(parents=True, exist_ok=True)

# ============================================================================
# Outputs
# ============================================================================

OUTPUT_DIR = BASE_DIR / "outputs"
REPORTS_DIR = OUTPUT_DIR / "reports"
REPORTS_DIR.mkdir(parents=True, exist_ok=True)

# ============================================================================
# Dataset schema (original creditcard.csv)
# ============================================================================

#: Canonical feature ordering for the original dataset.
#: Time, V1..V28, Amount  (Class is the target and is never a feature)
BASE_FEATURES = ["Time"] + [f"V{i}" for i in range(1, 29)] + ["Amount"]

#: The EXACT feature order the original Autoencoder and XGBoost were trained on.
#: The research notebook (cell 5) reorders the raw columns to
#: [scaled_amount, scaled_time, V1..V28] = [Amount, Time, V1..V28] before fitting
#: the scaler (cell 12) and training the Autoencoder / XGBoost hybrid (cell 24).
#: Inference MUST reorder inputs into this order so the original weights receive
#: the same feature ordering they were trained on.  Amount and Time are swapped
#: relative to BASE_FEATURES — feeding BASE_FEATURES order directly would corrupt
#: both the Autoencoder reconstruction error and the XGBoost input.
RESEARCH_FEATURE_ORDER = ["Amount", "Time"] + [f"V{i}" for i in range(1, 29)]

#: The fraud label column.
TARGET_COLUMN = "Class"

#: Name of the autoencoder-generated feature.
RECONSTRUCTION_ERROR_COLUMN = "Reconstruction_error"

#: Original feature count (before reconstruction error is appended).
ORIGINAL_FEATURE_COUNT = len(BASE_FEATURES)  # 30

#: Hybrid feature count (after reconstruction error is appended).
HYBRID_FEATURE_COUNT = ORIGINAL_FEATURE_COUNT + 1  # 31

# ============================================================================
# Model hyper-parameters
# ============================================================================

RANDOM_STATE = 42

# Autoencoder
AUTOENCODER_ENCODING_DIMENSION = 12
AUTOENCODER_EPOCHS = 40
AUTOENCODER_BATCH_SIZE = 256
AUTOENCODER_LEARNING_RATE = 1e-3

# Train / test split
TEST_SIZE = 0.2

# XGBoost
XGBOOST_PARAMS = {
    "n_estimators": 200,
    "max_depth": 6,
    "learning_rate": 0.05,
    "subsample": 0.8,
    "colsample_bytree": 0.8,
    "min_child_weight": 1,
    "reg_lambda": 1.0,
    "objective": "binary:logistic",
    "eval_metric": "aucpr",
    "random_state": RANDOM_STATE,
    "n_jobs": 4,
    "tree_method": "hist",
}

# ============================================================================
# Decision threshold
# ============================================================================

# Original research decision threshold (selected via max-recall-precision>=0.80
# sweep over the research notebook). Used by the original research model.
DEFAULT_RESEARCH_THRESHOLD = 0.15

# Threshold used by the experimental (newly-trained) pipeline.
DEFAULT_THRESHOLD = 0.20

# ============================================================================
# Model information
# ============================================================================

MODEL_NAME = "Sentinel Hybrid · Autoencoder + XGBoost"
MODEL_VERSION = "2.0"

# Original research model identity.
RESEARCH_MODEL_NAME = "Hybrid Autoencoder + XGBoost (Original Research)"
RESEARCH_MODEL_VERSION = "1.0 (research)"

# ============================================================================
# Training job limits
# ============================================================================

MAX_UPLOAD_BYTES = 200 * 1024 * 1024  # 200 MB
MAX_PREVIEW_ROWS = 50
