import type { GeoId, GeoMarket, IndiaRegion, IndiaRegionId } from "./types";

export const GEO_MARKETS: GeoMarket[] = [
  {
    id: "IN",
    isoNumeric: "356",
    name: "India",
    shortName: "India",
    flag: "🇮🇳",
    region: "South Asia",
    coordinates: [78.96, 20.59],
    currencyCode: "INR",
    currencySymbol: "₹",
    inrPerUnit: 1,
    cpmBenchmarkInr: 185,
    metaCpcBenchmarkInr: 14,
    linkedinCpcBenchmarkInr: 185,
    googleCpcBenchmarkInr: 42,
    seoCompetitionIndex: 64,
    aiSearchAdoptionPct: 38,
    cpmMultiplier: 1.0,
    cpcMultiplier: 1.0,
    culturalCue:
      "Lead with clear rupee value, relatable friction, social proof (reviews/numbers), and WhatsApp/COD trust cues where relevant.",
    languageHint: "English / Hinglish (adapt tone by metro vs. Tier-2)",
  },
  {
    id: "US",
    isoNumeric: "840",
    name: "United States",
    shortName: "USA",
    flag: "🇺🇸",
    region: "North America",
    coordinates: [-98.57, 39.82],
    currencyCode: "USD",
    currencySymbol: "$",
    inrPerUnit: 84,
    cpmBenchmarkInr: 1260,
    metaCpcBenchmarkInr: 118,
    linkedinCpcBenchmarkInr: 680,
    googleCpcBenchmarkInr: 340,
    seoCompetitionIndex: 92,
    aiSearchAdoptionPct: 52,
    cpmMultiplier: 6.8,
    cpcMultiplier: 8.1,
    culturalCue:
      "High ad fatigue & skepticism. Punchy contrarian proof, ROI math, fast cuts, and zero fluffy intros win. AI Overviews dominate commercial queries.",
    languageHint: "Crisp US English, direct & outcome-led",
  },
  {
    id: "GB",
    isoNumeric: "826",
    name: "United Kingdom",
    shortName: "UK",
    flag: "🇬🇧",
    region: "Europe",
    coordinates: [-3.43, 55.37],
    currencyCode: "GBP",
    currencySymbol: "£",
    inrPerUnit: 106,
    cpmBenchmarkInr: 920,
    metaCpcBenchmarkInr: 86,
    linkedinCpcBenchmarkInr: 520,
    googleCpcBenchmarkInr: 250,
    seoCompetitionIndex: 82,
    aiSearchAdoptionPct: 45,
    cpmMultiplier: 5.0,
    cpcMultiplier: 5.9,
    culturalCue:
      "Avoid overly loud US hype claims. Understated wit, transparent comparisons, and verifiable proof outperform shouty superlatives.",
    languageHint: "UK English, sharp & slightly understated",
  },
  {
    id: "AE",
    isoNumeric: "784",
    name: "UAE & GCC",
    shortName: "UAE / GCC",
    flag: "🇦🇪",
    region: "Middle East",
    coordinates: [54.37, 24.45],
    currencyCode: "AED",
    currencySymbol: "AED ",
    inrPerUnit: 22.9,
    cpmBenchmarkInr: 690,
    metaCpcBenchmarkInr: 68,
    linkedinCpcBenchmarkInr: 390,
    googleCpcBenchmarkInr: 220,
    seoCompetitionIndex: 68,
    aiSearchAdoptionPct: 41,
    cpmMultiplier: 3.7,
    cpcMultiplier: 5.2,
    culturalCue:
      "Mobile-first, aspirational quality framing, fast WhatsApp concierge CTAs, and premium visual polish drive high-ticket conversions.",
    languageHint: "International English (Arabic-friendly layout)",
  },
  {
    id: "SG",
    isoNumeric: "702",
    name: "Singapore",
    shortName: "Singapore",
    flag: "🇸🇬",
    region: "Southeast Asia",
    coordinates: [103.82, 1.35],
    currencyCode: "SGD",
    currencySymbol: "S$",
    inrPerUnit: 63,
    cpmBenchmarkInr: 840,
    metaCpcBenchmarkInr: 76,
    linkedinCpcBenchmarkInr: 460,
    googleCpcBenchmarkInr: 215,
    seoCompetitionIndex: 76,
    aiSearchAdoptionPct: 49,
    cpmMultiplier: 4.5,
    cpcMultiplier: 5.1,
    culturalCue:
      "Time-poor, high-income digital native market. Concise efficiency claims, credible benchmarks, and frictionless instant booking win.",
    languageHint: "Crisp global English, minimal filler",
  },
  {
    id: "AU",
    isoNumeric: "036",
    name: "Australia",
    shortName: "Australia",
    flag: "🇦🇺",
    region: "Oceania",
    coordinates: [133.77, -25.27],
    currencyCode: "AUD",
    currencySymbol: "A$",
    inrPerUnit: 55,
    cpmBenchmarkInr: 880,
    metaCpcBenchmarkInr: 82,
    linkedinCpcBenchmarkInr: 490,
    googleCpcBenchmarkInr: 230,
    seoCompetitionIndex: 74,
    aiSearchAdoptionPct: 44,
    cpmMultiplier: 4.7,
    cpcMultiplier: 5.5,
    culturalCue:
      "Zero tolerance for corporate jargon ('tall poppy' filter). Real creator honesty, casual tone, and clear pricing convert fast.",
    languageHint: "Conversational AU English",
  },
  {
    id: "CA",
    isoNumeric: "124",
    name: "Canada",
    shortName: "Canada",
    flag: "🇨🇦",
    region: "North America",
    coordinates: [-106.34, 56.13],
    currencyCode: "CAD",
    currencySymbol: "C$",
    inrPerUnit: 61,
    cpmBenchmarkInr: 960,
    metaCpcBenchmarkInr: 88,
    linkedinCpcBenchmarkInr: 510,
    googleCpcBenchmarkInr: 245,
    seoCompetitionIndex: 79,
    aiSearchAdoptionPct: 46,
    cpmMultiplier: 5.2,
    cpcMultiplier: 5.8,
    culturalCue:
      "Balanced trust + proof framing. Mention local shipping, CAD pricing, or regional compliance to lift landing-page scent.",
    languageHint: "Canadian English (French note for Quebec)",
  },
  {
    id: "DE",
    isoNumeric: "276",
    name: "Germany",
    shortName: "Germany",
    flag: "🇩🇪",
    region: "Europe",
    coordinates: [10.45, 51.16],
    currencyCode: "EUR",
    currencySymbol: "€",
    inrPerUnit: 91,
    cpmBenchmarkInr: 740,
    metaCpcBenchmarkInr: 64,
    linkedinCpcBenchmarkInr: 440,
    googleCpcBenchmarkInr: 195,
    seoCompetitionIndex: 77,
    aiSearchAdoptionPct: 39,
    cpmMultiplier: 4.0,
    cpcMultiplier: 4.6,
    culturalCue:
      "Data, GDPR privacy trust, engineering specs, and transparent guarantees outperform hype or emotional urgency.",
    languageHint: "Structured English / German localization",
  },
  {
    id: "FR",
    isoNumeric: "250",
    name: "France",
    shortName: "France",
    flag: "🇫🇷",
    region: "Europe",
    coordinates: [2.21, 46.22],
    currencyCode: "EUR",
    currencySymbol: "€",
    inrPerUnit: 91,
    cpmBenchmarkInr: 650,
    metaCpcBenchmarkInr: 56,
    linkedinCpcBenchmarkInr: 380,
    googleCpcBenchmarkInr: 170,
    seoCompetitionIndex: 71,
    aiSearchAdoptionPct: 36,
    cpmMultiplier: 3.5,
    cpcMultiplier: 4.0,
    culturalCue:
      "Aesthetic taste, brand craft, and authentic storytelling matter more than aggressive countdown-timer urgency.",
    languageHint: "Refined tone (French localization recommended)",
  },
  {
    id: "JP",
    isoNumeric: "392",
    name: "Japan",
    shortName: "Japan",
    flag: "🇯🇵",
    region: "East Asia",
    coordinates: [138.25, 36.2],
    currencyCode: "JPY",
    currencySymbol: "¥",
    inrPerUnit: 0.56,
    cpmBenchmarkInr: 580,
    metaCpcBenchmarkInr: 48,
    linkedinCpcBenchmarkInr: 340,
    googleCpcBenchmarkInr: 155,
    seoCompetitionIndex: 75,
    aiSearchAdoptionPct: 34,
    cpmMultiplier: 3.1,
    cpcMultiplier: 3.7,
    culturalCue:
      "Dense factual proof, brand reliability, step-by-step product details, and respectful polite framing boost CVR dramatically.",
    languageHint: "Detailed & courteous (Japanese localization key)",
  },
  {
    id: "BR",
    isoNumeric: "076",
    name: "Brazil",
    shortName: "Brazil",
    flag: "🇧🇷",
    region: "Latin America",
    coordinates: [-51.92, -14.23],
    currencyCode: "BRL",
    currencySymbol: "R$",
    inrPerUnit: 15.2,
    cpmBenchmarkInr: 290,
    metaCpcBenchmarkInr: 22,
    linkedinCpcBenchmarkInr: 190,
    googleCpcBenchmarkInr: 58,
    seoCompetitionIndex: 59,
    aiSearchAdoptionPct: 33,
    cpmMultiplier: 1.6,
    cpcMultiplier: 1.4,
    culturalCue:
      "High social/WhatsApp energy, warm expressive creators, installment pricing cues, and community comments spark massive shares.",
    languageHint: "Energetic tone (Portuguese recommended)",
  },
  {
    id: "ID",
    isoNumeric: "360",
    name: "Indonesia",
    shortName: "Indonesia",
    flag: "🇮🇩",
    region: "Southeast Asia",
    coordinates: [113.92, -0.78],
    currencyCode: "IDR",
    currencySymbol: "Rp",
    inrPerUnit: 0.0054,
    cpmBenchmarkInr: 165,
    metaCpcBenchmarkInr: 11,
    linkedinCpcBenchmarkInr: 130,
    googleCpcBenchmarkInr: 28,
    seoCompetitionIndex: 52,
    aiSearchAdoptionPct: 35,
    cpmMultiplier: 0.9,
    cpcMultiplier: 0.7,
    culturalCue:
      "TikTok/Reels mobile entertainment dominates. Promo bundles, live-style demos, and creator-first hooks crush polished studio ads.",
    languageHint: "Casual Bahasa / mobile-first English",
  },
];

