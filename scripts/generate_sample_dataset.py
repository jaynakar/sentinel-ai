"""
generate_sample_dataset.py

Generate a SYNTHETIC credit-card fraud dataset with the same schema as the
original ``creditcard.csv``:

    Time, V1, V2, ..., V28, Amount, Class

.. warning::
    This dataset is SYNTHETIC. It is for testing and demoing the application
    mechanics only. It must NOT be used to validate or reproduce the original
    research results (precision 0.8077, recall 0.8571, ROC-AUC 0.9704), which
    require the genuine Kaggle ``creditcard.csv`` (mlg-ulb/creditcardfraud).
    The original research model is calibrated for that dataset; on synthetic
    data its predictions are genuine but not calibrated and the evaluation
    will not match the documented results.

The dataset is intentionally imbalanced (~0.17% fraud) and contains learnable
signal so the full Autoencoder → Reconstruction_error → XGBoost pipeline can be
exercised end-to-end.

Usage:
    python scripts/generate_sample_dataset.py [n_rows] [output_path]
"""

from __future__ import annotations

import sys
from pathlib import Path

import numpy as np
import pandas as pd

RANDOM_STATE = 42


def generate(n_rows: int = 60000, fraud_rate: float = 0.0017) -> pd.DataFrame:
    rng = np.random.default_rng(RANDOM_STATE)

    n_fraud = max(int(n_rows * fraud_rate), 50)
    n_legit = n_rows - n_fraud

    # Legitimate transactions: multivariate normal feature structure.
    n_features = 30  # V1..V28 + Amount + Time
    cov = np.eye(n_features) * 1.0
    mean_legit = np.zeros(n_features)
    legit = rng.multivariate_normal(mean_legit, cov, size=n_legit)

    # Fraud transactions: shifted means + larger amount + different time.
    mean_fraud = np.zeros(n_features)
    mean_fraud[:28] = np.linspace(-0.8, 0.8, 28) * 0.6
    mean_fraud[28] = 2.5   # Amount (scaled-ish, larger)
    mean_fraud[29] = 1.5   # Time
    fraud = rng.multivariate_normal(mean_fraud, cov, size=n_fraud)

    # Build a DataFrame with the canonical column names.
    v_cols = [f"V{i}" for i in range(1, 29)]

    def to_frame(arr):
        df = pd.DataFrame(arr, columns=v_cols + ["Amount", "Time"])
        # Make Amount positive and Time in seconds.
        df["Amount"] = np.round(np.abs(df["Amount"]) * 50 + 10, 2)
        df["Time"] = np.round(np.abs(df["Time"]) * 100000 + 100, 2)
        return df

    legit_df = to_frame(legit)
    fraud_df = to_frame(fraud)

    dataframe = pd.concat([legit_df, fraud_df], ignore_index=True)
    dataframe["Class"] = [0] * n_legit + [1] * n_fraud

    # Shuffle rows.
    dataframe = dataframe.sample(frac=1.0, random_state=RANDOM_STATE).reset_index(drop=True)

    # Canonical column order.
    columns = ["Time"] + v_cols + ["Amount", "Class"]
    dataframe = dataframe[columns]
    return dataframe


def main():
    n_rows = int(sys.argv[1]) if len(sys.argv) > 1 else 60000
    out = Path(sys.argv[2]) if len(sys.argv) > 2 else Path("data/raw/creditcard.csv")
    out.parent.mkdir(parents=True, exist_ok=True)
    df = generate(n_rows=n_rows)
    df.to_csv(out, index=False)
    fraud = int(df["Class"].sum())
    print(f"Generated {len(df):,} rows ({fraud} fraud, "
          f"{fraud / len(df):.4%}) → {out}")


if __name__ == "__main__":
    main()
