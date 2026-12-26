"use client";

import React, { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertOctagon,
  ChevronDown,
  FileImage,
  FileText,
  Layers,
  Loader2,
  Shuffle,
  Sparkles,
  Trash2,
  UploadCloud,
  Wand2,
  X,
} from "lucide-react";
import { CHAOS_PRESETS, MODES } from "@/lib/presets";
import { sound } from "@/lib/sound";
import type {
  CringeMatch,
  ExtractedUpload,
  ThreeSecMode,
} from "@/lib/types";

interface InputEngineProps {
  mode: ThreeSecMode;
  script: string;
  onScriptChange: (v: string) => void;
  cta: string;
  onCtaChange: (v: string) => void;
  visualNotes: string;
  onVisualNotesChange: (v: string) => void;
  activePresetId: string | null;
  onOpenPresetLibrary: () => void;
  onSurpriseMe: () => void;
  onGenerate: () => Promise<void>;
  isGenerating: boolean;
  onFileUpload: (file: File) => Promise<void>;
  isParsingFile: boolean;
  uploadedFile: ExtractedUpload | null;
  onClearUpload: () => void;
  cringeMatches: CringeMatch[];
  killWord: string | null;
  simpleMode?: boolean;
}

const ACCEPTED_EXTS = ".txt,.pdf,.docx,.pptx,.png,.jpg,.jpeg,.webp";

