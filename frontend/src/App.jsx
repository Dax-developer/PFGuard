import { useState } from "react";
import { Shield, Sparkles, Download, RotateCcw, Loader2, AlertCircle } from "lucide-react";
import UploadZone from "./components/UploadZone";
import RiskGauge from "./components/RiskGauge";
import RulesTable from "./components/RulesTable";
import EmailDraftModal from "./components/EmailDraftModal";
import { uploadAndAnalyze, analyzeSample, generateEmail } from "./services/api";

const STEPS = [
  "1. Upload PDF",
  "2. 6-Rule Audit",
  "3. Fix Plan",
  "4. HR Escalation",
];

export default function App() {
  const [stage, setStage] = useState("idle"); // idle | uploading | analyzing | result
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [emailData, setEmailData] = useState(null);
  const [emailLoading, setEmailLoading] = useState(false);

  const activeStep = emailData ? 3 : result ? 2 : stage === "analyzing" ? 1 : 0;

  const handleFile = async (file) => {
    setError("");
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
    try {
      const data = await analyzeSample(sampleName, setStage);
      setResult(data);
      setStage("result");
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
    setResult(null);
    setEmailData(null);
    setError("");
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-900 text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600">
              <Shield className="h-5 w-5 text-white" />
            </div>
            <div>
              <div className="text-base font-bold leading-tight">PFGuard</div>
              <div className="text-[11px] text-slate-400">
                EPFO Claim Rejection Risk &amp; Compliance Analyzer
              </div>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-2 text-xs font-medium">
            <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-emerald-300 border border-emerald-500/30">
              AWS Serverless
            </span>
            <span className="rounded-full bg-blue-500/15 px-3 py-1 text-blue-300 border border-blue-500/30">
              24h S3 Auto-Delete
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 space-y-6">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {STEPS.map((label, idx) => (
            <div
              key={label}
              className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                idx <= activeStep
                  ? "border-blue-200 bg-blue-50 text-blue-800"
                  : "border-slate-200 bg-white text-slate-400"
              }`}
            >
              {label}
            </div>
          ))}
        </div>

        {error && (
          <div className="flex items-center gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            <AlertCircle className="h-5 w-5 shrink-0 text-red-600" />
            <span>{error}</span>
          </div>
        )}

        {(stage === "uploading" || stage === "analyzing") && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-xs">
            <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
            <h3 className="mt-4 text-base font-semibold text-slate-900">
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
          <UploadZone
            onFileSelect={handleFile}
            onSampleSelect={handleSample}
            disabled={false}
          />
        )}

        {stage === "result" && result && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Compliance Audit Report</h2>
                <p className="text-xs text-slate-500">
                  Deterministic 6-rule inspection completed on AWS Lambda &amp; logged to DynamoDB.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={reset}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                  Analyze Another PDF
                </button>
                <button
                  type="button"
                  onClick={handleDownloadJson}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <Download className="h-4 w-4" />
                  Download JSON
                </button>
                <button
                  type="button"
                  disabled={emailLoading}
                  onClick={handleGenerateEmail}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60 cursor-pointer"
                >
                  {emailLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Sparkles className="h-4 w-4" />
                  )}
                  Generate HR Escalation Email
                </button>
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <RiskGauge result={result} />
              </div>
              <div className="lg:col-span-8">
                <RulesTable rules={result.rules} />
              </div>
            </div>
          </div>
        )}
      </main>

      <EmailDraftModal emailData={emailData} onClose={() => setEmailData(null)} />
    </div>
  );
}
