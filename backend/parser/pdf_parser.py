"""Extract structured EPFO member profile and service history from passbook PDFs."""

from datetime import date, datetime
import io
from pathlib import Path
import re
from typing import Any

import pdfplumber


class ScannedPDFError(ValueError):
    """Raised when a PDF contains no extractable text (likely a scanned image)."""


class InvalidPassbookError(ValueError):
    """Raised when a PDF cannot be parsed as a valid EPFO passbook."""


def parse_date_str(value: str | None) -> date | None:
    """Parse common EPFO date formats into a date object, or None for Present/MISSING."""
    if not value:
        return None
    cleaned = value.strip()
    if cleaned.upper() in {"PRESENT", "MISSING", "NA", "N/A", "-", ""}:
        return None
    for fmt in ("%Y-%m-%d", "%d-%m-%Y", "%d/%m/%Y", "%Y/%m/%d"):
        try:
            return datetime.strptime(cleaned, fmt).date()
        except ValueError:
            continue
    return None


def _extract_field(text: str, label: str, default: str = "") -> str:
    pattern = rf"^{re.escape(label)}\s*:\s*(.+)$"
    match = re.search(pattern, text, flags=re.MULTILINE | re.IGNORECASE)
    return match.group(1).strip() if match else default


def _extract_number(text: str, label: str, default: float = 0.0) -> float:
    raw = _extract_field(text, label, "")
    if not raw:
        return default
    cleaned = re.sub(r"[^\d.]", "", raw)
    return float(cleaned) if cleaned else default


def _extract_employments(pages: list[Any], full_text: str) -> list[dict[str, Any]]:
    employments: list[dict[str, Any]] = []
    for page in pages:
        for table in page.extract_tables() or []:
            for row in table:
                if not row or len(row) < 4:
                    continue
                member_id = (row[0] or "").strip()
                company = (row[1] or "").strip()
                doj_raw = (row[2] or "").strip()
                doe_raw = (row[3] or "").strip()
                if member_id.lower() == "member id" or not member_id:
                    continue
                employments.append(
                    {
                        "member_id": member_id,
                        "company": company,
                        "doj": doj_raw,
                        "doe": None if doe_raw.upper() in {"MISSING", "NA", "N/A", ""} else doe_raw,
                    }
                )

    if employments:
        return employments

    # Fallback regex if PDF table borders are absent
    row_pattern = re.compile(
        r"([A-Z]{5}\d{10,15})\s+(.+?)\s+(\d{4}-\d{2}-\d{2}|\d{2}[/-]\d{2}[/-]\d{4})\s+(Present|MISSING|\d{4}-\d{2}-\d{2}|\d{2}[/-]\d{2}[/-]\d{4})",
        flags=re.IGNORECASE,
    )
    for m in row_pattern.finditer(full_text):
        doe_val = m.group(4).strip()
        employments.append(
            {
                "member_id": m.group(1).strip(),
                "company": m.group(2).strip(),
                "doj": m.group(3).strip(),
                "doe": None if doe_val.upper() in {"MISSING", "NA", "N/A"} else doe_val,
            }
        )
    return employments


def parse_passbook_pdf(source: bytes | str | Path) -> dict[str, Any]:
    """Parse an EPFO passbook PDF from bytes or path into a normalized profile dictionary."""
    file_obj: Any = io.BytesIO(source) if isinstance(source, (bytes, bytearray)) else Path(source)

    try:
        with pdfplumber.open(file_obj) as pdf:
            pages = pdf.pages
            full_text = "\n".join((p.extract_text() or "") for p in pages).strip()
            if not full_text:
                raise ScannedPDFError(
                    "No extractable text found in PDF. Scanned/image PDFs are not supported yet."
                )

            employments = _extract_employments(pages, full_text)
    except ScannedPDFError:
        raise
    except Exception as exc:
        raise InvalidPassbookError(f"Failed to read PDF: {exc}") from exc

    uan = _extract_field(full_text, "UAN")
    if not uan and not employments:
        raise InvalidPassbookError("PDF does not appear to be a valid EPFO passbook.")

    uan_name = _extract_field(full_text, "UAN Name") or _extract_field(full_text, "Name")
    uan_dob = _extract_field(full_text, "UAN DOB") or _extract_field(full_text, "DOB")
    aadhaar_name = _extract_field(full_text, "Aadhaar Name") or uan_name
    aadhaar_dob = _extract_field(full_text, "Aadhaar DOB") or uan_dob

    doj_dates = [d for d in (parse_date_str(e.get("doj")) for e in employments) if d is not None]
    first_doj = min(doj_dates).isoformat() if doj_dates else None

    return {
        "uan": uan,
        "name": uan_name,
        "dob": uan_dob,
        "aadhaar_name": aadhaar_name,
        "aadhaar_dob": aadhaar_dob,
        "basic_wage": _extract_number(full_text, "Basic Wage (INR)"),
        "eps_contrib": _extract_number(full_text, "EPS Contribution (INR)"),
        "total_balance": _extract_number(full_text, "Total EPF Balance (INR)"),
        "total_service_years": _extract_number(full_text, "Total Service Years"),
        "untransferred_member_ids": int(
            _extract_number(full_text, "Untransferred Member IDs", default=max(len(employments), 1))
        ),
        "employments": employments,
        "employment_count": len(employments),
        "first_doj": first_doj,
    }
