"""Unit tests for the pdfplumber passbook parser."""

from pathlib import Path
from fpdf import FPDF
import pytest

from backend.parser.pdf_parser import ScannedPDFError, parse_passbook_pdf

SAMPLES_DIR = Path(__file__).resolve().parents[1] / "sample_pdfs"


def test_parse_all_five_synthetic_pdfs() -> None:
    expected_uans = {
        "01_clean_passbook.pdf": "100987654321",
        "02_eps_trap.pdf": "100912345678",
        "03_overlap_missing_doe.pdf": "100955556666",
        "04_kyc_tds_unmerged.pdf": "100944443333",
        "05_critical_all_fail.pdf": "100999998888",
    }
    for filename, uan in expected_uans.items():
        profile = parse_passbook_pdf(SAMPLES_DIR / filename)
        assert profile["uan"] == uan
        assert profile["employment_count"] >= 1
        assert profile["first_doj"] is not None


def test_scanned_empty_pdf_raises_error() -> None:
    pdf = FPDF()
    pdf.add_page()
    raw = bytes(pdf.output())
    with pytest.raises(ScannedPDFError):
        parse_passbook_pdf(raw)
