"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from "lucide-react";
import type { ToastMessage } from "@/lib/types";

interface ToastStackProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

const STYLES = {
  success: {
    icon: CheckCircle2,
    border: "border-emerald-500/35",
    iconColor: "text-emerald-500",
    bg: "bg-white/95 dark:bg-[#0d1820]/95",
  },
  error: {
    icon: XCircle,
    border: "border-rose-500/40",
    iconColor: "text-rose-500",
    bg: "bg-white/95 dark:bg-[#1a0f18]/95",
  },
  warning: {
    icon: AlertTriangle,
    border: "border-amber-500/40",
    iconColor: "text-amber-500",
    bg: "bg-white/95 dark:bg-[#1a150e]/95",
  },
  info: {
    icon: Info,
    border: "border-indigo-500/35",
    iconColor: "text-indigo-500",
    bg: "bg-white/95 dark:bg-[#101628]/95",
  },
};

export function ToastStack({ toasts, onDismiss }: ToastStackProps) {
  return (
    <div
      aria-live="polite"
      className="fixed top-20 right-4 z-50 flex flex-col gap-2.5 w-[min(360px,calc(100vw-32px))] pointer-events-none"
    >
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => {
          const style = STYLES[toast.type];
          const Icon = style.icon;
          return (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, x: 40, scale: 0.94 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40, scale: 0.94 }}
              transition={{ type: "spring", stiffness: 420, damping: 32 }}
              className={`pointer-events-auto rounded-2xl p-3.5 border shadow-2xl backdrop-blur-xl flex items-start gap-3 ${style.bg} ${style.border}`}
            >
              <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${style.iconColor}`} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-900 dark:text-white leading-tight">
                  {toast.title}
                </p>
                {toast.description && (
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                    {toast.description}
                  </p>
                )}
              </div>
              <button
                type="button"
                aria-label="Dismiss notification"
                onClick={() => onDismiss(toast.id)}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-white p-0.5 rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
