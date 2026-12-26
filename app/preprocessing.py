"""
preprocessing.py

Consistent, leak-free preprocessing for the Sentinel AI pipeline.

A :class:`Preprocessor` wraps a ``StandardScaler`` and the canonical feature
ordering. It is fitted on the *training* split only and reused for evaluation
and prediction so the exact same transformations are applied everywhere.

The ``Class`` target is never included as an input feature.
"""

from __future__ import annotations

import numpy as np
import pandas as pd
import joblib
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler

from app.config import (
    BASE_FEATURES,
    TARGET_COLUMN,
    RECONSTRUCTION_ERROR_COLUMN,
    RANDOM_STATE,
    TEST_SIZE,
    SCALER_PATH,
)


class Preprocessor:
    """
    Feature scaling + ordering wrapper.

    Parameters
    ----------
    feature_columns : list[str]
        Ordered list of base feature columns (Time, V1..V28, Amount).
    """

    def __init__(self, feature_columns=None):
        self.feature_columns = list(
            feature_columns if feature_columns is not None else BASE_FEATURES
        )
        self.scaler = StandardScaler()
        self._fitted = False

    # ------------------------------------------------------------------
    # Fitting / transformation
    # ------------------------------------------------------------------

    def fit(self, X: pd.DataFrame) -> "Preprocessor":
        """Fit the scaler on the training feature matrix."""

        array = self._to_array(X)
        self.scaler.fit(array)
        self._fitted = True
        return self

    def transform(self, X: pd.DataFrame) -> np.ndarray:
        """Transform features using the fitted scaler."""

        if not self._fitted:
            raise RuntimeError("Preprocessor must be fitted before transform.")
        array = self._to_array(X)
        return self.scaler.transform(array)

    def fit_transform(self, X: pd.DataFrame) -> np.ndarray:
        return self.fit(X).transform(X)

    def _to_array(self, X: pd.DataFrame) -> np.ndarray:
        """Select feature columns in canonical order and return a float array."""

        missing = [c for c in self.feature_columns if c not in X.columns]
        if missing:
            raise ValueError(
                "Missing feature columns: " + ", ".join(missing)
            )
        array = X[self.feature_columns].to_numpy(dtype=float)
        if np.isnan(array).any():
            # Replace any residual NaN/inf introduced by bad rows so the
            # downstream models receive finite values.
            array = np.nan_to_num(array, nan=0.0, posinf=0.0, neginf=0.0)
        return array

    # ------------------------------------------------------------------
    # Persistence
    # ------------------------------------------------------------------

    def save(self, path=SCALER_PATH) -> None:
        joblib.dump(self, path)

    @classmethod
    def load(cls, path=SCALER_PATH) -> "Preprocessor":
        obj = joblib.load(path)
        if not isinstance(obj, cls):
            raise TypeError("Loaded object is not a Preprocessor.")
        return obj

    # ------------------------------------------------------------------
    # Introspection
    # ------------------------------------------------------------------

    @property
    def n_features(self) -> int:
        return len(self.feature_columns)

    @property
    def feature_names(self) -> list:
        return list(self.feature_columns)


def make_train_test_split(
    X: pd.DataFrame,
    y,
    test_size: float = TEST_SIZE,
    random_state: int = RANDOM_STATE,
    stratify=True,
):
    """
    Split features and target into train/test sets.

    Stratification is used when a target is available to preserve the (heavily
    imbalanced) fraud/legitimate ratio in both splits.
    """

    strat = y if (stratify and y is not None and len(np.unique(y.dropna())) > 1) else None
    return train_test_split(
        X,
        y,
        test_size=test_size,
        stratify=strat,
        random_state=random_state,
    )


def clean_dataframe(dataframe: pd.DataFrame) -> pd.DataFrame:
    """
    Clean a raw dataframe: drop duplicate rows and drop rows that are entirely
    missing. Target-preserving; does not impute feature values here (the
    Preprocessor handles residual NaNs at array-conversion time).
    """

    df = dataframe.copy()
    before = len(df)
    df = df.drop_duplicates()
    df = df.dropna(how="all")
    after = len(df)
    if before != after:
        # Keep the count available for reporting via a side effect is awkward;
        # callers can compare lengths.
        pass
    return df
