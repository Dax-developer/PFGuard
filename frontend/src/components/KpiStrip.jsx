export default function KpiStrip({ result }) {
  const { risk_score, risk_level, summary, masked_profile } = result;
  const blockers = (summary?.failed || 0) + (summary?.warn || 0);
  const balance = Number(masked_profile?.total_balance || 0).toLocaleString("en-IN");

  const barColor =
    risk_level === "HIGH"
      ? "bg-red-500"
      : risk_level === "MEDIUM"
      ? "bg-amber-500"
      : "bg-emerald-500";
  const scoreText =
    risk_level === "HIGH"
      ? "text-red-600"
      : risk_level === "MEDIUM"
      ? "text-amber-600"
      : "text-emerald-600";

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
      <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="text-xs font-medium text-slate-500">Rejection Risk</div>
        <div className="mt-1 flex items-baseline gap-2">
          <span className={`text-xl sm:text-2xl font-extrabold tabular-nums ${scoreText}`}>
            {risk_score}%
          </span>
          <span className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
            {risk_level}
          </span>
        </div>
        <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full rounded-full transition-all duration-300 ${barColor}`}
            style={{ width: `${Math.min(100, Math.max(0, risk_score))}%` }}
          />
        </div>
      </div>

      <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="text-xs font-medium text-slate-500">Claim Balance Impact</div>
        <div className="mt-1 truncate text-xl sm:text-2xl font-extrabold tabular-nums text-slate-900">
          ₹{balance}
        </div>
        <div className={`mt-1 text-xs font-medium ${blockers > 0 ? "text-red-600" : "text-emerald-600"}`}>
          {blockers > 0 ? `${blockers} blocker(s) at risk` : "Claim protected"}
        </div>
      </div>

      <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="text-xs font-medium text-slate-500">Rule Breakdown</div>
        <div className="mt-1 text-xl sm:text-2xl font-extrabold tabular-nums text-slate-900">
          {summary?.passed ?? 0} / {summary?.failed ?? 0} / {summary?.warn ?? 0}
        </div>
        <div className="mt-1 text-xs text-slate-500">Pass / Fail / Warn</div>
      </div>

      <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="text-xs font-medium text-slate-500">Masked Member</div>
        <div className="mt-1 truncate font-mono text-base font-bold text-slate-900">
          {masked_profile?.uan}
        </div>
        <div className="mt-1 truncate text-xs text-slate-500">
          {masked_profile?.name} • {masked_profile?.member_count} ID(s)
        </div>
      </div>
    </div>
  );
}
