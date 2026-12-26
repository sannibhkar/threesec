"use client";

import React from "react";
import { motion } from "framer-motion";
import { Moon, Sun, Volume2, VolumeX, Sparkles } from "lucide-react";

interface NavbarProps {
  soundEnabled: boolean;
  onToggleSound: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
  isAnalyzing: boolean;
  onOpenWhy?: () => void;
}

export function Navbar({
  soundEnabled,
  onToggleSound,
  isDark,
  onToggleTheme,
  isAnalyzing,
  onOpenWhy,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 dark:border-white/[0.08] bg-white/75 dark:bg-[#07090f]/75 backdrop-blur-xl">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Brand mark — ThreeSec (3-second stopwatch arc) */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 via-sky-500 to-emerald-500 flex items-center justify-center shadow-lg shadow-indigo-500/25 shrink-0 ring-1 ring-white/20">
            <svg
              width="28"
              height="28"
              viewBox="0 0 64 64"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <circle
                cx="32"
                cy="34"
                r="20"
                stroke="white"
                strokeOpacity="0.26"
                strokeWidth="4"
              />
              <path
                d="M32 14 A20 20 0 0 1 51.7 36.5"
                stroke="#6EE7B7"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
              <rect
                x="26"
                y="7"
                width="12"
                height="4"
                rx="2"
                fill="white"
                fillOpacity="0.92"
              />
              <text
                x="32"
                y="41.5"
                textAnchor="middle"
                fill="white"
                fontFamily="system-ui, -apple-system, sans-serif"
                fontSize="22"
                fontWeight="900"
                letterSpacing="-0.8"
              >
                3s
              </text>
            </svg>
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
                Three
                <span className="bg-gradient-to-r from-sky-400 to-emerald-400 bg-clip-text text-transparent">
                  Sec
                </span>
              </span>
              <span className="hidden sm:inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 border border-indigo-500/20">
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    isAnalyzing ? "bg-amber-400 animate-ping" : "bg-emerald-400"
                  }`}
                />
                {isAnalyzing ? "Diagnosing" : "3s Law"}
              </span>
            </div>
            <p className="hidden sm:block text-[11px] text-slate-500 dark:text-slate-400 truncate">
              You have 3 seconds. Make every one count.
            </p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2">
          {onOpenWhy && (
            <button
              type="button"
              onClick={onOpenWhy}
              className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[11px] font-medium text-slate-600 dark:text-slate-300 bg-slate-100/80 dark:bg-white/[0.04] hover:bg-indigo-500/15 border border-slate-200/80 dark:border-white/[0.08] hover:border-indigo-400/40 transition-colors cursor-pointer"
            >
              <Sparkles className="w-3 h-3 text-emerald-500" />
              Why ThreeSec?
            </button>
          )}

          {/* Sound Toggle */}
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? "Mute sound effects" : "Enable sound effects"}
            aria-pressed={soundEnabled}
            className={`group inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium border transition-all cursor-pointer ${
              soundEnabled
                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/15"
                : "bg-slate-100 dark:bg-white/[0.04] border-slate-200 dark:border-white/[0.1] text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white"
            }`}
          >
            {soundEnabled ? (
              <>
                <Volume2 className="w-4 h-4 shrink-0" />
                <span className="hidden sm:inline">SFX</span>
                <span className="flex items-end gap-[2px] h-3" aria-hidden="true">
                  {[0.55, 1, 0.7].map((peak, i) => (
                    <motion.span
                      key={i}
                      className="w-[2px] rounded-full bg-emerald-500"
                      animate={{ height: ["30%", `${peak * 100}%`, "40%"] }}
                      transition={{
                        duration: 0.9,
                        repeat: Infinity,
                        delay: i * 0.16,
                        ease: "easeInOut",
                      }}
                    />
                  ))}
                </span>
              </>
            ) : (
              <>
                <VolumeX className="w-4 h-4 shrink-0" />
                <span className="hidden sm:inline">Muted</span>
              </>
            )}
          </button>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            className="inline-flex items-center justify-center w-9 h-9 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-slate-100 dark:bg-white/[0.04] text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-white/[0.09] transition-colors cursor-pointer"
          >
            <motion.div
              key={isDark ? "moon" : "sun"}
              initial={{ rotate: -30, opacity: 0, scale: 0.7 }}
              animate={{ rotate: 0, opacity: 1, scale: 1 }}
              transition={{ duration: 0.2 }}
            >
              {isDark ? (
                <Sun className="w-4 h-4 text-amber-300" />
              ) : (
                <Moon className="w-4 h-4 text-indigo-600" />
              )}
            </motion.div>
          </button>
        </div>
      </div>
    </header>
  );
}
