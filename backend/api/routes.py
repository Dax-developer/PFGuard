"""FastAPI endpoints for PFGuard upload, compliance analysis, and Bedrock HR email."""

from pathlib import Path
from typing import Any
import uuid

from fastapi import APIRouter, File, HTTPException, UploadFile
from pydantic import BaseModel, Field

from backend.parser.pdf_parser import (
    InvalidPassbookError,
    ScannedPDFError,
    parse_passbook_pdf,
)
from backend.rules.engine import evaluate_all_rules
from backend.services.bedrock_service import generate_hr_email
from backend.services.dynamodb_service import save_masked_audit
from backend.services.pii_masker import build_masked_profile
from backend.services.s3_service import (
    create_presigned_upload,
    read_pdf_bytes,
    upload_pdf_bytes,
)

router = APIRouter()

SAMPLE_MAP = {
    "clean": "01_clean_passbook.pdf",
    "eps_trap": "02_eps_trap.pdf",
    "overlap_doe": "03_overlap_missing_doe.pdf",
    "kyc_tds": "04_kyc_tds_unmerged.pdf",
    "critical": "05_critical_all_fail.pdf",
}
SAMPLES_DIR = Path(__file__).resolve().parents[2] / "sample_pdfs"


class UploadUrlRequest(BaseModel):
    filename: str = "passbook.pdf"


class AnalyzeRequest(BaseModel):
    s3_key: str


class SampleAnalyzeRequest(BaseModel):
    sample_name: str = Field(..., description="One of: clean, eps_trap, overlap_doe, kyc_tds, critical")


class FailedRuleItem(BaseModel):
    rule_id: str
    reason: str


class GenerateEmailRequest(BaseModel):
    audit_id: str = ""
    masked_name: str = "Member"
    failed_rules: list[FailedRuleItem] = Field(default_factory=list)


def _run_audit_pipeline(pdf_bytes: bytes, source_key: str) -> dict[str, Any]:
    """Parse PDF bytes, run 6 compliance rules, mask PII, and persist audit to DynamoDB."""
    try:
        profile = parse_passbook_pdf(pdf_bytes)
    except ScannedPDFError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    except InvalidPassbookError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    evaluation = evaluate_all_rules(profile)
    masked_profile = build_masked_profile(profile)
    audit_id = f"aud_{uuid.uuid4().hex[:8]}"

    response = {
        "audit_id": audit_id,
        "s3_key": source_key,
        "risk_score": evaluation["risk_score"],
        "risk_level": evaluation["risk_level"],
        "masked_profile": masked_profile,
        "summary": evaluation["summary"],
        "rules": evaluation["rules"],
    }
    save_masked_audit(response)
    return response


@router.get("/health")
def health_check() -> dict[str, str]:
    """Simple liveness probe."""
    return {"status": "ok"}


@router.post("/upload-url")
def get_upload_url(payload: UploadUrlRequest) -> dict[str, str]:
    """Return a pre-signed S3 PUT URL for direct browser PDF upload."""
    if not payload.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")
    return create_presigned_upload(payload.filename)


@router.post("/analyze")
def analyze_from_s3(payload: AnalyzeRequest) -> dict[str, Any]:
    """Fetch uploaded PDF from S3 and execute the 6-rule compliance engine."""
    try:
        pdf_bytes = read_pdf_bytes(payload.s3_key)
    except Exception as exc:
        raise HTTPException(status_code=404, detail=f"Could not read S3 object: {exc}") from exc
    return _run_audit_pipeline(pdf_bytes, payload.s3_key)


@router.post("/analyze-upload")
async def analyze_direct_upload(file: UploadFile = File(...)) -> dict[str, Any]:
    """Accept direct PDF upload (useful for local Swagger testing), store in S3, and analyze."""
    if not (file.filename or "").lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")
    pdf_bytes = await file.read()
    if len(pdf_bytes) > 5 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="PDF file size exceeds 5 MB limit.")

    s3_key = f"uploads/{uuid.uuid4().hex[:12]}-{file.filename}"
    try:
        upload_pdf_bytes(pdf_bytes, s3_key)
    except Exception:
        s3_key = f"local/{file.filename}"

    return _run_audit_pipeline(pdf_bytes, s3_key)


@router.post("/analyze-sample")
def analyze_sample_pdf(payload: SampleAnalyzeRequest) -> dict[str, Any]:
    """Load a synthetic sample PDF, upload it to S3 for live cloud proof, and analyze it."""
    filename = SAMPLE_MAP.get(payload.sample_name)
    if not filename:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid sample_name. Choose from: {', '.join(SAMPLE_MAP.keys())}",
        )
    sample_path = SAMPLES_DIR / filename
    if not sample_path.exists():
        raise HTTPException(status_code=404, detail=f"Sample PDF missing: {filename}")

    pdf_bytes = sample_path.read_bytes()
    s3_key = f"uploads/sample-{uuid.uuid4().hex[:8]}-{filename}"
    try:
        upload_pdf_bytes(pdf_bytes, s3_key)
    except Exception:
        s3_key = f"sample/{filename}"

    return _run_audit_pipeline(pdf_bytes, s3_key)


@router.post("/generate-email")
def create_hr_email(payload: GenerateEmailRequest) -> dict[str, Any]:
    """Generate an HR escalation email draft using Amazon Bedrock (or fallback)."""
    rules_dicts = [item.model_dump() for item in payload.failed_rules]
    return generate_hr_email(payload.masked_name, rules_dicts)
