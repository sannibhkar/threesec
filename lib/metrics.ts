import type {
  CringeMatch,
  DeterministicMetrics,
  GoogleAdsEconomics,
  GoogleAdsInputs,
  ThreeSecMode,
  InfluencerEconomics,
  InfluencerInputs,
  PaidSocialEconomics,
  PaidSocialInputs,
  SeoGeoEconomics,
  SeoGeoInputs,
  SeoGeoSignal,
  SpeakingMetrics,
} from "./types";

const WORDS_PER_SECOND = 2.6;
const HOOK_WORD_LIMIT_OPTIMAL = 8;
const HOOK_WORD_LIMIT_MAX = 9;

interface CringeRule {
  label: string;
  regex: RegExp;
  severity: "high" | "medium";
  reason: string;
}

const CRINGE_RULES: CringeRule[] = [
  {
    label: "hey guys",
    regex: /\bhey\s+(?:guys|everyone|friends|folks)\b/gi,
    severity: "high",
    reason: "Instant scroll trigger — wastes the first 0.8s with zero tension.",
  },
  {
    label: "hello everyone",
    regex: /\b(?:hello|hi)\s+(?:everyone|guys|there|friends)\b/gi,
    severity: "high",
    reason: "Sounds like a Zoom call intro, not a thumb-stopping hook.",
  },
  {
    label: "welcome back",
    regex: /\bwelcome\s+back(?:\s+guys)?\b/gi,
    severity: "medium",
    reason: "Cold audiences don't know you yet — earn attention first.",
  },
  {
    label: "game-changer",
    regex: /\bgame[\s-]?changer\b/gi,
    severity: "high",
    reason: "Overused hype word; viewers mentally mute it on sight.",
  },
  {
    label: "revolutionary",
    regex: /\brevolutionar(?:y|ize|izing)\b/gi,
    severity: "high",
    reason: "Vague superlative with zero proof — triggers ad skepticism.",
  },
  {
    label: "synergy",
    regex: /\bsynerg(?:y|istic|ize)\b/gi,
    severity: "high",
    reason: "Pure boardroom buzzword that feels robotic on feeds and SERPs.",
  },
  {
    label: "best-in-class",
    regex: /\bbest[\s-]in[\s-]class\b/gi,
    severity: "high",
    reason: "Every competitor claims this. Show the verifiable metric instead.",
  },
  {
    label: "don't miss out",
    regex: /\bdon'?t\s+miss\s+out\b/gi,
    severity: "medium",
    reason: "Generic FOMO without a specific stake or deadline.",
  },
  {
    label: "in today's fast-paced world",
    regex: /\bin\s+today'?s\s+(?:fast[\s-]paced|digital|modern)\s+(?:world|landscape|era)\b/gi,
    severity: "high",
    reason: "Classic AI throat-clearing. Cut straight to the direct answer or pain point.",
  },
  {
    label: "unlock your potential",
    regex: /\bunlock\s+your\s+(?:full\s+)?potential\b/gi,
    severity: "medium",
    reason: "Empty promise phrase — specify the exact outcome.",
  },
  {
    label: "take it to the next level",
    regex: /\btake\s+(?:it|your\s+\w+)\s+to\s+the\s+next\s+level\b/gi,
    severity: "medium",
    reason: "Cliché filler that tells the brain 'this is an ad'.",
  },
  {
    label: "seamless",
    regex: /\bseamless(?:ly)?\s+(?:solution|experience|integration)\b/gi,
    severity: "medium",
    reason: "Brochure phrasing — describe what actually feels effortless.",
  },
  {
    label: "without further ado",
    regex: /\bwithout\s+further\s+ado\b/gi,
    severity: "high",
    reason: "Literally announces that nothing interesting has happened yet.",
  },
  {
    label: "limited time offer",
    regex: /\blimited[\s-]time\s+offer\b/gi,
    severity: "medium",
    reason: "Sounds like a late-night infomercial unless paired with real scarcity.",
  },
  {
    label: "disruptive",
    regex: /\bdisrupt(?:ive|ing)\b/gi,
    severity: "medium",
    reason: "Pitch-deck jargon that kills native warmth.",
  },
  {
    label: "paradigm shift",
    regex: /\bparadigm\s+shift\b/gi,
    severity: "high",
    reason: "Way too stiff for social feeds or modern answer engines.",
  },
  {
    label: "click here",
    regex: /\bclick\s+here\b/gi,
    severity: "medium",
    reason: "Weak anchor/CTA text — name the specific outcome after the click.",
  },
  {
    label: "comprehensive guide",
    regex: /\bultimate\s+guide|ever\s+wondered\b/gi,
    severity: "medium",
    reason: "AI Overviews skip fluffy intros — open with the direct answer + proof.",
  },
];

