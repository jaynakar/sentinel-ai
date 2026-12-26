"""
metrics.py

Model evaluation metrics for the imbalanced fraud-detection problem.

Accuracy is intentionally *not* the headline metric because the dataset is
extremely imbalanced; precision, recall and F1 are surfaced prominently.
"""

from __future__ import annotations

import numpy as np
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    roc_auc_score,
    average_precision_score,
    confusion_matrix,
    precision_recall_curve,
    roc_curve,
)


def compute_metrics(
    y_true,
    y_pred,
    y_prob,
) -> dict:
    """
    Compute the full set of evaluation metrics.

    Parameters
    ----------
    y_true : array-like
        Ground-truth labels (0/1).
    y_pred : array-like
        Predicted labels at the current threshold.
    y_prob : array-like
        Fraud probabilities.

    Returns
    -------
    dict
    """

    y_true = np.asarray(y_true).astype(int)
    y_pred = np.asarray(y_pred).astype(int)
    y_prob = np.asarray(y_prob, dtype=float)

    tn, fp, fn, tp = confusion_matrix(y_true, y_pred, labels=[0, 1]).ravel()

    metrics = {
        "accuracy": float(accuracy_score(y_true, y_pred)),
        "precision": float(precision_score(y_true, y_pred, zero_division=0)),
        "recall": float(recall_score(y_true, y_pred, zero_division=0)),
        "f1": float(f1_score(y_true, y_pred, zero_division=0)),
        "roc_auc": (
            float(roc_auc_score(y_true, y_prob))
            if len(np.unique(y_true)) > 1 else None
        ),
        "pr_auc": (
            float(average_precision_score(y_true, y_prob))
            if len(np.unique(y_true)) > 1 else None
        ),
        "confusion_matrix": {
            "tn": int(tn),
            "fp": int(fp),
            "fn": int(fn),
            "tp": int(tp),
        },
        "counts": {
            "total": int(len(y_true)),
            "fraud_actual": int(y_true.sum()),
            "fraud_predicted": int(y_pred.sum()),
        },
    }
    return metrics


def threshold_sweep(
    y_true,
    y_prob,
    thresholds=None,
) -> list:
    """
    Compute precision / recall / F1 / accuracy across a range of thresholds.

    Used by the interactive threshold explorer and to select a default
    threshold (the one maximising F1).
    """

    y_true = np.asarray(y_true).astype(int)
    y_prob = np.asarray(y_prob, dtype=float)

    if thresholds is None:
        thresholds = np.unique(
            np.round(np.linspace(0.01, 0.99, 99), 2)
        )

    sweep = []
    for t in thresholds:
        y_pred = (y_prob >= t).astype(int)
        tn, fp, fn, tp = confusion_matrix(y_true, y_pred, labels=[0, 1]).ravel()
        precision = tp / (tp + fp) if (tp + fp) > 0 else 0.0
        recall = tp / (tp + fn) if (tp + fn) > 0 else 0.0
        f1 = (
            2 * precision * recall / (precision + recall)
            if (precision + recall) > 0 else 0.0
        )
        accuracy = (tp + tn) / len(y_true) if len(y_true) else 0.0
        sweep.append(
            {
                "threshold": float(t),
                "precision": float(precision),
                "recall": float(recall),
                "f1": float(f1),
                "accuracy": float(accuracy),
                "tp": int(tp),
                "fp": int(fp),
                "fn": int(fn),
                "tn": int(tn),
            }
        )
    return sweep


def best_threshold(y_true, y_prob) -> tuple[float, float]:
    """Return the threshold that maximises F1 and its F1 value."""

    sweep = threshold_sweep(y_true, y_prob)
    best = max(sweep, key=lambda row: row["f1"])
    return best["threshold"], best["f1"]


def curve_points(y_true, y_prob) -> dict:
    """
    Return ROC and Precision-Recall curve points for plotting.
    """

    y_true = np.asarray(y_true).astype(int)
    y_prob = np.asarray(y_prob, dtype=float)

    fpr, tpr, _ = roc_curve(y_true, y_prob)
    prec, rec, _ = precision_recall_curve(y_true, y_prob)

    return {
        "roc": {"fpr": [float(x) for x in fpr], "tpr": [float(x) for x in tpr]},
        "pr": {"precision": [float(x) for x in prec], "recall": [float(x) for x in rec]},
    }
