"""
report_generator.py

Generate a professional fraud-investigation PDF report using ReportLab.

The report includes real model metrics, the hybrid methodology description,
the reconstruction-error contribution and per-case investigation details.
"""

from __future__ import annotations

from datetime import datetime

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import inch
from reportlab.platypus import (
    HRFlowable,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet

from app.config import MODEL_NAME, MODEL_VERSION


# Palette
PRIMARY = colors.HexColor("#0b1220")
ACCENT = colors.HexColor("#22d3ee")
SUCCESS = colors.HexColor("#34d399")
DANGER = colors.HexColor("#f87171")
WARN = colors.HexColor("#fbbf24")
MUTED = colors.HexColor("#64748b")
LIGHT = colors.HexColor("#f1f5f9")
BORDER = colors.HexColor("#cbd5e1")


def _risk_theme(risk_level: str) -> dict:
    if risk_level in ("Critical", "High"):
        return {"text": "#f87171", "bg": "#fef2f2"}
    if risk_level == "Moderate":
        return {"text": "#fbbf24", "bg": "#fffbeb"}
    return {"text": "#34d399", "bg": "#f0fdf4"}


def _section(styles, text):
    return Paragraph(f'<font color="#22d3ee"><b>{text}</b></font>', styles["SecX"])


def generate_pdf_report(
    summary: dict,
    flagged_transactions: list,
    metrics: dict,
    training_info: dict,
    output_path,
) -> None:
    """Generate the investigation report PDF."""

    doc = SimpleDocTemplate(str(output_path), pagesize=A4,
                            leftMargin=0.7 * inch, rightMargin=0.7 * inch,
                            topMargin=0.7 * inch, bottomMargin=0.7 * inch)
    styles = getSampleStyleSheet()

    styles.add(ParagraphStyle(name="TitleX", parent=styles["Title"], alignment=TA_CENTER,
                              fontName="Helvetica-Bold", fontSize=22, leading=26,
                              textColor=colors.white, spaceAfter=2))
    styles.add(ParagraphStyle(name="SubX", parent=styles["Normal"], alignment=TA_CENTER,
                              fontSize=12, textColor=MUTED, spaceAfter=6))
    styles.add(ParagraphStyle(name="MetaX", parent=styles["Normal"], alignment=TA_CENTER,
                              fontSize=9, textColor=MUTED, spaceAfter=10))
    styles.add(ParagraphStyle(name="SecX", parent=styles["Heading2"], fontSize=14,
                              textColor=colors.HexColor("#0b1220"), spaceBefore=14,
                              spaceAfter=8))
    styles.add(ParagraphStyle(name="BodyX", parent=styles["BodyText"], fontSize=10,
                              leading=15, textColor=colors.HexColor("#1e293b"),
                              spaceAfter=6))

    elements = []

    # --- Header ----------------------------------------------------------
    elements.append(Paragraph("SENTINEL AI", styles["TitleX"]))
    elements.append(Paragraph("Fraud Investigation Report", styles["SubX"]))
    elements.append(HRFlowable(width="100%", thickness=1, color=ACCENT, spaceAfter=8))
    elements.append(Paragraph(
        f"Generated {datetime.now().strftime('%d %B %Y %H:%M')} · {MODEL_NAME} v{MODEL_VERSION}",
        styles["MetaX"]))

    # --- Executive summary ----------------------------------------------
    elements.append(_section(styles, "EXECUTIVE SUMMARY"))
    total = summary.get("total_transactions", 0)
    fraud = summary.get("fraud_detected", 0)
    txt = (
        f"<b>{total}</b> transactions were analysed. "
        f"<b>{fraud}</b> were classified as fraudulent at the decision "
        f"threshold of <b>{summary.get('threshold', 0):.2f}</b>."
    )
    elements.append(Paragraph(txt, styles["BodyX"]))

    # --- Model performance ----------------------------------------------
    if metrics:
        elements.append(_section(styles, "MODEL PERFORMANCE"))
        perf = [
            ["Metric", "Value"],
            ["Precision", f"{metrics.get('precision', 0):.4f}"],
            ["Recall", f"{metrics.get('recall', 0):.4f}"],
            ["F1-Score", f"{metrics.get('f1', 0):.4f}"],
            ["ROC-AUC", f"{metrics.get('roc_auc') or 0:.4f}"],
            ["PR-AUC", f"{metrics.get('pr_auc') or 0:.4f}"],
            ["Accuracy", f"{metrics.get('accuracy', 0):.4f}"],
        ]
        t = Table(perf, colWidths=[150, 130])
        t.setStyle(TableStyle([
            ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
            ("FONTSIZE", (0, 0), (-1, -1), 9),
            ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#0b1220")),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
            ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, LIGHT]),
            ("GRID", (0, 0), (-1, -1), 0.3, BORDER),
            ("TOPPADDING", (0, 0), (-1, -1), 5),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
        ]))
        elements.append(t)
        elements.append(Spacer(1, 6))
        elements.append(Paragraph(
            "Due to extreme class imbalance, precision and recall are the "
            "primary indicators of model quality — not accuracy.",
            styles["BodyX"]))

    # --- Methodology ----------------------------------------------------
    elements.append(_section(styles, "HYBRID DETECTION METHODOLOGY"))
    elements.append(Paragraph(
        "Sentinel AI combines an Autoencoder with XGBoost. The Autoencoder is "
        "trained on legitimate transactions only and learns to reconstruct normal "
        "behaviour. The reconstruction error — the discrepancy between each "
        "transaction and its reconstruction — is appended as a new feature "
        "(<b>Reconstruction_error</b>) and fed to XGBoost alongside the original "
        "features, enabling detection of both known and anomalous fraud patterns.",
        styles["BodyX"]))

    # --- Flagged cases --------------------------------------------------
    elements.append(_section(styles, "FLAGGED TRANSACTIONS"))
    if not flagged_transactions:
        elements.append(Paragraph(
            "No transactions exceeded the decision threshold. No immediate "
            "manual investigation is required.", styles["BodyX"]))
    else:
        for txn in flagged_transactions[:15]:
            theme = _risk_theme(txn.get("risk_level", "Low"))
            elements.append(Paragraph(
                f'<font color="{theme["text"]}"><b>Case #{txn.get("row_number")}</b></font> '
                f'— {txn.get("label")} ({txn.get("risk_level")})',
                styles["BodyX"]))
            rows = [
                ["Fraud probability", f"{txn.get('fraud_probability', 0):.4f}"],
                ["Confidence", f"{txn.get('confidence', 0):.4f}"],
                ["Reconstruction error", f"{txn.get('reconstruction_error', 0):.6f}"],
            ]
            t = Table(rows, colWidths=[150, 130])
            t.setStyle(TableStyle([
                ("FONTNAME", (0, 0), (0, -1), "Helvetica-Bold"),
                ("FONTSIZE", (0, 0), (-1, -1), 9),
                ("TEXTCOLOR", (0, 0), (0, -1), colors.HexColor("#334155")),
                ("TEXTCOLOR", (1, 0), (1, -1), colors.HexColor("#475569")),
                ("LINEBELOW", (0, 0), (-1, -1), 0.3, BORDER),
                ("TOPPADDING", (0, 0), (-1, -1), 4),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
            ]))
            elements.append(t)
            elements.append(Spacer(1, 6))

    elements.append(Spacer(1, 10))
    elements.append(HRFlowable(width="100%", thickness=0.5, color=BORDER))
    elements.append(Paragraph(
        f"Sentinel AI · {MODEL_NAME} v{MODEL_VERSION}", styles["MetaX"]))

    doc.build(elements)