export function countWords(text: string): number {
  const cleaned = text.trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).filter(Boolean).length;
}

export function extractOpeningHook(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return "";
  const firstLine = trimmed.split(/\r?\n/)[0]?.trim() ?? trimmed;
  const stripped = firstLine
    .replace(/^(?:\[\s*\d+\s*[-–]\s*\d+s?\s*\]\s*)/i, "")
    .replace(/^(?:hook|opening|intro|headline|h1|title|line\s*1)\s*:\s*/i, "")
    .trim();
  const sentenceMatch = stripped.match(/^.+?[.!?](?=\s|$)/);
  if (sentenceMatch && sentenceMatch[0].trim().length > 0) {
    return sentenceMatch[0].trim();
  }
  return stripped;
}

export function analyzeSpeakingSpeed(text: string): SpeakingMetrics {
  const wordCount = countWords(text);
  const estimatedSeconds =
    wordCount === 0 ? 0 : Math.round((wordCount / WORDS_PER_SECOND) * 10) / 10;

  const hookText = extractOpeningHook(text);
  const hookWordCount = countWords(hookText);
  const hookEstimatedSeconds =
    hookWordCount === 0
      ? 0
      : Math.round((hookWordCount / WORDS_PER_SECOND) * 10) / 10;

  let hookStatus: "optimal" | "tight" | "bloated" = "optimal";
  if (hookWordCount > HOOK_WORD_LIMIT_MAX) {
    hookStatus = "bloated";
  } else if (hookWordCount === HOOK_WORD_LIMIT_MAX) {
    hookStatus = "tight";
  }

  return {
    wordCount,
    estimatedSeconds,
    hookText,
    hookWordCount,
    hookEstimatedSeconds,
    isHookTooLong: hookWordCount > HOOK_WORD_LIMIT_MAX,
    hookStatus,
    targetHookWords: `${HOOK_WORD_LIMIT_OPTIMAL}–${HOOK_WORD_LIMIT_MAX} words`,
  };
}

export function scanCringePhrases(text: string): CringeMatch[] {
  if (!text.trim()) return [];
  const matches: CringeMatch[] = [];
  const seenRanges = new Set<string>();

  for (const rule of CRINGE_RULES) {
    rule.regex.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = rule.regex.exec(text)) !== null) {
      const key = `${m.index}:${m[0].length}`;
      if (!seenRanges.has(key)) {
        seenRanges.add(key);
        matches.push({
          phrase: rule.label,
          matchedText: m[0],
          index: m.index,
          length: m[0].length,
          severity: rule.severity,
          reason: rule.reason,
        });
      }
    }
  }

  return matches.sort((a, b) => a.index - b.index);
}

export function calculateInfluencerEconomics(
  inputs: InfluencerInputs
): InfluencerEconomics {
  const avgViews = Math.max(1000, inputs.avgViews);
  const askingPriceInr = Math.max(0, inputs.askingPriceInr);
  const aovInr = Math.max(1, inputs.aovInr);

  const cpm = (askingPriceInr / avgViews) * 1000;
  const cpv = askingPriceInr / avgViews;
  const breakEvenOrders = askingPriceInr / aovInr;
  const breakEvenOrders50Margin = askingPriceInr / (aovInr * 0.5);

  let cpmVerdict: "great" | "fair" | "steep" = "fair";
  let cpmVerdictLabel = "Market Rate";
  if (cpm <= 250) {
    cpmVerdict = "great";
    cpmVerdictLabel = "Strong Value";
  } else if (cpm > 600) {
    cpmVerdict = "steep";
    cpmVerdictLabel = "Pricey CPM";
  }

  return {
    cpm,
    cpv,
    breakEvenOrders,
    breakEvenOrdersCeil: Math.ceil(breakEvenOrders),
    breakEvenOrders50Margin,
    breakEvenOrders50MarginCeil: Math.ceil(breakEvenOrders50Margin),
    cpmVerdict,
    cpmVerdictLabel,
  };
}

