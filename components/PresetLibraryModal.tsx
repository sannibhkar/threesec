"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  Filter,
  Search,
  Shuffle,
  Sparkles,
  X,
} from "lucide-react";
import { GEO_BY_ID } from "@/lib/geo";
import { CHAOS_PRESETS, type ChaosPreset } from "@/lib/presets";
import { sound } from "@/lib/sound";
import type { ThreeSecMode } from "@/lib/types";

interface PresetLibraryModalProps {
  open: boolean;
  onClose: () => void;
  currentMode: ThreeSecMode;
  activePresetId: string | null;
  onSelectPreset: (preset: ChaosPreset) => void;
  onSurpriseMe: () => void;
}

const MODE_LABELS: Record<ThreeSecMode | "all", string> = {
  all: "All (10)",
  organic: "Organic",
  paid: "Meta / LI",
  google_ads: "Google Ads",
  seo_geo: "SEO / GEO",
  influencer: "Influencer",
};

export function PresetLibraryModal({
  open,
  onClose,
  currentMode,
  activePresetId,
  onSelectPreset,
  onSurpriseMe,
}: PresetLibraryModalProps) {
  const [filterMode, setFilterMode] = useState<ThreeSecMode | "all">("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CHAOS_PRESETS.filter((p) => {
      if (filterMode !== "all" && p.mode !== filterMode) return false;
      if (!q) return true;
      return (
        p.label.toLowerCase().includes(q) ||
        p.niche.toLowerCase().includes(q) ||
        p.flawTag.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q)
      );
    });
  }, [filterMode, query]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-label="Chaos Preset Library"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/65 backdrop-blur-sm"
          />

          {/* Modal panel */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: "spring", stiffness: 360, damping: 30 }}
            className="relative z-10 w-full max-w-3xl max-h-[85vh] flex flex-col rounded-2xl bg-white/95 dark:bg-[#0b101d]/95 border border-slate-200 dark:border-white/15 shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="p-4 sm:p-5 border-b border-slate-200/80 dark:border-white/[0.08] flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Sparkles className="w-4.5 h-4.5 text-amber-500" />
                  Chaos Preset Library
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Realistic flawed drafts across Reels, Meta/LinkedIn, Google Ads, SEO/GEO &amp; Influencers — each pre-loaded with geo benchmarks and calculators.
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    sound.playTick(1.18);
                    onSurpriseMe();
                    onClose();
                  }}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-700 dark:text-amber-300 cursor-pointer"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Surprise Me</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close preset library"
                  className="p-1.5 rounded-xl text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-4.5 h-4.5" />
                </button>
              </div>
            </div>

            {/* Search & Filter Row */}
            <div className="px-4 sm:px-5 py-3 border-b border-slate-200/70 dark:border-white/[0.06] space-y-2.5 bg-slate-50/70 dark:bg-white/[0.02]">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search presets by channel, niche, or flaw (e.g., Broad Match, Skincare, AI Blog)…"
                  className="w-full pl-9 pr-3 py-2 rounded-xl text-xs bg-white dark:bg-[#070b14] border border-slate-200 dark:border-white/[0.1] text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                />
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0 mr-0.5" />
                {(
                  ["all", "organic", "paid", "google_ads", "seo_geo", "influencer"] as const
                ).map((m) => {
                  const active = filterMode === m;
                  return (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        sound.playTick(1.0);
                        setFilterMode(m);
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border shrink-0 transition-colors cursor-pointer ${
                        active
                          ? "bg-indigo-500 text-white border-indigo-400"
                          : "bg-white dark:bg-white/[0.04] border-slate-200 dark:border-white/[0.09] text-slate-600 dark:text-slate-300 hover:border-indigo-400/50"
                      }`}
                    >
                      {MODE_LABELS[m]}
                      {m === currentMode ? " •" : ""}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Grid of Presets */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {filtered.length === 0 ? (
                <div className="col-span-full text-center py-10 text-xs text-slate-500 dark:text-slate-400">
                  No presets match &ldquo;{query}&rdquo;. Try clearing the search or filter.
                </div>
              ) : (
                filtered.map((preset) => {
                  const geo = GEO_BY_ID[preset.geoId];
                  const isActive = preset.id === activePresetId;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        sound.playTick(1.12);
                        onSelectPreset(preset);
                        onClose();
                      }}
                      className={`text-left rounded-2xl p-3.5 border transition-all cursor-pointer flex flex-col gap-2 hover:-translate-y-0.5 ${
                        isActive
                          ? "bg-indigo-500/12 border-indigo-500/50 shadow-md shadow-indigo-500/15"
                          : "bg-white/70 dark:bg-white/[0.03] border-slate-200 dark:border-white/[0.09] hover:border-indigo-400/50 hover:bg-indigo-500/[0.05]"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-lg shrink-0">{preset.emoji}</span>
                          <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-tight">
                            {preset.label}
                          </span>
                        </div>
                        {isActive && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                        )}
                      </div>

                      <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed flex-1">
                        {preset.summary}
                      </p>

                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 font-semibold">
                          {MODE_LABELS[preset.mode]}
                        </span>
                        <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-slate-300">
                          {geo.flag} {geo.shortName}
                        </span>
                        <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-slate-300">
                          {preset.niche}
                        </span>
                        <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-rose-500/12 text-rose-600 dark:text-rose-300 font-medium">
                          {preset.flawTag}
                        </span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
