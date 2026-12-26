"""
startup.py

Application startup hook.

Loads a persisted pipeline from disk (if artifacts exist) so the API is ready
to serve predictions immediately after startup.
"""

from __future__ import annotations

from app.state import app_state


def initialize() -> None:
    """Initialise application state and restore any persisted pipeline."""

    print()
    print("=" * 56)
    print("  Sentinel AI — Hybrid Fraud Detection API")
    print("=" * 56)

    try:
        app_state.ensure_pipeline_loaded()
        if app_state.pipeline.is_trained:
            info = app_state.pipeline.artifacts.training_info
            print(
                f"  ✓ Restored trained pipeline "
                f"(threshold={app_state.pipeline.artifacts.threshold:.3f}, "
                f"train_rows={info.get('train_rows')})."
            )
        else:
            print("  · No persisted pipeline found. Train a model to enable predictions.")
    except Exception as exc:  # noqa: BLE001
        print(f"  ! Pipeline restore skipped: {exc}")

    print("  ✓ Application ready.")
    print()
