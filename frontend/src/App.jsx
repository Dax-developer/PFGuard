import { useState } from "react";
import {
  Sparkles,
  Download,
  RotateCcw,
  Loader2,
  AlertCircle,
  Database,
  HardDrive,
  ShieldCheck,
} from "lucide-react";
import Sidebar from "./components/Sidebar";
import KpiStrip from "./components/KpiStrip";
import UploadZone from "./components/UploadZone";
import RiskGauge from "./components/RiskGauge";
import RulesTable from "./components/RulesTable";
import EmailDraftModal from "./components/EmailDraftModal";
import { uploadAndAnalyze, analyzeSample, generateEmail } from "./services/api";

export default function App() {
  const [stage, setStage] = useState("idle"); // idle | uploading | analyzing | result
  const [activeTab, setActiveTab] = useState("audit"); // audit | rules | roadmap | telemetry
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [emailData, setEmailData] = useState(null);
  const [emailLoading, setEmailLoading] = useState(false);

  const handleFile = async (file) => {
    setError("");
    try {
      const data = await uploadAndAnalyze(file, setStage);
      setResult(data);
      setStage("result");
      setActiveTab("audit");
    } catch (err) {
      setError(err.message || "Could not analyze PDF.");
      setStage("idle");
    }
  };

  const handleSample = async (sampleName) => {
    setError("");
    try {
      const data = await analyzeSample(sampleName, setStage);
      setResult(data);
      setStage("result");
      setActiveTab("audit");
    } catch (err) {
      setError(err.message || "Could not run sample audit.");
      setStage("idle");
    }
  };

  const handleGenerateEmail = async () => {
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

  const reset = () => {
    setStage("idle");
    setActiveTab("audit");
    setResult(null);
    setEmailData(null);
    setError("");
  };

  const prioritizedFixes = result
    ? [...result.rules]
        .filter((r) => r.status !== "PASS")
        .sort((a, b) => b.weight - a.weight)
    : [];

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-slate-50 text-slate-900">
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} result={result} />

      <main className="flex-1 min-w-0 p-4 pb-24 sm:p-6 sm:pb-24 lg:pb-8 space-y-5 sm:space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900">
              Pre-Claim Risk Intelligence
            </h1>
            <p className="text-xs text-slate-500">
              Serverless EPFO compliance analyzer powered by S3, Lambda, DynamoDB &amp; Bedrock
            </p>
          </div>

          {stage === "result" && result && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={reset}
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
                onClick={handleGenerateEmail}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60 cursor-pointer"
              >
                {emailLoading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5" />
                )}
                Draft HR Email
              </button>
            </div>
          )}
        </div>

        {error && (
          <div className="flex items-center gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm text-red-800">
            <AlertCircle className="h-5 w-5 shrink-0 text-red-600" />
            <span className="break-words">{error}</span>
          </div>
        )}

        {(stage === "uploading" || stage === "analyzing") && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-8 sm:p-12 text-center shadow-xs">
            <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
            <h3 className="mt-4 text-sm sm:text-base font-semibold text-slate-900">
              {stage === "uploading"
                ? "Uploading PDF securely to Amazon S3..."
                : "Running 6 EPFO compliance rules on AWS Lambda..."}
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              PII will be masked before saving audit summary to DynamoDB.
            </p>
          </div>
        )}

        {stage === "idle" && (
          <UploadZone onFileSelect={handleFile} onSampleSelect={handleSample} disabled={false} />
        )}

        {stage === "result" && result && (
          <div className="space-y-5 sm:space-y-6">
            <KpiStrip result={result} />

            {activeTab === "audit" && (
              <div className="grid gap-5 xl:grid-cols-12">
                <div className="xl:col-span-4">
                  <RiskGauge result={result} />
                </div>
                <div className="xl:col-span-8">
                  <RulesTable rules={result.rules} />
                </div>
              </div>
            )}

            {activeTab === "rules" && <RulesTable rules={result.rules} />}

            {activeTab === "roadmap" && (
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-slate-900">
                  Fix Priority Roadmap (Ordered by Rejection Impact)
                </h3>
                {prioritizedFixes.length === 0 ? (
                  <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
                    <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-600" />
                    Zero blockers detected — your EPFO passbook is claim ready!
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {prioritizedFixes.map((rule, index) => (
                      <div
                        key={rule.rule_id}
                        className="flex items-start gap-3.5 rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
                      >
                        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
                          {index + 1}
                        </div>
                        <div className="min-w-0 space-y-1">
                          <div className="text-sm font-bold text-slate-900">
                            {rule.rule_id}: {rule.name}{" "}
                            <span className="text-xs font-semibold text-red-600">
                              ({rule.weight}% Risk)
                            </span>
                          </div>
                          <div className="break-words text-xs text-slate-600">{rule.fix_action}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === "telemetry" && (
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-slate-900">
                  Live AWS Cloud &amp; Privacy Trace
                </h3>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs space-y-2">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700">
                      <HardDrive className="h-4 w-4 text-blue-600" />
                      Amazon S3 Pre-Signed Storage
                    </div>
                    <div className="font-mono text-xs text-slate-600 break-all">
                      s3://pfguard-uploads-726016642612/{result.s3_key}
                    </div>
                    <div className="text-xs font-medium text-emerald-600">
                      Lifecycle Policy: Auto-deletes after 24 hours
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs space-y-2">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700">
                      <Database className="h-4 w-4 text-blue-600" />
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
              </div>
            )}
          </div>
        )}
      </main>

      <EmailDraftModal emailData={emailData} onClose={() => setEmailData(null)} />
    </div>
  );
}
