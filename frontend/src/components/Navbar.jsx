import { Home, FileSearch, BookOpen, Send, ShieldCheck } from "lucide-react";

const NAV_ITEMS = [
  { id: "home", key: "nav_home", short: "Home", icon: Home },
  { id: "audit", key: "nav_audit", short: "Audit", icon: FileSearch },
  { id: "rules", key: "nav_rules", short: "Rules", icon: BookOpen },
  { id: "escalate", key: "nav_escalate", short: "Escalate", icon: Send },
  { id: "privacy", key: "nav_privacy", short: "Privacy", icon: ShieldCheck },
];

const LANGS = [
  { id: "en", label: "EN" },
  { id: "hi", label: "हिं" },
  { id: "gu", label: "ગુજ" },
];

export default function Navbar({ activeView, onNavigate, lang, onLangChange, t, issueCount }) {
  return (
    <>
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="h-1 w-full bg-gradient-to-r from-amber-500 via-blue-800 to-emerald-600" />
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <button
            type="button"
            onClick={() => onNavigate("home")}
            className="flex items-center gap-2.5 text-left cursor-pointer min-w-0"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-900 to-blue-600 text-xs font-extrabold text-white shadow-xs">
              PF
            </div>
            <div className="min-w-0">
              <div className="truncate text-sm sm:text-base font-extrabold text-slate-900 leading-tight">
                PFGuard
              </div>
              <div className="hidden sm:block truncate text-[11px] font-medium text-amber-700">
                {t("brand_tag")}
              </div>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav aria-label="Main navigation" className="hidden md:flex items-center gap-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    active
                      ? "bg-blue-50 text-blue-800 ring-1 ring-blue-200"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{t(item.key)}</span>
                  {item.id === "audit" && issueCount > 0 && (
                    <span className="rounded-full bg-red-600 px-1.5 py-0.2 text-[10px] font-bold text-white">
                      {issueCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Language Toggle */}
          <div className="flex items-center gap-1 rounded-full border border-slate-200 bg-slate-100 p-0.5 shrink-0">
            {LANGS.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => onLangChange(l.id)}
                className={`rounded-full px-2.5 py-1 text-xs font-bold transition cursor-pointer ${
                  lang === l.id
                    ? "bg-blue-900 text-white shadow-xs"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 inset-x-0 z-40 grid grid-cols-5 border-t border-slate-200 bg-white/95 backdrop-blur-md md:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`relative flex flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-semibold transition cursor-pointer ${
                active ? "text-blue-800" : "text-slate-500 hover:text-slate-900"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{item.short}</span>
              {item.id === "audit" && issueCount > 0 && (
                <span className="absolute top-1 right-2.5 h-4 min-w-4 rounded-full bg-red-600 px-1 text-[10px] font-bold leading-4 text-white">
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
