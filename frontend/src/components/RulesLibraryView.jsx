import { useState } from "react";
import { BookOpen, Search } from "lucide-react";
import { RULES_LIBRARY } from "../data/knowledge";

const BADGE_STYLE = {
  CRITICAL: "bg-red-100 text-red-800 border-red-200",
  "2026 RULE": "bg-blue-100 text-blue-800 border-blue-200",
  WARNING: "bg-amber-100 text-amber-800 border-amber-200",
  SETTLEMENT: "bg-emerald-100 text-emerald-800 border-emerald-200",
  TRANSFER: "bg-indigo-100 text-indigo-800 border-indigo-200",
  PENSION: "bg-purple-100 text-purple-800 border-purple-200",
  GRIEVANCE: "bg-slate-100 text-slate-800 border-slate-200",
};

export default function RulesLibraryView() {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-blue-800">
            Statutory Reference • Self-Contained
          </span>
          <h1 className="mt-1 text-xl sm:text-2xl font-extrabold text-slate-900">
            EPFO Rules &amp; Forms Library
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-600">
            Deterministic compliance rules and official EPFO forms — zero external third-party links.
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search rules or forms..."
            className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
          />
        </div>
      </div>

      {RULES_LIBRARY.map((section) => {
        const items = section.items.filter(
          (it) =>
            !q ||
            it.title.toLowerCase().includes(q) ||
            it.desc.toLowerCase().includes(q) ||
            it.code.toLowerCase().includes(q)
        );
        if (items.length === 0) return null;

        return (
          <div key={section.category} className="space-y-3">
            <h2 className="flex items-center gap-2 text-sm sm:text-base font-extrabold text-slate-900">
              <span className="inline-block h-5 w-1.5 rounded-full bg-blue-800" />
              {section.category}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {items.map((item) => (
                <div
                  key={item.title}
                  className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-slate-500">{item.code}</span>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                        BADGE_STYLE[item.badge] || "bg-slate-100 text-slate-700 border-slate-200"
                      }`}
                    >
                      {item.badge}
                    </span>
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-slate-900">{item.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                  <div className="flex items-start gap-1.5 border-t border-slate-100 pt-2 text-[11px] font-medium text-blue-900">
                    <BookOpen className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-700" />
                    <span>{item.meta}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
