"""R6: Unmerged Member IDs rule checking for multiple untransferred PF accounts."""

from typing import Any


def evaluate_member_id_rule(profile: dict[str, Any]) -> dict[str, Any]:
    """Warn when multiple untransferred Member IDs exist under the UAN."""
    count = int(profile.get("untransferred_member_ids") or 1)

    if count > 1:
        return {
            "rule_id": "R6",
            "name": "Unmerged Member IDs",
            "status": "WARN",
            "severity": "WARNING",
            "weight": 5,
            "reason": f"Found {count} untransferred Member IDs; previous balance is not consolidated.",
            "fix_action": "Submit online Form 13 (One Member - One EPF Account) transfer request.",
        }

    return {
        "rule_id": "R6",
        "name": "Unmerged Member IDs",
        "status": "PASS",
        "severity": "WARNING",
        "weight": 5,
        "reason": "All Member IDs are consolidated.",
        "fix_action": "No action needed.",
    }
