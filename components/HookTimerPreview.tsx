"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Play, Square } from "lucide-react";
import { sound } from "@/lib/sound";

interface HookTimerPreviewProps {
  hookText: string;
}

const WORDS_PER_SEC = 2.6;
const LIMIT_MS = 3000;

export function HookTimerPreview({ hookText }: HookTimerPreviewProps) {
  const [running, setRunning] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number>(0);

  const words = hookText.trim().split(/\s+/).filter(Boolean).slice(0, 20);
  const totalMs = Math.max(LIMIT_MS, Math.round((words.length / WORDS_PER_SEC) * 1000));
  const spokenCount = Math.floor((elapsedMs / 1000) * WORDS_PER_SEC);
  const pastZone = elapsedMs >= LIMIT_MS;

  const stop = () => {
    setRunning(false);
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
  };

  const start = () => {
    if (words.length === 0) return;
    sound.playTick(1.1);
    setElapsedMs(0);
    setRunning(true);
    startRef.current = performance.now();

    const tick = (now: number) => {
      const next = Math.min(totalMs, now - startRef.current);
      setElapsedMs(next);
      if (next >= totalMs) {
        setRunning(false);
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  if (words.length === 0) return null;

  return (
    <div className="pt-2 space-y-2 border-t border-slate-200/70 dark:border-white/[0.08]">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold">
          3-Second Swipe Simulator
        </span>
        <button
          type="button"
          onClick={running ? stop : start}
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-mono text-[10px] font-bold border transition-colors cursor-pointer ${
            running
              ? "bg-rose-500/15 border-rose-500/35 text-rose-600 dark:text-rose-300"
              : "bg-indigo-500/15 border-indigo-500/35 text-indigo-700 dark:text-indigo-200 hover:bg-indigo-500/25"
          }`}
        >
          {running ? <Square className="w-2.5 h-2.5 fill-current" /> : <Play className="w-2.5 h-2.5 fill-current" />}
          {running ? `${(elapsedMs / 1000).toFixed(1)}s` : "Play 3s Test"}
        </button>
      </div>

      <AnimatePresence initial={false}>
        {(running || elapsedMs > 0) && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-1.5 overflow-hidden"
          >
            <div className="relative h-1.5 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
              <div
                style={{ width: `${Math.min(100, (elapsedMs / totalMs) * 100)}%` }}
                className={`h-full rounded-full transition-colors ${
                  pastZone ? "bg-rose-500" : "bg-emerald-500"
                }`}
              />
              <div
                style={{ left: `${Math.min(99, (LIMIT_MS / totalMs) * 100)}%` }}
                className="absolute top-0 bottom-0 w-[2px] bg-white"
              />
            </div>

            <div className="flex flex-wrap gap-1">
              {words.map((w, i) => {
                const spoken = i <= spokenCount;
                const over = i >= 8;
                return (
                  <span
                    key={`${i}-${w}`}
                    className={`px-1.5 py-0.5 rounded font-mono text-[10px] transition-colors ${
                      spoken && over
                        ? "bg-rose-500/25 text-rose-600 dark:text-rose-200 font-bold"
                        : spoken
                          ? "bg-emerald-500/20 text-emerald-700 dark:text-emerald-200 font-semibold"
                          : "bg-slate-200/50 dark:bg-white/[0.04] text-slate-400"
                    }`}
                  >
                    {w}
                  </span>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