/**
 * Deterministic Meta / LinkedIn Paid Social Calculator.
 */
export function calculatePaidSocialEconomics(
  inputs: PaidSocialInputs
): PaidSocialEconomics {
  const budget = Math.max(1000, inputs.budgetInr);
  const cpm = Math.max(20, inputs.cpmInr);
  const ctr = Math.max(0.1, inputs.ctrPct) / 100;
  const cvr = Math.max(0.1, inputs.lpCvrPct) / 100;
  const aov = Math.max(1, inputs.aovInr);
  const margin = Math.max(0.05, Math.min(1, inputs.grossMarginPct / 100));
  const freq = Math.max(1, inputs.frequency);

  const impressions = Math.round((budget / cpm) * 1000);
  const reach = Math.round(impressions / freq);
  const clicks = Math.max(1, Math.round(impressions * ctr));
  const effectiveCpcInr = budget / clicks;
  const conversions = clicks * cvr;
  const cacInr = conversions > 0 ? budget / conversions : budget;
  const revenueInr = conversions * aov;
  const grossProfitInr = revenueInr * margin;
  const netProfitInr = grossProfitInr - budget;
  const roas = revenueInr / budget;
  const breakEvenRoas = 1 / margin;

  let merStatus: "profitable" | "breakeven" | "bleeding" = "breakeven";
  if (roas >= breakEvenRoas * 1.15) merStatus = "profitable";
  else if (roas < breakEvenRoas * 0.95) merStatus = "bleeding";

  const frequencyWarning =
    freq >= 3.5
      ? `High ad fatigue (${freq.toFixed(1)}× frequency). Refresh hooks or widen targeting.`
      : freq >= 2.8
        ? `Approaching fatigue (${freq.toFixed(1)}×). Prep a challenger creative.`
        : null;

  return {
    channel: inputs.channel,
    impressions,
    reach,
    clicks,
    effectiveCpcInr,
    conversions,
    cacInr,
    revenueInr,
    grossProfitInr,
    netProfitInr,
    roas,
    breakEvenRoas,
    merStatus,
    frequencyWarning,
  };
}

/**
 * Deterministic Google Ads (Search / PMax) Calculator with Quality Score & Match Type Waste.
 */
export function calculateGoogleAdsEconomics(
  inputs: GoogleAdsInputs
): GoogleAdsEconomics {
  const budget = Math.max(1000, inputs.budgetInr);
  const baseCpc = Math.max(2, inputs.avgCpcInr);
  const ctr = Math.max(0.5, inputs.ctrPct) / 100;
  const qs = Math.max(1, Math.min(10, Math.round(inputs.qualityScore)));
  const cvr = Math.max(0.2, inputs.lpCvrPct) / 100;
  const aov = Math.max(1, inputs.aovInr);
  const margin = Math.max(0.05, Math.min(1, inputs.grossMarginPct / 100));

  // Standard Google Ads Quality Score CPC adjustment curve (QS 5-6 = 1.0x baseline)
  const qsTable: Record<number, number> = {
    1: 2.0,
    2: 1.7,
    3: 1.45,
    4: 1.22,
    5: 1.05,
    6: 0.96,
    7: 0.85,
    8: 0.76,
    9: 0.68,
    10: 0.62,
  };
  const qsMultiplier = qsTable[qs] ?? 1.0;
  const effectiveCpcInr = baseCpc * qsMultiplier;

  const qsVerdict =
    qs >= 8
      ? `Discounted CPC (${Math.round((1 - qsMultiplier) * 100)}% off)`
      : qs >= 6
        ? "Healthy baseline QS"
        : `Taxed CPC (+${Math.round((qsMultiplier - 1) * 100)}% penalty)`;

  // Illustrative wasted spend from loose match types without negative keywords
  const wastedSpendPct =
    inputs.matchType === "broad"
      ? 28
      : inputs.matchType === "phrase"
        ? 12
        : 4;
  const wastedSpendInr = Math.round(budget * (wastedSpendPct / 100));
  const usableBudgetInr = budget - wastedSpendInr;

  const clicks = Math.max(1, Math.round(usableBudgetInr / effectiveCpcInr));
  const impressions = Math.round(clicks / ctr);
  const conversions = clicks * cvr;
  const cplOrCacInr = conversions > 0 ? budget / conversions : budget;
  const revenueInr = conversions * aov;
  const grossProfitInr = revenueInr * margin;
  const netProfitInr = grossProfitInr - budget;
  const roas = revenueInr / budget;
  const breakEvenRoas = 1 / margin;
  const breakEvenCpcInr = aov * margin * cvr;
  const isCpcProfitable = effectiveCpcInr <= breakEvenCpcInr;

  const adRankProxy = Math.min(
    100,
    Math.round(qs * 7 + Math.min(30, (effectiveCpcInr / Math.max(1, breakEvenCpcInr)) * 18) + (ctr * 100))
  );

  return {
    effectiveCpcInr,
    qsMultiplier,
    qsVerdict,
    wastedSpendPct,
    wastedSpendInr,
    usableBudgetInr,
    clicks,
    impressions,
    conversions,
    cplOrCacInr,
    revenueInr,
    grossProfitInr,
    netProfitInr,
    roas,
    breakEvenRoas,
    breakEvenCpcInr,
    isCpcProfitable,
    adRankProxy,
  };
}

