"""R4: TDS / Form 121 alert for withdrawals < 5 years service and >= INR 50,000."""

from typing import Any

TDS_MIN_SERVICE_YEARS = 5.0
TDS_BALANCE_THRESHOLD = 50000.0


def evaluate_tds_rule(profile: dict[str, Any]) -> dict[str, Any]:
    """Warn if EPF withdrawal before 5 years of continuous service may attract TDS."""
    years = float(profile.get("total_service_years") or 0)
    balance = float(profile.get("total_balance") or 0)

    if years < TDS_MIN_SERVICE_YEARS and balance >= TDS_BALANCE_THRESHOLD:
        return {
            "rule_id": "R4",
            "name": "TDS / Form 121 Alert",
            "status": "WARN",
            "severity": "WARNING",
            "weight": 10,
            "reason": (
                f"Service ({years:.1f} yrs) < 5 years and balance INR {int(balance):,} >= INR 50,000 "
                "(10% TDS with PAN, or 30%+ without PAN)."
            ),
            "fix_action": "Submit Form 15G/15H if eligible, or defer withdrawal until 5 years.",
        }

    return {
        "rule_id": "R4",
        "name": "TDS / Form 121 Alert",
        "status": "PASS",
        "severity": "WARNING",
        "weight": 10,
        "reason": "No early-withdrawal TDS threshold triggered.",
        "fix_action": "No action needed.",
    }
