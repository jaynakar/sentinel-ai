"""
predictor.py

XGBoost fraud-probability predictor.

The predictor operates on the **augmented** feature matrix (base features +
``Reconstruction_error``). It is trained and used with the exact same feature
ordering produced by the hybrid pipeline.
"""

from __future__ import annotations

import numpy as np
import xgboost as xgb

from app.config import XGBOOST_MODEL_PATH, XGBOOST_PARAMS, DEFAULT_THRESHOLD


def create_predictor() -> xgb.XGBClassifier:
    """Create a fresh XGBoost classifier with the configured parameters."""

    return xgb.XGBClassifier(**XGBOOST_PARAMS)


def train_predictor(model, X, y) -> xgb.XGBClassifier:
    """Train the XGBoost classifier on the augmented feature matrix."""

    model.fit(X, y)
    return model


def save_predictor(model, path=XGBOOST_MODEL_PATH) -> None:
    """Persist the XGBoost model to JSON."""

    model.save_model(str(path))


def load_predictor(path=XGBOOST_MODEL_PATH) -> xgb.XGBClassifier:
    """Load a saved XGBoost model."""

    model = xgb.XGBClassifier()
    model.load_model(str(path))
    return model


def predict_probability(model, X) -> np.ndarray:
    """Return fraud probabilities for the augmented feature matrix."""

    proba = model.predict_proba(X)
    # XGBoost always outputs [P(class 0), P(class 1)] for binary classification.
    return proba[:, 1]


def predict_class(probabilities, threshold: float = DEFAULT_THRESHOLD) -> np.ndarray:
    """Convert fraud probabilities into 0/1 predictions at a threshold."""

    return (np.asarray(probabilities) >= threshold).astype(int)
