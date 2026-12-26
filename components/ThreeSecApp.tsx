"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  BarChart2,
  Loader2,
  MessageSquareWarning,
  Play,
  RotateCcw,
  Sparkles,
  Wrench,
} from "lucide-react";
import {
  BADGES,
  DEFAULT_GAME_STATE,
  didGuessMatchKillWord,
  getLevelInfo,
  loadGameState,
  saveGameState,
  type GameState,
} from "@/lib/game";
import { getEffectiveGeoBenchmarks } from "@/lib/geo";
import { computeDeterministicMetrics } from "@/lib/metrics";
import {
  CHAOS_PRESETS,
  DEFAULT_GOOGLE_ADS,
  DEFAULT_INFLUENCER,
  DEFAULT_PAID_SOCIAL,
  DEFAULT_SEO_GEO,
  MODES,
  type ChaosPreset,
} from "@/lib/presets";
import { sound } from "@/lib/sound";
import type {
  AnalysisPayload,
  AnalysisResult,
  ChaosSliders,
  ExtractedUpload,
  FunnelStage,
  GeoId,
  GeneratedDraft,
  GoogleAdsInputs,
  ThreeSecMode,
  IndiaRegionId,
  InfluencerInputs,
  PaidSocialInputs,
  Platform,
  SeoGeoInputs,
  ToastMessage,
} from "@/lib/types";
import { AgentStream } from "./AgentStream";
import { GameHud, type XpPopup } from "./GameHud";
import { GeoMapSelector } from "./GeoMapSelector";
import { InputEngine } from "./InputEngine";
import { KillWordChallenge } from "./KillWordChallenge";
import { MetricsCard } from "./MetricsCard";
import { ModeControls } from "./ModeControls";
import { Navbar } from "./Navbar";
import { PresetLibraryModal } from "./PresetLibraryModal";
import { RetentionChart } from "./RetentionChart";
import { ScorecardAndExport } from "./ScorecardAndExport";
import { ToastStack } from "./Toast";
import { WhyThreeSecModal } from "./WhyThreeSecModal";

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
const CUSTOM_NICHES_KEY = "threesec:custom-niches";
type MobileTab = "critiques" | "curve" | "fixit";

const AGENT_NAMES = [
  "The Doom-Scroller",
  "The Performance Hawk",
  "The Creator Reality Check",
  "The Algorithm Auditor",
  "The Head of Creative",
];

