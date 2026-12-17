"""R3: Missing Date of Exit (DOE) rule for previous employments."""

from typing import Any

from backend.parser.pdf_parser import parse_date_str


def evaluate_doe_rule(profile: dict[str, Any]) -> dict[str, Any]:
    """Check if any prior employment is missing a valid Date of Exit."""
    employments = profile.get("employments") or []
    if len(employments) <= 1:
        return {
            "rule_id": "R3",
            "name": "Missing Date of Exit",
            "status": "PASS",
            "severity": "CRITICAL",
            "weight": 20,
            "reason": "Single active employment record; prior DOE check not triggered.",
            "fix_action": "No action needed.",
        }

    dated = sorted(
        employments,
        key=lambda e: parse_date_str(e.get("doj")) or parse_date_str("1900-01-01"),
    )
    missing = [
        f"{emp.get('company', 'Unknown')} ({emp.get('member_id', 'N/A')})"
        for emp in dated[:-1]
        if parse_date_str(emp.get("doe")) is None
    ]

    if missing:
        return {
            "rule_id": "R3",
            "name": "Missing Date of Exit",
            "status": "FAIL",
            "severity": "CRITICAL",
            "weight": 20,
            "reason": f"Missing Date of Exit for previous employment(s): {', '.join(missing)}.",
            "fix_action": "Mark Date of Exit on the UAN Member Portal or via previous employer.",
        }

    return {
        "rule_id": "R3",
        "name": "Missing Date of Exit",
        "status": "PASS",
        "severity": "CRITICAL",
        "weight": 20,
        "reason": "All previous employments have valid Dates of Exit.",
        "fix_action": "No action needed.",
    }
