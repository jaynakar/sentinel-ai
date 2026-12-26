#!/usr/bin/env python
"""
reproduce_research.py

Independently reproduce and verify the **original research results** for the
Sentinel AI hybrid Autoencoder + XGBoost fraud-detection model.

This script loads the **original trained artifacts** (never retrains them):

    models/autoencoder/autoencoder_tuned_model.h5
    models/xgboost/xgb_hybrid_final.json

and applies the original research methodology to the original Kaggle dataset
(``data/raw/creditcard.csv``):

    1. Load creditcard.csv (Time, V1..V28, Amount, Class)
    2. Stratified train/test split (test_size=0.2, random_state=42)
    3. StandardScaler fit on the TRAIN split only (no leakage)
    4. Autoencoder reconstruction -> MSE reconstruction error per row
    5. Append reconstruction error as the 31st feature
    6. XGBoost predict_proba on the 31-feature hybrid matrix
    7. Threshold 0.15 -> predictions
    8. Metrics: precision, recall, F1, ROC-AUC, PR-AUC, confusion matrix

It then compares the computed metrics against the **documented** research
results (precision 0.8077, recall 0.8571, ROC-AUC 0.9704, threshold 0.15) and
reports whether they match.

Two preprocessing variants are evaluated (the research notebook contained both),
so the correct one is identified automatically:

    Variant A — single StandardScaler on [Time, V1..V28, Amount]
                (the flow in the original app/preprocessing.py `scale_features`)
    Variant B — separate StandardScaler for Amount and Time, then a second
                StandardScaler over [scaled_amount, scaled_time, V1..V28]
                (the flow in the research notebook cells 5 + 12)

Usage:
    .venv/bin/python scripts/reproduce_research.py

The script requires the original Kaggle dataset at ``data/raw/creditcard.csv``.
If it is missing, the script reports this clearly and exits without fabricating
any results.
"""

from __future__ import annotations

import sys
from pathlib import Path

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

# Project root
ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

from app.config import (  # noqa: E402
    AUTOENCODER_RESEARCH_PATH,
    BASE_FEATURES,
    DEFAULT_RESEARCH_THRESHOLD,
    RESEARCH_XGBOOST_PATH,
    TARGET_COLUMN,
)

DATA_PATH = ROOT / "data" / "raw" / "creditcard.csv"

# Documented verified research results (notebook Cell 108).
DOCUMENTED = {
    "precision": 0.8077,
    "recall": 0.8571,
    "f1": 0.8317,
    "roc_auc": 0.9704,
    "pr_auc": 0.8710,
    "threshold": DEFAULT_RESEARCH_THRESHOLD,
}


def load_models():
    print("📦 Loading original trained artifacts (no retraining)...")
    autoencoder = load_model(str(AUTOENCODER_RESEARCH_PATH), compile=False)
    predictor = XGBClassifier()
    predictor.load_model(str(RESEARCH_XGBOOST_PATH))
    print(f"   ✓ Autoencoder loaded (input_dim={autoencoder.input_shape[1]})")
    print(f"   ✓ XGBoost loaded (n_features={predictor.n_features_in_})")
    return autoencoder, predictor


def recon_error(autoencoder, scaled):
    reconstructed = autoencoder.predict(scaled, verbose=0)
    return np.mean(np.square(scaled - reconstructed), axis=1)


def evaluate(y_true, probs, threshold):
    y_pred = (probs >= threshold).astype(int)
    tn, fp, fn, tp = confusion_matrix(y_true, y_pred, labels=[0, 1]).ravel()
    return {
        "precision": float(precision_score(y_true, y_pred, zero_division=0)),
        "recall": float(recall_score(y_true, y_pred, zero_division=0)),
        "f1": float(f1_score(y_true, y_pred, zero_division=0)),
        "roc_auc": float(roc_auc_score(y_true, probs)),
        "pr_auc": float(average_precision_score(y_true, probs)),
        "threshold": threshold,
        "confusion_matrix": {"tn": int(tn), "fp": int(fp), "fn": int(fn), "tp": int(tp)},
        "test_rows": int(len(y_true)),
        "test_fraud": int(y_true.sum()),
    }


def matches(computed, documented, tol=0.02):
    return (
        abs(computed["precision"] - documented["precision"]) < tol
        and abs(computed["recall"] - documented["recall"]) < tol
        and abs(computed["roc_auc"] - documented["roc_auc"]) < tol
    )


