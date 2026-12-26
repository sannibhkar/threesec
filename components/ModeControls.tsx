"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bot,
  Calculator,
  ChevronDown,
  Clapperboard,
  Flame,
  Handshake,
  IndianRupee,
  Megaphone,
  Plus,
  SearchCode,
  SlidersHorizontal,
  Users,
} from "lucide-react";
import {
  BUILT_IN_NICHES,
  FUNNEL_STAGES,
  MODES,
  getBrandSafetyLabel,
  getPacingLabel,
  getSkepticismLabel,
} from "@/lib/presets";
import { formatCurrency, getEffectiveGeoBenchmarks } from "@/lib/geo";
import { formatCompactNumber, formatInr } from "@/lib/metrics";
import { sound } from "@/lib/sound";
import type {
  ChaosSliders,
  FunnelStage,
  GeoId,
  GoogleAdsInputs,
  ThreeSecMode,
  IndiaRegionId,
  InfluencerInputs,
  PaidSocialInputs,
  Platform,
  SeoGeoInputs,
} from "@/lib/types";
import { InfoTooltip } from "./InfoTooltip";

interface ModeControlsProps {
  mode: ThreeSecMode;
  onModeChange: (mode: ThreeSecMode) => void;
  platform: Platform;
  onPlatformChange: (p: Platform) => void;
  funnelStage: FunnelStage;
  onFunnelChange: (f: FunnelStage) => void;
  niche: string;
  onNicheChange: (n: string) => void;
  customNiches: string[];
  onAddCustomNiche: (n: string) => void;
  geoId: GeoId;
  indiaRegionId: IndiaRegionId;
  currencyMode: "inr" | "local";
  sliders: ChaosSliders;
  onSlidersChange: (s: ChaosSliders) => void;
  influencer: InfluencerInputs;
  onInfluencerChange: (i: InfluencerInputs) => void;
  paidSocial: PaidSocialInputs;
  onPaidSocialChange: (p: PaidSocialInputs) => void;
  googleAds: GoogleAdsInputs;
  onGoogleAdsChange: (g: GoogleAdsInputs) => void;
  seoGeo: SeoGeoInputs;
  onSeoGeoChange: (s: SeoGeoInputs) => void;
  simpleMode?: boolean;
}

const MODE_ICONS: Record<ThreeSecMode, React.ComponentType<{ className?: string }>> = {
  organic: Clapperboard,
  paid: Megaphone,
  google_ads: SearchCode,
  seo_geo: Bot,
  influencer: Handshake,
};

function sliderTrackBg(value: number, color: string) {
  return `linear-gradient(to right, ${color} 0%, ${color} ${value}%, rgba(148,163,184,0.22) ${value}%, rgba(148,163,184,0.22) 100%)`;
}

