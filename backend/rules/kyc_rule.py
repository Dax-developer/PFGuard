"""R5: KYC Mismatch rule comparing UAN profile details against Aadhaar details."""

from typing import Any


def _norm(value: str | None) -> str:
    return " ".join((value or "").strip().lower().split())


def evaluate_kyc_rule(profile: dict[str, Any]) -> dict[str, Any]:
    """Detect name or date-of-birth discrepancies between UAN and Aadhaar."""
    uan_name = profile.get("name") or ""
    aadhaar_name = profile.get("aadhaar_name") or uan_name
    uan_dob = (profile.get("dob") or "").strip()
    aadhaar_dob = (profile.get("aadhaar_dob") or uan_dob).strip()

    mismatches = []
    if _norm(uan_name) != _norm(aadhaar_name):
        mismatches.append(f"Name mismatch (UAN: '{uan_name}' vs Aadhaar: '{aadhaar_name}')")
    if uan_dob != aadhaar_dob:
        mismatches.append(f"DOB mismatch (UAN: '{uan_dob}' vs Aadhaar: '{aadhaar_dob}')")

    if mismatches:
        return {
            "rule_id": "R5",
            "name": "KYC Mismatch",
            "status": "FAIL",
            "severity": "CRITICAL",
            "weight": 15,
            "reason": "; ".join(mismatches) + ".",
            "fix_action": "Update Basic Details via Joint Declaration on EPFO Unified Portal.",
        }

    return {
        "rule_id": "R5",
        "name": "KYC Mismatch",
        "status": "PASS",
        "severity": "CRITICAL",
        "weight": 15,
        "reason": "UAN Name and DOB match Aadhaar KYC.",
        "fix_action": "No action needed.",
    }
