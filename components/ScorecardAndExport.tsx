"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  Copy,
  Download,
  FastForward,
  Skull,
  Sparkles,
} from "lucide-react";
import {
  buildMarkdownExport,
  getExportFilename,
  getExportTitle,
} from "@/lib/export";
import { getRankGrade } from "@/lib/game";
import { sound } from "@/lib/sound";
import type {
  AnalysisPayload,
  AnalysisResult,
  HookAngleVariant,
} from "@/lib/types";

interface ScorecardAndExportProps {
  payload: AnalysisPayload;
  result: AnalysisResult;
  selectedAngleIdx: number;
  visibleAgents: number;
  onShowAllAgents: () => void;
  onCopySuccess: (msg: string) => void;
  onExportReward?: () => void;
}

const CONFETTI_PIECES = [
  { x: -75, y: -46, color: "#10b981", rot: -45 },
  { x: -42, y: -68, color: "#6366f1", rot: 35 },
  { x: 0, y: -74, color: "#22d3ee", rot: 60 },
  { x: 46, y: -62, color: "#f59e0b", rot: -30 },
  { x: 80, y: -40, color: "#10b981", rot: 55 },
  { x: -62, y: -24, color: "#a855f7", rot: -70 },
  { x: 64, y: -22, color: "#38bdf8", rot: 40 },
];

export function ScorecardAndExport({
  payload,
  result,
  selectedAngleIdx,
  visibleAgents,
  onShowAllAgents,
  onCopySuccess,
  onExportReward,
}: ScorecardAndExportProps) {
  const [copied, setCopied] = useState(false);
  const delta = result.projectedScore - result.overallScore;
  const rank = getRankGrade(result.projectedScore);
  const exportLabel = getExportTitle(payload.mode);
  const activeAngle: HookAngleVariant =
    result.headOfCreative.hookAngles[selectedAngleIdx] ??
    result.headOfCreative.hookAngles[0];

  const doomHpBefore = result.doomScroller.swipeRiskScore;
  const doomHpAfter = Math.max(8, Math.round(100 - result.projectedScore));

  const handleCopyPack = async () => {
    const md = buildMarkdownExport(payload, result, activeAngle);
    try {
      await navigator.clipboard.writeText(md);
      sound.playSuccess();
      setCopied(true);
      onCopySuccess(`Copied ${exportLabel} as Markdown.`);
      onExportReward?.();
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      onCopySuccess("Clipboard unavailable — use Download .md instead.");
    }
  };

  const handleDownloadPack = () => {
    const md = buildMarkdownExport(payload, result, activeAngle);
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = getExportFilename(payload.mode);
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    sound.playSuccess();
    onCopySuccess(`Downloaded ${getExportFilename(payload.mode)}.`);
    onExportReward?.();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative glass-panel-elevated rounded-2xl p-4 sm:p-5 border-indigo-500/30 space-y-3.5 overflow-hidden"
    >
      {/* Top Row: Rank Stamp + Score Delta + Export Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 relative">
          {/* Celebratory confetti burst for S/A grade or big lift */}
          {visibleAgents >= 5 && (result.projectedScore >= 80 || delta >= 40) && (
            <div className="pointer-events-none absolute left-6 top-6 z-20">
              {CONFETTI_PIECES.map((c, idx) => (
                <motion.span
                  key={idx}
                  initial={{ x: 0, y: 0, opacity: 1, scale: 1, rotate: 0 }}
                  animate={{ x: c.x, y: c.y, opacity: 0, scale: 0.4, rotate: c.rot }}
                  transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1], delay: idx * 0.03 }}
                  style={{ backgroundColor: c.color }}
                  className="absolute w-2 h-2 rounded-sm"
                />
              ))}
            </div>
          )}

          {/* Arcade Rank Grade Stamp */}
          <motion.div
            key={rank.letter}
            initial={{ scale: 1.6, rotate: -14, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, opacity: 1 }}
            transition={{ type: "spring", stiffness: 360, damping: 20 }}
            className={`w-13 h-13 rounded-2xl bg-gradient-to-br border-2 flex flex-col items-center justify-center shrink-0 shadow-lg ${rank.bgClass}`}
          >
            <span className={`font-mono text-2xl font-black leading-none ${rank.colorClass}`}>
              {rank.letter}
            </span>
            <span className="font-mono text-[8px] uppercase tracking-wider text-slate-500 dark:text-slate-300 font-bold mt-0.5">
              RANK
            </span>
          </motion.div>

          {/* Before -> Rebuilt */}
          <div className="flex items-center gap-2.5">
            <div className="text-center">
              <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400 block">
                Before
              </span>
              <span className="font-mono text-2xl sm:text-3xl font-extrabold text-rose-500">
                {result.overallScore}
              </span>
            </div>
            <ArrowRight className="w-5 h-5 text-slate-400" />
            <div className="text-center">
              <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400 block">
                Rebuilt
              </span>
              <span className="font-mono text-2xl sm:text-3xl font-extrabold text-emerald-500">
                {result.projectedScore}
              </span>
            </div>
          </div>

          <div className="hidden sm:block pl-3 border-l border-slate-200 dark:border-white/10">
            <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 font-mono text-xs font-bold">
              <Sparkles className="w-3 h-3" />
              +{Math.max(0, delta)} pts lift
            </div>
            <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-1">
              {rank.label} · {visibleAgents < 5 ? `Agent ${visibleAgents}/5` : result.modelUsed}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-2">
          {visibleAgents < 5 && (
            <button
              type="button"
              onClick={() => {
                sound.playRevealChord();
                onShowAllAgents();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-700 dark:text-amber-300 transition-colors cursor-pointer"
            >
              <FastForward className="w-3.5 h-3.5" />
              Reveal All
            </button>
          )}

          <button
            type="button"
            onClick={() => void handleCopyPack()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-indigo-500 hover:bg-indigo-400 text-white shadow-md shadow-indigo-500/25 transition-all cursor-pointer active:scale-95"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? "Copied!" : `Copy ${exportLabel}`}
          </button>

          <button
            type="button"
            onClick={handleDownloadPack}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-white/[0.06] hover:bg-slate-200 dark:hover:bg-white/[0.11] border border-slate-200 dark:border-white/[0.12] text-slate-800 dark:text-slate-100 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            .md
          </button>
        </div>
      </div>

      {/* Arcade Boss Bar: Swipe-Risk HP Drained */}
      <div className="rounded-xl p-2.5 bg-slate-100/70 dark:bg-[#070b14]/70 border border-slate-200/70 dark:border-white/[0.08] space-y-1.5">
        <div className="flex items-center justify-between text-[10px] font-mono">
          <span className="inline-flex items-center gap-1 text-rose-500 font-bold uppercase">
            <Skull className="w-3 h-3" />
            Swipe-Away Risk Crushed
          </span>
          <span className="text-slate-600 dark:text-slate-300 font-bold">
            {doomHpBefore}% →{" "}
            <span className="text-emerald-500">{doomHpAfter}%</span>
          </span>
        </div>
        <div className="relative h-2.5 rounded-full bg-slate-200/80 dark:bg-white/10 overflow-hidden">
          <motion.div
            initial={{ width: `${doomHpBefore}%` }}
            animate={{ width: `${doomHpAfter}%` }}
            transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1], delay: 0.25 }}
            className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-cyan-400 to-rose-500"
          />
        </div>
      </div>
    </motion.div>
  );
}
