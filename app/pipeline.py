"""
pipeline.py

The Sentinel AI hybrid fraud-detection pipeline.

Orchestrates the full methodology:

    Credit Card Dataset
        → Preprocessing (scale, leak-free split)
        → Autoencoder (trained on legitimate transactions only)
        → Reconstruction Error feature
        → XGBoost (trained on the augmented feature matrix)
        → Evaluation metrics

The pipeline is persisted (scaler + autoencoder + XGBoost + metadata) so the
exact same preprocessing, autoencoder and model are reused for evaluation,
prediction and historical analysis.
"""

from __future__ import annotations

import json
import time
from dataclasses import dataclass, field
from pathlib import Path
from typing import Callable, Optional

import numpy as np
import pandas as pd

from app.config import (
    BASE_FEATURES,
    TARGET_COLUMN,
    RECONSTRUCTION_ERROR_COLUMN,
    DEFAULT_THRESHOLD,
    AUTOENCODER_MODEL_PATH,
    SCALER_PATH,
    XGBOOST_MODEL_PATH,
    PIPELINE_META_PATH,
    MODEL_NAME,
    MODEL_VERSION,
    RANDOM_STATE,
    TEST_SIZE,
    RUNS_DIR,
)
from app.dataset import (
    normalize_columns,
    split_features_target,
    validate_dataset,
)
from app.preprocessing import Preprocessor, make_train_test_split, clean_dataframe
from app.autoencoder import (
    build_autoencoder,
    train_autoencoder,
    reconstruct,
    reconstruction_error,
    save_autoencoder,
    load_autoencoder,
    autoencoder_summary,
)
from app.hybrid import (
    append_reconstruction_error,
    build_feature_matrix,
    hybrid_feature_names,
)
from app.predictor import (
    create_predictor,
    train_predictor,
    save_predictor,
    load_predictor,
    predict_probability,
    predict_class,
)
from app.metrics import compute_metrics, threshold_sweep, curve_points, best_threshold
from app.explainability import feature_importance


ProgressCallback = Optional[Callable[[str, float, str], None]]


@dataclass
class PipelineArtifacts:
    """Container for all persisted model artifacts."""

    preprocessor: Preprocessor
    autoencoder: object
    predictor: object
    feature_names: list
    threshold: float
    metrics: dict
    autoencoder_info: dict
    training_info: dict
    curves: dict = field(default_factory=dict)
    threshold_sweep: list = field(default_factory=list)
    feature_importance: list = field(default_factory=list)
    base_features: list = field(default_factory=lambda: list(BASE_FEATURES))


