import { Shield, FileSearch, ListChecks, Route, CloudCog, Lock } from "lucide-react";

export const NAV_ITEMS = [
  { id: "audit", label: "Audit", fullLabel: "Passbook Audit", icon: FileSearch },
  { id: "rules", label: "Rules", fullLabel: "6-Rule Matrix", icon: ListChecks },
  { id: "roadmap", label: "Roadmap", fullLabel: "Fix Roadmap", icon: Route },
  { id: "telemetry", label: "AWS", fullLabel: "AWS & Privacy", icon: CloudCog },
];

export default function Sidebar({ activeTab, onTabChange, result }) {
  const issueCount = result
    ? (result.summary?.failed || 0) + (result.summary?.warn || 0)
    : 0;

  return (
    <>
      {/* Mobile & Tablet Top Bar (< lg) */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-800 bg-slate-900 px-4 py-3 text-white lg:hidden">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-600">
            <Shield className="h-4 w-4 text-white" />
          </div>
          <div className="min-w-0">
            <div className="truncate text-sm font-bold leading-tight">PFGuard Pro</div>
            <div className="truncate text-[11px] text-slate-400">EPFO Risk Analyzer</div>
          </div>
        </div>
        <span className="shrink-0 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
          Live AWS
        </span>
      </header>

      {/* Desktop Sticky Sidebar (>= lg) */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen flex-col justify-between border-r border-slate-800 bg-slate-900 p-4 text-slate-100">
        <div className="space-y-6">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-600 shadow-sm">
                <Shield className="h-5 w-5 text-white" />
              </div>
              <div className="min-w-0">
                <div className="truncate text-sm font-bold leading-tight text-white">PFGuard Pro</div>
                <div className="truncate text-[11px] text-slate-400">EPFO Compliance OS</div>
              </div>
            </div>
            <span className="shrink-0 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-300">
              Live
            </span>
          </div>

          <nav aria-label="Primary navigation" className="flex flex-col gap-1.5">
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
                      ? "text-slate-500 cursor-not-allowed opacity-55"
                      : "text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 shrink-0" />
                    {item.fullLabel}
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

        <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5 text-xs space-y-2">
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

      {/* Mobile & Tablet Fixed Bottom Tab Bar (< lg) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 inset-x-0 z-30 grid grid-cols-4 border-t border-slate-200 bg-white/95 backdrop-blur-md lg:hidden"
      >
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
              className={`relative flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-semibold transition ${
                active
                  ? "text-blue-600"
                  : disabled
                  ? "text-slate-300 cursor-not-allowed"
                  : "text-slate-600 hover:text-slate-900 cursor-pointer"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
              {item.id === "rules" && result && issueCount > 0 && (
                <span className="absolute top-1.5 right-4 h-4 min-w-4 rounded-full bg-red-500 px-1 text-[10px] font-bold leading-4 text-white">
                  {issueCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </>
  );
}
