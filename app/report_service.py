"""
report_service.py

Service responsible for generating fraud investigation reports and managing
the reports output directory.
"""

from __future__ import annotations

from pathlib import Path

from app.report_generator import generate_pdf_report
from app.config import REPORTS_DIR


REPORTS_DIRECTORY = Path(REPORTS_DIR)
REPORTS_DIRECTORY.mkdir(parents=True, exist_ok=True)


def create_report_path() -> Path:
    """Create a timestamped report output path."""

    from datetime import datetime

    stamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    return REPORTS_DIRECTORY / f"investigation_report_{stamp}.pdf"


def generate_investigation_report(
    summary: dict,
    flagged_transactions: list,
    metrics: dict,
    training_info: dict,
) -> Path:
    """Generate an investigation report and return its path."""

    output_path = create_report_path()
    generate_pdf_report(
        summary, flagged_transactions, metrics, training_info, output_path
    )
    return output_path


def latest_report_path() -> Path | None:
    """Return the most recent report path, or None if none exist."""

    if not REPORTS_DIRECTORY.exists():
        return None
    reports = sorted(
        REPORTS_DIRECTORY.glob("investigation_report_*.pdf"),
        key=lambda p: p.stat().st_mtime,
        reverse=True,
    )
    return reports[0] if reports else None
