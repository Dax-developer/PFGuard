export const GAP_COMPARISON = [
  {
    channel: "EPFO Unified Portal",
    does: "Accepts Form 19 / Form 13 / Form 31 claim submission.",
    gap: "Does not pre-audit EPS wage traps or overlapping dates — rejects 15–25 days later.",
  },
  {
    channel: "Unverified Paid PF Agents",
    does: "Manually inspect passbooks for ₹3,000–₹40,000 fees.",
    gap: "Often ask for UAN passwords and OTPs, creating severe identity & bank-takeover risk.",
  },
  {
    channel: "PFGuard (AWS Serverless)",
    does: "Runs 6 deterministic EPFO rules on your PDF in ~5 seconds for free.",
    gap: "Zero passwords, zero third-party links, PII-masked audits, and 24h S3 auto-delete.",
  },
];

export const RULES_LIBRARY = [
  {
    category: "Core Rejection Rules (R1–R6)",
    items: [
      {
        code: "R1 • 25% Weight",
        badge: "CRITICAL",
        title: "EPS Wage Ceiling Trap (> ₹15,000 post Sep 2014)",
        desc: "If first EPF joining date is after 01-09-2014 and Basic+DA exceeds ₹15,000/month, EPS contributions must be ₹0. Erroneous EPS deductions cause Form 13/19 rejections.",
        meta: "Statutory Ref: EPFO Notification GSR 609(E) • Fix: Revised Form 3A / ECR diversion",
      },
      {
        code: "R2 • 25% Weight",
        badge: "CRITICAL",
        title: "Service Date Overlap",
        desc: "Triggered when a previous employer's Date of Exit (DOE) is on or after the next employer's Date of Joining (DOJ). EPFO treats overlapping service as dual employment.",
        meta: "Statutory Ref: EPF Scheme Para 68 / Transfer Rules • Fix: Joint Declaration + Clarification Letter",
      },
      {
        code: "R3 • 20% Weight",
        badge: "CRITICAL",
        title: "Missing Date of Exit (DOE)",
        desc: "When multiple employments exist and a prior Member ID has no exit date recorded, transfers and final settlements cannot be processed.",
        meta: "Portal Action: UAN Member Portal -> Manage -> Mark Exit (available 2 months after exit)",
      },
      {
        code: "R4 • 10% Weight",
        badge: "2026 RULE",
        title: "TDS / Form 121 Early Withdrawal Alert",
        desc: "Withdrawals ≥ ₹50,000 with under 5 years of continuous service attract 10% TDS with PAN (or 30%+ without PAN). Form 121 replaces Form 15G/15H from AY 2026–27.",
        meta: "Statutory Ref: Income Tax Act Sec 192A / Form 121 • Fix: Submit Form 121 or transfer via Form 13",
      },
      {
        code: "R5 • 15% Weight",
        badge: "CRITICAL",
        title: "KYC Name / DOB Mismatch",
        desc: "Even minor spelling or date-of-birth differences between UAN records and Aadhaar KYC trigger automatic claim rejection.",
        meta: "Portal Action: EPFO Unified Portal -> Joint Declaration (Basic Details)",
      },
      {
        code: "R6 • 5% Weight",
        badge: "WARNING",
        title: "Unmerged Multiple Member IDs",
        desc: "Holding balances across untransferred Member IDs leaves older PF accounts dormant and prevents full service-year aggregation.",
        meta: "Portal Action: Submit Online Form 13 (One Member - One EPF Account)",
      },
    ],
  },
  {
    category: "EPFO Claim Forms & Governance",
    items: [
      {
        code: "FORM 19",
        badge: "SETTLEMENT",
        title: "Final EPF Settlement",
        desc: "Withdraws complete EPF corpus (employee + employer share + interest) after leaving service and completing the waiting period.",
        meta: "Requires valid Date of Exit, matched Aadhaar/PAN/Bank KYC, and merged IDs",
      },
      {
        code: "FORM 13",
        badge: "TRANSFER",
        title: "One Member — One EPF Account Transfer",
        desc: "Transfers old Member ID balance and continuous service history into your current active Member ID to protect tax-free 5-year service.",
        meta: "Always transfer old IDs before filing Form 19",
      },
      {
        code: "FORM 10C / 10D",
        badge: "PENSION",
        title: "EPS Withdrawal Benefit vs Monthly Pension",
        desc: "Under 10 years of eligible EPS service qualifies for Form 10C withdrawal; 10+ years qualifies for Form 10D monthly pension at age 58.",
        meta: "Requires valid EPS service history without > ₹15k wage traps",
      },
      {
        code: "EPFiGMS & CPGRAMS",
        badge: "GRIEVANCE",
        title: "Official Statutory Grievance Channels",
        desc: "If an employer fails to file Revised Form 3A or mark Date of Exit, escalate first via EPFiGMS and then CPGRAMS quoting your UAN and Establishment ID.",
        meta: "Official Government Grievance Redressal Portals",
      },
    ],
  },
];

