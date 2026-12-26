"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bot, Clapperboard, Clock, Megaphone, X } from "lucide-react";

interface WhyThreeSecModalProps {
  open: boolean;
  onClose: () => void;
}

const PILLARS = [
  {
    icon: Clapperboard,
    color: "text-rose-400 bg-rose-500/15 border-rose-500/30",
    channel: "Reels & Shorts",
    stat: "0–3s",
    line: "Viewers decide to swipe or stay in the first 3 seconds — around 8–9 spoken words.",
  },
  {
    icon: Megaphone,
    color: "text-indigo-400 bg-indigo-500/15 border-indigo-500/30",
    channel: "Meta · LinkedIn · Google Ads",
    stat: "Hook Rate",
    line: "Winning the 3-second window drops CPM, lifts CTR, and decides your real ROAS.",
  },
  {
    icon: Bot,
    color: "text-emerald-400 bg-emerald-500/15 border-emerald-500/30",
    channel: "SEO & AI Search (GEO)",
    stat: "1st Scan",
    line: "Skimmers — and AI engines like ChatGPT & Perplexity — pull the first direct answer.",
  },
];

export function WhyThreeSecModal({ open, onClose }: WhyThreeSecModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Why ThreeSec"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/65 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: "spring", stiffness: 360, damping: 28 }}
            className="relative z-10 w-full max-w-lg rounded-2xl bg-white/95 dark:bg-[#0b101d]/95 border border-slate-200 dark:border-white/15 shadow-2xl p-5 sm:p-6 space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 via-sky-500 to-emerald-500 flex items-center justify-center text-white font-mono text-sm font-black shadow-md shadow-indigo-500/30 shrink-0">
                  3s
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white leading-tight">
                    Why the name &ldquo;ThreeSec&rdquo;?
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Every growth metric starts with one brutal rule.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="p-1 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <blockquote className="rounded-xl p-3 bg-indigo-500/[0.08] border border-indigo-500/25 text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-100 leading-relaxed flex items-start gap-2">
              <Clock className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
              <span>
                You don&apos;t lose attention at the end of a campaign — you lose it in the <strong>first 3 seconds</strong>. ThreeSec is built to help you win that window before you spend a single rupee or dollar.
              </span>
            </blockquote>

            <div className="space-y-2.5">
              {PILLARS.map((p) => {
                const Icon = p.icon;
                return (
                  <div
                    key={p.channel}
                    className="rounded-xl p-3 bg-slate-100/70 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/[0.08] flex items-start gap-3"
                  >
                    <div
                      className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${p.color}`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-900 dark:text-white">
                          {p.channel}
                        </span>
                        <span className="font-mono text-[10px] font-bold text-indigo-600 dark:text-indigo-300">
                          {p.stat}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">
                        {p.line}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <p className="text-[11px] font-mono text-center text-slate-400">
              ThreeSec · Win the first 3 seconds. Keep the rest.
            </p>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
