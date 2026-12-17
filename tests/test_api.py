"""API endpoint tests using FastAPI TestClient (with AWS calls mocked)."""

from fastapi.testclient import TestClient

from backend.main import app

client = TestClient(app)


def test_health() -> None:
    resp = client.get("/health")
    assert resp.status_code == 200
    assert resp.json() == {"status": "ok"}


def test_analyze_sample_critical(monkeypatch) -> None:
    monkeypatch.setattr("backend.api.routes.upload_pdf_bytes", lambda b, k: k)
    monkeypatch.setattr("backend.api.routes.save_masked_audit", lambda r: True)

    resp = client.post("/analyze-sample", json={"sample_name": "critical"})
    assert resp.status_code == 200
    data = resp.json()
    assert data["risk_score"] == 100
    assert data["risk_level"] == "HIGH"
    assert data["masked_profile"]["uan"] == "1009****8888"
    assert len(data["rules"]) == 6


def test_upload_url_rejects_non_pdf() -> None:
    resp = client.post("/upload-url", json={"filename": "notes.txt"})
    assert resp.status_code == 400


def test_generate_email_fallback(monkeypatch) -> None:
    class FailingBedrock:
        def converse(self, **kwargs):
            raise RuntimeError("Bedrock mocked unavailable")

    monkeypatch.setattr("backend.services.bedrock_service.boto3.client", lambda *a, **kw: FailingBedrock())

    resp = client.post(
        "/generate-email",
        json={
            "audit_id": "aud_test",
            "masked_name": "R**** P****",
            "failed_rules": [{"rule_id": "R1", "reason": "Wage > 15000 with EPS"}],
        },
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["used_bedrock"] is False
    assert "R1" in data["subject"]
