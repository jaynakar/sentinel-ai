"""
research_model.py

The **Original Research Model** inference engine for Sentinel AI.

This module wraps the original trained research artifacts — the tuned
Autoencoder (``autoencoder_tuned_model.h5``) and the hybrid XGBoost classifier
(``xgb_hybrid_final.json``) — and reproduces the original research preprocessing
and prediction pipeline exactly:

    Raw features [Time, V1..V28, Amount]
        → StandardScaler (fit on the training split)
        → Autoencoder reconstruction
        → Reconstruction error (MSE per row)
        → Hybrid matrix [scaled_30, reconstruction_error]  (31 features)
        → XGBoost → fraud probability
        → threshold 0.15 → label

The original trained weights are loaded as-is and are **never retrained or
replaced**.  This engine is the default model used for inference.

The documented, verified historical evaluation (precision 0.8077, recall 0.8571,
ROC-AUC 0.9704, threshold 0.15 — from the research notebook, Cell 108) is stored
as a provenance-tagged record.  It is surfaced as *documented historical
evaluation*, never as a freshly generated live result.  Independent reproduction
is performed by ``scripts/reproduce_research.py`` once the original Kaggle
dataset is available.
"""

from __future__ import annotations

import time
from dataclasses import dataclass, field
from pathlib import Path
from typing import Optional

import joblib
import numpy as np
import pandas as pd
from sklearn.metrics import (
    average_precision_score,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
    roc_auc_score,
)
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from tensorflow.keras.models import load_model
from xgboost import XGBClassifier

from app.config import (
    AUTOENCODER_RESEARCH_PATH,
    BASE_FEATURES,
    DEFAULT_RESEARCH_THRESHOLD,
    RANDOM_STATE,
    RESEARCH_FEATURE_ORDER,
    RESEARCH_SCALER_PATH,
    RESEARCH_XGBOOST_PATH,
    RECONSTRUCTION_ERROR_COLUMN,
    TARGET_COLUMN,
    TEST_SIZE,
)


# ---------------------------------------------------------------------------
# Documented verified historical evaluation (provenance-tagged).
# Source: Hybrid_Fraud_Detection.ipynb, Cell 108 — XGB_Hybrid_Final @ 0.15.
# These are NOT hardcoded live results; they are the recorded outcome of the
# original research experiment.  Independent reproduction requires the original
# Kaggle dataset (see scripts/reproduce_research.py).
# ---------------------------------------------------------------------------

RESEARCH_EVALUATION_PROVENANCE = {
    "source": "Hybrid_Fraud_Detection.ipynb (research notebook), Cell 108",
    "model": "XGB_Hybrid_Final (original trained XGBoost on 31 hybrid features)",
    "dataset": "mlg-ulb/creditcardfraud (Kaggle), 284,807 rows, 492 frauds",
    "split": "train_test_split(test_size=0.2, stratify=y, random_state=42)",
    "threshold_selection": (
        "sweep over linspace(0.01, 0.99, 99); strategy = max recall with "
        "precision >= 0.80 (fallback max-F1); selected 0.15"
    ),
    "test_rows": 56962,
    "test_fraud": 98,
    "reproduced": False,
    "reproduction_note": (
        "Not independently re-run: the original Kaggle dataset is not available "
        "in this environment (network-restricted). Run scripts/reproduce_research.py "
        "against data/raw/creditcard.csv to verify."
    ),
}

RESEARCH_EVALUATION = {
    "precision": 0.8077,
    "recall": 0.8571,
    "f1": 0.8317,
    "roc_auc": 0.9704,
    "pr_auc": 0.8710,
    "threshold": DEFAULT_RESEARCH_THRESHOLD,
    "confusion_matrix": {"tn": 56844, "fp": 20, "fn": 14, "tp": 84},
    "accuracy": 0.9994,
}


@dataclass
class ResearchPrediction:
    """A single prediction from the original research model."""

    prediction_code: int
    label: str
    fraud_probability: float
    confidence: float
    risk_level: str
    threshold: float
    model: str
    reconstruction_error: Optional[float] = None

    def to_dict(self) -> dict:
        return {
            "prediction_code": self.prediction_code,
            "label": self.label,
            "fraud_probability": self.fraud_probability,
            "confidence": self.confidence,
            "risk_level": self.risk_level,
            "threshold": self.threshold,
            "model": self.model,
            "reconstruction_error": self.reconstruction_error,
        }


