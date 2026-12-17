import { ShieldAlert, ShieldCheck, UserCheck, Database } from "lucide-react";

const LEVEL_STYLES = {
  LOW: {
    stroke: "#10b981",
    text: "text-emerald-600",
    pill: "bg-emerald-100 text-emerald-800 border-emerald-200",
    label: "LOW RISK • Claim Ready",
  },
  MEDIUM: {
    stroke: "#f59e0b",
    text: "text-amber-600",
    pill: "bg-amber-100 text-amber-800 border-amber-200",
    label: "ACTION REQUIRED",
  },
  HIGH: {
    stroke: "#ef4444",
    text: "text-red-600",
    pill: "bg-red-100 text-red-800 border-red-200",
    label: "HIGH RISK • Fix Before Claim",
  },
};

export default function RiskGauge({ result }) {
  const { risk_score, risk_level, summary, masked_profile, audit_id, s3_key } = result;
  const style = LEVEL_STYLES[risk_level] || LEVEL_STYLES.MEDIUM;
  const blockers = (summary?.failed || 0) + (summary?.warn || 0);
  const balance = Number(masked_profile?.total_balance || 0).toLocaleString("en-IN");

  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(100, Math.max(0, risk_score)) / 100) * circumference;

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
      <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Rejection Risk Score
          </span>
          <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${style.pill}`}>
            {style.label}
          </span>
        </div>

        <div className="mt-4 flex items-center gap-5">
          <div className="relative h-28 w-28 sm:h-32 sm:w-32 shrink-0">
            <svg className="h-full w-full -rotate-90" viewBox="0 0 120 120">
              <circle cx="60" cy="60" r={radius} fill="none" stroke="#e2e8f0" strokeWidth="10" />
              <circle
                cx="60"
                cy="60"
                r={radius}
                fill="none"
                stroke={style.stroke}
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className={`text-2xl font-extrabold tabular-nums ${style.text}`}>{risk_score}%</span>
              <span className="text-[11px] font-medium text-slate-500">{risk_level}</span>
            </div>
          </div>

          <div className="space-y-2 text-sm min-w-0">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-emerald-500" />
              <span className="text-slate-600">Passed:</span>
              <strong className="tabular-nums text-slate-900">{summary?.passed ?? 0}</strong>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-red-500" />
              <span className="text-slate-600">Failed:</span>
              <strong className="tabular-nums text-slate-900">{summary?.failed ?? 0}</strong>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-amber-500" />
              <span className="text-slate-600">Warnings:</span>
              <strong className="tabular-nums text-slate-900">{summary?.warn ?? 0}</strong>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-4 min-w-0">
        <div
          className={`rounded-2xl border p-4 shadow-xs ${
            blockers > 0
              ? "border-red-200 bg-red-50/70 text-red-950"
              : "border-emerald-200 bg-emerald-50/70 text-emerald-950"
          }`}
        >
          <div className="flex items-start gap-3">
            {blockers > 0 ? (
              <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
            ) : (
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
            )}
            <div className="min-w-0">
              <div className="text-xs font-semibold uppercase tracking-wider opacity-75">
                Financial Impact
              </div>
              <div className="mt-0.5 truncate text-lg font-bold tabular-nums">
                ₹{balance} {blockers > 0 ? "Claim at Risk" : "Claim Protected"}
              </div>
              <div className="text-xs opacity-85">
                {blockers > 0
                  ? `${blockers} compliance blocker(s) detected before EPFO filing.`
                  : "All 6 compliance checks passed with zero blockers."}
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-2.5 text-xs">
          <div className="flex items-center gap-2 font-semibold text-slate-700 uppercase tracking-wider">
            <UserCheck className="h-4 w-4 text-blue-600" />
            Masked Member Profile
          </div>
          <div className="grid grid-cols-2 gap-2 text-slate-600">
            <div className="min-w-0">
              <span className="block text-[11px] text-slate-400">Name</span>
              <span className="block truncate font-mono font-medium text-slate-900">{masked_profile?.name}</span>
            </div>
            <div className="min-w-0">
              <span className="block text-[11px] text-slate-400">UAN</span>
              <span className="block truncate font-mono font-medium text-slate-900">{masked_profile?.uan}</span>
            </div>
            <div>
              <span className="block text-[11px] text-slate-400">Employments</span>
              <span className="font-medium text-slate-900">{masked_profile?.member_count}</span>
            </div>
            <div className="min-w-0">
              <span className="block text-[11px] text-slate-400">Audit ID</span>
              <span className="block truncate font-mono text-slate-900">{audit_id}</span>
            </div>
          </div>
          <div className="flex items-center gap-1.5 border-t border-slate-100 pt-2 text-[11px] text-slate-500">
            <Database className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <span className="truncate">S3: {s3_key}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
