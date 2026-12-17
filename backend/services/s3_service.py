"""Amazon S3 service for pre-signed uploads and reading PDF objects."""

import uuid

import boto3
from botocore.config import Config

from backend.config import settings


def _s3_client():
    return boto3.client(
        "s3",
        region_name=settings.AWS_REGION,
        config=Config(signature_version="s3v4"),
    )


def create_presigned_upload(filename: str = "passbook.pdf", expires_in: int = 300) -> dict[str, str]:
    """Generate a short-lived S3 pre-signed PUT URL for direct browser PDF upload."""
    safe_name = filename.rsplit("/", 1)[-1].rsplit("\\", 1)[-1]
    if not safe_name.lower().endswith(".pdf"):
        safe_name = f"{safe_name}.pdf"
    s3_key = f"uploads/{uuid.uuid4().hex[:12]}-{safe_name}"

    upload_url = _s3_client().generate_presigned_url(
        "put_object",
        Params={
            "Bucket": settings.S3_BUCKET,
            "Key": s3_key,
            "ContentType": "application/pdf",
        },
        ExpiresIn=expires_in,
    )
    return {"upload_url": upload_url, "s3_key": s3_key}


def upload_pdf_bytes(pdf_bytes: bytes, s3_key: str) -> str:
    """Upload raw PDF bytes directly to S3 (used by sample flows) and return the key."""
    _s3_client().put_object(
        Bucket=settings.S3_BUCKET,
        Key=s3_key,
        Body=pdf_bytes,
        ContentType="application/pdf",
    )
    return s3_key


def read_pdf_bytes(s3_key: str) -> bytes:
    """Download PDF bytes from S3 into memory for parsing."""
    response = _s3_client().get_object(Bucket=settings.S3_BUCKET, Key=s3_key)
    return response["Body"].read()