export function ThreeSecApp() {
  const defaultPreset = CHAOS_PRESETS[0];

  const [isDark, setIsDark] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [simpleMode, setSimpleMode] = useState(true);
  const [currencyMode, setCurrencyMode] = useState<"inr" | "local">("inr");

  const [mode, setMode] = useState<ThreeSecMode>(defaultPreset.mode);
  const [platform, setPlatform] = useState<Platform>(defaultPreset.platform);
  const [funnelStage, setFunnelStage] = useState<FunnelStage>(
    defaultPreset.funnelStage
  );
  const [niche, setNiche] = useState<string>(defaultPreset.niche);
  const [customNiches, setCustomNiches] = useState<string[]>([]);
  const [geoId, setGeoId] = useState<GeoId>(defaultPreset.geoId);
  const [indiaRegionId, setIndiaRegionId] = useState<IndiaRegionId>(
    defaultPreset.indiaRegionId
  );
  const [sliders, setSliders] = useState<ChaosSliders>(defaultPreset.sliders);

  const [influencer, setInfluencer] = useState<InfluencerInputs>(DEFAULT_INFLUENCER);
  const [paidSocial, setPaidSocial] = useState<PaidSocialInputs>(
    defaultPreset.paidSocial ?? DEFAULT_PAID_SOCIAL
  );
  const [googleAds, setGoogleAds] = useState<GoogleAdsInputs>(DEFAULT_GOOGLE_ADS);
  const [seoGeo, setSeoGeo] = useState<SeoGeoInputs>(DEFAULT_SEO_GEO);

  const [script, setScript] = useState(defaultPreset.script);
  const [cta, setCta] = useState(defaultPreset.cta);
  const [visualNotes, setVisualNotes] = useState(defaultPreset.visualNotes);

  const [activePresetId, setActivePresetId] = useState<string | null>(defaultPreset.id);
  const [presetModalOpen, setPresetModalOpen] = useState(false);
  const [whyOpen, setWhyOpen] = useState(false);

  const [uploadedFile, setUploadedFile] = useState<ExtractedUpload | null>(null);
  const [isParsingFile, setIsParsingFile] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [lastPayload, setLastPayload] = useState<AnalysisPayload | null>(null);
  const [visibleAgents, setVisibleAgents] = useState(0);
  const [selectedAngleIdx, setSelectedAngleIdx] = useState(0);
  const [mobileTab, setMobileTab] = useState<MobileTab>("critiques");
  const [retryAvailable, setRetryAvailable] = useState(false);

  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [gameState, setGameState] = useState<GameState>(DEFAULT_GAME_STATE);
  const [xpPopups, setXpPopups] = useState<XpPopup[]>([]);
  const [guessedKillWord, setGuessedKillWord] = useState<string | null>(null);
  const [showMiniGame, setShowMiniGame] = useState(false);

  const timersRef = useRef<number[]>([]);
  const resultsRef = useRef<HTMLDivElement>(null);
  const guessedRef = useRef<string | null>(null);

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      setSoundEnabled(sound.isEnabled());
      setIsDark(document.documentElement.classList.contains("dark"));
      setGameState(loadGameState());
      try {
        const stored = window.localStorage.getItem(CUSTOM_NICHES_KEY);
        if (stored) {
          const parsed = JSON.parse(stored) as unknown;
          if (Array.isArray(parsed)) {
            setCustomNiches(parsed.filter((x): x is string => typeof x === "string").slice(0, 12));
          }
        }
      } catch {
        // Ignore storage errors
      }
    });

    const unlockOnce = () => {
      sound.unlock();
      window.removeEventListener("pointerdown", unlockOnce);
      window.removeEventListener("keydown", unlockOnce);
    };
    window.addEventListener("pointerdown", unlockOnce, { passive: true });
    window.addEventListener("keydown", unlockOnce, { passive: true });
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointerdown", unlockOnce);
      window.removeEventListener("keydown", unlockOnce);
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const pushToast = useCallback(
    (type: ToastMessage["type"], title: string, description?: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, type, title, description }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4500);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const updateGame = useCallback(
    (
      xpDelta: number,
      label: string,
      mutator?: (draft: GameState) => GameState,
      candidateBadges: string[] = []
    ) => {
      setGameState((prev) => {
        const prevLevel = getLevelInfo(prev.xp).level;
        let next: GameState = mutator ? mutator({ ...prev }) : { ...prev };
        let bonusXp = 0;
        const newlyUnlocked: string[] = [];

        for (const badgeId of candidateBadges) {
          if (!next.badges.includes(badgeId)) {
            const def = BADGES.find((b) => b.id === badgeId);
            if (def) {
              next = { ...next, badges: [...next.badges, badgeId] };
              bonusXp += def.xpReward;
              newlyUnlocked.push(`${def.emoji} ${def.title}`);
            }
          }
        }

        const totalGain = xpDelta + bonusXp;
        next = { ...next, xp: next.xp + totalGain };
        saveGameState(next);

        const nextLevel = getLevelInfo(next.xp).level;
        if (totalGain > 0) {
          const popupId = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
          window.setTimeout(() => {
            setXpPopups((p) => [...p.slice(-2), { id: popupId, amount: totalGain, label }]);
            window.setTimeout(() => {
              setXpPopups((p) => p.filter((x) => x.id !== popupId));
            }, 1900);
          }, 0);
        }

        if (nextLevel > prevLevel) {
          window.setTimeout(() => {
            sound.playLevelUp();
            pushToast(
              "success",
              `LEVEL UP! Lv.${nextLevel} ${getLevelInfo(next.xp).title}`,
              "Your creative instincts are leveling up."
            );
          }, 120);
        } else if (newlyUnlocked.length > 0) {
          window.setTimeout(() => {
            sound.playWinFanfare();
            pushToast("success", `Badge Unlocked: ${newlyUnlocked[0]}`, `+${bonusXp} bonus XP`);
          }, 80);
        } else if (xpDelta > 0) {
          window.setTimeout(() => sound.playXpPop(), 20);
        }

        return next;
      });
    },
    [pushToast]
  );

  const handleToggleTheme = () => {
    sound.playTick(isDark ? 0.9 : 1.15);
    const next = !isDark;
    setIsDark(next);
    if (next) {
      document.documentElement.classList.add("dark");
      window.localStorage.setItem("threesec:theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      window.localStorage.setItem("threesec:theme", "light");
    }
  };

  const handleToggleSound = () => {
    const next = sound.toggle();
    setSoundEnabled(next);
    pushToast("info", next ? "Sound FX enabled" : "Sound FX muted");
  };

  const handleModeChange = (nextMode: ThreeSecMode) => {
    setMode(nextMode);
    const modeDef = MODES.find((m) => m.id === nextMode);
    if (modeDef && !modeDef.platforms.includes(platform)) {
      setPlatform(modeDef.defaultPlatform);
    }
    const tested = Array.from(new Set([...gameState.modesTested, nextMode]));
    const unlockChannel = tested.length >= 3 ? ["channel_master"] : [];
    if (!gameState.modesTested.includes(nextMode)) {
      updateGame(
        5,
        "Mode",
        (s) => ({ ...s, modesTested: tested }),
        unlockChannel
      );
    }
  };

  const syncGeoBenchmarks = (nextGeoId: GeoId, nextIndiaReg: IndiaRegionId) => {
    const b = getEffectiveGeoBenchmarks(nextGeoId, nextIndiaReg);
    setPaidSocial((prev) => ({
      ...prev,
      cpmInr:
        prev.channel === "linkedin"
          ? Math.round(b.linkedinCpcInr * 6)
          : b.cpmInr,
    }));
    setGoogleAds((prev) => ({ ...prev, avgCpcInr: b.googleCpcInr }));
    setSeoGeo((prev) => ({
      ...prev,
      equivCpcInr: b.googleCpcInr,
      keywordDifficulty: Math.min(96, b.geo.seoCompetitionIndex),
    }));
  };

  const handleGeoChange = (nextGeoId: GeoId) => {
    setGeoId(nextGeoId);
    syncGeoBenchmarks(nextGeoId, indiaRegionId);
    const b = getEffectiveGeoBenchmarks(nextGeoId, indiaRegionId);
    pushToast("info", `Market set to ${b.displayLabel}`, "Benchmarks synced to calculators.");
    if (!gameState.geosTested.includes(nextGeoId)) {
      const tested = Array.from(new Set([...gameState.geosTested, nextGeoId]));
      updateGame(
        8,
        b.geo.shortName,
        (s) => ({ ...s, geosTested: tested }),
        tested.length >= 3 ? ["world_traveler"] : []
      );
    }
  };

  const handleIndiaRegionChange = (nextReg: IndiaRegionId) => {
    setIndiaRegionId(nextReg);
    syncGeoBenchmarks("IN", nextReg);
  };

  const handleAddCustomNiche = (val: string) => {
    setCustomNiches((prev) => {
      if (prev.some((x) => x.toLowerCase() === val.toLowerCase())) return prev;
      const next = [val, ...prev].slice(0, 10);
      try {
        window.localStorage.setItem(CUSTOM_NICHES_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
    pushToast("success", `Custom niche active: "${val}"`);
    updateGame(10, "Custom Niche", undefined, ["niche_creator"]);
  };

  const deterministic = useMemo(
    () =>
      computeDeterministicMetrics(
        script,
        cta,
        mode,
        influencer,
        paidSocial,
        googleAds,
        seoGeo
      ),
    [script, cta, mode, influencer, paidSocial, googleAds, seoGeo]
  );

  const clearSequenceTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  const handleApplyPreset = (preset: ChaosPreset) => {
    setActivePresetId(preset.id);
    setMode(preset.mode);
    setPlatform(preset.platform);
    setFunnelStage(preset.funnelStage);
    setNiche(preset.niche);
    setGeoId(preset.geoId);
    setIndiaRegionId(preset.indiaRegionId);
    setSliders(preset.sliders);
    if (preset.influencer) setInfluencer(preset.influencer);
    if (preset.paidSocial) setPaidSocial(preset.paidSocial);
    if (preset.googleAds) setGoogleAds(preset.googleAds);
    if (preset.seoGeo) setSeoGeo(preset.seoGeo);
    setScript(preset.script);
    setCta(preset.cta);
    setVisualNotes(preset.visualNotes);
    setUploadedFile(null);
    pushToast(
      "success",
      `Loaded "${preset.label}"`,
      `${preset.flawTag} · Tap Run ThreeSec to diagnose.`
    );
  };

  const handleSurpriseMe = () => {
    const pool = CHAOS_PRESETS.filter((p) => p.id !== activePresetId);
    const pick = pool[Math.floor(Math.random() * pool.length)] ?? CHAOS_PRESETS[0];
    handleApplyPreset(pick);
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          platform,
          funnelStage,
          niche,
          geoId,
          indiaRegionId,
          sliders,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        sound.playError();
        pushToast(
          res.status === 429 ? "warning" : "error",
          res.status === 429 ? "Rate limited — try again shortly" : "Generation failed",
          data.error || "Please try again."
        );
        return;
      }
      const draft = data as GeneratedDraft;
      setScript(draft.script);
      setCta(draft.cta);
      setVisualNotes(draft.visualNotes);
      setActivePresetId(null);
      setUploadedFile(null);
      sound.playSuccess();
      pushToast("success", `Drafted: ${draft.title}`, draft.flawHint);
    } catch {
      sound.playError();
      pushToast("error", "Network error", "Could not reach /api/generate.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleFileUpload = async (file: File) => {
    if (file.size > MAX_UPLOAD_BYTES) {
      sound.playError();
      pushToast(
        "error",
        "File too large",
        `${file.name} is ${(file.size / 1024 / 1024).toFixed(1)} MB. Max size is 10 MB.`
      );
      return;
    }

    const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
    const allowed = ["txt", "pdf", "docx", "pptx", "png", "jpg", "jpeg", "webp"];
    if (!allowed.includes(ext)) {
      sound.playError();
      pushToast(
        "error",
        "Unsupported file type",
        "Upload .txt, .pdf, .docx, .pptx, .png, .jpg, .jpeg, or .webp."
      );
      return;
    }

    if (ext === "txt") {
      setIsParsingFile(true);
      try {
        const text = await file.text();
        setScript(text.trim());
        setActivePresetId(null);
        setUploadedFile({
          fileName: file.name,
          fileSize: file.size,
          fileType: "TXT",
          hook: text.trim().split("\n")[0] ?? "",
          body: text.trim(),
          cta: "",
          visualNotes: "",
          summary: `Loaded ${text.trim().split(/\s+/).filter(Boolean).length} words locally.`,
          rawText: text.trim(),
        });
        sound.playSuccess();
        pushToast("success", "TXT imported", file.name);
      } finally {
        setIsParsingFile(false);
      }
      return;
    }

    setIsParsingFile(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/extract", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) {
        sound.playError();
        pushToast("error", "Could not parse file", data.error || "Please try another file.");
        return;
      }
      const extracted = data as ExtractedUpload;
      setUploadedFile(extracted);
      setActivePresetId(null);
      setScript(extracted.body || extracted.hook || extracted.rawText);
      if (extracted.cta) setCta(extracted.cta);
      if (extracted.visualNotes) setVisualNotes(extracted.visualNotes);
      sound.playSuccess();
      pushToast("success", `${extracted.fileType} extracted`, extracted.summary);
    } catch {
      sound.playError();
      pushToast("error", "Upload failed", "Could not reach /api/extract.");
    } finally {
      setIsParsingFile(false);
    }
  };

  const runAnalysis = async () => {
    if (script.trim().length < 10) {
      sound.playError();
      pushToast(
        "warning",
        "Add a script first",
        "Paste copy, browse Chaos Presets, or tap Generate for Me."
      );
      return;
    }

    clearSequenceTimers();
    setRetryAvailable(false);
    setIsAnalyzing(true);
    setResult(null);
    setVisibleAgents(0);
    setSelectedAngleIdx(0);
    setMobileTab("critiques");
    setGuessedKillWord(null);
    guessedRef.current = null;
    setShowMiniGame(true);
    sound.playTick(1.15);

    const payload: AnalysisPayload = {
      mode,
      platform,
      funnelStage,
      niche,
      geoId,
      indiaRegionId,
      sliders,
      influencer,
      paidSocial,
      googleAds,
      seoGeo,
      script,
      cta,
      visualNotes,
    };

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        sound.playError();
        setRetryAvailable(
          Boolean(data.retryable || res.status === 429 || res.status >= 500)
        );
        pushToast(
          res.status === 429 ? "warning" : "error",
          res.status === 429 ? "Rate limited — ready to retry" : "Diagnostic failed",
          data.error || "Please try running ThreeSec again."
        );
        return;
      }

      const analyzed = data as AnalysisResult;
      setResult(analyzed);
      setLastPayload(payload);
      setIsAnalyzing(false);

      // Compute game rewards & badges!
      const lift = Math.max(0, analyzed.projectedScore - analyzed.overallScore);
      const hitKillWord =
        guessedRef.current !== null &&
        didGuessMatchKillWord(guessedRef.current, analyzed.doomScroller.killWord);
      const unlockBadges: string[] = ["first_blood"];
      if (hitKillWord) unlockBadges.push("word_assassin");
      if (lift >= 50) unlockBadges.push("resurrector");
      if (
        payload.mode === "google_ads" &&
        (payload.googleAds.matchType === "exact" || payload.googleAds.qualityScore >= 8)
      ) {
        unlockBadges.push("budget_surgeon");
      }
      if (
        payload.mode === "seo_geo" &&
        analyzed.deterministic.seoGeo &&
        analyzed.deterministic.seoGeo.citationReadinessScore >= 80
      ) {
        unlockBadges.push("ai_whisperer");
      }
      const testedModes = Array.from(new Set([...gameState.modesTested, payload.mode]));
      if (testedModes.length >= 3) unlockBadges.push("channel_master");

      const today = new Date().toISOString().slice(0, 10);
      const runXp = 15 + (hitKillWord ? 20 : 0) + (analyzed.projectedScore >= 85 ? 10 : 0);
      updateGame(
        runXp,
        hitKillWord ? "Kill Hit!" : "Diagnostic",
        (s) => ({
          ...s,
          runsCount: s.runsCount + 1,
          streakCount: s.lastRunDate === today ? Math.max(1, s.streakCount) : s.streakCount + 1,
          lastRunDate: today,
          bestScore: Math.max(s.bestScore, analyzed.projectedScore),
          bestLift: Math.max(s.bestLift, lift),
          killWordsCaught: s.killWordsCaught + (hitKillWord ? 1 : 0),
          modesTested: testedModes,
        }),
        unlockBadges
      );

      if (hitKillWord) {
        window.setTimeout(() => sound.playWinFanfare(), 180);
      }

      if (typeof window !== "undefined" && window.innerWidth < 1024) {
        window.setTimeout(() => {
          resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 120);
      }

      const delays = [120, 760, 1400, 2040, 2720];
      delays.forEach((delay, idx) => {
        const id = window.setTimeout(() => {
          setVisibleAgents(idx + 1);
          if (idx === 0) {
            sound.playAgentDrop(0);
            window.setTimeout(() => sound.playSwipeKill(), 160);
          } else if (idx === 4) {
            sound.playRevealChord();
          } else {
            sound.playAgentDrop(idx);
          }
        }, delay);
        timersRef.current.push(id);
      });
    } catch {
      sound.playError();
      setRetryAvailable(true);
      pushToast(
        "error",
        "Connection interrupted",
        "Tap Retry to run the 5-agent diagnostic again."
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleCopyText = async (label: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      pushToast("success", `Copied ${label}`);
    } catch {
      pushToast("info", "Copy blocked", "Select and copy manually.");
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        isDark={isDark}
        onToggleTheme={handleToggleTheme}
        isAnalyzing={isAnalyzing}
        onOpenWhy={() => {
          sound.playTick(1.1);
          setWhyOpen(true);
        }}
      />

      <ToastStack toasts={toasts} onDismiss={dismissToast} />

      <WhyThreeSecModal open={whyOpen} onClose={() => setWhyOpen(false)} />

      <PresetLibraryModal
        open={presetModalOpen}
        onClose={() => setPresetModalOpen(false)}
        currentMode={mode}
        activePresetId={activePresetId}
        onSelectPreset={handleApplyPreset}
        onSurpriseMe={handleSurpriseMe}
      />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 pt-4 pb-28 lg:pb-10 space-y-4">
        {/* Arcade XP / Level / Streak / Trophy HUD */}
        <GameHud gameState={gameState} xpPopups={xpPopups} />

        {/* Hero Header + Simple / Pro Switch */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
              Win the first{" "}
              <span className="bg-gradient-to-r from-indigo-500 via-sky-400 to-emerald-400 bg-clip-text text-transparent">
                3 seconds.
              </span>{" "}
              Keep the rest.
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex flex-wrap items-center gap-1.5">
              <span>
                {simpleMode
                  ? "3 seconds decides if they swipe, click, or trust."
                  : "Full calculators, geo maps, Chaos sliders & expanded 5-agent diagnostics."}
              </span>
              <button
                type="button"
                onClick={() => {
                  sound.playTick(1.08);
                  setWhyOpen(true);
                }}
                className="text-indigo-500 hover:underline font-medium cursor-pointer md:hidden"
              >
                Why ThreeSec?
              </button>
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="inline-flex p-0.5 rounded-xl bg-slate-200/70 dark:bg-white/[0.06] border border-slate-300/60 dark:border-white/[0.1]">
              <button
                type="button"
                onClick={() => {
                  sound.playTick(0.96);
                  setSimpleMode(true);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  simpleMode
                    ? "bg-white dark:bg-indigo-500 text-slate-900 dark:text-white shadow-sm"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white"
                }`}
              >
                Simple
              </button>
              <button
                type="button"
                onClick={() => {
                  sound.playTick(1.16);
                  setSimpleMode(false);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  !simpleMode
                    ? "bg-white dark:bg-indigo-500 text-slate-900 dark:text-white shadow-sm"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white"
                }`}
              >
                Pro Lab
              </button>
            </div>

            {retryAvailable && !isAnalyzing && (
              <button
                type="button"
                onClick={() => void runAnalysis()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/35 text-amber-700 dark:text-amber-300 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Retry
              </button>
            )}
          </div>
        </motion.div>

        {/* Desktop 2-Column Split / Mobile Stacked */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* LEFT COLUMN */}
          <div className="lg:col-span-5 space-y-4">
            <ModeControls
              key={`controls-${simpleMode ? "simple" : "pro"}`}
              mode={mode}
              onModeChange={handleModeChange}
              platform={platform}
              onPlatformChange={setPlatform}
              funnelStage={funnelStage}
              onFunnelChange={setFunnelStage}
              niche={niche}
              onNicheChange={setNiche}
              customNiches={customNiches}
              onAddCustomNiche={handleAddCustomNiche}
              geoId={geoId}
              indiaRegionId={indiaRegionId}
              currencyMode={currencyMode}
              sliders={sliders}
              onSlidersChange={setSliders}
              influencer={influencer}
              onInfluencerChange={setInfluencer}
              paidSocial={paidSocial}
              onPaidSocialChange={setPaidSocial}
              googleAds={googleAds}
              onGoogleAdsChange={setGoogleAds}
              seoGeo={seoGeo}
              onSeoGeoChange={setSeoGeo}
              simpleMode={simpleMode}
            />

            <GeoMapSelector
              key={`geo-${simpleMode ? "simple" : "pro"}`}
              geoId={geoId}
              onGeoChange={handleGeoChange}
              indiaRegionId={indiaRegionId}
              onIndiaRegionChange={handleIndiaRegionChange}
              currencyMode={currencyMode}
              onCurrencyModeChange={setCurrencyMode}
              defaultCollapsed={simpleMode}
            />

            <InputEngine
              mode={mode}
              script={script}
              onScriptChange={(v) => {
                setScript(v);
                if (activePresetId) setActivePresetId(null);
              }}
              cta={cta}
              onCtaChange={setCta}
              visualNotes={visualNotes}
              onVisualNotesChange={setVisualNotes}
              activePresetId={activePresetId}
              onOpenPresetLibrary={() => setPresetModalOpen(true)}
              onSurpriseMe={handleSurpriseMe}
              onGenerate={handleGenerate}
              isGenerating={isGenerating}
              onFileUpload={handleFileUpload}
              isParsingFile={isParsingFile}
              uploadedFile={uploadedFile}
              onClearUpload={() => setUploadedFile(null)}
              cringeMatches={deterministic.cringeMatches}
              killWord={result?.doomScroller.killWord ?? null}
              simpleMode={simpleMode}
            />

            {/* Desktop Primary Run Button (non-overlapping) */}
            <div className="hidden lg:block">
              <button
                type="button"
                onClick={() => void runAnalysis()}
                disabled={isAnalyzing}
                className="w-full py-3.5 px-5 rounded-2xl text-sm font-bold text-white bg-gradient-to-r from-indigo-600 via-violet-600 to-emerald-500 hover:brightness-110 shadow-xl shadow-indigo-500/30 flex items-center justify-center gap-2.5 disabled:opacity-70 transition-all cursor-pointer active:scale-[0.99]"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="w-4.5 h-4.5 animate-spin" />
                    Running 5-Agent Diagnostic…
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-current" />
                    Run ThreeSec Diagnostics
                  </>
                )}
              </button>
            </div>
          </div>

          {/* RIGHT COLUMN: Live Math Card + Diagnostic Stream + Retention Curve */}
          <div ref={resultsRef} className="lg:col-span-7 space-y-4 scroll-mt-20">
            {/* Always-visible Deterministic Math HUD */}
            <MetricsCard
              metrics={deterministic}
              mode={mode}
              geoId={geoId}
              indiaRegionId={indiaRegionId}
              currencyMode={currencyMode}
              simpleMode={simpleMode}
            />

            {/* Idle State (super clean!) */}
            {!isAnalyzing && !result && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-panel rounded-2xl p-6 text-center space-y-4"
              >
                <div className="w-12 h-12 mx-auto rounded-2xl bg-gradient-to-br from-indigo-500/20 via-cyan-500/15 to-emerald-500/20 border border-indigo-500/30 flex items-center justify-center">
                  <Activity className="w-6 h-6 text-indigo-500" />
                </div>
                <div className="max-w-sm mx-auto">
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    Ready when you are
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    5 AI agents score your draft, spot the swipe-away word, and rewrite it in seconds.
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-1.5">
                  {AGENT_NAMES.map((name, i) => (
                    <span
                      key={name}
                      className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/[0.08] text-slate-700 dark:text-slate-300"
                    >
                      <span className="font-mono text-indigo-500 font-bold mr-1">
                        {i + 1}
                      </span>
                      {name.replace("The ", "")}
                    </span>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => void runAnalysis()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl text-sm font-bold text-white bg-gradient-to-r from-indigo-600 via-violet-600 to-emerald-500 hover:brightness-110 shadow-lg shadow-indigo-500/25 transition-all cursor-pointer active:scale-95"
                >
                  <Sparkles className="w-4 h-4" />
                  Run Diagnostic
                </button>
              </motion.div>
            )}

            {/* Loading Skeletons + Interactive Kill-Word Mini-Game! */}
            {isAnalyzing && (
              <div className="space-y-4">
                {showMiniGame && (
                  <KillWordChallenge
                    script={script}
                    guessedWord={guessedKillWord}
                    onGuess={(w) => {
                      guessedRef.current = w;
                      setGuessedKillWord(w);
                    }}
                    revealedKillWord={null}
                    onSkip={() => setShowMiniGame(false)}
                  />
                )}
                <div className="glass-panel rounded-2xl p-4 flex items-center gap-3 border-indigo-500/30">
                  <Loader2 className="w-5 h-5 text-indigo-500 animate-spin shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      Summoning the 5-Agent Diagnostic Pipeline…
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Locking deterministic math, applying geo benchmarks, rebuilding hook angles
                    </p>
                  </div>
                </div>
                {[0, 1, 2].map((s) => (
                  <div key={s} className="glass-panel rounded-2xl p-5 space-y-3 animate-pulse">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-slate-200 dark:bg-white/10" />
                        <div className="space-y-1.5">
                          <div className="h-3.5 w-36 rounded bg-slate-200 dark:bg-white/10" />
                          <div className="h-2.5 w-24 rounded bg-slate-200 dark:bg-white/10" />
                        </div>
                      </div>
                      <div className="h-6 w-20 rounded-full bg-slate-200 dark:bg-white/10" />
                    </div>
                    <div className="h-12 w-full rounded-xl bg-slate-200/80 dark:bg-white/[0.06]" />
                  </div>
                ))}
              </div>
            )}

            {/* Results */}
            <AnimatePresence>
              {result && lastPayload && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-4"
                >
                  <ScorecardAndExport
                    payload={lastPayload}
                    result={result}
                    selectedAngleIdx={selectedAngleIdx}
                    visibleAgents={visibleAgents}
                    onShowAllAgents={() => {
                      clearSequenceTimers();
                      setVisibleAgents(5);
                    }}
                    onCopySuccess={(msg) => pushToast("success", msg)}
                    onExportReward={() => updateGame(15, "Export Pack")}
                  />

                  {showMiniGame && guessedKillWord && (
                    <KillWordChallenge
                      script={lastPayload.script}
                      guessedWord={guessedKillWord}
                      onGuess={() => {}}
                      revealedKillWord={result.doomScroller.killWord}
                      onSkip={() => setShowMiniGame(false)}
                    />
                  )}

                  {/* Mobile Tabbed Results */}
                  <div className="lg:hidden glass-panel rounded-2xl p-1 grid grid-cols-3 gap-1 sticky top-[68px] z-30">
                    {(
                      [
                        { id: "critiques", label: "Critiques", icon: MessageSquareWarning },
                        { id: "curve", label: "Curve", icon: BarChart2 },
                        { id: "fixit", label: "Fix-It", icon: Wrench },
                      ] as const
                    ).map((t) => {
                      const Icon = t.icon;
                      const active = mobileTab === t.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => {
                            sound.playTick(1.05);
                            setMobileTab(t.id);
                          }}
                          className={`relative py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                            active
                              ? "text-white"
                              : "text-slate-600 dark:text-slate-400"
                          }`}
                        >
                          {active && (
                            <motion.div
                              layoutId="mobile-results-tab"
                              className="absolute inset-0 rounded-xl bg-indigo-500 shadow-sm"
                            />
                          )}
                          <Icon className="relative z-10 w-3.5 h-3.5" />
                          <span className="relative z-10">{t.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Desktop View */}
                  <div className="hidden lg:block space-y-4">
                    <RetentionChart
                      data={result.retentionCurve}
                      killTimestamp={result.doomScroller.timestampSeconds}
                      killWord={result.doomScroller.killWord}
                    />
                    <AgentStream
                      result={result}
                      visibleAgents={visibleAgents}
                      selectedAngleIdx={selectedAngleIdx}
                      onSelectAngle={setSelectedAngleIdx}
                      onCopyText={(label, text) => void handleCopyText(label, text)}
                      filterSection="all"
                      compact={simpleMode}
                    />
                  </div>

                  {/* Mobile View */}
                  <div className="lg:hidden space-y-4">
                    {mobileTab === "curve" && (
                      <RetentionChart
                        data={result.retentionCurve}
                        killTimestamp={result.doomScroller.timestampSeconds}
                        killWord={result.doomScroller.killWord}
                      />
                    )}
                    {mobileTab === "critiques" && (
                      <AgentStream
                        result={result}
                        visibleAgents={Math.max(visibleAgents, 4)}
                        selectedAngleIdx={selectedAngleIdx}
                        onSelectAngle={setSelectedAngleIdx}
                        onCopyText={(label, text) => void handleCopyText(label, text)}
                        filterSection="critiques"
                        compact={simpleMode}
                      />
                    )}
                    {mobileTab === "fixit" && (
                      <AgentStream
                        result={result}
                        visibleAgents={5}
                        selectedAngleIdx={selectedAngleIdx}
                        onSelectAngle={setSelectedAngleIdx}
                        onCopyText={(label, text) => void handleCopyText(label, text)}
                        filterSection="fixit"
                        compact={simpleMode}
                      />
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-200/70 dark:border-white/[0.07] py-4 px-4 text-center mb-16 lg:mb-0 space-y-1">
        <p className="text-[11px] text-slate-500 dark:text-slate-400">
          <strong className="text-slate-800 dark:text-slate-200">ThreeSec</strong> — named after the 3-second window that decides if people swipe, click, or trust.
        </p>
        <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
          Built by{" "}
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            Sannibh Kar
          </span>{" "}
          • Deterministic Growth Math + Interactive Geo Maps + Gemini Multi-Agent Pipeline
        </p>
      </footer>

      {/* Mobile Sticky Bottom Action Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 p-3 bg-white/85 dark:bg-[#07090f]/90 border-t border-slate-200/80 dark:border-white/[0.1] backdrop-blur-xl">
        <button
          type="button"
          onClick={() => void runAnalysis()}
          disabled={isAnalyzing}
          className="w-full py-3 px-4 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-indigo-600 via-violet-600 to-emerald-500 shadow-lg shadow-indigo-500/30 flex items-center justify-center gap-2 disabled:opacity-70 active:scale-[0.98]"
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Diagnosing…
            </>
          ) : (
            <>
              <Play className="w-4 h-4 fill-current" />
              Run ThreeSec
            </>
          )}
        </button>
      </div>
    </div>
  );
}
