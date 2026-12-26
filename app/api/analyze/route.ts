import { NextResponse } from "next/server";
import { z } from "zod";
import { GeminiApiError, generateGeminiJson } from "@/lib/gemini";
import { getEffectiveGeoBenchmarks } from "@/lib/geo";
import {
  computeDeterministicMetrics,
  formatCompactNumber,
  formatInr,
} from "@/lib/metrics";
import type { AnalysisResult, HookAngleType } from "@/lib/types";

export const maxDuration = 60;

const AnalyzeRequestSchema = z.object({
  mode: z.enum(["organic", "paid", "google_ads", "seo_geo", "influencer"]),
  platform: z.string().min(1).max(60),
  funnelStage: z.enum(["TOFU", "MOFU", "BOFU"]),
  niche: z.string().trim().min(1).max(80),
  geoId: z
    .enum(["IN", "US", "GB", "AE", "SG", "AU", "CA", "DE", "FR", "JP", "BR", "ID"])
    .default("IN"),
  indiaRegionId: z
    .enum([
      "pan_india",
      "mumbai",
      "delhi_ncr",
      "bengaluru",
      "south_metros",
      "tier2_hinglish",
    ])
    .default("pan_india"),
  sliders: z.object({
    brandSafety: z.number().min(0).max(100),
    pacing: z.number().min(0).max(100),
    skepticism: z.number().min(0).max(100),
  }),
  influencer: z.object({
    avgViews: z.number().min(1000).max(50_000_000),
    askingPriceInr: z.number().min(0).max(50_000_000),
    aovInr: z.number().min(1).max(1_000_000),
  }),
  paidSocial: z
    .object({
      channel: z.enum(["meta", "linkedin"]),
      budgetInr: z.number().min(1000).max(50_000_000),
      cpmInr: z.number().min(10).max(50_000),
      ctrPct: z.number().min(0.05).max(20),
      lpCvrPct: z.number().min(0.05).max(50),
      aovInr: z.number().min(1).max(10_000_000),
      grossMarginPct: z.number().min(1).max(100),
      frequency: z.number().min(1).max(20),
    })
    .optional(),
  googleAds: z
    .object({
      budgetInr: z.number().min(1000).max(50_000_000),
      avgCpcInr: z.number().min(1).max(10_000),
      ctrPct: z.number().min(0.1).max(40),
      qualityScore: z.number().min(1).max(10),
      lpCvrPct: z.number().min(0.1).max(50),
      aovInr: z.number().min(1).max(10_000_000),
      grossMarginPct: z.number().min(1).max(100),
      matchType: z.enum(["broad", "phrase", "exact"]),
    })
    .optional(),
  seoGeo: z
    .object({
      monthlySearchVolume: z.number().min(100).max(50_000_000),
      targetRank: z.number().min(1).max(10),
      keywordDifficulty: z.number().min(0).max(100),
      equivCpcInr: z.number().min(1).max(10_000),
      cvrPct: z.number().min(0.1).max(50),
      aovInr: z.number().min(1).max(10_000_000),
      hasSchemaMarkup: z.boolean(),
      hasStatsCitations: z.boolean(),
      hasFaqSection: z.boolean(),
      aiOverviewPresent: z.boolean(),
    })
    .optional(),
  script: z
    .string()
    .trim()
    .min(10, "Please enter at least 10 characters of copy, script, or keywords.")
    .max(12000),
  cta: z.string().max(500).default(""),
  visualNotes: z.string().max(1500).default(""),
});