def run_variant(name, df, autoencoder, predictor):
    """Run one preprocessing variant end-to-end and return metrics."""

    X = df.drop(columns=[TARGET_COLUMN])
    y = df[TARGET_COLUMN]

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, stratify=y, random_state=42
    )

    if name == "A":
        # Single StandardScaler on all 30 features (app/preprocessing.py flow).
        scaler = StandardScaler().fit(X_train[BASE_FEATURES].values)
        X_test_scaled = scaler.transform(X_test[BASE_FEATURES].values)
    else:
        # Variant B: separate Amount/Time scaling, then scaler_all over the
        # reordered [scaled_amount, scaled_time, V1..V28] matrix.
        scaler_amt = StandardScaler().fit(X_train[["Amount"]].values)
        scaler_time = StandardScaler().fit(X_train[["Time"]].values)
        X_tr = X_train.copy()
        X_tr["scaled_amount"] = scaler_amt.transform(X_train[["Amount"]].values)
        X_tr["scaled_time"] = scaler_time.transform(X_train[["Time"]].values)
        X_tr = X_tr.drop(columns=["Time", "Amount"])
        X_tr = X_tr[["scaled_amount", "scaled_time"] + [f"V{i}" for i in range(1, 29)]]

        X_te = X_test.copy()
        X_te["scaled_amount"] = scaler_amt.transform(X_test[["Amount"]].values)
        X_te["scaled_time"] = scaler_time.transform(X_test[["Time"]].values)
        X_te = X_te.drop(columns=["Time", "Amount"])
        X_te = X_te[["scaled_amount", "scaled_time"] + [f"V{i}" for i in range(1, 29)]]

        scaler_all = StandardScaler().fit(X_tr.values)
        X_test_scaled = scaler_all.transform(X_te.values)

    recon = recon_error(autoencoder, X_test_scaled)
    hybrid = np.column_stack((X_test_scaled, recon))
    probs = predictor.predict_proba(hybrid)[:, 1]

    y_true = y_test.values
    return evaluate(y_true, probs, DEFAULT_RESEARCH_THRESHOLD)


def main():
    print("=" * 64)
    print("  Sentinel AI — Original Research Reproduction & Verification")
    print("=" * 64)

    if not DATA_PATH.exists():
        print(
            "\n❌ Original dataset not found at:\n"
            f"   {DATA_PATH}\n\n"
            "   The original Kaggle creditcard.csv (mlg-ulb/creditcardfraud,\n"
            "   284,807 rows) must be placed at data/raw/creditcard.csv to\n"
            "   reproduce the research results. No results are fabricated.\n"
        )
        sys.exit(1)

    print(f"\n📂 Loading dataset: {DATA_PATH.name}")
    df = pd.read_csv(DATA_PATH)
    print(f"   rows={df.shape[0]:,}  columns={df.shape[1]}")
    required = BASE_FEATURES + [TARGET_COLUMN]
    missing = [c for c in required if c not in df.columns]
    if missing:
        print(f"\n❌ Dataset missing required columns: {missing}")
        sys.exit(1)
    fraud = int(df[TARGET_COLUMN].sum())
    print(f"   fraud={fraud}  fraud_rate={fraud/len(df):.4%}")

    autoencoder, predictor = load_models()

    print("\n🧪 Evaluating preprocessing variants (original trained weights)...")
    results = {}
    for variant in ("A", "B"):
        print(f"\n  --- Variant {variant} ---")
        metrics = run_variant(variant, df, autoencoder, predictor)
        results[variant] = metrics
        print(
            f"    precision={metrics['precision']:.4f}  "
            f"recall={metrics['recall']:.4f}  "
            f"f1={metrics['f1']:.4f}  "
            f"roc_auc={metrics['roc_auc']:.4f}  "
            f"pr_auc={metrics['pr_auc']:.4f}"
        )
        print(f"    confusion={metrics['confusion_matrix']}  "
              f"(test_rows={metrics['test_rows']}, fraud={metrics['test_fraud']})")
        ok = matches(metrics, DOCUMENTED)
        print(f"    matches documented: {ok}")

    print("\n" + "=" * 64)
    print("  DOCUMENTED RESEARCH RESULTS (notebook Cell 108)")
    print("=" * 64)
    print(f"  precision={DOCUMENTED['precision']:.4f}  "
          f"recall={DOCUMENTED['recall']:.4f}  "
          f"roc_auc={DOCUMENTED['roc_auc']:.4f}  "
          f"threshold={DOCUMENTED['threshold']}")

    print("\n" + "=" * 64)
    print("  REPRODUCTION VERDICT")
    print("=" * 64)
    matched = [v for v, m in results.items() if matches(m, DOCUMENTED)]
    if matched:
        print(f"  ✅ VERIFIED — Variant {matched[0]} reproduces the documented")
        print("     research results within tolerance. The original research")
        print("     model and methodology are confirmed.")
    else:
        print("  ⚠️  NOT MATCHED — neither preprocessing variant reproduced the")
        print("     documented results within tolerance. This may indicate a")
        print("     different preprocessing/split in the original experiment.")
        print("     Inspect the per-variant metrics above and the research")
        print("     notebook for the exact configuration.")
    print("=" * 64)


if __name__ == "__main__":
    main()