/**
 * Deterministic SEO & GEO / AI Search (AEO) Calculator & Citation Readiness Scanner.
 */
export function calculateSeoGeoEconomics(
  inputs: SeoGeoInputs,
  text: string
): SeoGeoEconomics {
  const vol = Math.max(100, inputs.monthlySearchVolume);
  const rankCtrTable: Record<number, number> = {
    1: 27.6,
    2: 15.8,
    3: 11.0,
    5: 6.1,
    10: 2.4,
  };
  const baseCtrPct = rankCtrTable[inputs.targetRank] ?? 8.0;
  // AI Overviews shave ~34% off informational/mid-funnel organic click-throughs
  const aiOverviewTaxPct = inputs.aiOverviewPresent ? 34 : 0;
  const effectiveCtrPct =
    Math.round(baseCtrPct * (1 - aiOverviewTaxPct / 100) * 10) / 10;

  const organicVisitsMonthly = Math.round(vol * (effectiveCtrPct / 100));
  const trafficValueInr = Math.round(organicVisitsMonthly * Math.max(1, inputs.equivCpcInr));
  const annualizedTrafficValueInr = trafficValueInr * 12;
  const projectedConversions =
    organicVisitsMonthly * (Math.max(0.1, inputs.cvrPct) / 100);
  const projectedRevenueInr = projectedConversions * Math.max(1, inputs.aovInr);

  // Deterministic GEO / AI Citation Readiness Scanner on the submitted text
  const wordCount = countWords(text);
  const questionCount = (text.match(/\?/g) ?? []).length;
  const statCount = (
    text.match(/(?:\b\d+(?:\.\d+)?%|\b(?:₹|\$|£|€)\s?\d[\d,.]*|\b\d{1,3}(?:,\d{3})+|\b\d+x\b|\b\d+\s*(?:days|hours|mins|users|customers|studies|benchmarks)\b)/gi) ??
    []
  ).length;
  const firstSentence = extractOpeningHook(text);
  const hasDirectAnswerLead =
    firstSentence.length > 0 &&
    countWords(firstSentence) <= 28 &&
    !/^(hey|hello|hi|welcome|in today|ever wondered)/i.test(firstSentence);

  const hasListOrStructure = /(?:^\s*[-*•\d]+[.)]\s+|^\s*#{1,3}\s+|\|)/m.test(text);

  const signals: SeoGeoSignal[] = [
    {
      label: "Direct Answer Lead (first 28 words)",
      passed: hasDirectAnswerLead,
      detail: hasDirectAnswerLead
        ? "Clean opening statement LLMs can extract as a definition/snippet."
        : "Opening wastes tokens on throat-clearing; answer the query in sentence 1.",
    },
    {
      label: "Quantified Proof / Stats",
      passed: statCount >= 2 || inputs.hasStatsCitations,
      detail:
        statCount >= 2 || inputs.hasStatsCitations
          ? `${statCount} numeric citation cues found in copy (strong LLM trust signal).`
          : "Add 2+ concrete stats, benchmarks, or rupee/dollar figures to get cited.",
    },
    {
      label: "Structured Lists / Headings / Table",
      passed: hasListOrStructure,
      detail: hasListOrStructure
        ? "Scannable formatting detected (great for Featured Snippets & AI synthesis)."
        : "Break text into bullets, H2 questions, or a quick comparison table.",
    },
    {
      label: "Schema / FAQ Markup",
      passed: inputs.hasSchemaMarkup && inputs.hasFaqSection,
      detail:
        inputs.hasSchemaMarkup && inputs.hasFaqSection
          ? "FAQ + JSON-LD Schema toggled on for maximum rich-result eligibility."
          : "Enable both Schema JSON-LD and FAQ blocks to protect zero-click visibility.",
    },
    {
      label: "Natural Question Framing",
      passed: questionCount >= 1 || inputs.hasFaqSection,
      detail:
        questionCount >= 1 || inputs.hasFaqSection
          ? `${questionCount} question prompt(s) found matching conversational AI queries.`
          : "Mirror exact 'how / which / vs' prompts people type into ChatGPT & Perplexity.",
    },
  ];

  const passedScore = signals.filter((s) => s.passed).length * 20;
  const citationReadinessScore = Math.max(
    10,
    Math.min(100, passedScore - (wordCount < 40 ? 10 : 0))
  );

  const kd = inputs.keywordDifficulty;
  const difficultyLabel: SeoGeoEconomics["difficultyLabel"] =
    kd < 30 ? "Easy" : kd < 55 ? "Moderate" : kd < 78 ? "Hard" : "Brutal";

  return {
    baseCtrPct,
    effectiveCtrPct,
    aiOverviewTaxPct,
    organicVisitsMonthly,
    trafficValueInr,
    projectedConversions,
    projectedRevenueInr,
    annualizedTrafficValueInr,
    citationReadinessScore,
    wordCount,
    questionCount,
    statCount,
    hasDirectAnswerLead,
    difficultyLabel,
    signals,
  };
}

