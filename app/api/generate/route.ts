import { NextResponse } from "next/server";
import { z } from "zod";
import { GeminiApiError, generateGeminiJson } from "@/lib/gemini";
import { getEffectiveGeoBenchmarks } from "@/lib/geo";
import type { GeneratedDraft } from "@/lib/types";

export const maxDuration = 30;

const RequestSchema = z.object({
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
});

const GENERATE_SCHEMA = {
  type: "OBJECT",
  properties: {
    title: { type: "STRING" },
    script: { type: "STRING" },
    cta: { type: "STRING" },
    visualNotes: { type: "STRING" },
    flawHint: { type: "STRING" },
  },
  required: ["title", "script", "cta", "visualNotes", "flawHint"],
};

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = RequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid generation parameters." },
        { status: 400 }
      );
    }

    const { mode, platform, funnelStage, niche, geoId, indiaRegionId, sliders } =
      parsed.data;
    const geo = getEffectiveGeoBenchmarks(geoId, indiaRegionId);

    const modeMap: Record<typeof mode, string> = {
      organic: "Organic Short-Form Reel / Video script",
      paid: "Meta / LinkedIn Paid Performance Ad copy",
      google_ads:
        "Google Search / PMax RSA Headlines, Descriptions, and sample Keywords (include a match type like Broad Match)",
      seo_geo:
        "SEO Blog / Landing Page Title, Meta/Intro copy (built for Google Search + ChatGPT/Perplexity AI Overviews)",
      influencer: "Influencer Collab Script / Brand Brief",
    };

    const prompt = `Generate a realistic, slightly FLAWED creative draft for testing inside ThreeSec.

Context:
- Mode: ${modeMap[mode]}
- Platform: ${platform}
- Funnel Stage: ${funnelStage}
- Niche: ${niche}
- Target Geography: ${geo.displayLabel} (${geo.geo.region}) — ${geo.geo.languageHint}
- Brand Safety (0=edgy, 100=corporate): ${sliders.brandSafety}
- Pacing (0=calm, 100=hyper fast): ${sliders.pacing}
- Audience Skepticism (0=superfan, 100=cold troll): ${sliders.skepticism}

Requirements:
1. Write a believable 35-70 word draft specific to ${niche} in ${geo.displayLabel} (use realistic currency symbols/context for that country).
2. Deliberately include 1-2 realistic flaws so our 5 AI critique agents have juicy issues to fix (e.g., bloated intro, corporate buzzwords like "game-changer"/"revolutionary"/"synergy"/"seamless solution", Broad Match keyword waste for Google Ads, fluffy zero-click intro lacking stats/FAQs for SEO/GEO, or high-friction CTA).
3. Keep "title" under 6 words, "cta" under 15 words, "visualNotes" 1 short sentence describing visual/LP/schema layout, and "flawHint" 1 playful sentence teasing what's broken.`;

    const { data, modelUsed } = await generateGeminiJson<
      Omit<GeneratedDraft, "modelUsed">
    >({
      systemInstruction:
        "You are a sharp growth strategist generating realistic first-draft marketing assets with authentic flaws for ThreeSec diagnostics. Output strict JSON.",
      parts: [{ text: prompt }],
      responseSchema: GENERATE_SCHEMA,
      temperature: 0.9,
      maxOutputTokens: 1024,
    });

    return NextResponse.json({
      ...data,
      modelUsed,
    } satisfies GeneratedDraft);
  } catch (err) {
    if (err instanceof GeminiApiError) {
      return NextResponse.json(
        { error: err.message, retryable: err.retryable },
        { status: err.status >= 400 && err.status < 600 ? err.status : 500 }
      );
    }
    return NextResponse.json(
      { error: "Failed to generate sample draft.", retryable: true },
      { status: 500 }
    );
  }
}