const ANALYZE_SCHEMA = {
  type: "OBJECT",
  properties: {
    overallScore: { type: "INTEGER" },
    projectedScore: { type: "INTEGER" },
    doomScroller: {
      type: "OBJECT",
      properties: {
        swipeRiskScore: { type: "INTEGER" },
        killWord: { type: "STRING" },
        killWordContext: { type: "STRING" },
        timestampSeconds: { type: "NUMBER" },
        innerMonologue: { type: "STRING" },
        fixSummary: { type: "STRING" },
        severity: { type: "STRING", enum: ["critical", "high", "medium"] },
      },
      required: [
        "swipeRiskScore",
        "killWord",
        "killWordContext",
        "timestampSeconds",
        "innerMonologue",
        "fixSummary",
        "severity",
      ],
    },
    performanceHawk: {
      type: "OBJECT",
      properties: {
        offerClarityScore: { type: "INTEGER" },
        funnelMismatch: { type: "STRING" },
        ctaFriction: { type: "STRING" },
        landingPageScent: { type: "STRING" },
        verdict: { type: "STRING" },
        topFixes: { type: "ARRAY", items: { type: "STRING" } },
      },
      required: [
        "offerClarityScore",
        "funnelMismatch",
        "ctaFriction",
        "landingPageScent",
        "verdict",
        "topFixes",
      ],
    },
    creatorRealityCheck: {
      type: "OBJECT",
      properties: {
        cringeScore: { type: "INTEGER" },
        naturalnessVerdict: { type: "STRING" },
        adReadFlags: {
          type: "ARRAY",
          items: {
            type: "OBJECT",
            properties: {
              original: { type: "STRING" },
              rewrite: { type: "STRING" },
              why: { type: "STRING" },
            },
            required: ["original", "rewrite", "why"],
          },
        },
        deliveryNote: { type: "STRING" },
      },
      required: [
        "cringeScore",
        "naturalnessVerdict",
        "adReadFlags",
        "deliveryNote",
      ],
    },
    algorithmAuditor: {
      type: "OBJECT",
      properties: {
        thumbStopEstimate: { type: "STRING" },
        hookRateEstimate: { type: "STRING" },
        holdRateEstimate: { type: "STRING" },
        patternInterruptScore: { type: "INTEGER" },
        curiosityGapNote: { type: "STRING" },
        saveShareTrigger: { type: "STRING" },
        missingElements: { type: "ARRAY", items: { type: "STRING" } },
      },
      required: [
        "thumbStopEstimate",
        "hookRateEstimate",
        "holdRateEstimate",
        "patternInterruptScore",
        "curiosityGapNote",
        "saveShareTrigger",
        "missingElements",
      ],
    },
    headOfCreative: {
      type: "OBJECT",
      properties: {
        executiveSummary: { type: "STRING" },
        rebuiltScore: { type: "INTEGER" },
        hookAngles: {
          type: "ARRAY",
          items: {
            type: "OBJECT",
            properties: {
              id: { type: "STRING" },
              type: {
                type: "STRING",
                enum: ["Contrarian", "Story-Loop", "Proof-First"],
              },
              hook: { type: "STRING" },
              fullScript: { type: "STRING" },
              whyItWorks: { type: "STRING" },
              predictedHookRate: { type: "STRING" },
            },
            required: [
              "id",
              "type",
              "hook",
              "fullScript",
              "whyItWorks",
              "predictedHookRate",
            ],
          },
        },
        visualPacingCues: {
          type: "ARRAY",
          items: {
            type: "OBJECT",
            properties: {
              timestamp: { type: "STRING" },
              visual: { type: "STRING" },
              audioOrText: { type: "STRING" },
              toolCue: { type: "STRING" },
            },
            required: ["timestamp", "visual", "audioOrText", "toolCue"],
          },
        },
        abTestSpec: {
          type: "OBJECT",
          properties: {
            hypothesis: { type: "STRING" },
            variantA: { type: "STRING" },
            variantB: { type: "STRING" },
            primaryMetric: { type: "STRING" },
            utmSource: { type: "STRING" },
            utmMedium: { type: "STRING" },
            utmCampaign: { type: "STRING" },
            utmContent: { type: "STRING" },
            utmString: { type: "STRING" },
            targetNote: { type: "STRING" },
          },
          required: [
            "hypothesis",
            "variantA",
            "variantB",
            "primaryMetric",
            "utmSource",
            "utmMedium",
            "utmCampaign",
            "utmContent",
            "utmString",
            "targetNote",
          ],
        },
      },
      required: [
        "executiveSummary",
        "rebuiltScore",
        "hookAngles",
        "visualPacingCues",
        "abTestSpec",
      ],
    },
    retentionCurve: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          second: { type: "NUMBER" },
          label: { type: "STRING" },
          originalRetention: { type: "INTEGER" },
          rebuiltRetention: { type: "INTEGER" },
          dipReason: { type: "STRING" },
          recoveryNote: { type: "STRING" },
        },
        required: [
          "second",
          "label",
          "originalRetention",
          "rebuiltRetention",
          "dipReason",
          "recoveryNote",
        ],
      },
    },
  },
  required: [
    "overallScore",
    "projectedScore",
    "doomScroller",
    "performanceHawk",
    "creatorRealityCheck",
    "algorithmAuditor",
    "headOfCreative",
    "retentionCurve",
  ],
};