export const INDIA_REGIONS: IndiaRegion[] = [
  {
    id: "pan_india",
    label: "Pan-India",
    cities: "All States",
    coordinates: [79.0, 22.0],
    cpmMultiplier: 1.0,
    cpcMultiplier: 1.0,
    tierLabel: "National",
    culturalCue: "Balanced English + accessible hooks that travel across metros & Tier-2.",
  },
  {
    id: "mumbai",
    label: "Mumbai / MMR",
    cities: "Mumbai, Thane, Navi Mumbai",
    coordinates: [72.88, 19.07],
    cpmMultiplier: 1.45,
    cpcMultiplier: 1.5,
    tierLabel: "Tier 1",
    culturalCue: "Fast-paced, high-spending urban audience; quick hooks, status & convenience cues.",
  },
  {
    id: "delhi_ncr",
    label: "Delhi NCR",
    cities: "Delhi, Gurugram, Noida",
    coordinates: [77.21, 28.61],
    cpmMultiplier: 1.4,
    cpcMultiplier: 1.45,
    tierLabel: "Tier 1",
    culturalCue: "Bold value framing, strong aspirational proof, and direct offer clarity win.",
  },
  {
    id: "bengaluru",
    label: "Bengaluru",
    cities: "BLR Tech Corridor",
    coordinates: [77.59, 12.97],
    cpmMultiplier: 1.55,
    cpcMultiplier: 1.65,
    tierLabel: "Tier 1 Tech",
    culturalCue: "Ultra-skeptical SaaS/startup hub; hate fluff, love metrics, benchmarks & memes.",
  },
  {
    id: "south_metros",
    label: "HYD / CHE / PNE",
    cities: "Hyderabad, Chennai, Pune",
    coordinates: [78.48, 17.38],
    cpmMultiplier: 1.18,
    cpcMultiplier: 1.2,
    tierLabel: "Tier 1.5",
    culturalCue: "Value-conscious tech/student hubs; strong review proof & ROI breakdowns convert.",
  },
  {
    id: "tier2_hinglish",
    label: "Tier-2 Growth",
    cities: "Jaipur, Indore, Lucknow, Surat",
    coordinates: [75.85, 25.5],
    cpmMultiplier: 0.72,
    cpcMultiplier: 0.65,
    tierLabel: "Tier 2",
    culturalCue: "Hinglish warmth, price/value anchor, COD & trust guarantees deliver lowest CPMs.",
  },
];

