"""Amazon Bedrock HR escalation email generator with deterministic fallback."""

import logging
from typing import Any

import boto3

from backend.config import settings

logger = logging.getLogger(__name__)


def _build_fallback_email(masked_name: str, failed_rules: list[dict[str, Any]]) -> dict[str, Any]:
    rule_ids = ", ".join(r.get("rule_id", "") for r in failed_rules if r.get("rule_id")) or "Compliance"
    bullets = "\n".join(
        f"- {r.get('rule_id', 'Rule')}: {r.get('reason', 'Requires correction')}"
        for r in failed_rules
    )
    if not bullets:
        bullets = "- General EPFO passbook verification requested."

    body = (
        "Dear HR / Payroll Team,\n\n"
        f"During a pre-claim compliance audit of my EPF passbook (Member: {masked_name}), "
        "the following issue(s) were detected that may cause EPFO claim rejection:\n\n"
        f"{bullets}\n\n"
        "Kindly review and update the relevant EPFO records (Form 3A / Date of Exit / Joint Declaration) "
        "at the earliest so I can proceed with my claim smoothly.\n\n"
        "Thank you,\n"
        f"{masked_name}"
    )
    return {
        "subject": f"Urgent: EPFO Passbook Correction Request ({rule_ids})",
        "body": body,
        "used_bedrock": False,
        "model_id": settings.BEDROCK_MODEL_ID,
    }


def generate_hr_email(
    masked_name: str,
    failed_rules: list[dict[str, Any]],
) -> dict[str, Any]:
    """Generate a concise HR escalation email via Amazon Bedrock, with safe fallback."""
    if not failed_rules:
        return {
            "subject": "EPFO Passbook Compliance Verified",
            "body": f"Dear HR Team,\n\nMy EPF passbook (Member: {masked_name}) passed all compliance checks.",
            "used_bedrock": False,
            "model_id": settings.BEDROCK_MODEL_ID,
        }

    issues_text = "\n".join(
        f"- {r.get('rule_id')}: {r.get('reason')}" for r in failed_rules
    )
    prompt = (
        "Draft a concise, polite, professional email to an Indian company's HR/Payroll team "
        "requesting EPFO passbook corrections before filing a PF claim.\n"
        f"Employee (masked): {masked_name}\n"
        f"Detected issues:\n{issues_text}\n\n"
        "Return only the email body (no subject line, no markdown)."
    )

    try:
        client = boto3.client("bedrock-runtime", region_name=settings.AWS_REGION)
        resp = client.converse(
            modelId=settings.BEDROCK_MODEL_ID,
            messages=[{"role": "user", "content": [{"text": prompt}]}],
            inferenceConfig={"maxTokens": 350, "temperature": 0.3},
        )
        text = resp["output"]["message"]["content"][0]["text"].strip()
        rule_ids = ", ".join(r.get("rule_id", "") for r in failed_rules if r.get("rule_id"))
        return {
            "subject": f"Urgent: EPFO Passbook Correction Request ({rule_ids})",
            "body": text,
            "used_bedrock": True,
            "model_id": settings.BEDROCK_MODEL_ID,
        }
    except Exception as exc:
        logger.warning("Bedrock unavailable (%s); using fallback template.", exc)
        return _build_fallback_email(masked_name, failed_rules)
