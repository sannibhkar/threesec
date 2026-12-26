"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Info, X } from "lucide-react";
import { GLOSSARY } from "@/lib/glossary";
import { sound } from "@/lib/sound";
import type { MarketingTermKey } from "@/lib/types";

interface InfoTooltipProps {
  term: MarketingTermKey;
  className?: string;
}

export function InfoTooltip({ term, className = "" }: InfoTooltipProps) {
  const entry = GLOSSARY[term];
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number; placeAbove: boolean }>({
    top: 0,
    left: 0,
    placeAbove: false,
  });
  const btnRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const hoverTimerRef = useRef<number | null>(null);
  const openedByHoverAtRef = useRef<number>(0);

  const updatePosition = useCallback(() => {
    const el = btnRef.current;
    if (!el || typeof window === "undefined") return;
    const rect = el.getBoundingClientRect();
    const popWidth = Math.min(288, window.innerWidth - 24);
    const spaceBelow = window.innerHeight - rect.bottom;
    const placeAbove = spaceBelow < 170 && rect.top > 170;

    let left = rect.left + rect.width / 2 - popWidth / 2;
    left = Math.max(12, Math.min(left, window.innerWidth - popWidth - 12));

    const top = placeAbove ? rect.top - 10 : rect.bottom + 10;
    setCoords({ top, left, placeAbove });
  }, []);

  const handleOpen = useCallback(() => {
    window.dispatchEvent(
      new CustomEvent("threesec:tooltip-open", { detail: btnRef.current })
    );
    updatePosition();
    setOpen(true);
  }, [updatePosition]);

  useEffect(() => {
    const onOtherOpen = (e: Event) => {
      const ce = e as CustomEvent<HTMLElement | null>;
      if (ce.detail !== btnRef.current) {
        setOpen(false);
      }
    };
    window.addEventListener("threesec:tooltip-open", onOtherOpen);
    return () => window.removeEventListener("threesec:tooltip-open", onOtherOpen);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onScrollOrResize = () => updatePosition();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Element | null;
      if (
        target &&
        (target.closest("[data-threesec-tooltip-trigger]") ||
          (popoverRef.current && popoverRef.current.contains(target)))
      ) {
        return;
      }
      setOpen(false);
    };
    window.addEventListener("scroll", onScrollOrResize, true);
    window.addEventListener("resize", onScrollOrResize);
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("scroll", onScrollOrResize, true);
      window.removeEventListener("resize", onScrollOrResize);
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open, updatePosition]);

  useEffect(() => {
    return () => {
      if (hoverTimerRef.current) window.clearTimeout(hoverTimerRef.current);
    };
  }, []);

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        data-threesec-tooltip-trigger="true"
        aria-label={`Explain ${entry.term}`}
        onClick={(e) => {
          e.stopPropagation();
          if (hoverTimerRef.current) window.clearTimeout(hoverTimerRef.current);
          const recentlyHovered = Date.now() - openedByHoverAtRef.current < 800;
          if (open && !recentlyHovered) {
            sound.playTick(0.85);
            setOpen(false);
          } else {
            sound.playTick(1.15);
            openedByHoverAtRef.current = 0;
            handleOpen();
          }
        }}
        onMouseEnter={() => {
          if (hoverTimerRef.current) window.clearTimeout(hoverTimerRef.current);
          hoverTimerRef.current = window.setTimeout(() => {
            openedByHoverAtRef.current = Date.now();
            handleOpen();
          }, 160);
        }}
        onMouseLeave={() => {
          if (hoverTimerRef.current) window.clearTimeout(hoverTimerRef.current);
          hoverTimerRef.current = window.setTimeout(() => {
            setOpen(false);
          }, 180);
        }}
        className={`inline-flex items-center justify-center w-4 h-4 rounded-full text-slate-400 hover:text-indigo-500 dark:hover:text-indigo-300 hover:bg-indigo-500/15 transition-colors align-middle focus:outline-none focus:ring-2 focus:ring-indigo-500/40 cursor-pointer shrink-0 ${className}`}
      >
        <Info className="w-3.5 h-3.5" />
      </button>

      {typeof window !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                ref={popoverRef}
                role="tooltip"
                initial={{ opacity: 0, scale: 0.94, y: coords.placeAbove ? 6 : -6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: coords.placeAbove ? 4 : -4 }}
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                onMouseEnter={() => {
                  if (hoverTimerRef.current) window.clearTimeout(hoverTimerRef.current);
                }}
                onMouseLeave={() => {
                  if (hoverTimerRef.current) window.clearTimeout(hoverTimerRef.current);
                  hoverTimerRef.current = window.setTimeout(() => {
                    setOpen(false);
                  }, 140);
                }}
                style={{
                  position: "fixed",
                  top: coords.top,
                  left: coords.left,
                  transform: coords.placeAbove ? "translateY(-100%)" : undefined,
                  width: "min(288px, calc(100vw - 24px))",
                  zIndex: 9999,
                }}
                className="rounded-xl p-3.5 shadow-2xl bg-white/95 dark:bg-[#0f1626]/95 border border-slate-200 dark:border-indigo-400/25 backdrop-blur-xl text-left"
              >
                <div className="flex items-start justify-between gap-2 mb-1.5">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="inline-block w-1.5 h-1.5 rounded-full bg-indigo-500" />
                      <span className="font-mono text-[10px] uppercase tracking-wider text-indigo-600 dark:text-indigo-300 font-semibold">
                        Simple Mode
                      </span>
                    </div>
                    <h4 className="text-sm font-semibold text-slate-900 dark:text-white leading-tight mt-0.5">
                      {entry.term}
                    </h4>
                  </div>
                  <button
                    type="button"
                    aria-label="Close tooltip"
                    onClick={() => setOpen(false)}
                    className="p-0.5 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300 mb-1">
                  {entry.simpleTitle}
                </p>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {entry.explanation}
                </p>
                {entry.benchmark && (
                  <div className="mt-2 pt-2 border-t border-slate-200/80 dark:border-white/10">
                    <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      {entry.benchmark}
                    </span>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}
