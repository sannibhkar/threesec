export interface BadgeDef {
  id: string;
  emoji: string;
  title: string;
  description: string;
  xpReward: number;
}

export interface GameState {
  xp: number;
  runsCount: number;
  streakCount: number;
  lastRunDate: string | null;
  bestScore: number;
  bestLift: number;
  killWordsCaught: number;
  geosTested: string[];
  modesTested: string[];
  badges: string[];
}

export interface LevelInfo {
  level: number;
  title: string;
  minXp: number;
  nextXp: number | null;
  progressPct: number;
}

export const GAME_STORAGE_KEY = "threesec:game-state:v1";

export const LEVELS: Array<{ level: number; title: string; minXp: number }> = [
  { level: 1, title: "Scroll Rookie", minXp: 0 },
  { level: 2, title: "Thumb Stopper", minXp: 80 },
  { level: 3, title: "Hook Alchemist", minXp: 200 },
  { level: 4, title: "ROAS Sniper", minXp: 380 },
  { level: 5, title: "GEO Architect", minXp: 620 },
  { level: 6, title: "Retention Boss", minXp: 920 },
  { level: 7, title: "Creative Grandmaster", minXp: 1300 },
];

export const BADGES: BadgeDef[] = [
  {
    id: "first_blood",
    emoji: "⚡",
    title: "First Blood",
    description: "Complete your first 5-agent diagnostic run.",
    xpReward: 20,
  },
  {
    id: "word_assassin",
    emoji: "🎯",
    title: "Word Assassin",
    description: "Guess the Doom-Scroller's exact Kill Word before reveal.",
    xpReward: 35,
  },
  {
    id: "resurrector",
    emoji: "🔥",
    title: "Scroll Resurrector",
    description: "Achieve a +50 pt or higher score lift in one run.",
    xpReward: 40,
  },
  {
    id: "world_traveler",
    emoji: "🌍",
    title: "World Traveler",
    description: "Switch across 3+ different target geographies on the map.",
    xpReward: 25,
  },
  {
    id: "channel_master",
    emoji: "🎛️",
    title: "Channel Master",
    description: "Diagnose or test 3+ different growth modes.",
    xpReward: 30,
  },
  {
    id: "budget_surgeon",
    emoji: "🩺",
    title: "Budget Surgeon",
    description: "Set Google Ads to Exact Match or Quality Score 8+.",
    xpReward: 25,
  },
  {
    id: "ai_whisperer",
    emoji: "🤖",
    title: "AI Whisperer",
    description: "Push SEO / GEO Citation Readiness to 80+.",
    xpReward: 30,
  },
  {
    id: "niche_creator",
    emoji: "🏷️",
    title: "Niche Creator",
    description: "Type and launch your own custom industry niche.",
    xpReward: 20,
  },
];

export const DEFAULT_GAME_STATE: GameState = {
  xp: 0,
  runsCount: 0,
  streakCount: 0,
  lastRunDate: null,
  bestScore: 0,
  bestLift: 0,
  killWordsCaught: 0,
  geosTested: ["US"],
  modesTested: ["paid"],
  badges: [],
};

export function getLevelInfo(xp: number): LevelInfo {
  let current = LEVELS[0];
  let next: (typeof LEVELS)[number] | null = LEVELS[1] ?? null;

  for (let i = 0; i < LEVELS.length; i++) {
    if (xp >= LEVELS[i].minXp) {
      current = LEVELS[i];
      next = LEVELS[i + 1] ?? null;
    } else {
      break;
    }
  }

  if (!next) {
    return {
      level: current.level,
      title: current.title,
      minXp: current.minXp,
      nextXp: null,
      progressPct: 100,
    };
  }

  const span = Math.max(1, next.minXp - current.minXp);
  const progressPct = Math.max(
    0,
    Math.min(100, ((xp - current.minXp) / span) * 100)
  );

  return {
    level: current.level,
    title: current.title,
    minXp: current.minXp,
    nextXp: next.minXp,
    progressPct,
  };
}

export function getRankGrade(score: number): {
  letter: "S" | "A" | "B" | "C" | "D";
  label: string;
  colorClass: string;
  bgClass: string;
} {
  if (score >= 90) {
    return {
      letter: "S",
      label: "Viral Weapon",
      colorClass: "text-emerald-400",
      bgClass: "from-emerald-500/25 via-cyan-400/20 to-indigo-500/25 border-emerald-400/60",
    };
  }
  if (score >= 80) {
    return {
      letter: "A",
      label: "Thumb-Stopper",
      colorClass: "text-cyan-400",
      bgClass: "from-cyan-500/20 to-indigo-500/20 border-cyan-400/50",
    };
  }
  if (score >= 65) {
    return {
      letter: "B",
      label: "Solid Contender",
      colorClass: "text-indigo-400",
      bgClass: "from-indigo-500/20 to-violet-500/20 border-indigo-400/45",
    };
  }
  if (score >= 50) {
    return {
      letter: "C",
      label: "Needs Polish",
      colorClass: "text-amber-400",
      bgClass: "from-amber-500/20 to-orange-500/15 border-amber-400/45",
    };
  }
  return {
    letter: "D",
    label: "Scroll Casualty",
    colorClass: "text-rose-400",
    bgClass: "from-rose-500/20 to-orange-500/15 border-rose-400/45",
  };
}

export function loadGameState(): GameState {
  if (typeof window === "undefined") return DEFAULT_GAME_STATE;
  try {
    const raw = window.localStorage.getItem(GAME_STORAGE_KEY);
    if (!raw) return DEFAULT_GAME_STATE;
    const parsed = JSON.parse(raw) as Partial<GameState>;
    return {
      ...DEFAULT_GAME_STATE,
      ...parsed,
      geosTested: Array.isArray(parsed.geosTested) ? parsed.geosTested : ["US"],
      modesTested: Array.isArray(parsed.modesTested) ? parsed.modesTested : ["paid"],
      badges: Array.isArray(parsed.badges) ? parsed.badges : [],
    };
  } catch {
    return DEFAULT_GAME_STATE;
  }
}

export function saveGameState(state: GameState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(GAME_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function normalizeWordToken(word: string): string {
  return word.toLowerCase().replace(/[^a-z0-9'-]/g, "").trim();
}

export function didGuessMatchKillWord(guess: string, killWord: string): boolean {
  const g = normalizeWordToken(guess);
  const k = killWord.toLowerCase();
  if (!g || g.length < 2) return false;
  const kTokens = k
    .split(/\s+/)
    .map(normalizeWordToken)
    .filter(Boolean);
  return kTokens.includes(g) || k.includes(g) || g === normalizeWordToken(killWord);
}