export function InputEngine({
  mode,
  script,
  onScriptChange,
  cta,
  onCtaChange,
  visualNotes,
  onVisualNotesChange,
  activePresetId,
  onOpenPresetLibrary,
  onSurpriseMe,
  onGenerate,
  isGenerating,
  onFileUpload,
  isParsingFile,
  uploadedFile,
  onClearUpload,
  cringeMatches,
  killWord,
  simpleMode = false,
}: InputEngineProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [showExtras, setShowExtras] = useState(false);
  const modeDef = MODES.find((m) => m.id === mode) ?? MODES[0];
  const activePreset = CHAOS_PRESETS.find((p) => p.id === activePresetId);
  const extrasVisible = !simpleMode || showExtras;

  const handleFiles = (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    void onFileUpload(file);
  };

  return (
    <div className="glass-panel rounded-2xl p-4 space-y-4">
      {/* Header + Generate */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
          <FileText className="w-4 h-4 text-indigo-500" />
          Your Draft
        </h3>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              sound.playTick(1.0);
              fileInputRef.current?.click();
            }}
            disabled={isParsingFile}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-medium bg-slate-100 dark:bg-white/[0.05] hover:bg-indigo-500/15 border border-slate-200 dark:border-white/[0.1] text-slate-700 dark:text-slate-200 cursor-pointer"
            title="Upload .txt, .docx, .pdf, .pptx, or image"
          >
            {isParsingFile ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <UploadCloud className="w-3.5 h-3.5 text-indigo-400" />
            )}
            Upload
          </button>
          <button
            type="button"
            onClick={() => {
              sound.playTick(1.18);
              void onGenerate();
            }}
            disabled={isGenerating}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-indigo-500 to-violet-500 hover:from-indigo-400 hover:to-violet-400 text-white shadow-md shadow-indigo-500/25 disabled:opacity-60 transition-all cursor-pointer active:scale-95"
          >
            {isGenerating ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Wand2 className="w-3.5 h-3.5" />
            )}
            {isGenerating ? "Cooking…" : "Generate"}
          </button>
        </div>
      </div>

      {/* Upgraded Chaos Preset Bar (opens full filterable library!) */}
      <div className="rounded-xl p-2.5 bg-slate-100/70 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
          <div className="min-w-0">
            <span className="font-mono text-[9px] uppercase tracking-wider text-slate-500 dark:text-slate-400 block leading-none">
              {activePreset ? "Active Preset" : "Chaos Preset Library"}
            </span>
            <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate mt-0.5">
              {activePreset
                ? `${activePreset.emoji} ${activePreset.label}`
                : "Custom Draft (10 Presets Available)"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              sound.playTick(1.12);
              onSurpriseMe();
            }}
            className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-[11px] font-semibold bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-700 dark:text-amber-300 cursor-pointer transition-colors"
            title="Load a random flawed preset"
          >
            <Shuffle className="w-3 h-3" />
            Shuffle
          </button>
          <button
            type="button"
            onClick={() => {
              sound.playTick(1.06);
              onOpenPresetLibrary();
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-500/30 text-indigo-700 dark:text-indigo-200 cursor-pointer transition-colors"
          >
            <Layers className="w-3 h-3" />
            Browse (10)
          </button>
        </div>
      </div>

      {/* Drag-and-Drop / Mobile Upload Zone */}
      <div>
        <input
          ref={fileInputRef}
          type="file"
          accept={ACCEPTED_EXTS}
          className="hidden"
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = "";
          }}
        />
        {!simpleMode && (
          <button
            type="button"
            onClick={() => {
              sound.playTick(1.0);
              fileInputRef.current?.click();
            }}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              handleFiles(e.dataTransfer.files);
            }}
            disabled={isParsingFile}
            className={`w-full rounded-xl border border-dashed px-3.5 py-2.5 text-left transition-all cursor-pointer flex items-center gap-3 ${
              isDragging
                ? "border-indigo-500 bg-indigo-500/10 scale-[1.01]"
                : "border-slate-300 dark:border-white/[0.14] hover:border-indigo-400/70 bg-slate-50/70 dark:bg-white/[0.02]"
            }`}
          >
            <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center shrink-0">
              {isParsingFile ? (
                <Loader2 className="w-4 h-4 text-indigo-500 animate-spin" />
              ) : (
                <UploadCloud className="w-4 h-4 text-indigo-500" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              {isParsingFile ? (
                <>
                  <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-300">
                    Extracting creative brief &amp; visual cues…
                  </p>
                  <div className="mt-1 h-1.5 w-full rounded-full bg-indigo-500/15 overflow-hidden">
                    <motion.div
                      className="h-full w-1/2 rounded-full bg-gradient-to-r from-indigo-500 via-cyan-400 to-emerald-400"
                      initial={{ x: "-100%" }}
                      animate={{ x: "220%" }}
                      transition={{ duration: 1.15, repeat: Infinity, ease: "easeInOut" }}
                    />
                  </div>
                </>
              ) : (
                <>
                  <p className="text-xs font-medium text-slate-700 dark:text-slate-200 truncate">
                    Drop file or tap to upload{" "}
                    <span className="text-indigo-500 font-semibold">brief / screenshot</span>
                  </p>
                  <p className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                    .txt · .docx · .pdf · .pptx · .png · .jpg · .webp (max 10 MB)
                  </p>
                </>
              )}
            </div>
          </button>
        )}

        <AnimatePresence>
          {uploadedFile && (
            <motion.div
              initial={{ opacity: 0, y: -6, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.97 }}
              className="mt-2 rounded-xl px-3 py-2 bg-emerald-500/10 border border-emerald-500/25 flex items-center gap-2.5"
            >
              {uploadedFile.fileType === "IMAGE" ? (
                <FileImage className="w-4 h-4 text-emerald-500 shrink-0" />
              ) : (
                <FileText className="w-4 h-4 text-emerald-500 shrink-0" />
              )}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 truncate">
                    {uploadedFile.fileName}
                  </span>
                  <span className="font-mono text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-700 dark:text-emerald-200 shrink-0">
                    {uploadedFile.fileType}
                  </span>
                </div>
                <p className="text-[10px] text-emerald-700/80 dark:text-emerald-300/80 truncate">
                  {uploadedFile.summary}
                </p>
              </div>
              <button
                type="button"
                onClick={onClearUpload}
                aria-label="Remove uploaded file badge"
                className="p-1 rounded-lg text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Script / Copy Editor */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label
            htmlFor="threesec-script"
            className="text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold"
          >
            {mode === "google_ads"
              ? "RSA Headlines, Copy & Keywords"
              : mode === "seo_geo"
                ? "Title, Intro, Copy & FAQ"
                : "Script / Ad Copy / Brief"}
          </label>
          {script.trim().length > 0 && (
            <button
              type="button"
              onClick={() => {
                sound.playTick(0.82);
                onScriptChange("");
                onCtaChange("");
                onVisualNotesChange("");
              }}
              className="inline-flex items-center gap-1 text-[10px] text-slate-400 hover:text-rose-500 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3 h-3" />
              Clear
            </button>
          )}
        </div>
        <textarea
          id="threesec-script"
          value={script}
          onChange={(e) => onScriptChange(e.target.value)}
          placeholder={modeDef.placeholder}
          rows={6}
          className="w-full rounded-xl p-3 text-sm leading-relaxed bg-white/80 dark:bg-[#080c15]/80 border border-slate-200 dark:border-white/[0.1] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500/60 resize-y"
        />

        {(killWord || cringeMatches.length > 0) && (
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            {killWord && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-mono font-semibold bg-rose-500/15 border border-rose-500/40 text-rose-600 dark:text-rose-300">
                <AlertOctagon className="w-3 h-3" />
                Kill word: &ldquo;{killWord}&rdquo;
              </span>
            )}
            {cringeMatches.slice(0, 4).map((m, idx) => (
              <span
                key={`${m.index}-${idx}`}
                className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-mono bg-amber-500/15 border border-amber-500/30 text-amber-700 dark:text-amber-300"
              >
                ⚠ {m.matchedText}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* CTA & Visual Notes (collapsible in Simple mode) */}
      {simpleMode && (
        <button
          type="button"
          onClick={() => {
            sound.playTick(1.0);
            setShowExtras((v) => !v);
          }}
          className="inline-flex items-center gap-1 text-[11px] font-mono font-medium text-slate-500 hover:text-indigo-400 cursor-pointer"
        >
          <ChevronDown
            className={`w-3.5 h-3.5 transition-transform ${
              extrasVisible ? "rotate-180" : ""
            }`}
          />
          {extrasVisible ? "Hide CTA & notes" : "Add CTA or visual notes (optional)"}
        </button>
      )}
      {extrasVisible && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="threesec-cta"
              className="text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold block mb-1"
            >
              CTA / Offer
            </label>
            <input
              id="threesec-cta"
              type="text"
              value={cta}
              onChange={(e) => onCtaChange(e.target.value)}
              placeholder="e.g., See the 60s demo"
              className="w-full rounded-xl px-3 py-2 text-xs bg-white/80 dark:bg-[#080c15]/80 border border-slate-200 dark:border-white/[0.1] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            />
          </div>
          <div>
            <label
              htmlFor="threesec-visuals"
              className="text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold block mb-1"
            >
              {mode === "seo_geo" ? "Page / Schema Notes" : "Visual / Shot Notes"}
            </label>
            <input
              id="threesec-visuals"
              type="text"
              value={visualNotes}
              onChange={(e) => onVisualNotesChange(e.target.value)}
              placeholder="e.g., Static talking head"
              className="w-full rounded-xl px-3 py-2 text-xs bg-white/80 dark:bg-[#080c15]/80 border border-slate-200 dark:border-white/[0.1] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            />
          </div>
        </div>
      )}
    </div>
  );
}
