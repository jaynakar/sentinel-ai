"""
autoencoder.py

A genuine Autoencoder used for anomaly detection.

The autoencoder is trained **only on legitimate (Class == 0) training
transactions**. It learns to reconstruct the normal behaviour of legitimate
transactions. The reconstruction error (mean squared error between the input
and its reconstruction) is then computed for *every* transaction and appended
as a new feature, ``Reconstruction_error``, before being fed to XGBoost.
"""

from __future__ import annotations

import numpy as np

from tensorflow import keras
from tensorflow.keras import layers

from app.config import (
    AUTOENCODER_ENCODING_DIMENSION,
    AUTOENCODER_EPOCHS,
    AUTOENCODER_BATCH_SIZE,
    AUTOENCODER_LEARNING_RATE,
    AUTOENCODER_MODEL_PATH,
    RANDOM_STATE,
)


def build_autoencoder(
    input_dim: int,
    encoding_dim: int = AUTOENCODER_ENCODING_DIMENSION,
) -> keras.Model:
    """
    Build a symmetric dense autoencoder.

    Parameters
    ----------
    input_dim : int
        Number of input features (30 for the base credit-card features).
    encoding_dim : int
        Size of the bottleneck latent representation.

    Returns
    -------
    tensorflow.keras.Model
    """

    # --- Encoder -----------------------------------------------------------
    input_layer = keras.Input(shape=(input_dim,), name="ae_input")
    encoded = layers.Dense(
        input_dim * 2, activation="relu", name="encoder_1"
    )(input_layer)
    encoded = layers.Dense(
        encoding_dim, activation="relu", name="encoder_bottleneck"
    )(encoded)

    # --- Decoder -----------------------------------------------------------
    decoded = layers.Dense(
        input_dim * 2, activation="relu", name="decoder_1"
    )(encoded)
    decoded = layers.Dense(
        input_dim, activation="sigmoid", name="decoder_output"
    )(decoded)

    model = keras.Model(inputs=input_layer, outputs=decoded, name="autoencoder")
    model.compile(
        optimizer=keras.optimizers.Adam(learning_rate=AUTOENCODER_LEARNING_RATE),
        loss="mse",
        metrics=["mae"],
    )
    return model


def train_autoencoder(
    model: keras.Model,
    X_legit: np.ndarray,
    epochs: int = AUTOENCODER_EPOCHS,
    batch_size: int = AUTOENCODER_BATCH_SIZE,
    validation_split: float = 0.1,
    callbacks=None,
) -> keras.callbacks.History:
    """
    Train the autoencoder on legitimate transactions only.

    Parameters
    ----------
    model : keras.Model
    X_legit : numpy.ndarray
        Scaled legitimate training transactions.

    Returns
    -------
    keras.callbacks.History
    """

    if callbacks is None:
        callbacks = [
            keras.callbacks.EarlyStopping(
                monitor="val_loss",
                patience=6,
                restore_best_weights=True,
                verbose=0,
            ),
            keras.callbacks.ReduceLROnPlateau(
                monitor="val_loss",
                factor=0.5,
                patience=3,
                min_lr=1e-5,
                verbose=0,
            ),
        ]

    history = model.fit(
        X_legit,
        X_legit,
        epochs=epochs,
        batch_size=batch_size,
        shuffle=True,
        validation_split=validation_split,
        callbacks=callbacks,
        verbose=0,
    )
    return history


def reconstruct(model: keras.Model, X: np.ndarray) -> np.ndarray:
    """Reconstruct input transactions using the trained autoencoder."""

    return model.predict(X, verbose=0)


def reconstruction_error(X: np.ndarray, X_reconstructed: np.ndarray) -> np.ndarray:
    """
    Compute the per-sample reconstruction error (mean squared error).

    Parameters
    ----------
    X : numpy.ndarray
        Original (scaled) feature matrix.
    X_reconstructed : numpy.ndarray
        Reconstructed feature matrix.

    Returns
    -------
    numpy.ndarray
        One reconstruction-error value per row.
    """

    return np.mean(np.square(X - X_reconstructed), axis=1)


def save_autoencoder(model: keras.Model, path=AUTOENCODER_MODEL_PATH) -> None:
    """Save the autoencoder to disk in the Keras ``.keras`` format."""

    model.save(str(path))


def load_autoencoder(path=AUTOENCODER_MODEL_PATH) -> keras.Model:
    """Load a saved autoencoder."""

    return keras.models.load_model(str(path), compile=False)


def autoencoder_summary(model: keras.Model) -> dict:
    """Return a serializable summary of the autoencoder architecture."""

    total_params = int(np.sum([np.prod(w.shape) for w in model.get_weights()]))
    return {
        "input_dim": int(model.input_shape[1]),
        "encoding_dim": AUTOENCODER_ENCODING_DIMENSION,
        "total_parameters": total_params,
        "layers": [layer.name for layer in model.layers],
    }
