import { useState } from "react";
import {
  Sparkles,
  Download,
  RotateCcw,
  Loader2,
  AlertCircle,
  Send,
} from "lucide-react";
import Navbar from "./components/Navbar";
import LandingView from "./components/LandingView";
import UploadZone from "./components/UploadZone";
import KpiStrip from "./components/KpiStrip";
import RiskGauge from "./components/RiskGauge";
import RulesTable from "./components/RulesTable";
import RulesLibraryView from "./components/RulesLibraryView";
import EscalationView from "./components/EscalationView";
import PrivacyView from "./components/PrivacyView";
import EmailDraftModal from "./components/EmailDraftModal";
import { TRANSLATIONS } from "./data/i18n";
import { uploadAndAnalyze, analyzeSample, generateEmail } from "./services/api";

export default function App() {
  const [activeView, setActiveView] = useState("home"); // home | audit | rules | escalate | privacy
  const [lang, setLang] = useState("en"); // en | hi | gu
  const [stage, setStage] = useState("idle"); // idle | uploading | analyzing | result
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [emailData, setEmailData] = useState(null);
  const [emailModalOpen, setEmailModalOpen] = useState(false);
  const [emailLoading, setEmailLoading] = useState(false);

  const t = (key) => TRANSLATIONS[lang]?.[key] || TRANSLATIONS.en[key] || key;

  const issueCount = result
    ? (result.summary?.failed || 0) + (result.summary?.warn || 0)
    : 0;

  const handleFile = async (file) => {
    setError("");
    setActiveView("audit");
    try {
      const data = await uploadAndAnalyze(file, setStage);
      setResult(data);
      setStage("result");
    } catch (err) {
      setError(err.message || "Could not analyze PDF.");
      setStage("idle");
    }
  };

  const handleSample = async (sampleName) => {
    setError("");
    setActiveView("audit");
    try {
      const data = await analyzeSample(sampleName, setStage);
      setResult(data);
      setStage("result");
    } catch (err) {
      setError(err.message || "Could not run sample audit.");
      setStage("idle");
    }
  };

  const handleGenerateEmail = async (openModal = false) => {
    if (!result) return;
    setEmailLoading(true);
    setError("");
    try {
      const failedRules = result.rules
        .filter((r) => r.status !== "PASS")
        .map((r) => ({ rule_id: r.rule_id, reason: r.reason }));
      const data = await generateEmail({
        audit_id: result.audit_id,
        masked_name: result.masked_profile?.name || "Member",
        failed_rules: failedRules,
      });
      setEmailData(data);
      if (openModal) setEmailModalOpen(true);
    } catch (err) {
      setError(err.message || "Failed to draft email.");
    } finally {
      setEmailLoading(false);
    }
  };

  const handleDownloadJson = () => {
    if (!result) return;
    const blob = new Blob([JSON.stringify(result, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `pfguard-audit-${result.audit_id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const resetAudit = () => {
    setStage("idle");
    setResult(null);
    setEmailData(null);
    setEmailModalOpen(false);
    setError("");
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar
        activeView={activeView}
        onNavigate={setActiveView}
        lang={lang}
        onLangChange={setLang}
        t={t}
        issueCount={issueCount}
      />

      <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-6 pb-24 sm:px-6 md:pb-10 space-y-6">
        {error && (
          <div className="flex items-center gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm text-red-800">
            <AlertCircle className="h-5 w-5 shrink-0 text-red-600" />
            <span className="break-words">{error}</span>
          </div>
        )}

        {activeView === "home" && (
          <LandingView
            t={t}
            onStartAudit={() => setActiveView("audit")}
            onRunSample={() => handleSample("critical")}
          />
        )}

        {activeView === "audit" && (
          <div className="space-y-6">
            {(stage === "uploading" || stage === "analyzing") && (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-8 sm:p-12 text-center shadow-xs">
                <Loader2 className="h-10 w-10 animate-spin text-blue-800" />
                <h3 className="mt-4 text-sm sm:text-base font-semibold text-slate-900">
                  {stage === "uploading"
                    ? "Uploading PDF securely to Amazon S3..."
                    : "Running 6 EPFO compliance rules on AWS Lambda..."}
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Zero credentials required • PII masked before DynamoDB audit logging
                </p>
              </div>
            )}

            {stage === "idle" && (
              <div className="space-y-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-blue-800">
                    Zero-Credential Pre-Audit
                  </span>
                  <h1 className="mt-1 text-xl sm:text-2xl font-extrabold text-slate-900">
                    Upload EPFO Passbook PDF or Run Sample Audit
                  </h1>
                </div>
                <UploadZone
                  onFileSelect={handleFile}
                  onSampleSelect={handleSample}
                  disabled={false}
                />
              </div>
            )}

            {stage === "result" && result && (
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
                  <div>
                    <h1 className="text-lg sm:text-xl font-extrabold text-slate-900">
                      Compliance Audit Report
                    </h1>
                    <p className="text-xs text-slate-500">
                      Deterministic 6-rule check on AWS Lambda • Masked audit saved to DynamoDB
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={resetAudit}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      New Audit
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadJson}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Export JSON
                    </button>
                    <button
                      type="button"
                      disabled={emailLoading}
                      onClick={() => handleGenerateEmail(true)}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-blue-800 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-900 disabled:opacity-60 cursor-pointer"
                    >
                      {emailLoading ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="h-3.5 w-3.5" />
                      )}
                      Draft HR Email
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveView("escalate")}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-900 hover:bg-blue-100 cursor-pointer"
                    >
                      <Send className="h-3.5 w-3.5" />
                      Full Escalation Kit
                    </button>
                  </div>
                </div>

                <KpiStrip result={result} />

                <div className="grid gap-5 xl:grid-cols-12">
                  <div className="xl:col-span-4">
                    <RiskGauge result={result} />
                  </div>
                  <div className="xl:col-span-8">
                    <RulesTable rules={result.rules} />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeView === "rules" && <RulesLibraryView />}

        {activeView === "escalate" && (
          <EscalationView
            result={result}
            emailData={emailData}
            emailLoading={emailLoading}
            onGenerateEmail={() => handleGenerateEmail(false)}
          />
        )}

        {activeView === "privacy" && <PrivacyView result={result} />}
      </main>

      <footer className="hidden md:block border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4 text-xs text-slate-500">
          <span>© 2026 PFGuard — {t("ftr_hack")}</span>
          <span className="font-medium text-emerald-700">{t("ftr_priv")}</span>
        </div>
      </footer>

      {emailModalOpen && (
        <EmailDraftModal emailData={emailData} onClose={() => setEmailModalOpen(false)} />
      )}
    </div>
  );
}
