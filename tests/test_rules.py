"""Unit and boundary tests for all 6 EPFO compliance rules and scoring engine."""

from pathlib import Path

from backend.parser.pdf_parser import parse_passbook_pdf
from backend.rules.doe_rule import evaluate_doe_rule
from backend.rules.engine import evaluate_all_rules
from backend.rules.eps_rule import evaluate_eps_rule
from backend.rules.kyc_rule import evaluate_kyc_rule
from backend.rules.member_id_rule import evaluate_member_id_rule
from backend.rules.overlap_rule import evaluate_overlap_rule
from backend.rules.tds_rule import evaluate_tds_rule

SAMPLES_DIR = Path(__file__).resolve().parents[1] / "sample_pdfs"


def test_r1_eps_boundaries() -> None:
    assert evaluate_eps_rule({"first_doj": "2018-01-01", "basic_wage": 15000, "eps_contrib": 1250})["status"] == "PASS"
    assert evaluate_eps_rule({"first_doj": "2018-01-01", "basic_wage": 15001, "eps_contrib": 1250})["status"] == "FAIL"
    assert evaluate_eps_rule({"first_doj": "2014-09-01", "basic_wage": 20000, "eps_contrib": 1250})["status"] == "PASS"


def test_r2_overlap_boundaries() -> None:
    equal_dates = {
        "employments": [
            {"company": "A", "doj": "2020-01-01", "doe": "2022-05-01"},
            {"company": "B", "doj": "2022-05-01", "doe": "Present"},
        ]
    }
    assert evaluate_overlap_rule(equal_dates)["status"] == "FAIL"

    clean_dates = {
        "employments": [
            {"company": "A", "doj": "2020-01-01", "doe": "2022-04-30"},
            {"company": "B", "doj": "2022-05-01", "doe": "Present"},
        ]
    }
    assert evaluate_overlap_rule(clean_dates)["status"] == "PASS"


def test_r3_missing_doe() -> None:
    assert evaluate_doe_rule(
        {"employments": [{"member_id": "1", "company": "A", "doj": "2020-01-01", "doe": None}]}
    )["status"] == "PASS"
    assert evaluate_doe_rule(
        {
            "employments": [
                {"member_id": "1", "company": "A", "doj": "2020-01-01", "doe": None},
                {"member_id": "2", "company": "B", "doj": "2022-01-01", "doe": "Present"},
            ]
        }
    )["status"] == "FAIL"


def test_r4_tds_boundaries() -> None:
    assert evaluate_tds_rule({"total_service_years": 5.0, "total_balance": 100000})["status"] == "PASS"
    assert evaluate_tds_rule({"total_service_years": 4.9, "total_balance": 50000})["status"] == "WARN"
    assert evaluate_tds_rule({"total_service_years": 2.0, "total_balance": 49999})["status"] == "PASS"


def test_r5_kyc_mismatch() -> None:
    assert evaluate_kyc_rule({"name": "Rohan Patel", "aadhaar_name": "rohan  patel", "dob": "1995-06-15", "aadhaar_dob": "1995-06-15"})["status"] == "PASS"
    assert evaluate_kyc_rule({"name": "Priya K Mehta", "aadhaar_name": "Priya Kiran Mehta", "dob": "1997-08-14", "aadhaar_dob": "1997-08-14"})["status"] == "FAIL"


def test_r6_unmerged_ids() -> None:
    assert evaluate_member_id_rule({"untransferred_member_ids": 1})["status"] == "PASS"
    assert evaluate_member_id_rule({"untransferred_member_ids": 2})["status"] == "WARN"


def test_end_to_end_scores_on_five_synthetic_pdfs() -> None:
    expectations = [
        ("01_clean_passbook.pdf", 0, "LOW"),
        ("02_eps_trap.pdf", 25, "MEDIUM"),
        ("03_overlap_missing_doe.pdf", 45, "MEDIUM"),
        ("04_kyc_tds_unmerged.pdf", 30, "MEDIUM"),
        ("05_critical_all_fail.pdf", 100, "HIGH"),
    ]
    for filename, expected_score, expected_level in expectations:
        profile = parse_passbook_pdf(SAMPLES_DIR / filename)
        result = evaluate_all_rules(profile)
        assert result["risk_score"] == expected_score, filename
        assert result["risk_level"] == expected_level, filename
