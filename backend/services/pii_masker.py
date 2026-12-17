"""PII masking utilities to protect member identity before DynamoDB/Bedrock calls."""

import re
from typing import Any


def mask_name(name: str | None) -> str:
    """Mask each word of a person's name, e.g. 'Rohan Patel' -> 'R**** P****'."""
    parts = (name or "").strip().split()
    if not parts:
        return "U***"
    return " ".join(p[0] + "*" * max(len(p) - 1, 3) for p in parts)


def mask_uan(uan: str | None) -> str:
    """Mask middle digits of a 12-digit UAN, e.g. '100987654321' -> '1009****4321'."""
    digits = re.sub(r"\D", "", uan or "")
    if len(digits) < 8:
        return "****"
    return f"{digits[:4]}****{digits[-4:]}"


def build_masked_profile(profile: dict[str, Any]) -> dict[str, Any]:
    """Return a privacy-safe profile summary with masked name and UAN."""
    return {
        "name": mask_name(profile.get("name")),
        "uan": mask_uan(profile.get("uan")),
        "member_count": int(profile.get("employment_count") or 0),
        "total_balance": int(float(profile.get("total_balance") or 0)),
    }
