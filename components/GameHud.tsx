"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Award, Flame, Lock, Sparkles, Trophy, X, Zap } from "lucide-react";
import { BADGES, getLevelInfo, type GameState } from "@/lib/game";
import { sound } from "@/lib/sound";

export interface XpPopup {
  id: string;
  amount: number;
  label: string;
}

interface GameHudProps {
  gameState: GameState;
  xpPopups: XpPopup[];
}

export function GameHud({ gameState, xpPopups }: GameHudProps) {
  const [trophyOpen, setTrophyOpen] = useState(false);
  const lvl = getLevelInfo(gameState.xp);

  return (
    <>
      {/* Compact Arcade Progress Bar */}
      <div className="relative glass-panel rounded-2xl px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3 border-indigo-500/20">
        {/* Level + XP Progress */}
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <motion.div
            key={lvl.level}
            initial={{ scale: 0.75, rotate: -10 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 420, damping: 22 }}
            className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-400 flex items-center justify-center shadow-md shadow-indigo-500/30 shrink-0 font-mono text-xs font-black text-white"
          >
            L{lvl.level}
          </motion.div>

          <div className="min-w-0 flex-1 sm:max-w-[280px]">
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span className="font-bold text-slate-900 dark:text-white whitespace-nowrap">
                {lvl.title}
              </span>
              <span className="font-mono text-[10px] text-indigo-600 dark:text-indigo-300 font-semibold shrink-0">
                {gameState.xp}
                {lvl.nextXp ? `/${lvl.nextXp}` : ""} XP
              </span>
            </div>
            <div className="mt-1 h-1.5 rounded-full bg-slate-200/80 dark:bg-white/10 overflow-hidden">
              <motion.div
                initial={false}
                animate={{ width: `${lvl.progressPct}%` }}
                transition={{ type: "spring", stiffness: 220, damping: 26 }}
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-cyan-400 to-emerald-400"
              />
            </div>
          </div>
        </div>

        {/* Streak, Best Lift & Badges */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <div
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-500/12 border border-amber-500/25 text-amber-700 dark:text-amber-300 font-mono text-[11px] font-bold"
            title="Active diagnostic streak"
          >
            <Flame className="w-3.5 h-3.5" />
            <span>{gameState.streakCount}</span>
          </div>

          <div
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-500/12 border border-emerald-500/25 text-emerald-700 dark:text-emerald-300 font-mono text-[11px] font-bold"
            title="Best score lift in a single run"
          >
            <Trophy className="w-3.5 h-3.5" />
            <span>+{gameState.bestLift}</span>
          </div>

          <button
            type="button"
            onClick={() => {
              sound.playTick(1.1);
              setTrophyOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-500/30 text-indigo-700 dark:text-indigo-200 font-mono text-[11px] font-bold transition-colors cursor-pointer"
          >
            <Award className="w-3.5 h-3.5" />
            <span>
              {gameState.badges.length}/{BADGES.length}
            </span>
          </button>
        </div>

        {/* Floating +XP Popups */}
        <div className="pointer-events-none absolute -top-3 right-4 flex flex-col items-end gap-1 z-30">
          <AnimatePresence>
            {xpPopups.map((p) => (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 8, scale: 0.8 }}
                animate={{ opacity: 1, y: -14, scale: 1 }}
                exit={{ opacity: 0, y: -34, scale: 0.9 }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-gradient-to-r from-emerald-500 to-cyan-500 text-white font-mono text-[11px] font-extrabold shadow-lg shadow-emerald-500/35"
              >
                <Zap className="w-3 h-3 fill-current" />
                +{p.amount} XP · {p.label}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* Trophy Case Modal */}
      <AnimatePresence>
        {trophyOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Trophy Case and Achievements"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setTrophyOpen(false)}
              className="absolute inset-0 bg-slate-950/65 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 10 }}
              transition={{ type: "spring", stiffness: 360, damping: 28 }}
              className="relative z-10 w-full max-w-xl max-h-[82vh] flex flex-col rounded-2xl bg-white/95 dark:bg-[#0b101d]/95 border border-slate-200 dark:border-white/15 shadow-2xl overflow-hidden"
            >
              <div className="p-4 sm:p-5 border-b border-slate-200/80 dark:border-white/[0.08] flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/35 flex items-center justify-center">
                    <Trophy className="w-5 h-5 text-amber-500" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900 dark:text-white">
                      Retention Trophy Case
                    </h2>
                    <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                      Lv.{lvl.level} {lvl.title} · {gameState.runsCount} runs · Best {gameState.bestScore}/100
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setTrophyOpen(false)}
                  aria-label="Close trophy case"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                >
                  <X className="w-4.5 h-4.5" />
                </button>
              </div>

              <div className="p-4 sm:p-5 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {BADGES.map((b) => {
                  const unlocked = gameState.badges.includes(b.id);
                  return (
                    <div
                      key={b.id}
                      className={`rounded-xl p-3 border flex items-start gap-2.5 transition-all ${
                        unlocked
                          ? "bg-gradient-to-br from-emerald-500/12 to-indigo-500/10 border-emerald-500/40"
                          : "bg-slate-100/60 dark:bg-white/[0.025] border-slate-200/70 dark:border-white/[0.07] opacity-65"
                      }`}
                    >
                      <div className="text-xl shrink-0">
                        {unlocked ? b.emoji : <Lock className="w-4 h-4 mt-1 text-slate-400" />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate">
                            {b.title}
                          </h4>
                          <span className="font-mono text-[9px] font-bold px-1.5 py-0.5 rounded bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 shrink-0">
                            +{b.xpReward} XP
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 leading-snug">
                          {b.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="px-4 py-3 border-t border-slate-200/70 dark:border-white/[0.07] bg-slate-50/70 dark:bg-white/[0.02] flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-emerald-500" />
                  Geos: {gameState.geosTested.length} · Modes: {gameState.modesTested.length}
                </span>
                <span>Kill Words Caught: {gameState.killWordsCaught}</span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