export const GEO_BY_ID: Record<GeoId, GeoMarket> = Object.fromEntries(
  GEO_MARKETS.map((g) => [g.id, g])
) as Record<GeoId, GeoMarket>;

export const GEO_BY_ISO: Record<string, GeoMarket> = Object.fromEntries(
  GEO_MARKETS.map((g) => [g.isoNumeric, g])
) as Record<string, GeoMarket>;

export const INDIA_REGION_BY_ID: Record<IndiaRegionId, IndiaRegion> =
  Object.fromEntries(INDIA_REGIONS.map((r) => [r.id, r])) as Record<
    IndiaRegionId,
    IndiaRegion
  >;

export function getEffectiveGeoBenchmarks(
  geoId: GeoId,
  indiaRegionId: IndiaRegionId
) {
  const geo = GEO_BY_ID[geoId] ?? GEO_MARKETS[0];
  const indiaReg =
    geoId === "IN"
      ? (INDIA_REGION_BY_ID[indiaRegionId] ?? INDIA_REGIONS[0])
      : null;
  const cpmMod = indiaReg ? indiaReg.cpmMultiplier : 1;
  const cpcMod = indiaReg ? indiaReg.cpcMultiplier : 1;

  return {
    geo,
    indiaReg,
    displayLabel: indiaReg
      ? `${geo.flag} ${geo.shortName} · ${indiaReg.label}`
      : `${geo.flag} ${geo.name}`,
    cpmInr: Math.round(geo.cpmBenchmarkInr * cpmMod),
    metaCpcInr: Math.max(4, Math.round(geo.metaCpcBenchmarkInr * cpcMod)),
    linkedinCpcInr: Math.max(40, Math.round(geo.linkedinCpcBenchmarkInr * cpcMod)),
    googleCpcInr: Math.max(12, Math.round(geo.googleCpcBenchmarkInr * cpcMod)),
    culturalCue: indiaReg
      ? `${geo.culturalCue} Local focus (${indiaReg.label}): ${indiaReg.culturalCue}`
      : geo.culturalCue,
  };
}

export function formatCurrency(
  amountInr: number,
  geo: GeoMarket,
  displayMode: "inr" | "local" = "inr",
  maximumFractionDigits = 0
): string {
  if (!Number.isFinite(amountInr)) return displayMode === "inr" ? "₹0" : `${geo.currencySymbol}0`;

  if (displayMode === "inr" || geo.currencyCode === "INR") {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits,
      minimumFractionDigits: amountInr > 0 && amountInr < 1 ? 2 : 0,
    }).format(amountInr);
  }

  const converted = amountInr / geo.inrPerUnit;
  if (geo.currencyCode === "JPY" || geo.currencyCode === "IDR") {
    return `${geo.currencySymbol}${Math.round(converted).toLocaleString("en-US")}`;
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: geo.currencyCode,
    maximumFractionDigits: converted < 10 ? 2 : maximumFractionDigits,
  }).format(converted);
}
