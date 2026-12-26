"""
inference.py

Helper utilities for turning raw pipeline outputs into user-facing prediction
responses: risk levels, confidence scores and response shaping.
"""

from __future__ import annotations

from typing import List

from app.config import MODEL_NAME, RECONSTRUCTION_ERROR_COLUMN


def risk_level(probability: float, threshold: float) -> str:
    """Map a fraud probability to a human-readable risk level."""

    if probability < 0.01:
        return "Very Low"
    if probability < 0.05:
        return "Low"
    if probability < threshold:
        return "Moderate"
    if probability < 0.50:
        return "High"
    return "Critical"


def confidence(probability: float, prediction: int) -> float:
    """Confidence in the predicted class."""

    if prediction == 1:
        return float(probability)
    return float(1 - probability)


def label_for(prediction: int) -> str:
    return "Fraud" if prediction == 1 else "Legitimate"


_RISK_ORDER = ["Very Low", "Low", "Moderate", "High", "Critical"]


def highest_risk(risk_levels: List[str]) -> str:
    """Return the highest risk level from a list."""

    present = [r for r in risk_levels if r in _RISK_ORDER]
    if not present:
        return "Very Low"
    return max(present, key=_RISK_ORDER.index)


def build_prediction_response(
    row_number: int,
    prediction: int,
    probability: float,
    threshold: float,
    recon_error: float,
    explanation: dict | None = None,
) -> dict:
    """Build a single prediction response dict."""

    prob = float(probability)
    pred = int(prediction)
    return {
        "status": "Success",
        "row_number": row_number,
        "prediction_code": pred,
        "label": label_for(pred),
        "fraud_probability": prob,
        "confidence": confidence(prob, pred),
        "risk_level": risk_level(prob, threshold),
        "threshold": float(threshold),
        "reconstruction_error": float(recon_error),
        "model": MODEL_NAME,
        "explanation": explanation,
    }


def build_batch_summary(predictions: List[dict]) -> dict:
    """Build a summary over a list of prediction response dicts."""

    total = len(predictions)
    if total == 0:
        return {
            "total_transactions": 0,
            "fraud_detected": 0,
            "legitimate_transactions": 0,
            "fraud_rate": 0.0,
            "average_confidence": 0.0,
            "highest_risk": "Very Low",
        }

    fraud = sum(p["prediction_code"] for p in predictions)
    avg_conf = sum(p["confidence"] for p in predictions) / total
    return {
        "total_transactions": total,
        "fraud_detected": int(fraud),
        "legitimate_transactions": int(total - fraud),
        "fraud_rate": float(fraud / total),
        "average_confidence": round(avg_conf, 4),
        "highest_risk": highest_risk([p["risk_level"] for p in predictions]),
    }


def find_flagged_transactions(predictions: List[dict]) -> List[dict]:
    """Return the subset of predictions flagged as fraud."""

    return [p for p in predictions if p["prediction_code"] == 1]
