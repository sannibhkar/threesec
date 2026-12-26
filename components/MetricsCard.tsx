"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  Activity,
  AlertTriangle,
  Bot,
  Calculator,
  CheckCircle2,
  Clock,
  IndianRupee,
  SearchCode,
  ShieldAlert,
  XCircle,
} from "lucide-react";
import { formatCurrency, getEffectiveGeoBenchmarks } from "@/lib/geo";
import { formatCompactNumber, formatInr } from "@/lib/metrics";
import type {
  DeterministicMetrics,
  GeoId,
  ThreeSecMode,
  IndiaRegionId,
} from "@/lib/types";
import { HookTimerPreview } from "./HookTimerPreview";
import { InfoTooltip } from "./InfoTooltip";

interface MetricsCardProps {
  metrics: DeterministicMetrics;
  mode: ThreeSecMode;
  geoId: GeoId;
  indiaRegionId: IndiaRegionId;
  currencyMode: "inr" | "local";
  simpleMode?: boolean;
}

export function MetricsCard({
  metrics,
  mode,
  geoId,
  indiaRegionId,
  currencyMode,
  simpleMode = false,
}: MetricsCardProps) {
  const [showBreakdown, setShowBreakdown] = React.useState(false);
  const { speaking, cringeMatches, cringeScore, influencer, paidSocial, googleAds, seoGeo } =
    metrics;
  const hookPct = Math.min(100, (speaking.hookWordCount / 14) * 100);
  const geoInfo = getEffectiveGeoBenchmarks(geoId, indiaRegionId);
  const fmt = (inr: number, digits = 0) =>
    formatCurrency(inr, geoInfo.geo, currencyMode, digits);

  return (
    <div className="glass-panel rounded-2xl p-4 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-cyan-500" />
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Deterministic Math Engine
          </h3>
        </div>
        <span className="font-mono text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border border-cyan-500/25">
          Zero LLM Math
        </span>
      </div>

      {/* Speaking Speed Check */}
      <div
        className={`rounded-xl p-3 border transition-colors ${
          speaking.isHookTooLong
            ? "bg-rose-500/10 border-rose-500/35"
            : speaking.wordCount === 0
              ? "bg-slate-100/60 dark:bg-white/[0.03] border-slate-200/70 dark:border-white/[0.08]"
              : "bg-emerald-500/10 border-emerald-500/30"
        }`}
      >
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100">
            <Clock className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
            Speaking / Read-Speed
            <InfoTooltip term="speaking_speed" />
          </span>
          <span className="font-mono text-xs font-bold text-slate-900 dark:text-white">
            {speaking.estimatedSeconds.toFixed(1)}s
          </span>
        </div>

        <div className="flex items-baseline justify-between text-[11px] mb-2">
          <span className="text-slate-600 dark:text-slate-300">
            <strong className="font-mono">{speaking.wordCount}</strong> words ÷ 2.6 w/s
          </span>
          <span
            className={`font-mono font-semibold ${
              speaking.isHookTooLong
                ? "text-rose-600 dark:text-rose-300"
                : speaking.wordCount === 0
                  ? "text-slate-400"
                  : "text-emerald-700 dark:text-emerald-300"
            }`}
          >
            Hook: {speaking.hookWordCount}w (~{speaking.hookEstimatedSeconds}s)
          </span>
        </div>

        <div className="relative h-2 rounded-full bg-slate-200/80 dark:bg-white/10 overflow-hidden">
          <motion.div
            animate={{ width: `${hookPct}%` }}
            transition={{ type: "spring", stiffness: 260, damping: 28 }}
            className={`h-full rounded-full ${
              speaking.isHookTooLong
                ? "bg-gradient-to-r from-amber-500 to-rose-500"
                : "bg-gradient-to-r from-cyan-400 to-emerald-500"
            }`}
          />
          <div
            style={{ left: `${(9 / 14) * 100}%` }}
            className="absolute top-0 bottom-0 w-[2px] bg-slate-900/40 dark:bg-white/70"
          />
        </div>

        <p className="mt-1.5 text-[11px] leading-snug flex items-center gap-1.5">
          {speaking.wordCount === 0 ? (
            <span className="text-slate-500 dark:text-slate-400">
              Target opening: {speaking.targetHookWords} (~3s).
            </span>
          ) : speaking.isHookTooLong ? (
            <>
              <AlertTriangle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
              <span className="text-rose-700 dark:text-rose-300 font-medium">
                Opening exceeds 3s limit ({speaking.hookWordCount}w). Trim to 8–9 words!
              </span>
            </>
          ) : (
            <>
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
              <span className="text-emerald-700 dark:text-emerald-300 font-medium">
                Tight opening budget ({speaking.hookWordCount}/9 words).
              </span>
            </>
          )}
        </p>

        <HookTimerPreview hookText={speaking.hookText} />
      </div>

      {/* Mode: Meta / LinkedIn Paid Social */}
      {mode === "paid" && paidSocial && (
        <div className="rounded-xl p-3 bg-indigo-500/[0.06] border border-indigo-500/25 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-white">
              <Calculator className="w-3.5 h-3.5 text-indigo-400" />
              {paidSocial.channel === "linkedin" ? "LinkedIn" : "Meta"} Ads Economics
            </span>
            <span
              className={`font-mono text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                paidSocial.merStatus === "profitable"
                  ? "bg-emerald-500/20 text-emerald-700 dark:text-emerald-300"
                  : paidSocial.merStatus === "bleeding"
                    ? "bg-rose-500/20 text-rose-600 dark:text-rose-300"
                    : "bg-amber-500/20 text-amber-700 dark:text-amber-300"
              }`}
            >
              {paidSocial.merStatus}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-lg p-2 bg-white/75 dark:bg-[#080c15]/70 border border-slate-200/70 dark:border-white/[0.08]">
              <div className="flex items-center gap-1 text-[10px] font-mono uppercase text-slate-500">
                Impr / Reach
              </div>
              <p className="font-mono text-sm font-bold text-slate-900 dark:text-white">
                {formatCompactNumber(paidSocial.impressions)} / {formatCompactNumber(paidSocial.reach)}
              </p>
            </div>
            <div className="rounded-lg p-2 bg-white/75 dark:bg-[#080c15]/70 border border-slate-200/70 dark:border-white/[0.08]">
              <div className="flex items-center gap-1 text-[10px] font-mono uppercase text-slate-500">
                Clicks · Eff. CPC <InfoTooltip term="cpc" />
              </div>
              <p className="font-mono text-sm font-bold text-slate-900 dark:text-white">
                {formatCompactNumber(paidSocial.clicks)} · {fmt(paidSocial.effectiveCpcInr, 1)}
              </p>
            </div>
            <div className="rounded-lg p-2 bg-white/75 dark:bg-[#080c15]/70 border border-slate-200/70 dark:border-white/[0.08]">
              <div className="flex items-center gap-1 text-[10px] font-mono uppercase text-slate-500">
                Orders · CAC <InfoTooltip term="cac_roas" />
              </div>
              <p className="font-mono text-sm font-bold text-slate-900 dark:text-white">
                {paidSocial.conversions.toFixed(1)} · {fmt(paidSocial.cacInr)}
              </p>
            </div>
            <div className="rounded-lg p-2 bg-white/75 dark:bg-[#080c15]/70 border border-slate-200/70 dark:border-white/[0.08]">
              <div className="flex items-center gap-1 text-[10px] font-mono uppercase text-slate-500">
                ROAS vs BE <InfoTooltip term="break_even_roas" />
              </div>
              <p
                className={`font-mono text-sm font-bold ${
                  paidSocial.roas >= paidSocial.breakEvenRoas
                    ? "text-emerald-600 dark:text-emerald-300"
                    : "text-rose-500"
                }`}
              >
                {paidSocial.roas.toFixed(2)}× / {paidSocial.breakEvenRoas.toFixed(2)}×
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] font-mono px-2.5 py-1.5 rounded-lg bg-slate-100/80 dark:bg-white/[0.04]">
            <span className="text-slate-500">Est. Net Profit</span>
            <span
              className={`font-bold ${
                paidSocial.netProfitInr >= 0
                  ? "text-emerald-600 dark:text-emerald-300"
                  : "text-rose-500"
              }`}
            >
              {paidSocial.netProfitInr >= 0 ? "+" : ""}
              {fmt(paidSocial.netProfitInr)}
            </span>
          </div>

          {paidSocial.frequencyWarning && (
            <p className="text-[11px] text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              {paidSocial.frequencyWarning}
            </p>
          )}
        </div>
      )}

      {/* Mode: Google Ads (Search / PMax) */}
      {mode === "google_ads" && googleAds && (
        <div className="rounded-xl p-3 bg-cyan-500/[0.06] border border-cyan-500/25 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-white">
              <SearchCode className="w-3.5 h-3.5 text-cyan-400" />
              Google Ads Exact Forecast
            </span>
            <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 inline-flex items-center gap-1">
              Ad Rank {googleAds.adRankProxy}/100 <InfoTooltip term="ad_rank" />
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-lg p-2 bg-white/75 dark:bg-[#080c15]/70 border border-slate-200/70 dark:border-white/[0.08]">
              <div className="flex items-center gap-1 text-[10px] font-mono uppercase text-slate-500">
                Eff. CPC <InfoTooltip term="quality_score" />
              </div>
              <p className="font-mono text-sm font-bold text-slate-900 dark:text-white">
                {fmt(googleAds.effectiveCpcInr, 1)}
              </p>
              <p className="text-[9px] text-slate-400 leading-tight">{googleAds.qsVerdict}</p>
            </div>

            <div className="rounded-lg p-2 bg-white/75 dark:bg-[#080c15]/70 border border-slate-200/70 dark:border-white/[0.08]">
              <div className="flex items-center gap-1 text-[10px] font-mono uppercase text-slate-500">
                Break-Even CPC <InfoTooltip term="break_even_cpc" />
              </div>
              <p
                className={`font-mono text-sm font-bold ${
                  googleAds.isCpcProfitable
                    ? "text-emerald-600 dark:text-emerald-300"
                    : "text-rose-500"
                }`}
              >
                {fmt(googleAds.breakEvenCpcInr, 1)}
              </p>
              <p className="text-[9px] text-slate-400 leading-tight">
                {googleAds.isCpcProfitable ? "Headroom OK" : "Overpaying/click"}
              </p>
            </div>

            <div className="rounded-lg p-2 bg-amber-500/[0.08] border border-amber-500/25">
              <div className="flex items-center gap-1 text-[10px] font-mono uppercase text-amber-700 dark:text-amber-300">
                Match Waste <InfoTooltip term="match_type" />
              </div>
              <p className="font-mono text-sm font-bold text-amber-800 dark:text-amber-200">
                -{googleAds.wastedSpendPct}% ({fmt(googleAds.wastedSpendInr)})
              </p>
            </div>

            <div className="rounded-lg p-2 bg-white/75 dark:bg-[#080c15]/70 border border-slate-200/70 dark:border-white/[0.08]">
              <div className="flex items-center gap-1 text-[10px] font-mono uppercase text-slate-500">
                ROAS · Orders
              </div>
              <p
                className={`font-mono text-sm font-bold ${
                  googleAds.roas >= googleAds.breakEvenRoas
                    ? "text-emerald-600 dark:text-emerald-300"
                    : "text-rose-500"
                }`}
              >
                {googleAds.roas.toFixed(2)}× · {googleAds.conversions.toFixed(1)}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] font-mono px-2.5 py-1.5 rounded-lg bg-slate-100/80 dark:bg-white/[0.04]">
            <span className="text-slate-500">Est. CPL / CAC</span>
            <span className="font-bold text-slate-900 dark:text-white">
              {fmt(googleAds.cplOrCacInr)}
            </span>
          </div>
        </div>
      )}

      {/* Mode: SEO & GEO / AI Search */}
      {mode === "seo_geo" && seoGeo && (
        <div className="rounded-xl p-3 bg-emerald-500/[0.06] border border-emerald-500/25 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-white">
              <Bot className="w-3.5 h-3.5 text-emerald-400" />
              SEO + AI Citation Readiness
            </span>
            <span
              className={`font-mono text-[10px] font-bold px-2 py-0.5 rounded-full ${
                seoGeo.citationReadinessScore >= 75
                  ? "bg-emerald-500/20 text-emerald-700 dark:text-emerald-300"
                  : seoGeo.citationReadinessScore >= 45
                    ? "bg-amber-500/20 text-amber-700 dark:text-amber-300"
                    : "bg-rose-500/20 text-rose-600 dark:text-rose-300"
              }`}
            >
              GEO {seoGeo.citationReadinessScore}/100
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-lg p-2 bg-white/75 dark:bg-[#080c15]/70 border border-slate-200/70 dark:border-white/[0.08]">
              <div className="flex items-center gap-1 text-[10px] font-mono uppercase text-slate-500">
                Eff. CTR <InfoTooltip term="zero_click" />
              </div>
              <p className="font-mono text-sm font-bold text-slate-900 dark:text-white">
                {seoGeo.effectiveCtrPct}%
              </p>
              <p className="text-[9px] text-slate-400">
                Base {seoGeo.baseCtrPct}% {seoGeo.aiOverviewTaxPct > 0 ? `(-${seoGeo.aiOverviewTaxPct}% AI tax)` : ""}
              </p>
            </div>

            <div className="rounded-lg p-2 bg-white/75 dark:bg-[#080c15]/70 border border-slate-200/70 dark:border-white/[0.08]">
              <div className="flex items-center gap-1 text-[10px] font-mono uppercase text-slate-500">
                Visits / mo
              </div>
              <p className="font-mono text-sm font-bold text-slate-900 dark:text-white">
                {formatCompactNumber(seoGeo.organicVisitsMonthly)}
              </p>
              <p className="text-[9px] text-slate-400">
                KD: {seoGeo.difficultyLabel}
              </p>
            </div>

            <div className="col-span-2 rounded-lg p-2 bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-between">
              <div className="flex items-center gap-1 text-[10px] font-mono uppercase text-emerald-700 dark:text-emerald-300">
                Equiv. Ad Value / mo <InfoTooltip term="traffic_value" />
              </div>
              <div className="text-right">
                <span className="font-mono text-sm font-bold text-emerald-800 dark:text-emerald-200">
                  {fmt(seoGeo.trafficValueInr)}
                </span>
                <span className="block font-mono text-[9px] text-emerald-700/80 dark:text-emerald-300/80">
                  {fmt(seoGeo.annualizedTrafficValueInr)} / yr saved
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-1 pt-0.5">
            {seoGeo.signals.map((sig) => (
              <div key={sig.label} className="flex items-start gap-1.5 text-[11px]">
                {sig.passed ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" />
                )}
                <span className="text-slate-700 dark:text-slate-300 leading-snug">
                  <strong>{sig.label}:</strong> {sig.detail}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Mode: Influencer Unit Economics */}
      {mode === "influencer" && influencer && (
        <div className="rounded-xl p-3 bg-indigo-500/[0.06] border border-indigo-500/25 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-white">
              <IndianRupee className="w-3.5 h-3.5 text-emerald-500" />
              Influencer Unit Economics
            </span>
            <span
              className={`font-mono text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                influencer.cpmVerdict === "great"
                  ? "bg-emerald-500/20 text-emerald-700 dark:text-emerald-300"
                  : influencer.cpmVerdict === "steep"
                    ? "bg-rose-500/20 text-rose-600 dark:text-rose-300"
                    : "bg-amber-500/20 text-amber-700 dark:text-amber-300"
              }`}
            >
              {influencer.cpmVerdictLabel}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-lg p-2.5 bg-white/75 dark:bg-[#080c15]/70 border border-slate-200/70 dark:border-white/[0.08]">
              <div className="flex items-center gap-1 text-[10px] font-mono uppercase text-slate-500">
                CPM <InfoTooltip term="cpm" />
              </div>
              <p className="font-mono text-base font-bold text-slate-900 dark:text-white mt-0.5">
                {formatInr(influencer.cpm, 1)}
              </p>
            </div>
            <div className="rounded-lg p-2.5 bg-white/75 dark:bg-[#080c15]/70 border border-slate-200/70 dark:border-white/[0.08]">
              <div className="flex items-center gap-1 text-[10px] font-mono uppercase text-slate-500">
                CPV <InfoTooltip term="cpv" />
              </div>
              <p className="font-mono text-base font-bold text-slate-900 dark:text-white mt-0.5">
                {formatInr(influencer.cpv, 2)}
              </p>
            </div>
            <div className="rounded-lg p-2.5 bg-white/75 dark:bg-[#080c15]/70 border border-slate-200/70 dark:border-white/[0.08]">
              <div className="flex items-center gap-1 text-[10px] font-mono uppercase text-slate-500">
                Break-Even <InfoTooltip term="break_even" />
              </div>
              <p className="font-mono text-base font-bold text-slate-900 dark:text-white mt-0.5">
                {influencer.breakEvenOrdersCeil}{" "}
                <span className="text-[10px] font-normal text-slate-400">orders</span>
              </p>
            </div>
            <div className="rounded-lg p-2.5 bg-amber-500/[0.08] border border-amber-500/25">
              <div className="flex items-center gap-1 text-[10px] font-mono uppercase text-amber-700 dark:text-amber-300">
                50% Margin <InfoTooltip term="cac_roas" />
              </div>
              <p className="font-mono text-base font-bold text-amber-800 dark:text-amber-200 mt-0.5">
                {influencer.breakEvenOrders50MarginCeil}{" "}
                <span className="text-[10px] font-normal opacity-80">orders</span>
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Cringe / Jargon Scanner (compact in Simple mode) */}
      {simpleMode && !showBreakdown ? (
        <button
          type="button"
          onClick={() => setShowBreakdown(true)}
          className="w-full rounded-xl px-3 py-2 bg-slate-100/60 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/[0.08] flex items-center justify-between text-xs cursor-pointer hover:border-indigo-400/40 transition-colors"
        >
          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-100">
            <ShieldAlert className="w-3.5 h-3.5 text-amber-500" />
            Jargon Scan: {cringeMatches.length} {cringeMatches.length === 1 ? "hit" : "hits"}
          </span>
          <span className="font-mono text-[10px] text-indigo-500 font-semibold">
            Details ▾
          </span>
        </button>
      ) : (
        <div className="rounded-xl p-3 bg-slate-100/60 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/[0.08]">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100">
              <ShieldAlert className="w-3.5 h-3.5 text-amber-500" />
              Cringe / Jargon Scanner
              <InfoTooltip term="native_blend" />
            </span>
            <div className="flex items-center gap-1.5">
              <span
                className={`font-mono text-[11px] font-bold px-2 py-0.5 rounded-md ${
                  cringeMatches.length === 0
                    ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                    : cringeScore >= 40
                      ? "bg-rose-500/15 text-rose-600 dark:text-rose-300"
                      : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                }`}
              >
                {cringeMatches.length} {cringeMatches.length === 1 ? "hit" : "hits"} · {cringeScore}/100
              </span>
              {simpleMode && (
                <button
                  type="button"
                  onClick={() => setShowBreakdown(false)}
                  className="text-[10px] font-mono text-slate-400 hover:text-slate-200 cursor-pointer"
                >
                  Hide
                </button>
              )}
            </div>
          </div>

          {cringeMatches.length === 0 ? (
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Clean draft — no robotic clichés found.
            </p>
          ) : (
            <div className="space-y-1.5">
              {cringeMatches.slice(0, 5).map((m, idx) => (
                <div key={`${m.index}-${idx}`} className="flex items-start gap-2 text-[11px]">
                  <span
                    className={`font-mono font-semibold px-1.5 py-0.5 rounded shrink-0 ${
                      m.severity === "high"
                        ? "bg-rose-500/15 text-rose-600 dark:text-rose-300 border border-rose-500/30"
                        : "bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30"
                    }`}
                  >
                    &ldquo;{m.matchedText}&rdquo;
                  </span>
                  <span className="text-slate-600 dark:text-slate-400 leading-snug">
                    {m.reason}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