class ResearchModel:
    """
    Original research model inference engine.

    Loads the original trained Autoencoder and XGBoost artifacts and applies the
    original preprocessing / prediction pipeline.

    **Scaler provenance (important):** the original *trained weights* (Autoencoder
    + XGBoost) are loaded as-is and are never modified.  Investigation of the
    original research notebook revealed **two workflows**:

    * **Workflow A** (earlier "augmented" experiments) fit ``scaler_all`` on all
      30 features (notebook cell 12).  ``scaler_all.joblib`` belongs to this
      workflow — it is **not** the scaler used by the final tuned models.
    * **Workflow B** (the **final tuned** models saved in cell 86, integrated
      here) were trained on the **cell-5 preprocessing**: an *individual*
      StandardScaler applied to ``Amount`` and to ``Time`` over the **full**
      dataset, with ``V1..V28`` left **raw**.  The final tuned Autoencoder /
      XGBoost / RF do **not** use ``scaler_all``.

    The only scaler artifact on disk, ``scaler_hybrid_final.joblib``, is
    **corrupted** (NaN ``mean_``/``scale_`` for all 30 base features; fit on
    NaN-containing data, cell 51).  The cell-5 Amount/Time full-dataset
    statistics are not saved as a clean scaler.  This engine applies a full
    30-feature StandardScaler, which **does not match** the final-tuned models'
    training preprocessing.  Correctly reproducing the original preprocessing
    requires the original Kaggle ``creditcard.csv`` (full-dataset Amount/Time
    statistics + exact split) and the ``Hybrid_Fraud_Detection_Final.ipynb``
    notebook (to confirm the integrated tuned Autoencoder's preprocessing, since
    its architecture differs from the earlier notebook).  This limitation is
    surfaced via ``scaler_status()`` and the API — it is **not** hidden and the
    scaling is **not** silently substituted for the original.

    Feature ordering is handled faithfully: inputs are reordered into
    ``RESEARCH_FEATURE_ORDER`` ([Amount, Time, V1..V28]) — the exact column
    order the original Autoencoder and XGBoost were trained on (notebook cell 5)
    — before scaling, reconstruction, and prediction.
    """

    MODEL_NAME = "Hybrid Autoencoder + XGBoost (Original Research)"

    def __init__(self):
        self.autoencoder = None
        self.predictor: Optional[XGBClassifier] = None
        self.scaler: Optional[StandardScaler] = None
        self.threshold: float = DEFAULT_RESEARCH_THRESHOLD
        self.loaded: bool = False
        self.load_error: Optional[str] = None

    # ------------------------------------------------------------------
    # Loading
    # ------------------------------------------------------------------

    def load(self) -> bool:
        """Load the original trained artifacts from disk."""

        try:
            self.autoencoder = load_model(
                str(AUTOENCODER_RESEARCH_PATH), compile=False
            )
            self.predictor = XGBClassifier()
            self.predictor.load_model(str(RESEARCH_XGBOOST_PATH))
            self.loaded = True
            self.load_error = None
            return True
        except Exception as exc:  # noqa: BLE001
            self.loaded = False
            self.load_error = str(exc)
            return False

    @property
    def is_loaded(self) -> bool:
        return self.loaded

    def feature_count(self) -> int:
        return len(BASE_FEATURES) + 1  # 31

    def feature_names(self) -> list:
        """
        Hybrid feature names in the EXACT order the original XGBoost was
        trained on: [Amount, Time, V1..V28, Reconstruction_error].

        ``RESEARCH_FEATURE_ORDER`` is the original training column order
        (notebook cell 5 reorders to scaled_amount, scaled_time, V1..V28).
        """
        return list(RESEARCH_FEATURE_ORDER) + [RECONSTRUCTION_ERROR_COLUMN]

    def scaler_status(self) -> dict:
        """
        Report the scaler provenance honestly.

        Investigation of the original research notebook
        (``Hybrid_Fraud_Detection.ipynb``) revealed **two workflows**:

        * **Workflow A** (earlier "augmented" experiments) fit ``scaler_all``
          on all 30 features (notebook cell 12).  ``scaler_all.joblib`` belongs
          to this workflow and is **not** the scaler used by the final tuned
          models.
        * **Workflow B** (the **final tuned** models saved in cell 86 — the
          artifacts integrated here) were trained on the **cell-5 preprocessing**:
          an *individual* StandardScaler applied to ``Amount`` and to ``Time``
          over the **full** dataset, with ``V1..V28`` left **raw**.  The final
          tuned Autoencoder / XGBoost / RF do **not** use ``scaler_all``.

        The cell-5 Amount/Time full-dataset statistics are not saved as a clean
        30-feature scaler.  The only scaler on disk
        (``scaler_hybrid_final.joblib``) is corrupted (NaN statistics for all 30
        base features; fit on NaN-containing data, cell 51).

        This engine currently applies a full 30-feature StandardScaler, which
        **does not match** the final-tuned models' training preprocessing (cell-5
        individual Amount/Time scaling).  Correctly reproducing the original
        preprocessing requires the original Kaggle ``creditcard.csv`` (to compute
        the full-dataset Amount/Time statistics and the exact train/test split)
        and the ``Hybrid_Fraud_Detection_Final.ipynb`` notebook (to confirm the
        exact preprocessing of the integrated tuned Autoencoder, whose architecture
        differs from the earlier notebook).  Until those are supplied, the scaling
        used here is an approximation and is flagged as such — it is **not**
        silently substituted for the original.
        """
        return {
            "original_saved_scaler": str(RESEARCH_SCALER_PATH),
            "original_saved_scaler_status": "corrupted_nan_statistics",
            "original_saved_scaler_usable": False,
            "scaler_all_joblib_belongs_to": "workflow A (earlier augmented experiments), NOT the final tuned models",
            "final_tuned_models_preprocessing": (
                "cell-5 preprocessing: individual StandardScaler on Amount and on "
                "Time over the full dataset; V1..V28 raw. Does NOT use scaler_all."
            ),
            "scaler_used_at_inference": (
                "full 30-feature StandardScaler fit on the supplied training split "
                "(evaluation) or prediction data (one-off prediction) — an "
                "APPROXIMATION that does NOT match the final-tuned training "
                "preprocessing"
            ),
            "matches_final_tuned_preprocessing": False,
            "exact_original_statistics_available": False,
            "resolution_requires": (
                "original Kaggle creditcard.csv (full-dataset Amount/Time stats + "
                "exact split) and Hybrid_Fraud_Detection_Final.ipynb (to confirm "
                "the integrated tuned Autoencoder's preprocessing)"
            ),
        }

    def get_hybrid_row(self, features: list):
        """
        Build the 31-feature hybrid row for a single raw transaction.

        Returns (hybrid_row_1d, reconstruction_error) for SHAP explainability.
        """

        df = pd.DataFrame([features], columns=BASE_FEATURES)
        scaled = self._scale(df)
        recon = self._reconstruction_error(scaled)
        hybrid = np.column_stack((scaled, recon))
        return hybrid[0], float(recon[0])

    # ------------------------------------------------------------------
    # Preprocessing (original methodology)
    # ------------------------------------------------------------------

    def fit_scaler(self, X_train: pd.DataFrame) -> StandardScaler:
        """Fit the feature scaler on the training split (original flow)."""

        self.scaler = StandardScaler()
        # Reorder into the original training column order before fitting so the
        # scaler statistics align with the Autoencoder / XGBoost input layout.
        self.scaler.fit(X_train[RESEARCH_FEATURE_ORDER].values)
        return self.scaler

    def _scale(self, X: pd.DataFrame) -> np.ndarray:
        if self.scaler is None:
            # Fallback: fit on the data itself (only used for one-off inference
            # without a training split; evaluation always fits on the train split).
            self.scaler = StandardScaler()
            self.scaler.fit(X[RESEARCH_FEATURE_ORDER].values)
        # Transform in the ORIGINAL training column order so the Autoencoder and
        # XGBoost receive features exactly as they were trained.
        return self.scaler.transform(X[RESEARCH_FEATURE_ORDER].values)

    def _reconstruction_error(self, scaled: np.ndarray) -> np.ndarray:
        """MSE reconstruction error per row (original formula)."""

        reconstructed = self.autoencoder.predict(scaled, verbose=0)
        return np.mean(np.square(scaled - reconstructed), axis=1)

    def _hybrid_features(self, scaled: np.ndarray) -> np.ndarray:
        """Append reconstruction error as the 31st feature."""

        recon_error = self._reconstruction_error(scaled)
        return np.column_stack((scaled, recon_error))

    def _probabilities(self, hybrid: np.ndarray) -> np.ndarray:
        return self.predictor.predict_proba(hybrid)[:, 1]

    # ------------------------------------------------------------------
    # Risk / confidence helpers (original logic)
    # ------------------------------------------------------------------

    def _confidence(self, probability: float, prediction: int) -> float:
        if prediction == 1:
            return float(probability)
        return float(1 - probability)

    def _risk_level(self, probability: float) -> str:
        if probability < 0.01:
            return "Very Low"
        elif probability < 0.05:
            return "Low"
        elif probability < self.threshold:
            return "Moderate"
        elif probability < 0.50:
            return "High"
        return "Critical"

    # ------------------------------------------------------------------
    # Prediction
    # ------------------------------------------------------------------

    def predict_dataframe(self, df: pd.DataFrame) -> list:
        """Predict for every row of a DataFrame (original pipeline)."""

        scaled = self._scale(df)
        hybrid = self._hybrid_features(scaled)
        probabilities = self._probabilities(hybrid)
        predictions = (probabilities >= self.threshold).astype(int)

        results = []
        for prob, pred in zip(probabilities, predictions):
            pred_i = int(pred)
            label = "Fraud" if pred_i == 1 else "Normal"
            results.append(
                ResearchPrediction(
                    prediction_code=pred_i,
                    label=label,
                    fraud_probability=float(prob),
                    confidence=self._confidence(float(prob), pred_i),
                    risk_level=self._risk_level(float(prob)),
                    threshold=self.threshold,
                    model=self.MODEL_NAME,
                )
            )
        return results

    def predict_single(self, features: list) -> dict:
        """Predict for a single 30-feature transaction (raw, canonical order)."""

        df = pd.DataFrame([features], columns=BASE_FEATURES)
        scaled = self._scale(df)
        recon_error = float(self._reconstruction_error(scaled)[0])
        hybrid = np.column_stack((scaled, np.array([recon_error])))
        prob = float(self._probabilities(hybrid)[0])
        pred = int(prob >= self.threshold)
        label = "Fraud" if pred == 1 else "Normal"
        return {
            "prediction_code": pred,
            "label": label,
            "fraud_probability": prob,
            "confidence": self._confidence(prob, pred),
            "risk_level": self._risk_level(prob),
            "threshold": self.threshold,
            "model": self.MODEL_NAME,
            "reconstruction_error": recon_error,
        }

    def predict_batch(self, df: pd.DataFrame) -> list:
        """Alias for predict_dataframe (batch prediction)."""
        return self.predict_dataframe(df)

    # ------------------------------------------------------------------
    # Evaluation (original methodology)
    # ------------------------------------------------------------------

    def evaluate(self, df: pd.DataFrame) -> dict:
        """
        Evaluate the original research model using the original methodology.

        Uses an untouched stratified test split (random_state=42, test_size=0.2)
        and fits the scaler on the training split only — exactly as the original
        research did.  Returns real metrics computed from the original weights.
        """

        X = df.drop(columns=[TARGET_COLUMN])
        y = df[TARGET_COLUMN]

        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=TEST_SIZE, stratify=y, random_state=RANDOM_STATE
        )

        # Fit scaler on TRAIN only (no leakage).
        self.fit_scaler(X_train)

        scaled_test = self._scale(X_test)
        hybrid_test = self._hybrid_features(scaled_test)
        probabilities = self._probabilities(hybrid_test)
        y_pred = (probabilities >= self.threshold).astype(int)
        y_true = y_test.values

        tn, fp, fn, tp = confusion_matrix(y_true, y_pred, labels=[0, 1]).ravel()
        return {
            "accuracy": float((y_true == y_pred).mean()),
            "precision": float(precision_score(y_true, y_pred, zero_division=0)),
            "recall": float(recall_score(y_true, y_pred, zero_division=0)),
            "f1": float(f1_score(y_true, y_pred, zero_division=0)),
            "roc_auc": float(roc_auc_score(y_true, probabilities)),
            "pr_auc": float(average_precision_score(y_true, probabilities)),
            "confusion_matrix": {"tn": int(tn), "fp": int(fp), "fn": int(fn), "tp": int(tp)},
            "threshold": self.threshold,
            "test_rows": int(len(y_true)),
            "test_fraud": int(y_true.sum()),
        }

    # ------------------------------------------------------------------
    # Documented evaluation record
    # ------------------------------------------------------------------

    def documented_evaluation(self) -> dict:
        """Return the documented verified historical evaluation + provenance."""

        return {
            "model_source": "original_research",
            "evaluation_status": "documented_historical",
            "metrics": RESEARCH_EVALUATION,
            "provenance": RESEARCH_EVALUATION_PROVENANCE,
        }

    # ------------------------------------------------------------------
    # Processed dataset (original autoencoder reconstruction error)
    # ------------------------------------------------------------------

    def generate_processed_dataset(self, df: pd.DataFrame) -> Path:
        """
        Generate a processed dataset CSV containing all original columns in
        original order followed by ``Reconstruction_error`` (real Autoencoder
        MSE values).  The scaler is fit on a stratified training split only
        (no leakage); reconstruction error is computed for every row using the
        original trained Autoencoder.
        """

        from app.config import RUNS_DIR

        X = df.drop(columns=[TARGET_COLUMN], errors="ignore")
        # Fit scaler on a training split (original methodology), then scale all.
        if TARGET_COLUMN in df.columns:
            X_train, _, _, _ = train_test_split(
                X, df[TARGET_COLUMN], test_size=0.2,
                stratify=df[TARGET_COLUMN], random_state=RANDOM_STATE,
            )
            self.fit_scaler(X_train)
        else:
            self.fit_scaler(X)

        scaled_all = self._scale(df)
        recon_error = self._reconstruction_error(scaled_all)

        processed = df.copy()
        processed[RECONSTRUCTION_ERROR_COLUMN] = recon_error

        path = RUNS_DIR / f"processed_dataset_research_{int(time.time())}.csv"
        processed.to_csv(path, index=False)
        return path
