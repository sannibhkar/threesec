"use client";

import React from "react";
import { motion } from "framer-motion";
import { Crosshair, Flame, Skull, Sparkles } from "lucide-react";
import { didGuessMatchKillWord } from "@/lib/game";
import { sound } from "@/lib/sound";

interface KillWordChallengeProps {
  script: string;
  guessedWord: string | null;
  onGuess: (word: string) => void;
  revealedKillWord: string | null; // null while API is running
  onSkip: () => void;
}

export function KillWordChallenge({
  script,
  guessedWord,
  onGuess,
  revealedKillWord,
  onSkip,
}: KillWordChallengeProps) {
  const words = script
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 28);

  const isHit =
    guessedWord && revealedKillWord
      ? didGuessMatchKillWord(guessedWord, revealedKillWord)
      : false;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      className="glass-panel-elevated rounded-2xl p-4 sm:p-5 border-amber-500/35 relative overflow-hidden space-y-3"
    >
      <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-amber-400 via-rose-500 to-indigo-500" />

      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/35 flex items-center justify-center shrink-0">
            {revealedKillWord ? (
              isHit ? (
                <Sparkles className="w-4.5 h-4.5 text-emerald-400" />
              ) : (
                <Skull className="w-4.5 h-4.5 text-rose-500" />
              )
            ) : (
              <Crosshair className="w-4.5 h-4.5 text-amber-500 animate-pulse" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-mono text-[10px] uppercase tracking-wider font-bold text-amber-600 dark:text-amber-300">
                Mini-Game · +20 XP Bonus
              </span>
            </div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-tight">
              {!revealedKillWord
                ? "Spot the Kill Word before the Doom-Scroller does!"
                : isHit
                  ? "DIRECT HIT! You nailed the swipe trigger!"
                  : `Doom-Scroller picked "${revealedKillWord}"`}
            </h4>
          </div>
        </div>

        <button
          type="button"
          onClick={onSkip}
          className="text-[11px] font-mono text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
        >
          {revealedKillWord ? "Hide" : "Skip"}
        </button>
      </div>

      {/* Tappable word tokens */}
      <div className="flex flex-wrap gap-1.5">
        {words.map((raw, idx) => {
          const isSelected = guessedWord === raw;
          const isKill =
            revealedKillWord !== null &&
            didGuessMatchKillWord(raw, revealedKillWord);

          let cls =
            "bg-slate-100/80 dark:bg-white/[0.05] border-slate-200/80 dark:border-white/[0.1] text-slate-800 dark:text-slate-200 hover:border-amber-400 hover:bg-amber-500/15";
          if (revealedKillWord) {
            if (isKill) {
              cls =
                "bg-emerald-500/20 border-emerald-400 text-emerald-700 dark:text-emerald-200 font-bold ring-2 ring-emerald-500/30";
            } else if (isSelected && !isKill) {
              cls =
                "bg-rose-500/20 border-rose-500 text-rose-600 dark:text-rose-200 line-through";
            } else {
              cls =
                "bg-slate-100/40 dark:bg-white/[0.02] border-transparent text-slate-400 opacity-55";
            }
          } else if (isSelected) {
            cls =
              "bg-amber-500 text-white border-amber-400 font-bold shadow-md shadow-amber-500/30";
          }

          return (
            <motion.button
              key={`${idx}-${raw}`}
              type="button"
              whileTap={{ scale: 0.92 }}
              disabled={Boolean(revealedKillWord)}
              onClick={() => {
                sound.playTick(1.15);
                onGuess(raw);
              }}
              className={`px-2 py-1 rounded-lg text-xs font-mono border transition-all cursor-pointer disabled:cursor-default ${cls}`}
            >
              {raw}
            </motion.button>
          );
        })}
      </div>

      {/* Status Footer */}
      <p className="text-[11px] text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
        <Flame className="w-3.5 h-3.5 text-amber-500 shrink-0" />
        {!revealedKillWord
          ? guessedWord
            ? `Locked in "${guessedWord}" — waiting for the Doom-Scroller's verdict…`
            : "Tap the exact word where cold scrollers swipe away while the 5 agents analyze!"
          : isHit
            ? `Sharp instinct! You beat the Doom-Scroller and earned +20 bonus XP.`
            : guessedWord
              ? `You guessed "${guessedWord}". Better luck next run — tweak the hook and try again!`
              : `Next time tap a word while the pipeline runs to win +20 XP.`}
      </p>
    </motion.div>
  );
}
