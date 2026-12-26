"""
hybrid.py

Creates the hybrid feature matrix by appending the Autoencoder
``Reconstruction_error`` as the **final** feature column.

The resulting feature structure is:

    Time, V1, V2, ..., V28, Amount, Reconstruction_error

i.e. all original feature columns in their original order, followed by the new
reconstruction-error column. This ordering is preserved consistently between
training, evaluation and prediction.
"""

from __future__ import annotations

import numpy as np
import pandas as pd

from app.config import RECONSTRUCTION_ERROR_COLUMN


def append_reconstruction_error(
    X: pd.DataFrame,
    reconstruction_error: np.ndarray,
) -> pd.DataFrame:
    """
    Append the reconstruction error as a new final column to a feature frame.

    Parameters
    ----------
    X : pandas.DataFrame
        Base feature frame (Time, V1..V28, Amount) in canonical order.
    reconstruction_error : numpy.ndarray
        One reconstruction-error value per row.

    Returns
    -------
    pandas.DataFrame
        A new frame with ``Reconstruction_error`` appended as the last column.
        The original columns and their order are preserved untouched.
    """

    if len(reconstruction_error) != len(X):
        raise ValueError(
            f"Reconstruction error length ({len(reconstruction_error)}) "
            f"does not match number of rows ({len(X)})."
        )

    hybrid = X.copy()
    hybrid[RECONSTRUCTION_ERROR_COLUMN] = np.asarray(
        reconstruction_error, dtype=float
    )
    return hybrid


def build_feature_matrix(
    X: pd.DataFrame,
    reconstruction_error: np.ndarray,
) -> np.ndarray:
    """
    Return the augmented numeric feature matrix (base features + recon error).

    This is the exact matrix consumed by XGBoost.
    """

    hybrid = append_reconstruction_error(X, reconstruction_error)
    return hybrid.to_numpy(dtype=float)


def hybrid_feature_names(base_columns=None) -> list:
    """Return the full ordered list of hybrid feature names."""

    base = list(base_columns) if base_columns is not None else None
    if base is None:
        from app.config import BASE_FEATURES
        base = list(BASE_FEATURES)
    return base + [RECONSTRUCTION_ERROR_COLUMN]