export function computeDeterministicMetrics(
  script: string,
  cta: string,
  mode: ThreeSecMode,
  influencer: InfluencerInputs,
  paidSocial?: PaidSocialInputs,
  googleAds?: GoogleAdsInputs,
  seoGeo?: SeoGeoInputs
): DeterministicMetrics {
  const combined = cta.trim() ? `${script}\n${cta}` : script;
  const speaking = analyzeSpeakingSpeed(script);
  const cringeMatches = scanCringePhrases(combined);

  const highCount = cringeMatches.filter((c) => c.severity === "high").length;
  const medCount = cringeMatches.filter((c) => c.severity === "medium").length;
  const cringeScore = Math.min(100, highCount * 22 + medCount * 12);

  return {
    speaking,
    cringeMatches,
    cringeScore,
    influencer:
      mode === "influencer" ? calculateInfluencerEconomics(influencer) : null,
    paidSocial:
      mode === "paid" && paidSocial
        ? calculatePaidSocialEconomics(paidSocial)
        : null,
    googleAds:
      mode === "google_ads" && googleAds
        ? calculateGoogleAdsEconomics(googleAds)
        : null,
    seoGeo:
      mode === "seo_geo" && seoGeo
        ? calculateSeoGeoEconomics(seoGeo, combined)
        : null,
  };
}

export function formatInr(value: number, maximumFractionDigits = 0): string {
  if (!Number.isFinite(value)) return "₹0";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits,
    minimumFractionDigits: value > 0 && value < 1 && maximumFractionDigits > 0 ? 2 : 0,
  }).format(value);
}

export function formatCompactNumber(value: number): string {
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(value % 1_000_000 === 0 ? 0 : 1)}M`;
  }
  if (value >= 1_000) {
    return `${(value / 1_000).toFixed(value % 10_000 === 0 ? 0 : value >= 100_000 ? 0 : 1)}k`;
  }
  return String(Math.round(value));
}