class SentinelPipeline:
    """
    End-to-end hybrid fraud-detection pipeline.

    The pipeline is stateful: after :meth:`fit` it holds the trained
    preprocessor, autoencoder and XGBoost model, ready for evaluation and
    prediction using the identical transformations.
    """

    # ------------------------------------------------------------------
    # Fitting (training)
    # ------------------------------------------------------------------

    def fit(
        self,
        dataframe: pd.DataFrame,
        progress: ProgressCallback = None,
        save: bool = True,
    ) -> dict:
        """
        Run the complete training workflow on a labelled dataset.

        Parameters
        ----------
        dataframe : pandas.DataFrame
            Raw dataset (original creditcard.csv schema).
        progress : callable, optional
            ``progress(phase, percent, message)`` for live reporting.
        save : bool
            Whether to persist artifacts to disk.

        Returns
        -------
        dict
            Full training result including metrics, curves, feature
            importance and processed-dataset metadata.
        """

        def report(phase, pct, msg):
            if progress is not None:
                progress(phase, pct, msg)

        started = time.time()

        # --- 1. Validate ---------------------------------------------------
        report("validate", 2, "Validating dataset schema...")
        report_obj = validate_dataset(dataframe)
        if not report_obj.valid:
            raise ValueError("; ".join(report_obj.errors))

        # --- 2. Clean + separate features/target ---------------------------
        report("preprocess", 10, "Cleaning data and separating features/target...")
        df = normalize_columns(dataframe)
        df = clean_dataframe(df)

        if report_obj.has_target:
            X_raw, y_raw = split_features_target(df)
            y_raw = y_raw.astype(int)
            # Drop rows where the target could not be parsed.
            valid_mask = y_raw.notna()
            X_raw = X_raw[valid_mask]
            y_raw = y_raw[valid_mask].astype(int)
        else:
            # No labels: training is not possible in supervised mode.
            raise ValueError(
                "Training requires the 'Class' target column. "
                "Upload a labelled dataset or use the prediction workflow."
            )

        # --- 3. Train / test split (no leakage) ---------------------------
        report("preprocess", 18, "Splitting into train and test sets...")
        X_train, X_test, y_train, y_test = make_train_test_split(
            X_raw, y_raw, test_size=TEST_SIZE, random_state=RANDOM_STATE
        )

        # --- 4. Fit preprocessor on TRAIN only ---------------------------
        report("preprocess", 24, "Fitting feature scaler on training data...")
        preprocessor = Preprocessor(feature_columns=list(BASE_FEATURES))
        preprocessor.fit(X_train)

        X_train_scaled = preprocessor.transform(X_train)
        X_test_scaled = preprocessor.transform(X_test)

        # --- 5. Train Autoencoder on LEGITIMATE training transactions -----
        report("autoencoder", 34, "Training Autoencoder on legitimate transactions...")
        legit_mask = y_train.values == 0
        X_legit = X_train_scaled[legit_mask]

        autoencoder = build_autoencoder(
            input_dim=preprocessor.n_features,
        )
        train_autoencoder(autoencoder, X_legit)
        report("autoencoder", 62, "Autoencoder training complete.")

        ae_info = autoencoder_summary(autoencoder)

        # --- 6. Generate reconstruction errors ----------------------------
        report("reconstruction", 68, "Generating reconstruction error feature...")
        X_train_recon = reconstruct(autoencoder, X_train_scaled)
        X_test_recon = reconstruct(autoencoder, X_test_scaled)

        train_recon_err = reconstruction_error(X_train_scaled, X_train_recon)
        test_recon_err = reconstruction_error(X_test_scaled, X_test_recon)

        # --- 7. Append Reconstruction_error (final feature column) --------
        X_train_hybrid_df = append_reconstruction_error(X_train, train_recon_err)
        X_test_hybrid_df = append_reconstruction_error(X_test, test_recon_err)

        X_train_hybrid = build_feature_matrix(X_train, train_recon_err)
        X_test_hybrid = build_feature_matrix(X_test, test_recon_err)

        feature_names = hybrid_feature_names(list(BASE_FEATURES))
        report("reconstruction", 76, "Reconstruction error feature appended.")

        # --- 8. Train XGBoost on the augmented matrix --------------------
        report("xgboost", 80, "Training XGBoost on augmented feature matrix...")
        predictor = create_predictor()
        train_predictor(predictor, X_train_hybrid, y_train.values)
        report("xgboost", 90, "XGBoost training complete.")

        # --- 9. Evaluate ---------------------------------------------------
        report("evaluate", 92, "Evaluating model on held-out test data...")
        y_test_pred_prob = predict_probability(predictor, X_test_hybrid)
        y_test_pred = predict_class(y_test_pred_prob, DEFAULT_THRESHOLD)

        metrics = compute_metrics(y_test.values, y_test_pred, y_test_pred_prob)
        curves = curve_points(y_test.values, y_test_pred_prob)
        sweep = threshold_sweep(y_test.values, y_test_pred_prob)
        best_t, best_f1 = best_threshold(y_test.values, y_test_pred_prob)

        # Use the best-F1 threshold as the active default (clamped to a
        # sensible range to avoid degenerate thresholds on small samples).
        chosen_threshold = float(min(max(best_t, 0.05), 0.95))

        feature_imp = feature_importance(
            predictor, feature_names, X_test_hybrid[: min(500, len(X_test_hybrid))]
        )

        # --- 10. Persist processed dataset --------------------------------
        processed_full = X_train_hybrid_df.copy()
        processed_full[TARGET_COLUMN] = y_train.values
        processed_path = RUNS_DIR / f"processed_dataset_{int(time.time())}.csv"
        processed_full.to_csv(processed_path, index=False)

        training_info = {
            "model_name": MODEL_NAME,
            "model_version": MODEL_VERSION,
            "random_state": RANDOM_STATE,
            "test_size": TEST_SIZE,
            "train_rows": int(len(X_train)),
            "test_rows": int(len(X_test)),
            "legit_train_rows": int(legit_mask.sum()),
            "fraud_train_rows": int((y_train.values == 1).sum()),
            "base_feature_count": preprocessor.n_features,
            "hybrid_feature_count": len(feature_names),
            "feature_names": feature_names,
            "chosen_threshold": chosen_threshold,
            "default_threshold": DEFAULT_THRESHOLD,
            "best_f1_threshold": float(best_t),
            "best_f1": float(best_f1),
            "elapsed_seconds": round(time.time() - started, 2),
            "processed_dataset_path": str(processed_path),
            "curves": curves,
            "threshold_sweep": sweep,
            "feature_importance": feature_imp,
        }

        artifacts = PipelineArtifacts(
            preprocessor=preprocessor,
            autoencoder=autoencoder,
            predictor=predictor,
            feature_names=feature_names,
            threshold=chosen_threshold,
            metrics=metrics,
            autoencoder_info=ae_info,
            training_info=training_info,
            curves=curves,
            threshold_sweep=sweep,
            feature_importance=feature_imp,
        )

        if save:
            self._persist(artifacts)

        self.artifacts = artifacts

        report("complete", 100, "Training complete.")

        return {
            "status": "success",
            "metrics": metrics,
            "curves": curves,
            "threshold_sweep": sweep,
            "chosen_threshold": chosen_threshold,
            "feature_importance": feature_imp,
            "autoencoder": ae_info,
            "training_info": training_info,
            "processed_dataset": {
                "path": str(processed_path),
                "filename": processed_path.name,
                "rows": int(len(processed_full)),
                "columns": list(processed_full.columns),
                "feature_columns": feature_names,
                "has_reconstruction_error": RECONSTRUCTION_ERROR_COLUMN
                in processed_full.columns,
            },
            "validation": report_obj.to_dict(),
        }

    # ------------------------------------------------------------------
    # Prediction
    # ------------------------------------------------------------------

    def predict(
        self,
        dataframe: pd.DataFrame,
        threshold: Optional[float] = None,
    ) -> dict:
        """
        Run prediction using the trained pipeline.

        Works with or without a ``Class`` column. The exact same preprocessing
        and autoencoder are applied; reconstruction errors are regenerated
        from the trained autoencoder.
        """

        if not hasattr(self, "artifacts") or self.artifacts is None:
            raise RuntimeError(
                "No trained pipeline available. Train a model first."
            )

        artifacts = self.artifacts
        threshold = threshold if threshold is not None else artifacts.threshold

        df = normalize_columns(dataframe)
        df = clean_dataframe(df)
        X_raw, _ = split_features_target(df)

        # Ensure the required base feature columns exist.
        missing = [c for c in BASE_FEATURES if c not in X_raw.columns]
        if missing:
            raise ValueError("Missing feature columns: " + ", ".join(missing))

        X_scaled = artifacts.preprocessor.transform(X_raw)
        X_recon = reconstruct(artifacts.autoencoder, X_scaled)
        recon_err = reconstruction_error(X_scaled, X_recon)

        X_hybrid = build_feature_matrix(X_raw, recon_err)
        probabilities = predict_probability(artifacts.predictor, X_hybrid)
        predictions = predict_class(probabilities, threshold)

        return {
            "probabilities": probabilities,
            "predictions": predictions,
            "reconstruction_errors": recon_err,
            "threshold": threshold,
            "feature_names": artifacts.feature_names,
        }

    # ------------------------------------------------------------------
    # Persistence
    # ------------------------------------------------------------------

    def _persist(self, artifacts: PipelineArtifacts) -> None:
        artifacts.preprocessor.save(SCALER_PATH)
        save_autoencoder(artifacts.autoencoder, AUTOENCODER_MODEL_PATH)
        save_predictor(artifacts.predictor, XGBOOST_MODEL_PATH)

        meta = {
            "model_name": MODEL_NAME,
            "model_version": MODEL_VERSION,
            "feature_names": artifacts.feature_names,
            "base_features": artifacts.base_features,
            "threshold": artifacts.threshold,
            "metrics": artifacts.metrics,
            "autoencoder": artifacts.autoencoder_info,
            "training_info": artifacts.training_info,
            "curves": artifacts.curves,
            "threshold_sweep": artifacts.threshold_sweep,
            "feature_importance": artifacts.feature_importance,
        }
        with open(PIPELINE_META_PATH, "w") as fh:
            json.dump(meta, fh, indent=2)

    def load(self) -> "SentinelPipeline":
        """Load a persisted pipeline from disk into this instance."""

        preprocessor = Preprocessor.load(SCALER_PATH)
        autoencoder = load_autoencoder(AUTOENCODER_MODEL_PATH)
        predictor = load_predictor(XGBOOST_MODEL_PATH)

        meta = {}
        if PIPELINE_META_PATH.exists():
            with open(PIPELINE_META_PATH) as fh:
                meta = json.load(fh)

        self.artifacts = PipelineArtifacts(
            preprocessor=preprocessor,
            autoencoder=autoencoder,
            predictor=predictor,
            feature_names=meta.get("feature_names", hybrid_feature_names()),
            threshold=meta.get("threshold", DEFAULT_THRESHOLD),
            metrics=meta.get("metrics", {}),
            autoencoder_info=meta.get("autoencoder", {}),
            training_info=meta.get("training_info", {}),
            curves=meta.get("curves", {}),
            threshold_sweep=meta.get("threshold_sweep", []),
            feature_importance=meta.get("feature_importance", []),
            base_features=meta.get("base_features", list(BASE_FEATURES)),
        )
        return self

    @property
    def is_trained(self) -> bool:
        return getattr(self, "artifacts", None) is not None

    def status(self) -> dict:
        """Return a serializable status summary of the current pipeline."""

        if not self.is_trained:
            return {
                "trained": False,
                "model": MODEL_NAME,
                "version": MODEL_VERSION,
            }
        a = self.artifacts
        return {
            "trained": True,
            "model": MODEL_NAME,
            "version": MODEL_VERSION,
            "threshold": a.threshold,
            "feature_count": len(a.feature_names),
            "base_feature_count": len(a.base_features),
            "autoencoder": a.autoencoder_info,
            "metrics": a.metrics,
            "training_info": a.training_info,
        }
