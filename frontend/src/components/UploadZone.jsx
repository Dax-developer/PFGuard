import { useRef, useState } from "react";
import { FileUp, ShieldCheck, AlertTriangle, Flame } from "lucide-react";

const SCENARIOS = [
  {
    id: "clean",
    title: "Clean Passbook",
    subtitle: "0% Risk • All 6 Pass",
    icon: ShieldCheck,
    style: "border-emerald-200 bg-emerald-50/70 hover:bg-emerald-50 text-emerald-900",
    badge: "text-emerald-700 bg-emerald-100",
  },
  {
    id: "eps_trap",
    title: "EPS Wage Trap",
    subtitle: "25% • Wage > ₹15,000",
    icon: AlertTriangle,
    style: "border-amber-200 bg-amber-50/70 hover:bg-amber-50 text-amber-900",
    badge: "text-amber-700 bg-amber-100",
  },
  {
    id: "critical",
    title: "Critical Multi-Error",
    subtitle: "100% High • All 6 Triggered",
    icon: Flame,
    style: "border-red-200 bg-red-50/70 hover:bg-red-50 text-red-900",
    badge: "text-red-700 bg-red-100",
  },
];

export default function UploadZone({ onFileSelect, onSampleSelect, disabled }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    if (disabled) return;
    const file = e.dataTransfer.files?.[0];
    if (file) onFileSelect(file);
  };

  return (
    <div className="space-y-5">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => !disabled && inputRef.current?.click()}
        className={`cursor-pointer rounded-2xl border-2 border-dashed p-6 sm:p-10 text-center transition ${
          dragging
            ? "border-blue-600 bg-blue-50"
            : "border-slate-300 bg-white hover:border-blue-500 hover:bg-slate-50/60"
        } ${disabled ? "pointer-events-none opacity-60" : ""}`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf,.pdf"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onFileSelect(file);
            e.target.value = "";
          }}
        />
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
          <FileUp className="h-6 w-6" />
        </div>
        <h2 className="text-base sm:text-lg font-semibold text-slate-900">
          Drop your EPFO Passbook PDF here
        </h2>
        <p className="mx-auto mt-1 max-w-md text-xs sm:text-sm text-slate-500">
          Uploads directly to Amazon S3 via pre-signed URL • Auto-deleted within 24 hours
        </p>
        <span className="mt-4 inline-flex min-h-[44px] items-center rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm">
          Choose PDF File
        </span>
      </div>

      <div>
        <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Or run an instant 1-Click Synthetic Demo (S3 + Lambda + DynamoDB)
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {SCENARIOS.map((s) => {
            const Icon = s.icon;
            return (
              <button
                key={s.id}
                type="button"
                disabled={disabled}
                onClick={() => onSampleSelect(s.id)}
                className={`flex min-h-[60px] items-center gap-3 rounded-xl border p-3.5 text-left transition shadow-xs ${s.style} ${
                  disabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer"
                }`}
              >
                <div className={`shrink-0 rounded-lg p-2 ${s.badge}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold">{s.title}</div>
                  <div className="truncate text-xs opacity-80">{s.subtitle}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
