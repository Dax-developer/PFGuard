"""R2: Service Overlap rule (previous employment DOE >= next employment DOJ)."""

from typing import Any

from backend.parser.pdf_parser import parse_date_str


def evaluate_overlap_rule(profile: dict[str, Any]) -> dict[str, Any]:
    """Detect overlapping service periods across multiple employments."""
    employments = profile.get("employments") or []
    dated = []
    for emp in employments:
        doj = parse_date_str(emp.get("doj"))
        doe = parse_date_str(emp.get("doe"))
        if doj is not None:
            dated.append((doj, doe, emp))

    dated.sort(key=lambda item: item[0])

    overlaps = []
    for i in range(len(dated) - 1):
        _, prev_doe, prev_emp = dated[i]
        next_doj, _, next_emp = dated[i + 1]
        if prev_doe is not None and prev_doe >= next_doj:
            overlap_days = (prev_doe - next_doj).days + 1
            overlaps.append(
                f"{prev_emp.get('company', 'Prev')} DOE ({prev_doe.isoformat()}) overlaps "
                f"{next_emp.get('company', 'Next')} DOJ ({next_doj.isoformat()}) by {overlap_days} day(s)"
            )

    if overlaps:
        return {
            "rule_id": "R2",
            "name": "Service Overlap",
            "status": "FAIL",
            "severity": "CRITICAL",
            "weight": 25,
            "reason": "; ".join(overlaps) + ".",
            "fix_action": "Submit Joint Declaration and employer clarification letters to EPFO.",
        }

    return {
        "rule_id": "R2",
        "name": "Service Overlap",
        "status": "PASS",
        "severity": "CRITICAL",
        "weight": 25,
        "reason": "No overlapping employment dates detected.",
        "fix_action": "No action needed.",
    }
