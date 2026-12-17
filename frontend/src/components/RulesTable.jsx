import { useState } from "react";
import { CheckCircle2, XCircle, AlertTriangle, ChevronDown, ChevronUp } from "lucide-react";

const ORDER = { FAIL: 0, WARN: 1, PASS: 2 };
const FILTERS = ["ALL", "FAIL", "WARN", "PASS"];

const STATUS_META = {
  FAIL: {
    icon: XCircle,
    badge: "bg-red-100 text-red-800 border-red-200",
    border: "border-red-200",
    iconColor: "text-red-600",
  },
  WARN: {
    icon: AlertTriangle,
    badge: "bg-amber-100 text-amber-800 border-amber-200",
    border: "border-amber-200",
    iconColor: "text-amber-600",
  },
  PASS: {
    icon: CheckCircle2,
    badge: "bg-emerald-100 text-emerald-800 border-emerald-200",
    border: "border-slate-200",
    iconColor: "text-emerald-600",
  },
};

export default function RulesTable({ rules = [] }) {
  const sorted = [...rules].sort((a, b) => (ORDER[a.status] ?? 9) - (ORDER[b.status] ?? 9));
  const [filter, setFilter] = useState("ALL");
  const [expanded, setExpanded] = useState(() => {
    const initial = {};
    for (const r of sorted) {
      if (r.status !== "PASS") initial[r.rule_id] = true;
    }
    return initial;
  });

  const toggle = (id) => setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  const visible = sorted.filter((r) => filter === "ALL" || r.status === filter);

  return (
    <div className="space-y-3 min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-slate-900">6-Rule Compliance Matrix</h3>
        <div className="flex gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`min-h-[34px] shrink-0 rounded-lg border px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                filter === f
                  ? "border-blue-600 bg-blue-600 text-white"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              {f === "ALL" ? "All (6)" : f}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2.5">
        {visible.map((rule) => {
          const meta = STATUS_META[rule.status] || STATUS_META.PASS;
          const Icon = meta.icon;
          const isOpen = !!expanded[rule.rule_id];

          return (
            <div
              key={rule.rule_id}
              className={`rounded-xl border bg-white p-3.5 sm:p-4 shadow-xs transition ${meta.border}`}
            >
              <button
                type="button"
                onClick={() => toggle(rule.rule_id)}
                className="flex w-full items-start sm:items-center justify-between gap-3 text-left cursor-pointer"
              >
                <div className="flex items-start sm:items-center gap-3 min-w-0">
                  <Icon className={`mt-0.5 sm:mt-0 h-5 w-5 shrink-0 ${meta.iconColor}`} />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                      <span className="font-mono text-xs font-bold text-slate-500">
                        {rule.rule_id}
                      </span>
                      <span className="text-sm font-semibold text-slate-900">{rule.name}</span>
                      <span className={`rounded-full border px-2 py-0.5 text-[11px] font-bold ${meta.badge}`}>
                        {rule.status}
                      </span>
                    </div>
                    <p className="mt-1 break-words text-xs text-slate-600">{rule.reason}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-semibold tabular-nums text-slate-700">
                    {rule.weight}%
                  </span>
                  {isOpen ? (
                    <ChevronUp className="h-4 w-4 text-slate-400" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-slate-400" />
                  )}
                </div>
              </button>

              {isOpen && (
                <div className="mt-3 rounded-lg border border-slate-100 bg-slate-50 p-3 text-xs text-slate-700 break-words">
                  <span className="font-semibold text-slate-900">Recommended Fix: </span>
                  {rule.fix_action}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