export function ModeControls({
  mode,
  onModeChange,
  platform,
  onPlatformChange,
  funnelStage,
  onFunnelChange,
  niche,
  onNicheChange,
  customNiches,
  onAddCustomNiche,
  geoId,
  indiaRegionId,
  currencyMode,
  sliders,
  onSlidersChange,
  influencer,
  onInfluencerChange,
  paidSocial,
  onPaidSocialChange,
  googleAds,
  onGoogleAdsChange,
  seoGeo,
  onSeoGeoChange,
  simpleMode = false,
}: ModeControlsProps) {
  const [customDraft, setCustomDraft] = useState("");
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(!simpleMode);

  const activeModeDef = MODES.find((m) => m.id === mode) ?? MODES[0];
  const geoInfo = getEffectiveGeoBenchmarks(geoId, indiaRegionId);

  const submitCustomNiche = () => {
    const cleaned = customDraft.trim();
    if (!cleaned) return;
    sound.playSuccess();
    onAddCustomNiche(cleaned);
    onNicheChange(cleaned);
    setCustomDraft("");
    setShowCustomInput(false);
  };

  return (
    <div className="space-y-4">
      {/* 5-Mode Switcher Pill Bar */}
      <div className="glass-panel rounded-2xl p-1.5">
        <div
          role="tablist"
          aria-label="Diagnostic mode"
          className="grid grid-cols-5 gap-1"
        >
          {MODES.map((m) => {
            const Icon = MODE_ICONS[m.id];
            const active = mode === m.id;
            return (
              <button
                key={m.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => {
                  sound.playTick(0.95);
                  onModeChange(m.id);
                }}
                className={`relative px-1.5 py-2.5 rounded-xl transition-colors cursor-pointer flex flex-col items-center justify-center gap-1 ${
                  active
                    ? "text-white"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                {active && (
                  <motion.div
                    layoutId="active-mode-pill"
                    transition={{ type: "spring", stiffness: 450, damping: 34 }}
                    className="absolute inset-0 rounded-xl bg-gradient-to-br from-indigo-600 via-violet-600 to-indigo-500 shadow-lg shadow-indigo-500/30"
                  />
                )}
                <Icon className="relative z-10 w-4 h-4 shrink-0" />
                <span className="relative z-10 text-[10px] sm:text-[11px] font-semibold leading-none whitespace-nowrap">
                  {m.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
        <p className="px-2.5 pt-2 pb-1 text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 min-w-0 truncate">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500/80 shrink-0" />
            <span className="truncate">
              {simpleMode
                ? `${platform} · ${funnelStage} · ${niche}`
                : activeModeDef.subtitle}
            </span>
          </span>
          {simpleMode && (
            <button
              type="button"
              onClick={() => {
                sound.playTick(1.04);
                setDetailsOpen((v) => !v);
              }}
              className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-indigo-500 hover:text-indigo-400 shrink-0 cursor-pointer"
            >
              {detailsOpen ? "Less" : "Tune"}
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${
                  detailsOpen ? "rotate-180" : ""
                }`}
              />
            </button>
          )}
        </p>
      </div>

      {detailsOpen && (
      <>
      {/* Platform, Funnel & 16+ Custom Niches */}
      <div className="glass-panel rounded-2xl p-4 space-y-4">
        {/* Platform */}
        <div>
          <label className="text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold block mb-2">
            Primary Channel / Platform
          </label>
          <div className="flex flex-wrap gap-1.5">
            {activeModeDef.platforms.map((p) => {
              const active = platform === p;
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => {
                    sound.playTick(1.06);
                    onPlatformChange(p);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
                    active
                      ? "bg-indigo-500/15 border-indigo-500/45 text-indigo-700 dark:text-indigo-200 shadow-sm"
                      : "bg-slate-100/60 dark:bg-white/[0.03] border-slate-200/80 dark:border-white/[0.08] text-slate-600 dark:text-slate-400 hover:border-indigo-400/40"
                  }`}
                >
                  {p}
                </button>
              );
            })}
          </div>
        </div>

        {/* Funnel Stage */}
        <div>
          <div className="flex items-center gap-1.5 mb-2">
            <label className="text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold">
              Funnel Stage
            </label>
            <InfoTooltip term="funnel_stages" />
          </div>
          <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/[0.07]">
            {FUNNEL_STAGES.map((stage) => {
              const active = funnelStage === stage.id;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => {
                    sound.playTick(
                      stage.id === "TOFU" ? 0.9 : stage.id === "MOFU" ? 1.05 : 1.2
                    );
                    onFunnelChange(stage.id);
                  }}
                  className={`relative py-2 px-2 rounded-lg text-center transition-colors cursor-pointer ${
                    active
                      ? "text-indigo-700 dark:text-white"
                      : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white"
                  }`}
                >
                  {active && (
                    <motion.div
                      layoutId="active-funnel-pill"
                      transition={{ type: "spring", stiffness: 460, damping: 35 }}
                      className="absolute inset-0 rounded-lg bg-white dark:bg-indigo-500/25 border border-indigo-200 dark:border-indigo-400/40 shadow-sm"
                    />
                  )}
                  <span className="relative z-10 block font-mono text-xs font-bold">
                    {stage.label}
                  </span>
                  <span className="relative z-10 block text-[10px] opacity-80">
                    {stage.hint}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Niche / Industry (16 built-in + Custom Input!) */}
        <div>
          <div className="flex items-center justify-between gap-2 mb-2">
            <label className="text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold">
              Industry Niche ({BUILT_IN_NICHES.length + customNiches.length})
            </label>
            <button
              type="button"
              onClick={() => {
                sound.playTick(1.1);
                setShowCustomInput((v) => !v);
              }}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 hover:bg-emerald-500/20 cursor-pointer"
            >
              <Plus className="w-3 h-3" />
              Type Your Own
            </button>
          </div>

          <AnimatePresence initial={false}>
            {showCustomInput && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden mb-2"
              >
                <div className="flex gap-1.5 pt-0.5 pb-1">
                  <input
                    type="text"
                    value={customDraft}
                    onChange={(e) => setCustomDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        submitCustomNiche();
                      }
                    }}
                    placeholder="e.g., Pet Nutrition, Ayurvedic Haircare, AI DevTools…"
                    className="flex-1 rounded-lg px-2.5 py-1.5 text-xs bg-white dark:bg-[#070b14] border border-emerald-500/40 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={submitCustomNiche}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-white cursor-pointer"
                  >
                    Use
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex flex-wrap gap-1.5 max-h-[124px] overflow-y-auto pr-0.5">
            {customNiches.map((cn) => {
              const active = niche === cn;
              return (
                <button
                  key={`custom-${cn}`}
                  type="button"
                  onClick={() => {
                    sound.playTick(1.06);
                    onNicheChange(cn);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-all cursor-pointer ${
                    active
                      ? "bg-violet-500/20 border-violet-400/60 text-violet-700 dark:text-violet-200"
                      : "bg-violet-500/10 border-violet-400/30 text-violet-600 dark:text-violet-300"
                  }`}
                >
                  🏷️ {cn}
                </button>
              );
            })}
            {BUILT_IN_NICHES.map((n) => {
              const active = niche === n.name;
              return (
                <button
                  key={n.name}
                  type="button"
                  onClick={() => {
                    sound.playTick(0.98);
                    onNicheChange(n.name);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-all cursor-pointer inline-flex items-center gap-1 ${
                    active
                      ? "bg-emerald-500/15 border-emerald-500/45 text-emerald-700 dark:text-emerald-200 shadow-sm"
                      : "bg-slate-100/60 dark:bg-white/[0.03] border-slate-200/80 dark:border-white/[0.08] text-slate-600 dark:text-slate-400 hover:border-emerald-400/40 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  <span className="text-[11px]">{n.emoji}</span>
                  <span>{n.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* CHANNEL-SPECIFIC DETAILED CALCULATOR INPUTS */}
      <AnimatePresence mode="wait">
        {mode === "paid" && (
          <motion.div
            key="calc-paid"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="glass-panel rounded-2xl p-4 space-y-3 border-indigo-500/25"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Calculator className="w-4 h-4 text-indigo-400" />
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Meta / LinkedIn Ad Inputs
                </h3>
              </div>
              <div className="flex p-0.5 rounded-lg bg-slate-100 dark:bg-white/[0.06] border border-slate-200 dark:border-white/[0.1]">
                {(["meta", "linkedin"] as const).map((ch) => (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => {
                      sound.playTick(1.05);
                      onPaidSocialChange({
                        ...paidSocial,
                        channel: ch,
                        cpmInr:
                          ch === "linkedin"
                            ? Math.round(geoInfo.linkedinCpcInr * 6)
                            : geoInfo.cpmInr,
                        ctrPct: ch === "linkedin" ? 0.65 : 1.4,
                      });
                    }}
                    className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase font-bold cursor-pointer ${
                      paidSocial.channel === ch
                        ? "bg-indigo-500 text-white"
                        : "text-slate-500 dark:text-slate-400"
                    }`}
                  >
                    {ch}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-slate-600 dark:text-slate-300">Budget</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">
                    {formatCurrency(paidSocial.budgetInr, geoInfo.geo, currencyMode)}
                  </span>
                </div>
                <input
                  type="range"
                  min={10000}
                  max={1000000}
                  step={10000}
                  value={paidSocial.budgetInr}
                  onChange={(e) => {
                    sound.playTick(0.95);
                    onPaidSocialChange({ ...paidSocial, budgetInr: Number(e.target.value) });
                  }}
                  style={{ background: sliderTrackBg((paidSocial.budgetInr / 1000000) * 100, "#6366f1") }}
                  className="threesec-slider"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300">
                    CPM <InfoTooltip term="cpm" />
                  </span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">
                    {formatCurrency(paidSocial.cpmInr, geoInfo.geo, currencyMode)}
                  </span>
                </div>
                <input
                  type="range"
                  min={50}
                  max={4500}
                  step={25}
                  value={paidSocial.cpmInr}
                  onChange={(e) => {
                    sound.playTick(1.0);
                    onPaidSocialChange({ ...paidSocial, cpmInr: Number(e.target.value) });
                  }}
                  style={{ background: sliderTrackBg((paidSocial.cpmInr / 4500) * 100, "#10b981") }}
                  className="threesec-slider threesec-slider-emerald"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300">
                    CTR <InfoTooltip term="ctr" />
                  </span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">
                    {paidSocial.ctrPct.toFixed(2)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0.2}
                  max={5.0}
                  step={0.05}
                  value={paidSocial.ctrPct}
                  onChange={(e) =>
                    onPaidSocialChange({ ...paidSocial, ctrPct: Number(e.target.value) })
                  }
                  style={{ background: sliderTrackBg((paidSocial.ctrPct / 5) * 100, "#6366f1") }}
                  className="threesec-slider"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300">
                    LP CVR <InfoTooltip term="cvr" />
                  </span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">
                    {paidSocial.lpCvrPct.toFixed(1)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0.3}
                  max={10}
                  step={0.1}
                  value={paidSocial.lpCvrPct}
                  onChange={(e) =>
                    onPaidSocialChange({ ...paidSocial, lpCvrPct: Number(e.target.value) })
                  }
                  style={{ background: sliderTrackBg((paidSocial.lpCvrPct / 10) * 100, "#10b981") }}
                  className="threesec-slider threesec-slider-emerald"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-slate-600 dark:text-slate-300">AOV</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">
                    {formatCurrency(paidSocial.aovInr, geoInfo.geo, currencyMode)}
                  </span>
                </div>
                <input
                  type="range"
                  min={299}
                  max={100000}
                  step={200}
                  value={paidSocial.aovInr}
                  onChange={(e) =>
                    onPaidSocialChange({ ...paidSocial, aovInr: Number(e.target.value) })
                  }
                  style={{ background: sliderTrackBg((paidSocial.aovInr / 100000) * 100, "#f59e0b") }}
                  className="threesec-slider threesec-slider-amber"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300">
                    Frequency <InfoTooltip term="frequency" />
                  </span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">
                    {paidSocial.frequency.toFixed(1)}×
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={6}
                  step={0.1}
                  value={paidSocial.frequency}
                  onChange={(e) =>
                    onPaidSocialChange({ ...paidSocial, frequency: Number(e.target.value) })
                  }
                  style={{ background: sliderTrackBg(((paidSocial.frequency - 1) / 5) * 100, "#f59e0b") }}
                  className="threesec-slider threesec-slider-amber"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-[11px] mb-1">
                <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300">
                  Gross Margin % <InfoTooltip term="break_even_roas" />
                </span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">
                  {paidSocial.grossMarginPct}% (BE ROAS {(100 / Math.max(5, paidSocial.grossMarginPct)).toFixed(2)}×)
                </span>
              </div>
              <input
                type="range"
                min={15}
                max={90}
                step={1}
                value={paidSocial.grossMarginPct}
                onChange={(e) =>
                  onPaidSocialChange({ ...paidSocial, grossMarginPct: Number(e.target.value) })
                }
                style={{ background: sliderTrackBg((paidSocial.grossMarginPct / 90) * 100, "#10b981") }}
                className="threesec-slider threesec-slider-emerald"
              />
            </div>
          </motion.div>
        )}

        {mode === "google_ads" && (
          <motion.div
            key="calc-google"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="glass-panel rounded-2xl p-4 space-y-3 border-cyan-500/25"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <SearchCode className="w-4 h-4 text-cyan-400" />
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Google Ads Calculator Inputs
                </h3>
              </div>
              <div className="flex p-0.5 rounded-lg bg-slate-100 dark:bg-white/[0.06] border border-slate-200 dark:border-white/[0.1]">
                {(["broad", "phrase", "exact"] as const).map((mt) => (
                  <button
                    key={mt}
                    type="button"
                    onClick={() => {
                      sound.playTick(mt === "exact" ? 1.2 : mt === "phrase" ? 1.0 : 0.85);
                      onGoogleAdsChange({ ...googleAds, matchType: mt });
                    }}
                    className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase font-bold cursor-pointer ${
                      googleAds.matchType === mt
                        ? "bg-cyan-500 text-white"
                        : "text-slate-500 dark:text-slate-400"
                    }`}
                  >
                    {mt}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-slate-600 dark:text-slate-300">Monthly Budget</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">
                    {formatCurrency(googleAds.budgetInr, geoInfo.geo, currencyMode)}
                  </span>
                </div>
                <input
                  type="range"
                  min={15000}
                  max={1000000}
                  step={10000}
                  value={googleAds.budgetInr}
                  onChange={(e) =>
                    onGoogleAdsChange({ ...googleAds, budgetInr: Number(e.target.value) })
                  }
                  style={{ background: sliderTrackBg((googleAds.budgetInr / 1000000) * 100, "#6366f1") }}
                  className="threesec-slider"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300">
                    Base CPC <InfoTooltip term="cpc" />
                  </span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">
                    {formatCurrency(googleAds.avgCpcInr, geoInfo.geo, currencyMode)}
                  </span>
                </div>
                <input
                  type="range"
                  min={8}
                  max={500}
                  step={2}
                  value={googleAds.avgCpcInr}
                  onChange={(e) =>
                    onGoogleAdsChange({ ...googleAds, avgCpcInr: Number(e.target.value) })
                  }
                  style={{ background: sliderTrackBg((googleAds.avgCpcInr / 500) * 100, "#f59e0b") }}
                  className="threesec-slider threesec-slider-amber"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300">
                    Quality Score <InfoTooltip term="quality_score" />
                  </span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">
                    {googleAds.qualityScore}/10
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={10}
                  step={1}
                  value={googleAds.qualityScore}
                  onChange={(e) => {
                    sound.playTick(0.75 + Number(e.target.value) * 0.06);
                    onGoogleAdsChange({ ...googleAds, qualityScore: Number(e.target.value) });
                  }}
                  style={{ background: sliderTrackBg((googleAds.qualityScore / 10) * 100, "#10b981") }}
                  className="threesec-slider threesec-slider-emerald"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300">
                    LP CVR <InfoTooltip term="cvr" />
                  </span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">
                    {googleAds.lpCvrPct.toFixed(1)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={12}
                  step={0.1}
                  value={googleAds.lpCvrPct}
                  onChange={(e) =>
                    onGoogleAdsChange({ ...googleAds, lpCvrPct: Number(e.target.value) })
                  }
                  style={{ background: sliderTrackBg((googleAds.lpCvrPct / 12) * 100, "#10b981") }}
                  className="threesec-slider threesec-slider-emerald"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-slate-600 dark:text-slate-300">AOV / Deal Value</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">
                    {formatCurrency(googleAds.aovInr, geoInfo.geo, currencyMode)}
                  </span>
                </div>
                <input
                  type="range"
                  min={500}
                  max={100000}
                  step={500}
                  value={googleAds.aovInr}
                  onChange={(e) =>
                    onGoogleAdsChange({ ...googleAds, aovInr: Number(e.target.value) })
                  }
                  style={{ background: sliderTrackBg((googleAds.aovInr / 100000) * 100, "#6366f1") }}
                  className="threesec-slider"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-slate-600 dark:text-slate-300">Margin %</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">
                    {googleAds.grossMarginPct}%
                  </span>
                </div>
                <input
                  type="range"
                  min={15}
                  max={90}
                  step={1}
                  value={googleAds.grossMarginPct}
                  onChange={(e) =>
                    onGoogleAdsChange({ ...googleAds, grossMarginPct: Number(e.target.value) })
                  }
                  style={{ background: sliderTrackBg((googleAds.grossMarginPct / 90) * 100, "#10b981") }}
                  className="threesec-slider threesec-slider-emerald"
                />
              </div>
            </div>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
              <InfoTooltip term="match_type" />
              Broad = ~28% waste proxy · Phrase = ~12% · Exact = ~4% (without negative keywords).
            </p>
          </motion.div>
        )}

        {mode === "seo_geo" && (
          <motion.div
            key="calc-seo"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="glass-panel rounded-2xl p-4 space-y-3 border-emerald-500/25"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Bot className="w-4 h-4 text-emerald-400" />
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  SEO &amp; AI Search (GEO) Inputs
                </h3>
              </div>
              <span className="font-mono text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                Rank #{seoGeo.targetRank}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-slate-600 dark:text-slate-300">Search Vol / mo</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">
                    {formatCompactNumber(seoGeo.monthlySearchVolume)}
                  </span>
                </div>
                <input
                  type="range"
                  min={500}
                  max={200000}
                  step={500}
                  value={seoGeo.monthlySearchVolume}
                  onChange={(e) =>
                    onSeoGeoChange({
                      ...seoGeo,
                      monthlySearchVolume: Number(e.target.value),
                    })
                  }
                  style={{
                    background: sliderTrackBg((seoGeo.monthlySearchVolume / 200000) * 100, "#6366f1"),
                  }}
                  className="threesec-slider"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300">
                    Equiv. CPC <InfoTooltip term="traffic_value" />
                  </span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">
                    {formatCurrency(seoGeo.equivCpcInr, geoInfo.geo, currencyMode)}
                  </span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={400}
                  step={5}
                  value={seoGeo.equivCpcInr}
                  onChange={(e) =>
                    onSeoGeoChange({ ...seoGeo, equivCpcInr: Number(e.target.value) })
                  }
                  style={{ background: sliderTrackBg((seoGeo.equivCpcInr / 400) * 100, "#10b981") }}
                  className="threesec-slider threesec-slider-emerald"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300">
                    Difficulty <InfoTooltip term="keyword_difficulty" />
                  </span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">
                    {seoGeo.keywordDifficulty}/100
                  </span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={98}
                  step={1}
                  value={seoGeo.keywordDifficulty}
                  onChange={(e) =>
                    onSeoGeoChange({ ...seoGeo, keywordDifficulty: Number(e.target.value) })
                  }
                  style={{ background: sliderTrackBg((seoGeo.keywordDifficulty / 98) * 100, "#f59e0b") }}
                  className="threesec-slider threesec-slider-amber"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300">
                    Page CVR <InfoTooltip term="cvr" />
                  </span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">
                    {seoGeo.cvrPct.toFixed(1)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0.3}
                  max={8}
                  step={0.1}
                  value={seoGeo.cvrPct}
                  onChange={(e) =>
                    onSeoGeoChange({ ...seoGeo, cvrPct: Number(e.target.value) })
                  }
                  style={{ background: sliderTrackBg((seoGeo.cvrPct / 8) * 100, "#10b981") }}
                  className="threesec-slider threesec-slider-emerald"
                />
              </div>
            </div>

            {/* Target SERP Rank */}
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] text-slate-600 dark:text-slate-300">
                Target Google Rank
              </span>
              <div className="flex gap-1">
                {[1, 2, 3, 5, 10].map((rk) => (
                  <button
                    key={rk}
                    type="button"
                    onClick={() => {
                      sound.playTick(1.18 - rk * 0.03);
                      onSeoGeoChange({ ...seoGeo, targetRank: rk });
                    }}
                    className={`px-2 py-0.5 rounded-md font-mono text-[11px] font-bold border cursor-pointer ${
                      seoGeo.targetRank === rk
                        ? "bg-emerald-500 text-white border-emerald-400"
                        : "bg-slate-100 dark:bg-white/[0.04] border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-slate-300"
                    }`}
                  >
                    #{rk}
                  </button>
                ))}
              </div>
            </div>

            {/* GEO / AI Search Toggle Checks */}
            <div className="grid grid-cols-2 gap-1.5 pt-1">
              {(
                [
                  { key: "aiOverviewPresent", label: "AI Overview Present", tip: "zero_click" },
                  { key: "hasSchemaMarkup", label: "JSON-LD Schema", tip: "schema_markup" },
                  { key: "hasStatsCitations", label: "Original Stats", tip: "eeat" },
                  { key: "hasFaqSection", label: "FAQ Block", tip: "geo_aeo" },
                ] as const
              ).map((item) => {
                const on = seoGeo[item.key];
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => {
                      sound.playTick(on ? 0.88 : 1.15);
                      onSeoGeoChange({ ...seoGeo, [item.key]: !on });
                    }}
                    className={`px-2 py-1.5 rounded-lg text-[10px] font-medium border flex items-center justify-between gap-1 cursor-pointer transition-colors ${
                      on
                        ? item.key === "aiOverviewPresent"
                          ? "bg-amber-500/15 border-amber-500/40 text-amber-700 dark:text-amber-200"
                          : "bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-200"
                        : "bg-slate-100/60 dark:bg-white/[0.03] border-slate-200/80 dark:border-white/[0.08] text-slate-500 dark:text-slate-400"
                    }`}
                  >
                    <span className="truncate">{item.label}</span>
                    <span className="font-mono font-bold shrink-0">{on ? "ON" : "OFF"}</span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}

        {mode === "influencer" && (
          <motion.div
            key="calc-influencer"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="glass-panel rounded-2xl p-4 space-y-3 border-emerald-500/25"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-emerald-500" />
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Influencer Deal Inputs
                </h3>
              </div>
              <span className="font-mono text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 border border-emerald-500/20">
                INR Mode
              </span>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300">
                  <Users className="w-3.5 h-3.5 text-indigo-400" />
                  Creator Avg. Views
                </span>
                <span className="font-mono text-xs font-bold text-slate-900 dark:text-white">
                  {formatCompactNumber(influencer.avgViews)} views
                </span>
              </div>
              <input
                type="range"
                min={10000}
                max={2000000}
                step={10000}
                value={influencer.avgViews}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  sound.playTick(0.8 + (v / 2000000) * 0.5);
                  onInfluencerChange({ ...influencer, avgViews: v });
                }}
                style={{
                  background: sliderTrackBg(
                    ((influencer.avgViews - 10000) / (2000000 - 10000)) * 100,
                    "#6366f1"
                  ),
                }}
                className="threesec-slider"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300">
                  <IndianRupee className="w-3.5 h-3.5 text-emerald-400" />
                  Asking Price (INR)
                </span>
                <span className="font-mono text-xs font-bold text-slate-900 dark:text-white">
                  {formatInr(influencer.askingPriceInr)}
                </span>
              </div>
              <input
                type="range"
                min={5000}
                max={500000}
                step={5000}
                value={influencer.askingPriceInr}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  sound.playTick(0.8 + (v / 500000) * 0.5);
                  onInfluencerChange({ ...influencer, askingPriceInr: v });
                }}
                style={{
                  background: sliderTrackBg(
                    ((influencer.askingPriceInr - 5000) / (500000 - 5000)) * 100,
                    "#10b981"
                  ),
                }}
                className="threesec-slider threesec-slider-emerald"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300">
                  <IndianRupee className="w-3.5 h-3.5 text-amber-400" />
                  Brand AOV (INR)
                </span>
                <span className="font-mono text-xs font-bold text-slate-900 dark:text-white">
                  {formatInr(influencer.aovInr)}
                </span>
              </div>
              <input
                type="range"
                min={299}
                max={25000}
                step={100}
                value={influencer.aovInr}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  sound.playTick(0.8 + (v / 25000) * 0.5);
                  onInfluencerChange({ ...influencer, aovInr: v });
                }}
                style={{
                  background: sliderTrackBg(
                    ((influencer.aovInr - 299) / (25000 - 299)) * 100,
                    "#f59e0b"
                  ),
                }}
                className="threesec-slider threesec-slider-amber"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dial the Chaos Sliders */}
      <div className="glass-panel rounded-2xl p-4 space-y-3.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Flame className="w-4 h-4 text-amber-500" />
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Dial the Chaos
            </h3>
          </div>
          <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
            0–100 calibration
          </span>
        </div>

        {/* Brand Safety */}
        <div>
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="font-medium text-slate-700 dark:text-slate-300">
              Brand Safety
            </span>
            <motion.span
              key={getBrandSafetyLabel(sliders.brandSafety)}
              initial={{ opacity: 0.4, y: -2 }}
              animate={{ opacity: 1, y: 0 }}
              className="font-mono text-[11px] font-semibold text-indigo-600 dark:text-indigo-300"
            >
              {sliders.brandSafety} · {getBrandSafetyLabel(sliders.brandSafety)}
            </motion.span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={sliders.brandSafety}
            onChange={(e) => {
              const v = Number(e.target.value);
              sound.playTick(0.78 + (v / 100) * 0.55);
              onSlidersChange({ ...sliders, brandSafety: v });
            }}
            style={{ background: sliderTrackBg(sliders.brandSafety, "#6366f1") }}
            className="threesec-slider"
            aria-label="Brand Safety"
          />
          <div className="flex justify-between text-[10px] text-slate-400 mt-0.5">
            <span>Playful / Edgy</span>
            <span>Boardroom Corporate</span>
          </div>
        </div>

        {/* Pacing */}
        <div>
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="font-medium text-slate-700 dark:text-slate-300">
              Pacing / Cut Speed
            </span>
            <motion.span
              key={getPacingLabel(sliders.pacing)}
              initial={{ opacity: 0.4, y: -2 }}
              animate={{ opacity: 1, y: 0 }}
              className="font-mono text-[11px] font-semibold text-emerald-600 dark:text-emerald-300"
            >
              {sliders.pacing} · {getPacingLabel(sliders.pacing)}
            </motion.span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={sliders.pacing}
            onChange={(e) => {
              const v = Number(e.target.value);
              sound.playTick(0.78 + (v / 100) * 0.55);
              onSlidersChange({ ...sliders, pacing: v });
            }}
            style={{ background: sliderTrackBg(sliders.pacing, "#10b981") }}
            className="threesec-slider threesec-slider-emerald"
            aria-label="Pacing and Cut Speed"
          />
          <div className="flex justify-between text-[10px] text-slate-400 mt-0.5">
            <span>Calm Storytelling</span>
            <span>Hyper Fast-Cut</span>
          </div>
        </div>

        {/* Audience Skepticism */}
        <div>
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="font-medium text-slate-700 dark:text-slate-300">
              Audience Skepticism
            </span>
            <motion.span
              key={getSkepticismLabel(sliders.skepticism)}
              initial={{ opacity: 0.4, y: -2 }}
              animate={{ opacity: 1, y: 0 }}
              className="font-mono text-[11px] font-semibold text-amber-600 dark:text-amber-300"
            >
              {sliders.skepticism} · {getSkepticismLabel(sliders.skepticism)}
            </motion.span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={sliders.skepticism}
            onChange={(e) => {
              const v = Number(e.target.value);
              sound.playTick(0.78 + (v / 100) * 0.55);
              onSlidersChange({ ...sliders, skepticism: v });
            }}
            style={{ background: sliderTrackBg(sliders.skepticism, "#f59e0b") }}
            className="threesec-slider threesec-slider-amber"
            aria-label="Audience Skepticism"
          />
          <div className="flex justify-between text-[10px] text-slate-400 mt-0.5">
            <span>Loyal Superfan</span>
            <span>Cold Scroll-Troll</span>
          </div>
        </div>
      </div>
      </>
      )}
    </div>
  );
}
