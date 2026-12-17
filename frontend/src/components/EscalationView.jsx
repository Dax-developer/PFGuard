import { useEffect, useState } from "react";
import { Copy, Check, Download, Sparkles, CheckSquare, Square, Loader2 } from "lucide-react";
import { ESCALATION_TEMPLATES, JD_CHECKLIST } from "../data/knowledge";

const TABS = [
  { id: "hr", label: "HR Escalation Email" },
  { id: "jd", label: "Joint Declaration Checklist" },
  { id: "epfigms", label: "EPFiGMS Grievance" },
  { id: "cpgrams", label: "CPGRAMS Draft" },
];

export default function EscalationView({ result, emailData, emailLoading, onGenerateEmail }) {
  const [tab, setTab] = useState("hr");
  const [copied, setCopied] = useState(false);
  const [checked, setChecked] = useState(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem("pfguard-jd-checklist") || "[]");
      return JD_CHECKLIST.map((_, i) => Boolean(saved[i]));
    } catch {
      return JD_CHECKLIST.map(() => false);
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem("pfguard-jd-checklist", JSON.stringify(checked));
    } catch {
      /* ignore storage restrictions */
    }
  }, [checked]);

  const activeDraftText = (() => {
    if (tab === "hr") {
      if (emailData) return `Subject: ${emailData.subject}\n\n${emailData.body}`;
      return (
        "Subject: Urgent: EPFO Passbook Correction Request (Masked Profile)\n\n" +
        "Dear HR / Payroll Team,\n\n" +
        "During a pre-claim audit of my EPF passbook (UAN: XXXX-XXXX-4321), compliance discrepancies were detected that may block my PF claim.\n\n" +
        "Kindly review and issue Revised Form 3A / update Date of Exit at the earliest.\n\n" +
        "Thank you."
      );
    }
    return ESCALATION_TEMPLATES[tab] || "";
  })();

  const handleCopy = async () => {
    await navigator.clipboard.writeText(activeDraftText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownload = () => {
    const blob = new Blob([activeDraftText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `pfguard-${tab}-draft.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-blue-800">
            PII-Masked Templates • Safe Anywhere
          </span>
          <h1 className="mt-1 text-xl sm:text-2xl font-extrabold text-slate-900">
            Escalation &amp; Rectification Kit
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-600">
            Generate an HR email from your live audit or use ready-to-paste Joint Declaration, EPFiGMS, and CPGRAMS templates.
          </p>
        </div>

        {result && (
          <button
            type="button"
            disabled={emailLoading}
            onClick={() => {
              setTab("hr");
              onGenerateEmail();
            }}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-blue-800 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-blue-900 disabled:opacity-60 cursor-pointer"
          >
            {emailLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            Refresh HR Draft from Audit
          </button>
        )}
      </div>

      {/* Tab Strip */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`min-h-[38px] shrink-0 rounded-xl border px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
              tab === t.id
                ? "border-blue-800 bg-blue-800 text-white"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "jd" ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-3">
          <div className="text-xs font-medium text-slate-600">
            Saved locally on your device only ({checked.filter(Boolean).length}/{JD_CHECKLIST.length} ready):
          </div>
          <div className="space-y-2">
            {JD_CHECKLIST.map((item, idx) => (
              <button
                key={item}
                type="button"
                onClick={() => setChecked((prev) => prev.map((v, i) => (i === idx ? !v : v)))}
                className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left text-xs sm:text-sm transition cursor-pointer ${
                  checked[idx]
                    ? "border-emerald-200 bg-emerald-50 text-emerald-950"
                    : "border-slate-200 bg-slate-50/50 text-slate-800 hover:bg-slate-50"
                }`}
              >
                {checked[idx] ? (
                  <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                ) : (
                  <Square className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                )}
                <span>{item}</span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-4">
          {tab === "hr" && emailData && (
            <div className="inline-flex items-center gap-1.5 rounded-full bg-purple-100 px-3 py-1 text-[11px] font-bold text-purple-800">
              <Sparkles className="h-3.5 w-3.5" />
              {emailData.used_bedrock
                ? "Generated by Amazon Bedrock • PII Masked"
                : "Generated from Live Audit (Smart Template) • PII Masked"}
            </div>
          )}

          <pre className="whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50 p-4 font-sans text-xs sm:text-sm leading-relaxed text-slate-800">
            {activeDraftText}
          </pre>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-[11px] text-slate-500">
              PII-safe by design: UAN &amp; names are masked before leaving the analyzer.
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                Download .txt
              </button>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-blue-800 px-4 py-1.5 text-xs font-semibold text-white hover:bg-blue-900 cursor-pointer"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "Copied!" : "Copy Draft"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
