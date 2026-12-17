"""R1: EPS Wage Trap rule (post-Sep 2014 joining with wage > 15,000 and EPS > 0)."""

from datetime import date
from typing import Any

from backend.parser.pdf_parser import parse_date_str

EPS_CUTOFF_DATE = date(2014, 9, 1)
EPS_WAGE_LIMIT = 15000


def evaluate_eps_rule(profile: dict[str, Any]) -> dict[str, Any]:
    """Check whether EPS contribution was wrongly deducted for post-2014 high-wage joiner."""
    first_doj = parse_date_str(profile.get("first_doj"))
    basic_wage = float(profile.get("basic_wage") or 0)
    eps_contrib = float(profile.get("eps_contrib") or 0)

    triggered = (
        first_doj is not None
        and first_doj > EPS_CUTOFF_DATE
        and basic_wage > EPS_WAGE_LIMIT
        and eps_contrib > 0
    )

    if triggered:
        return {
            "rule_id": "R1",
            "name": "EPS Wage Trap",
            "status": "FAIL",
            "severity": "CRITICAL",
            "weight": 25,
            "reason": (
                f"First DOJ ({first_doj.isoformat()}) > 2014-09-01, Basic Wage "
                f"INR {int(basic_wage):,} > INR 15,000, and EPS INR {int(eps_contrib):,} > 0."
            ),
            "fix_action": "Ask employer to submit Revised Form 3A and divert EPS balance to EPF.",
        }

    return {
        "rule_id": "R1",
        "name": "EPS Wage Trap",
        "status": "PASS",
        "severity": "CRITICAL",
        "weight": 25,
        "reason": "EPS eligibility and wage cap compliance verified.",
        "fix_action": "No action needed.",
    }
