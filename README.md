# PFGuard — EPFO Claim Rejection Risk & Compliance Analyzer

> **Winter Hacks 2026 (WeMakeDevs × AWS Builder Center)** — Built 100% fresh during December 17–20, 2026.

PFGuard helps salaried employees in India detect **EPFO claim rejection traps before submitting a claim**. Upload an EPF passbook PDF (or run a 1-click synthetic scenario) to get an instant **0–100% Risk Score**, rule-by-rule evidence, exact remediation steps, and a PII-masked HR escalation email draft.

---

## Architecture (100% Serverless AWS)

```text
Browser (React + Vite + Tailwind on AWS Amplify)
  ├─ 1. POST /upload-url      ─► API Gateway ─► AWS Lambda (FastAPI + Mangum) ─► Pre-Signed URL
  ├─ 2. PUT PDF               ─► Amazon S3 Bucket (24-hr Auto-Delete Lifecycle)
  ├─ 3. POST /analyze         ─► AWS Lambda (pdfplumber + 6-Rule Engine)
  │                                 ├─► Amazon DynamoDB (PFGuard_Audits - Masked Summary)
  │                                 └─► JSON Risk Score + Rule Evidence + Fix Actions
  └─ 4. POST /generate-email  ─► AWS Lambda (PII Masker) ─► Amazon Bedrock (Nova Lite / Fallback)
```

### AWS Services Used
- **Amazon S3 (`pfguard-uploads-726016642612`)**: Direct browser pre-signed PDF uploads with a 24-hour auto-delete lifecycle policy.
- **AWS Lambda + HTTP API Gateway (`pfguard-api`)**: Serverless Python 3.12 backend powered by FastAPI + Mangum (`https://ue2p0x4aze.execute-api.us-east-1.amazonaws.com`).
- **Amazon DynamoDB (`PFGuard_Audits`)**: Pay-per-request audit log storing only masked member summaries.
- **Amazon Bedrock (`amazon.nova-lite-v1:0`)**: Generates HR escalation emails from masked rule findings (with deterministic template fallback).
- **AWS Amplify**: Hosts the React + Tailwind frontend via GitHub CI/CD (`amplify.yml`).

---

## 6 EPFO Compliance Rules

| ID | Rule | Check Condition | Weight |
| :--- | :--- | :--- | :---: |
| **R1** | EPS Wage Trap | `first_doj > 2014-09-01` AND `basic_wage > 15000` AND `eps_contrib > 0` | 25% |
| **R2** | Service Overlap | Previous `DOE >=` Next `DOJ` across employments | 25% |
| **R3** | Missing Date of Exit | Multiple employments and prior employment `DOE` is missing | 20% |
| **R4** | TDS / Form 121 Alert | `total_service_years < 5` AND `total_balance >= 50000` | 10% |
| **R5** | KYC Mismatch | UAN Name/DOB does not match Aadhaar Name/DOB | 15% |
| **R6** | Unmerged Member IDs | `untransferred_member_ids > 1` | 5% |

---

## Local Setup & Testing

### Backend
```bash
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
python sample_pdfs/generate_samples.py
pytest -v
uvicorn backend.main:app --reload
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

---

## Privacy & Responsible AI
- **Synthetic Data Only**: All demo passbooks in `sample_pdfs/` are synthetically generated.
- **PII Masking**: Member names and UANs are masked (`R**** P****`, `1009****4321`) before DynamoDB persistence or Bedrock prompts.
- **24-Hour Auto-Delete**: Uploaded PDFs in S3 expire automatically after 1 day.

## AI Assistant Disclosure
This project was developed with the assistance of AI coding tools (Antigravity / Gemini) for scaffolding, code generation, and documentation during the hackathon window, with all architecture, testing, and AWS deployment reviewed and verified by the team.

## Disclaimer
PFGuard is an informational compliance helper and does not constitute legal or financial advice. Always verify current EPFO circulars before filing claims.
