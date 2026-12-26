"""
explainability.py

Explainability utilities for the XGBoost fraud model.

Uses XGBoost's native ``pred_contribs`` (SHAP values computed by the booster
itself) which is robust across XGBoost versions. This provides:
- Global feature importance (mean |SHAP| per feature + gain importance).
- Local prediction explanations (per-feature SHAP contributions).
"""

from __future__ import annotations

import numpy as np
import xgboost as xgb


def _pred_contribs(model, X) -> np.ndarray:
    """
    Compute SHAP contribution values using XGBoost's native ``pred_contribs``.

    Uses the underlying booster with a DMatrix, which is supported across
    XGBoost versions (the sklearn wrapper does not expose ``pred_contribs``
    directly in XGBoost 3.x).

    Returns an array of shape ``(n_samples, n_features + 1)`` where the final
    column is the expected (base) value.
    """

    X = np.asarray(X, dtype=float)
    if X.ndim == 1:
        X = X.reshape(1, -1)
    booster = model.get_booster()
    dmatrix = xgb.DMatrix(X)
    return np.asarray(booster.predict(dmatrix, pred_contribs=True), dtype=float)


def feature_importance(model, feature_names, X_sample=None) -> list:
    """
    Compute global feature importance.

    Returns a list of ``{feature, gain, shap_mean_abs}`` sorted by SHAP
    mean |value| (falling back to gain when SHAP is unavailable).

    Parameters
    ----------
    model : xgboost.XGBClassifier
    feature_names : list[str]
    X_sample : numpy.ndarray, optional
        A sample of the augmented feature matrix for SHAP computation.
    """

    feature_names = list(feature_names)
    n = len(feature_names)

    # --- Gain importance from XGBoost -------------------------------------
    try:
        booster = model.get_booster()
        score = booster.get_score(importance_type="gain")
        gain = {feature_names[i]: float(score.get(str(i), 0.0))
                for i in range(n)}
    except Exception:
        gain = {name: 0.0 for name in feature_names}

    # --- SHAP mean |value| via pred_contribs ------------------------------
    shap_mag = {name: 0.0 for name in feature_names}
    if X_sample is not None and len(X_sample) > 0:
        try:
            contribs = _pred_contribs(model, X_sample)
            # contribs shape: (n_samples, n_features + 1)
            values = np.abs(contribs[:, :n])
            shap_mag = {
                name: float(np.mean(values[:, i]))
                for i, name in enumerate(feature_names)
            }
        except Exception:
            pass

    combined = [
        {
            "feature": name,
            "gain": round(gain.get(name, 0.0), 6),
            "shap_mean_abs": round(shap_mag.get(name, 0.0), 6),
        }
        for name in feature_names
    ]
    combined.sort(
        key=lambda row: (row["shap_mean_abs"], row["gain"]),
        reverse=True,
    )
    return combined


def explain_prediction(model, feature_names, row) -> dict:
    """
    Explain a single prediction using SHAP contributions.

    Parameters
    ----------
    model : xgboost.XGBClassifier
    feature_names : list[str]
    row : numpy.ndarray
        A single augmented feature vector (31 features).

    Returns
    -------
    dict
        ``{method, base_value, contributions: [{feature, value, shap}]}``
    """

    feature_names = list(feature_names)
    row = np.asarray(row, dtype=float).reshape(1, -1)

    try:
        contribs = _pred_contribs(model, row)
        base_value = float(contribs[0, -1])
        shap_row = contribs[0, : len(feature_names)]
        contributions = [
            {
                "feature": name,
                "value": float(row[0, i]),
                "shap": float(shap_row[i]),
            }
            for i, name in enumerate(feature_names)
        ]
        contributions.sort(key=lambda c: abs(c["shap"]), reverse=True)
        return {
            "method": "shap",
            "base_value": round(base_value, 6),
            "contributions": contributions,
        }
    except Exception:
        # Fallback: rank by feature value magnitude.
        contributions = [
            {"feature": name, "value": float(row[0, i]), "shap": float(row[0, i])}
            for i, name in enumerate(feature_names)
        ]
        contributions.sort(key=lambda c: abs(c["shap"]), reverse=True)
        return {
            "method": "value_fallback",
            "base_value": 0.0,
            "contributions": contributions,
        }
