import { useEffect, useState } from "react";
import { X, Copy, Check, Download, Sparkles } from "lucide-react";

export default function EmailDraftModal({ emailData, onClose }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!emailData) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [emailData, onClose]);

  if (!emailData) return null;

  const fullText = `Subject: ${emailData.subject}\n\n${emailData.body}`;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([fullText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "pfguard-hr-escalation-email.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 p-0 sm:p-4 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90vh] w-full max-w-2xl flex-col rounded-t-2xl sm:rounded-2xl border border-slate-200 bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between gap-2 border-b border-slate-200 px-4 sm:px-5 py-3.5 sm:py-4">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <Sparkles className="h-5 w-5 shrink-0 text-blue-600" />
            <h3 className="text-sm sm:text-base font-bold text-slate-900">
              HR Escalation Email Draft
            </h3>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                emailData.used_bedrock
                  ? "bg-purple-100 text-purple-800"
                  : "bg-slate-100 text-slate-700"
              }`}
            >
              {emailData.used_bedrock ? "Amazon Bedrock • PII Masked" : "Smart Template • PII Masked"}
            </span>
          </div>
          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto space-y-3 p-4 sm:p-5">
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Subject
            </label>
            <div className="mt-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs sm:text-sm font-medium text-slate-900 break-words">
              {emailData.subject}
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Email Body
            </label>
            <pre className="mt-1 whitespace-pre-wrap rounded-lg border border-slate-200 bg-slate-50 p-3 font-sans text-xs sm:text-sm leading-relaxed text-slate-800">
              {emailData.body}
            </pre>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-200 px-4 sm:px-5 py-3.5">
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Download className="h-4 w-4" />
            Download .txt
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs sm:text-sm font-medium text-white hover:bg-blue-700 cursor-pointer"
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copied ? "Copied!" : "Copy Email"}
          </button>
        </div>
      </div>
    </div>
  );
}