function clampScore(n: number): number {
  if (!Number.isFinite(n)) return 50;
  return Math.max(0, Math.min(100, Math.round(n)));
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = AnalyzeRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ?? "Invalid analysis payload.",
        },
        { status: 400 }
      );
    }

    const payload = parsed.data;
    const geoInfo = getEffectiveGeoBenchmarks(payload.geoId, payload.indiaRegionId);
    const deterministic = computeDeterministicMetrics(
      payload.script,
      payload.cta,
      payload.mode,
      payload.influencer,
      payload.paidSocial,
      payload.googleAds,
      payload.seoGeo
    );

    let channelMathBlock = "";
    if (payload.mode === "influencer" && deterministic.influencer) {
      const e = deterministic.influencer;
      channelMathBlock = `
Deterministic Influencer Unit Economics (DO NOT contradict):
- Avg Views: ${formatCompactNumber(payload.influencer.avgViews)} | Asking Price: ${formatInr(payload.influencer.askingPriceInr)} | AOV: ${formatInr(payload.influencer.aovInr)}
- Exact CPM: ${formatInr(e.cpm, 1)} (${e.cpmVerdictLabel}) | Exact CPV: ${formatInr(e.cpv, 2)}
- Break-Even Orders: ${e.breakEvenOrdersCeil} (50% Margin: ${e.breakEvenOrders50MarginCeil})`;
    } else if (payload.mode === "paid" && deterministic.paidSocial && payload.paidSocial) {
      const p = deterministic.paidSocial;
      channelMathBlock = `
Deterministic ${p.channel.toUpperCase()} Paid Social Economics (DO NOT contradict):
- Budget: ${formatInr(payload.paidSocial.budgetInr)} | CPM: ${formatInr(payload.paidSocial.cpmInr)} | CTR: ${payload.paidSocial.ctrPct}% | LP CVR: ${payload.paidSocial.lpCvrPct}% | Frequency: ${payload.paidSocial.frequency}×
- Impressions: ${formatCompactNumber(p.impressions)} | Reach: ${formatCompactNumber(p.reach)} | Clicks: ${formatCompactNumber(p.clicks)} | Eff. CPC: ${formatInr(p.effectiveCpcInr, 1)}
- Orders: ${p.conversions.toFixed(1)} | CAC: ${formatInr(p.cacInr)} | ROAS: ${p.roas.toFixed(2)}× vs Break-Even ${p.breakEvenRoas.toFixed(2)}× (${p.merStatus})
- Net Profit: ${formatInr(p.netProfitInr)}`;
    } else if (payload.mode === "google_ads" && deterministic.googleAds && payload.googleAds) {
      const g = deterministic.googleAds;
      channelMathBlock = `
Deterministic Google Ads Search/PMax Economics (DO NOT contradict):
- Budget: ${formatInr(payload.googleAds.budgetInr)} | Match Type: ${payload.googleAds.matchType.toUpperCase()} (Waste: ${g.wastedSpendPct}% / ${formatInr(g.wastedSpendInr)})
- Quality Score: ${payload.googleAds.qualityScore}/10 (${g.qsVerdict}) | Ad Rank Proxy: ${g.adRankProxy}/100
- Effective CPC: ${formatInr(g.effectiveCpcInr, 1)} vs Break-Even CPC: ${formatInr(g.breakEvenCpcInr, 1)} (${g.isCpcProfitable ? "Profitable" : "Overpaying"})
- Clicks: ${formatCompactNumber(g.clicks)} | Orders: ${g.conversions.toFixed(1)} | CPL/CAC: ${formatInr(g.cplOrCacInr)} | ROAS: ${g.roas.toFixed(2)}× vs BE ${g.breakEvenRoas.toFixed(2)}×`;
    } else if (payload.mode === "seo_geo" && deterministic.seoGeo && payload.seoGeo) {
      const s = deterministic.seoGeo;
      channelMathBlock = `
Deterministic SEO & GEO / AI Search Economics (DO NOT contradict):
- Search Vol: ${formatCompactNumber(payload.seoGeo.monthlySearchVolume)}/mo | Target Rank: #${payload.seoGeo.targetRank} | KD: ${payload.seoGeo.keywordDifficulty}/100 (${s.difficultyLabel})
- Effective CTR: ${s.effectiveCtrPct}% (Base ${s.baseCtrPct}%, AI Overview zero-click tax: -${s.aiOverviewTaxPct}%)
- Est. Monthly Visits: ${formatCompactNumber(s.organicVisitsMonthly)} | Equivalent Traffic Value: ${formatInr(s.trafficValueInr)}/mo (${formatInr(s.annualizedTrafficValueInr)}/yr)
- GEO / AI Citation Readiness Score: ${s.citationReadinessScore}/100
- Signals: ${s.signals.map((sig) => `${sig.label}=${sig.passed ? "PASS" : "FAIL"}`).join("; ")}`;
    }

    const cringeList =
      deterministic.cringeMatches.length > 0
        ? deterministic.cringeMatches
            .map((m) => `"${m.matchedText}" (${m.severity})`)
            .join(", ")
        : "None flagged by regex (still audit for fluff, vagueness, or weak intent!)";

    const modeGuidance: Record<typeof payload.mode, string> = {
      organic: "Audit short-form Reel/Short hook velocity, curiosity gap, save/share triggers, and CapCut/Canva visual cuts.",
      paid: "Audit Meta/LinkedIn scroll-stop power, ad fatigue/frequency, offer clarity, CAC/ROAS vs Break-Even, and landing-page scent.",
      google_ads:
        "Audit Search RSA headline relevance, Quality Score drivers, Match Type wasted spend & negative keyword fixes, Break-Even CPC headroom, and Ad Extensions (sitelinks/callouts/price).",
      seo_geo:
        "Audit traditional SEO (title/CTR/intent/E-E-A-T/KD) AND Generative Engine Optimization (GEO/AEO) for ChatGPT, Perplexity & Google AI Overviews — citation extractability, direct answer lead, quantified stats, comparison tables, FAQ blocks, and JSON-LD schema.",
      influencer:
        "Audit native creator authenticity vs corporate ad-read cringe, CPM/CPV/Break-Even fairness, and natural on-camera integration.",
    };

    const prompt = `Run ThreeSec's 5-Agent Full-Funnel Diagnostic Pipeline.

=== CAMPAIGN & GEOGRAPHY CONTEXT ===
Mode: ${payload.mode} — ${modeGuidance[payload.mode]}
Platform: ${payload.platform}
Funnel Stage: ${payload.funnelStage}
Industry Niche: ${payload.niche}
Target Geography: ${geoInfo.displayLabel} (${geoInfo.geo.region})
Market AI Search Adoption: ${geoInfo.geo.aiSearchAdoptionPct}% | Local SEO Competition Index: ${geoInfo.geo.seoCompetitionIndex}/100
Local Market Benchmarks: Meta CPM ~${formatInr(geoInfo.cpmInr)}, Google CPC ~${formatInr(geoInfo.googleCpcInr)}, LinkedIn CPC ~${formatInr(geoInfo.linkedinCpcInr)}
Cultural & Localization Cue: ${geoInfo.culturalCue}
Language Hint: ${geoInfo.geo.languageHint}

Dial-the-Chaos Sliders:
- Brand Safety (0=Edgy, 100=Corporate): ${payload.sliders.brandSafety}
- Pacing (0=Calm, 100=Hyper Fast): ${payload.sliders.pacing}
- Audience Skepticism (0=Superfan, 100=Cold Troll): ${payload.sliders.skepticism}

=== DETERMINISTIC MATH (TRUST EXACTLY) ===
- Word Count: ${deterministic.speaking.wordCount} words (~${deterministic.speaking.estimatedSeconds}s at 2.6 w/s)
- Opening Hook/Lead: "${deterministic.speaking.hookText}" (${deterministic.speaking.hookWordCount} words — ${deterministic.speaking.isHookTooLong ? "TOO LONG (>9w)" : "Tight"})
- Regex Cringe/Jargon Hits: ${cringeList} (score ${deterministic.cringeScore}/100)
${channelMathBlock}

=== SUBMITTED ASSET ===
COPY / SCRIPT / KEYWORDS:
"""
${payload.script}
"""
CTA: "${payload.cta || "(None)"}"
VISUAL / LP / SCHEMA NOTES: "${payload.visualNotes || "(None)"}"

=== 5-AGENT INSTRUCTIONS ===
1. **The Doom-Scroller** — Pick ONE exact verbatim "killWord" (1–2 words that ACTUALLY appear inside COPY/SCRIPT) where the viewer/searcher bounces or skips. Calibrate harshness to Skepticism (${payload.sliders.skepticism}/100) and ${geoInfo.displayLabel} norms.
2. **The Performance Hawk** — Reference the exact channel math above (CPM/CPC/QS/ROAS/Waste/Traffic Value!). Audit funnel fit for ${payload.funnelStage}, CTA friction, and LP/query scent. Give 3 crisp topFixes.
3. **The Creator Reality Check** — Flag 2–4 stiff/robotic/AI-fluff phrases verbatim and rewrite each in natural, trustworthy ${geoInfo.displayLabel} voice (respect Brand Safety ${payload.sliders.brandSafety}/100).
4. **The Algorithm & AI Search Auditor** — Estimate realistic Thumb-Stop / SERP CTR, Hook / Snippet Capture, and Hold / AI Citation Odds for ${payload.platform} in ${geoInfo.displayLabel}. Evaluate curiosity gaps / direct answers, save/share or citation triggers, and 2–3 missingElements.
5. **The Head of Creative** — Output EXACTLY 3 hookAngles in order: "Contrarian", "Story-Loop", "Proof-First". For google_ads provide tight RSA headline/description packs; for seo_geo provide direct-answer H1/H2 + stat-backed citation-ready rewrites; for video modes keep opening hooks <= 9 words. Include 4–5 practical visualPacingCues (CapCut/Canva/LP/Schema/RSA extension cues). Include a clean abTestSpec with ready-to-paste lowercase hyphenated UTM string (?utm_source=...).
6. **Retention / Attention Curve ("retentionCurve")** — Output 9 sorted points from 0s to ${Math.max(15, Math.min(45, Math.ceil(deterministic.speaking.estimatedSeconds || 25)))}s (second=0 strictly has originalRetention=100, rebuiltRetention=100). Keep each "label" super short (max 2 words, e.g., "Hook Start", "Jargon Dip", "Proof Lift", "CTA"). Include concise dipReason and recoveryNote for each point.

Output strict JSON matching responseSchema.`;

    const { data, modelUsed } = await generateGeminiJson<
      Omit<AnalysisResult, "modelUsed" | "analyzedAt" | "deterministic">
    >({
      systemInstruction:
        "You are ThreeSec's sharp growth & creative diagnostic engine. Keep EVERY critique field ultra-crisp, punchy, and plain-English — max 1 short sentence per field (under 18 words) so everyday users can scan it in 2 seconds without walls of text. Never contradict deterministic math. Output valid JSON strictly matching responseSchema.",
      parts: [{ text: prompt }],
      responseSchema: ANALYZE_SCHEMA,
      temperature: 0.55,
      maxOutputTokens: 6144,
    });

    const normalizedScript = payload.script.toLowerCase();
    let killWord = data.doomScroller.killWord?.trim() || "";
    if (!killWord || !normalizedScript.includes(killWord.toLowerCase())) {
      const firstCringe = deterministic.cringeMatches[0]?.matchedText;
      killWord =
        firstCringe ||
        payload.script
          .trim()
          .split(/\s+/)
          .slice(0, 2)
          .join(" ")
          .replace(/[.,!?;:]+$/, "");
    }

    const expectedOrder: HookAngleType[] = [
      "Contrarian",
      "Story-Loop",
      "Proof-First",
    ];
    const angles = (data.headOfCreative.hookAngles || []).map((a, idx) => ({
      ...a,
      id: a.id || `angle-${idx + 1}`,
      type: expectedOrder.includes(a.type) ? a.type : expectedOrder[idx % 3],
    }));

    const retentionCurve = [...(data.retentionCurve || [])]
      .map((pt) => ({
        second: Math.max(0, Number(pt.second) || 0),
        label: pt.label || `${pt.second}s`,
        originalRetention: clampScore(pt.originalRetention),
        rebuiltRetention: clampScore(pt.rebuiltRetention),
        dipReason: pt.dipReason || "",
        recoveryNote: pt.recoveryNote || "",
      }))
      .sort((a, b) => a.second - b.second);

    if (retentionCurve.length > 0 && retentionCurve[0].second === 0) {
      retentionCurve[0].originalRetention = 100;
      retentionCurve[0].rebuiltRetention = 100;
    }

    const overallScore = clampScore(data.overallScore);
    const rebuiltScore = clampScore(
      Math.max(overallScore + 12, data.headOfCreative.rebuiltScore)
    );
    const projectedScore = clampScore(
      Math.max(rebuiltScore, data.projectedScore)
    );

    const result: AnalysisResult = {
      overallScore,
      projectedScore,
      modelUsed,
      analyzedAt: new Date().toISOString(),
      deterministic,
      doomScroller: {
        ...data.doomScroller,
        killWord,
        swipeRiskScore: clampScore(data.doomScroller.swipeRiskScore),
      },
      performanceHawk: {
        ...data.performanceHawk,
        offerClarityScore: clampScore(data.performanceHawk.offerClarityScore),
      },
      creatorRealityCheck: {
        ...data.creatorRealityCheck,
        cringeScore: clampScore(data.creatorRealityCheck.cringeScore),
      },
      algorithmAuditor: {
        ...data.algorithmAuditor,
        patternInterruptScore: clampScore(
          data.algorithmAuditor.patternInterruptScore
        ),
      },
      headOfCreative: {
        ...data.headOfCreative,
        rebuiltScore,
        hookAngles: angles,
      },
      retentionCurve,
    };

    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof GeminiApiError) {
      return NextResponse.json(
        { error: err.message, retryable: err.retryable },
        { status: err.status >= 400 && err.status < 600 ? err.status : 500 }
      );
    }
    return NextResponse.json(
      { error: "Diagnostic pipeline failed. Please retry.", retryable: true },
      { status: 500 }
    );
  }
}
