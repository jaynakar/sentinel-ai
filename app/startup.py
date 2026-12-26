"""
startup.py

Application startup hook.

Loads the **original research model** (the primary, default model built from the
original trained Autoencoder + XGBoost artifacts) and, if present, any persisted
experimental pipeline. The research model is always loaded because the original
trained artifacts ship with the repository.
"""

from __future__ import annotations

from app.state import app_state


def initialize() -> None:
    """Initialise application state and restore persisted models."""

    print()
    print("=" * 56)
    print("  Sentinel AI — Hybrid Fraud Detection API")
    print("=" * 56)

    # --- Original research model (primary/default) ----------------------
    try:
        app_state.ensure_research_model_loaded()
        rm = app_state.research_model
        if rm.is_loaded:
            print(
                f"  ✓ Original research model loaded "
                f"(Autoencoder + XGBoost, {rm.feature_count()} features, "
                f"threshold={rm.threshold:.2f})."
            )
        else:
            print(
                f"  ! Original research model failed to load: {rm.load_error}. "
                f"Inference will be unavailable until artifacts are restored."
            )
    except Exception as exc:  # noqa: BLE001
        print(f"  ! Research model load skipped: {exc}")

    # --- Experimental (newly-trained) pipeline --------------------------
    try:
        app_state.ensure_pipeline_loaded()
        if app_state.pipeline.is_trained:
            info = app_state.pipeline.artifacts.training_info
            print(
                f"  ✓ Experimental pipeline restored "
                f"(threshold={app_state.pipeline.artifacts.threshold:.3f}, "
                f"train_rows={info.get('train_rows')}). "
                f"(Optional — original research model remains the default.)"
            )
        else:
            print("  · No experimental pipeline persisted. Optional.")
    except Exception as exc:  # noqa: BLE001
        print(f"  ! Experimental pipeline restore skipped: {exc}")

    print("  ✓ Application ready.")
    print()
