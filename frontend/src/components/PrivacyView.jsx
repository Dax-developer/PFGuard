import { ShieldCheck, Lock, HardDrive, Database, EyeOff, ServerOff } from "lucide-react";
import { PRIVACY_PILLARS } from "../data/knowledge";

const ICONS = [Lock, ServerOff, HardDrive, EyeOff];

export default function PrivacyView({ result }) {
  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
          Zero-Trust Architecture • Zero Third-Party Links
        </span>
        <h1 className="mt-1 text-xl sm:text-2xl font-extrabold text-slate-900">
          Data Privacy &amp; AWS Security Guarantees
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          PFGuard is engineered to protect Indian employees&apos; sensitive financial data — zero external trackers, zero third-party CDNs, and zero foreign data sharing.
        </p>
      </div>

      {/* 4 Security Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {PRIVACY_PILLARS.map((item, idx) => {
          const Icon = ICONS[idx % ICONS.length];
          return (
            <div
              key={item.title}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-2"
            >
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900">{item.title}</h3>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{item.desc}</p>
            </div>
          );
        })}
      </div>

      {/* Hardened Checklist */}
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5 space-y-2.5">
        <div className="flex items-center gap-2 text-sm font-bold text-emerald-900">
          <ShieldCheck className="h-5 w-5 text-emerald-700" />
          Verified Privacy &amp; Compliance Hardening
        </div>
        <ul className="grid sm:grid-cols-2 gap-2 text-xs text-emerald-950">
          <li>✓ Zero external font CDNs or third-party scripts</li>
          <li>✓ Zero external website links or telemetry trackers</li>
          <li>✓ Zero UAN passwords, Aadhaar numbers, or OTPs collected</li>
          <li>✓ S3 bucket auto-deletes uploaded PDFs after 24 hours</li>
          <li>✓ UAN &amp; Name masked before DynamoDB or Bedrock calls</li>
          <li>✓ Deterministic rule math (zero unverified AI calculations)</li>
        </ul>
      </div>

      {/* Live AWS Telemetry */}
      <div className="space-y-3">
        <h2 className="text-base font-bold text-slate-900">Live AWS Pipeline Trace</h2>
        {result ? (
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700">
                <HardDrive className="h-4 w-4 text-blue-700" />
                Amazon S3 Storage (24h Auto-Delete)
              </div>
              <div className="font-mono text-xs text-slate-600 break-all">
                s3://pfguard-uploads-726016642612/{result.s3_key}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700">
                <Database className="h-4 w-4 text-blue-700" />
                Amazon DynamoDB Masked Audit
              </div>
              <div className="font-mono text-xs text-slate-600">
                Table: PFGuard_Audits • Audit ID: {result.audit_id}
              </div>
              <div className="text-xs text-slate-500">
                Stored Profile: {result.masked_profile?.name} ({result.masked_profile?.uan})
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-600">
            Run an audit or 1-click sample in <strong>Audit &amp; Report</strong> to inspect your live S3 object key and masked DynamoDB audit ID here.
          </div>
        )}
      </div>
    </div>
  );
}
