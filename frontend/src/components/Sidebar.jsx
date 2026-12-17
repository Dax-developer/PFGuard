import { Shield, FileSearch, ListChecks, Route, CloudCog, Lock } from "lucide-react";

const NAV_ITEMS = [
  { id: "audit", label: "Passbook Audit", icon: FileSearch },
  { id: "rules", label: "6-Rule Matrix", icon: ListChecks },
  { id: "roadmap", label: "Fix Roadmap", icon: Route },
  { id: "telemetry", label: "AWS & Privacy", icon: CloudCog },
];

export default function Sidebar({ activeTab, onTabChange, result }) {
  const issueCount = result
    ? (result.summary?.failed || 0) + (result.summary?.warn || 0)
    : 0;

  return (
    <aside className="w-full lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-slate-800 bg-slate-900 text-slate-100 p-4 flex flex-col justify-between gap-4">
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 shadow-sm">
              <Shield className="h-5 w-5 text-white" />
            </div>
            <div>
              <div className="text-sm font-bold leading-tight text-white">PFGuard Pro</div>
              <div className="text-[11px] text-slate-400">EPFO Compliance OS</div>
            </div>
          </div>
          <span className="rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
            Live AWS
          </span>
        </div>

        <nav className="flex lg:flex-col gap-1.5 overflow-x-auto whitespace-nowrap pb-1 lg:pb-0">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            const disabled = item.id !== "audit" && !result;

            return (
              <button
                key={item.id}
                type="button"
                disabled={disabled}
                onClick={() => onTabChange(item.id)}
                className={`flex items-center justify-between gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold transition ${
                  active
                    ? "bg-blue-600 text-white shadow-sm"
                    : disabled
                    ? "text-slate-500 cursor-not-allowed opacity-60"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </span>
                {item.id === "rules" && result && issueCount > 0 && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                      active ? "bg-white/20 text-white" : "bg-red-500/20 text-red-300"
                    }`}
                  >
                    {issueCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="hidden lg:block rounded-xl border border-slate-800 bg-slate-950/60 p-3.5 text-xs space-y-2">
        <div className="flex items-center gap-1.5 font-semibold text-slate-200">
          <Lock className="h-3.5 w-3.5 text-emerald-400" />
          Security Guardrails
        </div>
        <ul className="space-y-1 text-[11px] text-slate-400">
          <li>• S3 Pre-Signed PUT (24h TTL)</li>
          <li>• PII Masked before Bedrock</li>
          <li>• Deterministic 6-Rule Engine</li>
        </ul>
      </div>
    </aside>
  );
}
