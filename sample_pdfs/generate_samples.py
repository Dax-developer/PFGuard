"""Synthetic EPFO Passbook PDF generator for testing and demo."""

from pathlib import Path
from fpdf import FPDF

OUTPUT_DIR = Path(__file__).resolve().parent


SAMPLES = [
    {
        "filename": "01_clean_passbook.pdf",
        "uan": "100987654321",
        "uan_name": "Rohan Patel",
        "uan_dob": "1995-06-15",
        "aadhaar_name": "Rohan Patel",
        "aadhaar_dob": "1995-06-15",
        "basic_wage": 14000,
        "eps_contrib": 1167,
        "total_balance": 185000,
        "total_service_years": 6.5,
        "untransferred_member_ids": 1,
        "employments": [
            {
                "member_id": "MHBAN00123450000101",
                "company": "TechNova Solutions Pvt Ltd",
                "doj": "2019-04-01",
                "doe": "Present",
            }
        ],
    },
    {
        "filename": "02_eps_trap.pdf",
        "uan": "100912345678",
        "uan_name": "Ananya Sharma",
        "uan_dob": "1996-02-20",
        "aadhaar_name": "Ananya Sharma",
        "aadhaar_dob": "1996-02-20",
        "basic_wage": 22000,
        "eps_contrib": 1250,
        "total_balance": 210000,
        "total_service_years": 6.0,
        "untransferred_member_ids": 1,
        "employments": [
            {
                "member_id": "DLCPM00987650000202",
                "company": "CloudScale India Pvt Ltd",
                "doj": "2019-04-01",
                "doe": "Present",
            }
        ],
    },
    {
        "filename": "03_overlap_missing_doe.pdf",
        "uan": "100955556666",
        "uan_name": "Vikram Desai",
        "uan_dob": "1994-11-10",
        "aadhaar_name": "Vikram Desai",
        "aadhaar_dob": "1994-11-10",
        "basic_wage": 14500,
        "eps_contrib": 1208,
        "total_balance": 145000,
        "total_service_years": 5.5,
        "untransferred_member_ids": 1,
        "employments": [
            {
                "member_id": "GJAHM00111110000101",
                "company": "Alpha Systems Ltd",
                "doj": "2020-01-10",
                "doe": "2022-05-15",
            },
            {
                "member_id": "GJAHM00222220000202",
                "company": "Beta Infotech Pvt Ltd",
                "doj": "2022-05-01",
                "doe": "MISSING",
            },
            {
                "member_id": "GJAHM00333330000303",
                "company": "Gamma Digital Pvt Ltd",
                "doj": "2023-09-01",
                "doe": "Present",
            },
        ],
    },
    {
        "filename": "04_kyc_tds_unmerged.pdf",
        "uan": "100944443333",
        "uan_name": "Priya K Mehta",
        "uan_dob": "1997-08-14",
        "aadhaar_name": "Priya Kiran Mehta",
        "aadhaar_dob": "1997-08-14",
        "basic_wage": 14000,
        "eps_contrib": 1167,
        "total_balance": 78000,
        "total_service_years": 3.5,
        "untransferred_member_ids": 2,
        "employments": [
            {
                "member_id": "KAENG00444440000101",
                "company": "Horizon Retail Pvt Ltd",
                "doj": "2022-01-01",
                "doe": "2023-12-31",
            },
            {
                "member_id": "KAENG00555550000202",
                "company": "Apex FinTech Services",
                "doj": "2024-01-15",
                "doe": "Present",
            },
        ],
    },
    {
        "filename": "05_critical_all_fail.pdf",
        "uan": "100999998888",
        "uan_name": "Rajesh V Kumar",
        "uan_dob": "1993-03-12",
        "aadhaar_name": "Rajeshkumar Verma",
        "aadhaar_dob": "1993-05-12",
        "basic_wage": 28000,
        "eps_contrib": 1250,
        "total_balance": 320000,
        "total_service_years": 4.2,
        "untransferred_member_ids": 3,
        "employments": [
            {
                "member_id": "MHPUN00666660000101",
                "company": "Omega Logistics Pvt Ltd",
                "doj": "2018-06-01",
                "doe": "2021-04-20",
            },
            {
                "member_id": "MHPUN00777770000202",
                "company": "Zenith Software Labs",
                "doj": "2021-04-01",
                "doe": "MISSING",
            },
            {
                "member_id": "MHPUN00888880000303",
                "company": "Vertex Cloud Systems",
                "doj": "2023-02-01",
                "doe": "Present",
            },
        ],
    },
]


def build_passbook_pdf(sample: dict, dest: Path) -> None:
    """Render a synthetic EPFO member passbook PDF with structured metadata and tables."""
    pdf = FPDF()
    pdf.set_auto_page_break(auto=True, margin=15)
    pdf.add_page()

    pdf.set_font("Helvetica", "B", 15)
    pdf.cell(0, 10, "EMPLOYEES' PROVIDENT FUND ORGANISATION (SYNTHETIC PASSBOOK)", ln=True, align="C")
    pdf.set_font("Helvetica", "", 9)
    pdf.cell(0, 6, "PFGuard Synthetic Test Document - For Hackathon Demo Only", ln=True, align="C")
    pdf.ln(4)

    pdf.set_font("Helvetica", "B", 11)
    pdf.cell(0, 8, "Member & KYC Profile", ln=True)
    pdf.set_font("Helvetica", "", 10)
    lines = [
        f"UAN: {sample['uan']}",
        f"UAN Name: {sample['uan_name']}",
        f"UAN DOB: {sample['uan_dob']}",
        f"Aadhaar Name: {sample['aadhaar_name']}",
        f"Aadhaar DOB: {sample['aadhaar_dob']}",
        f"Basic Wage (INR): {sample['basic_wage']}",
        f"EPS Contribution (INR): {sample['eps_contrib']}",
        f"Total EPF Balance (INR): {sample['total_balance']}",
        f"Total Service Years: {sample['total_service_years']}",
        f"Untransferred Member IDs: {sample['untransferred_member_ids']}",
    ]
    for line in lines:
        pdf.cell(0, 6, line, ln=True)

    pdf.ln(4)
    pdf.set_font("Helvetica", "B", 11)
    pdf.cell(0, 8, "Service History", ln=True)

    col_widths = [52, 68, 35, 35]
    headers = ["Member ID", "Establishment Name", "DOJ", "DOE"]
    pdf.set_font("Helvetica", "B", 9.5)
    for w, h in zip(col_widths, headers):
        pdf.cell(w, 8, h, border=1)
    pdf.ln()

    pdf.set_font("Helvetica", "", 9.5)
    for emp in sample["employments"]:
        pdf.cell(col_widths[0], 8, emp["member_id"], border=1)
        pdf.cell(col_widths[1], 8, emp["company"], border=1)
        pdf.cell(col_widths[2], 8, emp["doj"], border=1)
        pdf.cell(col_widths[3], 8, emp["doe"], border=1)
        pdf.ln()

    pdf.output(str(dest))


def generate_all(output_dir: Path = OUTPUT_DIR) -> list[Path]:
    """Generate all 5 synthetic EPFO passbook PDFs and return their paths."""
    output_dir.mkdir(parents=True, exist_ok=True)
    paths = []
    for sample in SAMPLES:
        dest = output_dir / sample["filename"]
        build_passbook_pdf(sample, dest)
        paths.append(dest)
    return paths


if __name__ == "__main__":
    created = generate_all()
    for p in created:
        print(f"Generated: {p.name} ({p.stat().st_size} bytes)")
