"""Rule Engine orchestrator computing all 6 compliance rules and total risk score."""

from typing import Any

from backend.rules.doe_rule import evaluate_doe_rule
from backend.rules.eps_rule import evaluate_eps_rule
from backend.rules.kyc_rule import evaluate_kyc_rule
from backend.rules.member_id_rule import evaluate_member_id_rule
from backend.rules.overlap_rule import evaluate_overlap_rule
from backend.rules.tds_rule import evaluate_tds_rule

RULE_EVALUATORS = [
    evaluate_eps_rule,
    evaluate_overlap_rule,
    evaluate_doe_rule,
    evaluate_tds_rule,
    evaluate_kyc_rule,
    evaluate_member_id_rule,
]


def evaluate_all_rules(profile: dict[str, Any]) -> dict[str, Any]:
    """Run all 6 EPFO compliance rules and calculate overall risk score and level."""
    results = [fn(profile) for fn in RULE_EVALUATORS]

    passed = sum(1 for r in results if r["status"] == "PASS")
    failed = sum(1 for r in results if r["status"] == "FAIL")
    warn = sum(1 for r in results if r["status"] == "WARN")

    risk_score = sum(r["weight"] for r in results if r["status"] in {"FAIL", "WARN"})
    has_critical_fail = any(
        r["status"] == "FAIL" and r["severity"] == "CRITICAL" for r in results
    )

    if risk_score >= 61:
        risk_level = "HIGH"
    elif risk_score >= 26 or has_critical_fail:
        risk_level = "MEDIUM"
    else:
        risk_level = "LOW"

    return {
        "risk_score": risk_score,
        "risk_level": risk_level,
        "summary": {
            "passed": passed,
            "failed": failed,
            "warn": warn,
        },
        "rules": results,
    }