export const JD_CHECKLIST = [
  "Signed Joint Declaration form (Employee + Former Employer authorized signatory with company seal)",
  "Self-attested Aadhaar Card copy matching exact Name & DOB",
  "Self-attested PAN Card copy (to prevent 30%+ TDS on early withdrawals)",
  "Employer appointment letter & relieving / experience letter showing exact DOJ and DOE",
  "Downloaded EPF Member Passbook PDF highlighting the mismatched Member ID",
  "Cancelled cheque / bank passbook page showing IFSC and account holder name",
];

export const ESCALATION_TEMPLATES = {
  epfigms: `Grievance Category: Transfer / Settlement — Pre-Claim Record Rectification

Establishment ID: [Establishment ID]
UAN (Masked): XXXX-XXXX-4321

Nature of Grievance:
During pre-claim verification of my EPF Passbook, compliance discrepancies were identified (e.g., erroneous EPS deduction above ₹15,000 ceiling post 01-09-2014 per GSR 609(E) / missing Date of Exit / overlapping service dates).

Requested Action:
1. Direct the concerned establishment to submit a Revised Form 3A / ECR rectification or update the Date of Exit.
2. Confirm once the Member ID ledger is updated so Form 13 / Form 19 can be processed without rejection.`,

  cpgrams: `Subject: Escalation of Unresolved EPFO Passbook / Employer Rectification Matter

Respected Sir/Madam,
Reference: Previous EPFiGMS Grievance [Insert Grievance Number]

Despite requesting employer rectification and filing an EPFiGMS grievance, the EPF passbook discrepancy (EPS wage cap / DOE / KYC alignment) remains unresolved, blocking rightful PF settlement/transfer.

Kindly intervene with the Regional PF Commissioner (RPFC) office to ensure timely compliance and update of my Member ID records.

Yours sincerely,
[Member Name (Masked in preview)]
UAN: XXXX-XXXX-4321`,
};

export const PRIVACY_PILLARS = [
  {
    title: "Zero Credentials & Zero OTPs",
    desc: "PFGuard never asks for your UAN password, Aadhaar number, bank account, or OTP. You only upload a passbook PDF you downloaded yourself.",
  },
  {
    title: "Zero Third-Party Links, CDNs, or Foreign Servers",
    desc: "Zero external fonts, zero third-party analytics, zero external website embeds or foreign API calls. Everything runs strictly between your browser and your AWS region.",
  },
  {
    title: "24-Hour Amazon S3 Auto-Delete",
    desc: "Uploaded PDFs go straight to a private S3 bucket via short-lived pre-signed URLs and are automatically purged by an S3 Lifecycle Expiration rule after 24 hours.",
  },
  {
    title: "Mandatory PII Masking Before AI & Storage",
    desc: "Member names (R**** P****) and UANs (1009****4321) are masked by pii_masker.py before saving masked audit logs to DynamoDB or calling Amazon Bedrock.",
  },
];
