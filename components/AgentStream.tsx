"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertOctagon,
  ArrowRight,
  BarChart3,
  Check,
  ChevronDown,
  Clapperboard,
  Copy,
  Crosshair,
  Link2,
  Mic2,
  Skull,
  Sparkles,
  Target,
} from "lucide-react";
import { sound } from "@/lib/sound";
import type { AnalysisResult, HookAngleVariant } from "@/lib/types";
import { InfoTooltip } from "./InfoTooltip";

interface AgentStreamProps {
  result: AnalysisResult;
  visibleAgents: number; // 1..5 for live sequential reveal
  selectedAngleIdx: number;
  onSelectAngle: (idx: number) => void;
  onCopyText: (label: string, text: string) => void;
  filterSection?: "all" | "critiques" | "fixit";
}

function AgentHeader({
  index,
  name,
  role,
  badge,
  badgeColor,
  icon: Icon,
  iconBg,
}: {
  index: number;
  name: string;
  role: string;
  badge: string;
  badgeColor: string;
  icon: React.ComponentType<{ className?: string }>;
  iconBg: string;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-2 sm:gap-3 mb-3">
      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
        <div
          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${iconBg}`}
        >
          <Icon className="w-4.5 h-4.5" />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
            <span className="font-mono text-[10px] text-slate-400">
              0{index}
            </span>
            <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-tight">
              {name}
            </h4>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
            {role}
          </p>
        </div>
      </div>
      <span
        className={`font-mono text-[11px] font-bold px-2.5 py-1 rounded-full shrink-0 border ${badgeColor}`}
      >
        {badge}
      </span>
    </div>
  );
}

const cardMotion = {
  initial: { opacity: 0, y: 20, scale: 0.97 },
  animate: { opacity: 1, y: 0, scale: 1 },
  transition: { type: "spring" as const, stiffness: 320, damping: 28 },
};

export function AgentStream({
  result,
  visibleAgents,
  selectedAngleIdx,
  onSelectAngle,
  onCopyText,
  filterSection = "all",
  compact = false,
}: AgentStreamProps & { compact?: boolean }) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedAgents, setExpandedAgents] = useState<Record<number, boolean>>({});
  const toggleAgent = (idx: number) => {
    sound.playTick(1.0);
    setExpandedAgents((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };
  const isOpen = (idx: number) => !compact || Boolean(expandedAgents[idx]);

  const showCritiques = filterSection === "all" || filterSection === "critiques";
  const showFixIt = filterSection === "all" || filterSection === "fixit";

  const activeAngle: HookAngleVariant =
    result.headOfCreative.hookAngles[selectedAngleIdx] ??
    result.headOfCreative.hookAngles[0];

  const handleCopy = (id: string, label: string, text: string) => {
    sound.playSuccess();
    setCopiedId(id);
    onCopyText(label, text);
    window.setTimeout(() => setCopiedId(null), 1600);
  };

  return (
    <div className="space-y-4">
      <AnimatePresence>
        {/* 1. The Doom-Scroller */}
        {showCritiques && visibleAgents >= 1 && (
          <motion.section
            key="agent-1"
            {...cardMotion}
            className="glass-panel rounded-2xl p-4 sm:p-5 border-rose-500/30 relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-rose-500 via-orange-400 to-transparent" />
            <AgentHeader
              index={1}
              name="The Doom-Scroller"
              role="Gen-Z Audience Persona · Brutal Swipe Audit"
              badge={`${result.doomScroller.swipeRiskScore}/100 swipe risk`}
              badgeColor="bg-rose-500/15 text-rose-600 dark:text-rose-300 border-rose-500/35"
              icon={Skull}
              iconBg="bg-rose-500/15 text-rose-500 border-rose-500/30"
            />

            <div className="rounded-xl p-3 bg-rose-500/[0.08] border border-rose-500/30 flex flex-wrap items-center gap-2 mb-3">
              <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-rose-600 dark:text-rose-300 font-bold">
                <AlertOctagon className="w-3.5 h-3.5" />
                Kill Word Flagged
              </span>
              <span className="px-2 py-0.5 rounded-md font-mono text-xs font-bold bg-rose-500 text-white shadow-sm">
                &ldquo;{result.doomScroller.killWord}&rdquo;
              </span>
              <span className="font-mono text-[11px] text-rose-700/80 dark:text-rose-200/80">
                @ ~{result.doomScroller.timestampSeconds.toFixed(1)}s
              </span>
            </div>

            <blockquote className="text-sm italic text-slate-800 dark:text-slate-100 leading-relaxed pl-3 border-l-2 border-rose-400/70 mb-2.5">
              &ldquo;{result.doomScroller.innerMonologue}&rdquo;
            </blockquote>

            <p className="text-xs text-slate-600 dark:text-slate-300">
              <strong className="text-slate-900 dark:text-white">Context:</strong>{" "}
              {result.doomScroller.killWordContext}{" "}
              <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                → {result.doomScroller.fixSummary}
              </span>
            </p>
          </motion.section>
        )}

        {/* 2. The Performance Hawk */}
        {showCritiques && visibleAgents >= 2 && (
          <motion.section
            key="agent-2"
            {...cardMotion}
            className="glass-panel rounded-2xl p-4 sm:p-5 border-indigo-500/25 relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-indigo-500 via-cyan-400 to-transparent" />
            <AgentHeader
              index={2}
              name="The Performance Hawk"
              role="Paid Media & Funnel Specialist"
              badge={`${result.performanceHawk.offerClarityScore}/100 clarity`}
              badgeColor="bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/35"
              icon={Target}
              iconBg="bg-indigo-500/15 text-indigo-500 border-indigo-500/30"
            />

            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed mb-2.5">
              {result.performanceHawk.verdict}
            </p>

            {compact && (
              <button
                type="button"
                onClick={() => toggleAgent(2)}
                className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold text-indigo-500 hover:text-indigo-400 cursor-pointer mb-1"
              >
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${
                    isOpen(2) ? "rotate-180" : ""
                  }`}
                />
                {isOpen(2) ? "Hide breakdown" : "Show funnel & fixes (3)"}
              </button>
            )}

            {isOpen(2) && (
              <div className="space-y-3 mt-2">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div className="rounded-xl p-2.5 bg-slate-100/70 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/[0.08]">
                    <div className="flex items-center gap-1 text-[10px] font-mono uppercase text-slate-500 dark:text-slate-400 mb-1">
                      Funnel Fit
                      <InfoTooltip term="funnel_stages" />
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-snug">
                      {result.performanceHawk.funnelMismatch}
                    </p>
                  </div>
                  <div className="rounded-xl p-2.5 bg-slate-100/70 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/[0.08]">
                    <div className="flex items-center gap-1 text-[10px] font-mono uppercase text-slate-500 dark:text-slate-400 mb-1">
                      CTA Friction
                      <InfoTooltip term="cta_friction" />
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-snug">
                      {result.performanceHawk.ctaFriction}
                    </p>
                  </div>
                  <div className="rounded-xl p-2.5 bg-slate-100/70 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/[0.08]">
                    <div className="flex items-center gap-1 text-[10px] font-mono uppercase text-slate-500 dark:text-slate-400 mb-1">
                      LP Scent
                      <InfoTooltip term="landing_page_scent" />
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-snug">
                      {result.performanceHawk.landingPageScent}
                    </p>
                  </div>
                </div>

                <div className="space-y-1">
                  {result.performanceHawk.topFixes.map((fix, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300"
                    >
                      <ArrowRight className="w-3.5 h-3.5 text-indigo-500 shrink-0 mt-0.5" />
                      <span>{fix}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.section>
        )}

        {/* 3. The Creator Reality Check */}
        {showCritiques && visibleAgents >= 3 && (
          <motion.section
            key="agent-3"
            {...cardMotion}
            className="glass-panel rounded-2xl p-4 sm:p-5 border-amber-500/25 relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-amber-500 via-yellow-400 to-transparent" />
            <AgentHeader
              index={3}
              name="The Creator Reality Check"
              role="Influencer Authenticity Persona"
              badge={`${result.creatorRealityCheck.cringeScore}/100 cringe`}
              badgeColor="bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/35"
              icon={Mic2}
              iconBg="bg-amber-500/15 text-amber-500 border-amber-500/30"
            />

            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed mb-2.5 flex items-center gap-1.5 flex-wrap">
              <span>{result.creatorRealityCheck.naturalnessVerdict}</span>
              <InfoTooltip term="native_blend" />
            </p>

            {compact && (
              <button
                type="button"
                onClick={() => toggleAgent(3)}
                className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold text-amber-500 hover:text-amber-400 cursor-pointer mb-1"
              >
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${
                    isOpen(3) ? "rotate-180" : ""
                  }`}
                />
                {isOpen(3)
                  ? "Hide rewrites"
                  : `Show line rewrites (${result.creatorRealityCheck.adReadFlags.length})`}
              </button>
            )}

            {isOpen(3) && (
              <div className="mt-2">
                <div className="space-y-2.5 mb-2.5">
                  {result.creatorRealityCheck.adReadFlags.map((flag, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl p-3 bg-slate-100/70 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/[0.08] space-y-1.5"
                    >
                      <p className="text-xs text-rose-600 dark:text-rose-300 line-through decoration-rose-500/60">
                        &ldquo;{flag.original}&rdquo;
                      </p>
                      <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                        ✓ &ldquo;{flag.rewrite}&rdquo;
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {flag.why}
                      </p>
                    </div>
                  ))}
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300 italic">
                  🎬 {result.creatorRealityCheck.deliveryNote}
                </p>
              </div>
            )}
          </motion.section>
        )}

        {/* 4. The Algorithm Auditor */}
        {showCritiques && visibleAgents >= 4 && (
          <motion.section
            key="agent-4"
            {...cardMotion}
            className="glass-panel rounded-2xl p-4 sm:p-5 border-cyan-500/25 relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-cyan-400 via-sky-500 to-transparent" />
            <AgentHeader
              index={4}
              name="The Algorithm Auditor"
              role="Platform Retention Specialist"
              badge={`${result.algorithmAuditor.patternInterruptScore}/100 interrupts`}
              badgeColor="bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-500/35"
              icon={BarChart3}
              iconBg="bg-cyan-500/15 text-cyan-500 border-cyan-500/30"
            />

            <div className="grid grid-cols-3 gap-2 mb-3">
              <div className="rounded-xl p-2.5 bg-slate-100/70 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/[0.08] text-center">
                <div className="flex items-center justify-center gap-1 text-[10px] font-mono uppercase text-slate-500 dark:text-slate-400">
                  Thumb-Stop
                  <InfoTooltip term="thumb_stop" />
                </div>
                <p className="font-mono text-base font-bold text-slate-900 dark:text-white mt-0.5">
                  {result.algorithmAuditor.thumbStopEstimate}
                </p>
              </div>
              <div className="rounded-xl p-2.5 bg-slate-100/70 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/[0.08] text-center">
                <div className="flex items-center justify-center gap-1 text-[10px] font-mono uppercase text-slate-500 dark:text-slate-400">
                  Hook Rate
                  <InfoTooltip term="hook_rate" />
                </div>
                <p className="font-mono text-base font-bold text-slate-900 dark:text-white mt-0.5">
                  {result.algorithmAuditor.hookRateEstimate}
                </p>
              </div>
              <div className="rounded-xl p-2.5 bg-slate-100/70 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/[0.08] text-center">
                <div className="flex items-center justify-center gap-1 text-[10px] font-mono uppercase text-slate-500 dark:text-slate-400">
                  Hold Rate
                  <InfoTooltip term="hold_rate" />
                </div>
                <p className="font-mono text-base font-bold text-slate-900 dark:text-white mt-0.5">
                  {result.algorithmAuditor.holdRateEstimate}
                </p>
              </div>
            </div>

            {compact && (
              <button
                type="button"
                onClick={() => toggleAgent(4)}
                className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold text-cyan-500 hover:text-cyan-400 cursor-pointer mb-1"
              >
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${
                    isOpen(4) ? "rotate-180" : ""
                  }`}
                />
                {isOpen(4) ? "Hide notes" : "Show notes & triggers"}
              </button>
            )}

            {isOpen(4) && (
              <div className="space-y-2 text-xs text-slate-700 dark:text-slate-300 mt-1">
                <p className="flex items-start gap-1.5">
                  <Crosshair className="w-3.5 h-3.5 text-cyan-500 shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-slate-900 dark:text-white inline-flex items-center gap-1">
                      Curiosity Gap <InfoTooltip term="curiosity_gap" />:
                    </strong>{" "}
                    {result.algorithmAuditor.curiosityGapNote}
                  </span>
                </p>
                <p className="flex items-start gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-cyan-500 shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-slate-900 dark:text-white">
                      Trigger:
                    </strong>{" "}
                    {result.algorithmAuditor.saveShareTrigger}
                  </span>
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  <span className="inline-flex items-center gap-1 text-[10px] font-mono uppercase text-slate-400">
                    Missing <InfoTooltip term="pattern_interrupt" />:
                  </span>
                  {result.algorithmAuditor.missingElements.map((el, i) => (
                    <span
                      key={i}
                      className="px-2 py-0.5 rounded-md text-[11px] bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border border-cyan-500/20"
                    >
                      {el}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </motion.section>
        )}

        {/* 5. The Head of Creative (Rebuilt Version) */}
        {showFixIt && visibleAgents >= 5 && (
          <motion.section
            key="agent-5"
            {...cardMotion}
            className="glass-panel-elevated rounded-2xl p-4 sm:p-5 border-emerald-500/40 relative overflow-hidden shadow-xl shadow-emerald-500/[0.06]"
          >
            <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-emerald-400 via-teal-400 to-indigo-500" />
            <AgentHeader
              index={5}
              name="The Head of Creative"
              role="Synthesizer · Resurrected Hook & Ship-Ready Pack"
              badge={`Rebuilt ${result.headOfCreative.rebuiltScore}/100`}
              badgeColor="bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/40"
              icon={Sparkles}
              iconBg="bg-emerald-500/20 text-emerald-500 border-emerald-500/40"
            />

            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed mb-4">
              {result.headOfCreative.executiveSummary}
            </p>

            {/* 3 Selectable Hook Angle Tabs */}
            <div className="flex flex-wrap gap-1.5 mb-3">
              {result.headOfCreative.hookAngles.map((angle, idx) => {
                const active = idx === selectedAngleIdx;
                return (
                  <button
                    key={angle.id}
                    type="button"
                    onClick={() => {
                      sound.playTick(1.0 + idx * 0.12);
                      onSelectAngle(idx);
                    }}
                    className={`relative px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                      active
                        ? "text-white border-emerald-400"
                        : "bg-slate-100/70 dark:bg-white/[0.04] border-slate-200/80 dark:border-white/[0.1] text-slate-700 dark:text-slate-300 hover:border-emerald-400/50"
                    }`}
                  >
                    {active && (
                      <motion.div
                        layoutId="active-hook-angle"
                        transition={{ type: "spring", stiffness: 450, damping: 32 }}
                        className="absolute inset-0 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 shadow-md shadow-emerald-500/30"
                      />
                    )}
                    <span className="relative z-10">{angle.type}</span>
                  </button>
                );
              })}
            </div>

            {activeAngle && (
              <motion.div
                key={activeAngle.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-xl p-4 bg-emerald-500/[0.07] border border-emerald-500/30 space-y-3 mb-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-emerald-700 dark:text-emerald-300 font-bold">
                    {activeAngle.type} Hook · Est. {activeAngle.predictedHookRate} Hook Rate
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy(
                        "script",
                        "Rebuilt script",
                        activeAngle.fullScript
                      )
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-800 dark:text-emerald-200 transition-colors cursor-pointer"
                  >
                    {copiedId === "script" ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    {copiedId === "script" ? "Copied" : "Copy Script"}
                  </button>
                </div>

                <p className="text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-snug">
                  &ldquo;{activeAngle.hook}&rdquo;
                </p>

                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 whitespace-pre-line leading-relaxed bg-white/60 dark:bg-[#070b14]/60 rounded-lg p-3 border border-emerald-500/15">
                  {activeAngle.fullScript}
                </p>

                <p className="text-xs text-emerald-800 dark:text-emerald-200/90">
                  <strong>Why this wins:</strong> {activeAngle.whyItWorks}
                </p>
              </motion.div>
            )}

            {/* CapCut / Canva Visual Pacing Cues + A/B UTM Spec */}
            {compact && (
              <button
                type="button"
                onClick={() => toggleAgent(5)}
                className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold text-emerald-500 hover:text-emerald-400 cursor-pointer mb-2"
              >
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${
                    isOpen(5) ? "rotate-180" : ""
                  }`}
                />
                {isOpen(5) ? "Hide edit cues & UTM" : "Show edit cues & UTM spec"}
              </button>
            )}

            {isOpen(5) && (
              <>
                <div className="mb-4">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-white mb-2">
                    <Clapperboard className="w-3.5 h-3.5 text-indigo-500" />
                    Visual Pacing Cues
                  </div>
                  <div className="space-y-2">
                    {result.headOfCreative.visualPacingCues.map((cue, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl p-2.5 bg-slate-100/70 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/[0.08] flex flex-col sm:flex-row sm:items-start gap-2 text-xs"
                      >
                        <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 shrink-0 w-fit">
                          {cue.timestamp}
                        </span>
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <p className="text-slate-800 dark:text-slate-100 font-medium">
                            {cue.visual}
                          </p>
                          <p className="text-slate-500 dark:text-slate-400">
                            {cue.audioOrText}
                          </p>
                        </div>
                        <span className="font-mono text-[10px] px-2 py-0.5 rounded-md bg-white dark:bg-white/[0.06] border border-slate-200 dark:border-white/[0.1] text-slate-600 dark:text-slate-300 shrink-0 w-fit">
                          {cue.toolCue}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* A/B Test & UTM Spec */}
                <div className="rounded-xl p-3.5 bg-slate-100/80 dark:bg-[#080c15]/80 border border-slate-200 dark:border-white/[0.1] space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-white">
                      <Link2 className="w-3.5 h-3.5 text-indigo-500" />
                      A/B Test &amp; UTM Spec
                      <InfoTooltip term="utm_tracking" />
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(
                          "utm",
                          "UTM string",
                          result.headOfCreative.abTestSpec.utmString
                        )
                      }
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-mono font-semibold bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-700 dark:text-indigo-300 transition-colors cursor-pointer"
                    >
                      {copiedId === "utm" ? (
                        <Check className="w-3 h-3" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                      {copiedId === "utm" ? "Copied" : "Copy UTM"}
                    </button>
                  </div>

                  <p className="text-xs text-slate-700 dark:text-slate-300">
                    <strong>Hypothesis:</strong>{" "}
                    {result.headOfCreative.abTestSpec.hypothesis}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                    <div className="p-2 rounded-lg bg-white/70 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/[0.07]">
                      <span className="font-mono text-rose-500 font-bold">A: </span>
                      <span className="text-slate-700 dark:text-slate-300">
                        {result.headOfCreative.abTestSpec.variantA}
                      </span>
                    </div>
                    <div className="p-2 rounded-lg bg-white/70 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/[0.07]">
                      <span className="font-mono text-emerald-500 font-bold">B: </span>
                      <span className="text-slate-700 dark:text-slate-300">
                        {result.headOfCreative.abTestSpec.variantB}
                      </span>
                    </div>
                  </div>
                  <code className="block w-full overflow-x-auto text-[11px] font-mono px-2.5 py-2 rounded-lg bg-slate-900 text-emerald-300">
                    {result.headOfCreative.abTestSpec.utmString}
                  </code>
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                    <span>
                      Metric:{" "}
                      <strong className="text-slate-800 dark:text-slate-200">
                        {result.headOfCreative.abTestSpec.primaryMetric}
                      </strong>
                    </span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1">
                      {result.headOfCreative.abTestSpec.targetNote}
                      <InfoTooltip term="cac_roas" />
                    </span>
                  </div>
                </div>
              </>
            )}
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}
