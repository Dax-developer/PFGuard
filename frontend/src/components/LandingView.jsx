import { Shield, ArrowRight, Play, Lock, CheckCircle2 } from "lucide-react";
import { GAP_COMPARISON } from "../data/knowledge";

export default function LandingView({ t, onStartAudit, onRunSample }) {
  return (
    <div className="space-y-8 sm:space-y-10">
      {/* Hero Section */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="h-1.5 w-full bg-gradient-to-r from-amber-500 via-blue-800 to-emerald-600" />
        <div className="p-6 sm:p-10 space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
            <Shield className="h-3.5 w-3.5 text-emerald-600" />
            <span>{t("hero_pill")}</span>
          </div>

          <h1 className="max-w-3xl text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900 leading-tight">
            {t("hero_title")}
          </h1>

          <p className="max-w-3xl text-sm sm:text-base text-slate-600 leading-relaxed">
            {t("hero_sub")}
          </p>

          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            <button
              type="button"
              onClick={onStartAudit}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-blue-800 px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-blue-900 transition cursor-pointer"
            >
              {t("hero_cta1")}
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onRunSample}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-6 py-3 text-sm font-bold text-slate-800 hover:bg-slate-100 transition cursor-pointer"
            >
              <Play className="h-4 w-4 text-blue-700" />
              {t("hero_cta2")}
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500 pt-1">
            <Lock className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
            <span>{t("hero_note")}</span>
          </div>
        </div>
      </section>

      {/* 4 Stat Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {[
          { b: t("stat1_b"), s: t("stat1_s"), e: t("stat1_e"), hot: false },
          { b: t("stat2_b"), s: t("stat2_s"), e: t("stat2_e"), hot: false },
          { b: t("stat3_b"), s: t("stat3_s"), e: t("stat3_e"), hot: true },
          { b: t("stat4_b"), s: t("stat4_s"), e: t("stat4_e"), hot: false },
        ].map((item) => (
          <div
            key={item.s}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-1"
          >
            <div
              className={`text-2xl sm:text-3xl font-extrabold tabular-nums ${
                item.hot ? "text-amber-600" : "text-blue-900"
              }`}
            >
              {item.b}
            </div>
            <div className="text-sm font-bold text-slate-900">{item.s}</div>
            <div className="text-xs text-slate-500">{item.e}</div>
          </div>
        ))}
      </section>

      {/* 3-Step Workflow */}
      <section className="space-y-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-blue-800">
            Pre-flight, not post-mortem
          </span>
          <h2 className="mt-1 text-xl sm:text-2xl font-extrabold text-slate-900">
            {t("how_title")}
          </h2>
          <p className="mt-1 text-sm text-slate-600">{t("how_sub")}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { n: "1", title: t("step1_t"), desc: t("step1_d") },
            { n: "2", title: t("step2_t"), desc: t("step2_d") },
            { n: "3", title: t("step3_t"), desc: t("step3_d") },
          ].map((st) => (
            <div
              key={st.n}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-2.5"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-900 text-xs font-extrabold text-white">
                {st.n}
              </div>
              <h3 className="text-base font-bold text-slate-900">{st.title}</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{st.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Comparison Table */}
      <section className="space-y-3">
        <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
          Why PFGuard Beats Portals &amp; Agents
        </h2>
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
          <table className="w-full min-w-[600px] text-left text-xs sm:text-sm">
            <thead className="bg-slate-900 text-white">
              <tr>
                <th className="px-4 py-3 font-semibold">Channel</th>
                <th className="px-4 py-3 font-semibold">What it does</th>
                <th className="px-4 py-3 font-semibold">Security &amp; Accuracy Gap</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {GAP_COMPARISON.map((row, idx) => (
                <tr
                  key={row.channel}
                  className={idx === GAP_COMPARISON.length - 1 ? "bg-emerald-50/70" : "bg-white"}
                >
                  <td className="px-4 py-3 font-bold text-slate-900">
                    <span className="inline-flex items-center gap-1.5">
                      {idx === GAP_COMPARISON.length - 1 && (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                      )}
                      {row.channel}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-700">{row.does}</td>
                  <td className="px-4 py-3 text-slate-600">{row.gap}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
