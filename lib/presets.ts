import type {
  ChaosSliders,
  FunnelStage,
  GeoId,
  GoogleAdsInputs,
  ThreeSecMode,
  IndiaRegionId,
  InfluencerInputs,
  PaidSocialInputs,
  Platform,
  SeoGeoInputs,
} from "./types";

export interface ModeDefinition {
  id: ThreeSecMode;
  label: string;
  shortLabel: string;
  subtitle: string;
  exportLabel: string;
  placeholder: string;
  defaultPlatform: Platform;
  platforms: Platform[];
}

export const MODES: ModeDefinition[] = [
  {
    id: "organic",
    label: "Organic Reel / Short-Form",
    shortLabel: "Organic",
    subtitle: "3s hook speed, retention dips, saves & shares",
    exportLabel: "Creator Shot-List",
    placeholder:
      "Paste your Reel or YouTube Short script here...\nExample: Hello everyone, today I want to share 5 revolutionary study tips...",
    defaultPlatform: "Instagram Reels",
    platforms: ["Instagram Reels", "YouTube Shorts", "LinkedIn"],
  },
  {
    id: "paid",
    label: "Meta & LinkedIn Ads",
    shortLabel: "Meta / LI",
    subtitle: "CPM, CTR, CPC, Frequency, CAC & Break-Even ROAS",
    exportLabel: "Paid Social & ROAS Spec",
    placeholder:
      "Paste your Meta Feed/Reels or LinkedIn Sponsored ad copy + hook here...\nInclude offer, proof, and CTA button text.",
    defaultPlatform: "Meta Feed",
    platforms: ["Meta Feed", "LinkedIn", "Instagram Reels"],
  },
  {
    id: "google_ads",
    label: "Google Ads (Search / PMax)",
    shortLabel: "Google Ads",
    subtitle: "Quality Score, Match-Type waste, Break-Even CPC & Ad Rank",
    exportLabel: "Search & QS Spec",
    placeholder:
      "Paste your RSA headlines, descriptions, and target keywords here...\nExample:\nHeadline: Best-in-Class CRM Software\nKeywords: crm, sales software, b2b tools (Broad Match)",
    defaultPlatform: "Google Search",
    platforms: ["Google Search", "Google PMax", "YouTube Shorts"],
  },
  {
    id: "seo_geo",
    label: "SEO & AI Search (GEO/AEO)",
    shortLabel: "SEO / GEO",
    subtitle: "SERP rank CTR, Zero-Click AI tax, Traffic Value & LLM Citations",
    exportLabel: "SEO + GEO Blueprint",
    placeholder:
      "Paste your blog intro, landing page section, title tag, meta description, or FAQ copy...\nWe'll audit both traditional SEO and ChatGPT / Perplexity / AI Overview citation readiness.",
    defaultPlatform: "ChatGPT / Perplexity / AI",
    platforms: ["Google Organic (SERP)", "ChatGPT / Perplexity / AI"],
  },
  {
    id: "influencer",
    label: "Influencer Collab Brief",
    shortLabel: "Influencer",
    subtitle: "Native authenticity + exact CPM / CPV / Break-Even Orders",
    exportLabel: "Approval Memo",
    placeholder:
      "Paste your creator brief or scripted ad-read talking points here...\nWe'll flag corporate ad-read cringe and run exact creator unit economics.",
    defaultPlatform: "YouTube Shorts",
    platforms: ["Instagram Reels", "YouTube Shorts", "LinkedIn"],
  },
];

export const FUNNEL_STAGES: { id: FunnelStage; label: string; hint: string }[] = [
  { id: "TOFU", label: "TOFU", hint: "Awareness" },
  { id: "MOFU", label: "MOFU", hint: "Consideration" },
  { id: "BOFU", label: "BOFU", hint: "Conversion" },
];

export const BUILT_IN_NICHES: { name: string; emoji: string }[] = [
  { name: "D2C Skincare", emoji: "✨" },
  { name: "EdTech", emoji: "🎓" },
  { name: "Consumer Tech", emoji: "📱" },
  { name: "FMCG / Food", emoji: "🍜" },
  { name: "B2B SaaS", emoji: "☁️" },
  { name: "Fintech", emoji: "💳" },
  { name: "Healthcare / Wellness", emoji: "🩺" },
  { name: "Real Estate", emoji: "🏙️" },
  { name: "Fashion & Apparel", emoji: "👕" },
  { name: "Travel & Hospitality", emoji: "✈️" },
  { name: "E-Commerce", emoji: "🛒" },
  { name: "Gaming & Apps", emoji: "🎮" },
  { name: "Fitness & Supplements", emoji: "💪" },
  { name: "Auto & EV", emoji: "⚡" },
  { name: "Creator Economy", emoji: "🎬" },
  { name: "Legal & Consulting", emoji: "⚖️" },
];

export const DEFAULT_PAID_SOCIAL: PaidSocialInputs = {
  channel: "meta",
  budgetInr: 100000,
  cpmInr: 220,
  ctrPct: 1.4,
  lpCvrPct: 2.4,
  aovInr: 1499,
  grossMarginPct: 58,
  frequency: 2.4,
};

export const DEFAULT_GOOGLE_ADS: GoogleAdsInputs = {
  budgetInr: 150000,
  avgCpcInr: 45,
  ctrPct: 5.2,
  qualityScore: 5,
  lpCvrPct: 3.8,
  aovInr: 3500,
  grossMarginPct: 60,
  matchType: "broad",
};

export const DEFAULT_SEO_GEO: SeoGeoInputs = {
  monthlySearchVolume: 18000,
  targetRank: 3,
  keywordDifficulty: 58,
  equivCpcInr: 65,
  cvrPct: 2.2,
  aovInr: 2499,
  hasSchemaMarkup: false,
  hasStatsCitations: false,
  hasFaqSection: false,
  aiOverviewPresent: true,
};

export const DEFAULT_INFLUENCER: InfluencerInputs = {
  avgViews: 180000,
  askingPriceInr: 120000,
  aovInr: 24999,
};

export interface ChaosPreset {
  id: string;
  label: string;
  emoji: string;
  mode: ThreeSecMode;
  platform: Platform;
  funnelStage: FunnelStage;
  niche: string;
  geoId: GeoId;
  indiaRegionId: IndiaRegionId;
  flawTag: string;
  summary: string;
  sliders: ChaosSliders;
  influencer?: InfluencerInputs;
  paidSocial?: PaidSocialInputs;
  googleAds?: GoogleAdsInputs;
  seoGeo?: SeoGeoInputs;
  script: string;
  cta: string;
  visualNotes: string;
}

export const CHAOS_PRESETS: ChaosPreset[] = [
  {
    id: "cringe-b2b-saas-li",
    label: "Cringe B2B SaaS LinkedIn Ad",
    emoji: "🤖",
    mode: "paid",
    platform: "LinkedIn",
    funnelStage: "BOFU",
    niche: "B2B SaaS",
    geoId: "US",
    indiaRegionId: "pan_india",
    flawTag: "Corporate Jargon + High CTA Friction",
    summary: "Buzzword-packed LinkedIn ad demanding a 45-min VP demo from cold US buyers.",
    sliders: { brandSafety: 84, pacing: 32, skepticism: 88 },
    paidSocial: {
      channel: "linkedin",
      budgetInr: 420000,
      cpmInr: 2800,
      ctrPct: 0.55,
      lpCvrPct: 3.1,
      aovInr: 84000,
      grossMarginPct: 78,
      frequency: 3.6,
    },
    script: `In today's fast-paced world, enterprise teams need a revolutionary, best-in-class platform that unlocks true synergy across departments.
Our AI-powered seamless solution helps managers take productivity to the next level with real-time dashboards and automated workflows.
Trusted by modern leaders everywhere. Don't miss out on transforming your Q4 roadmap.`,
    cta: "Book a 45-minute enterprise discovery demo with our VP of Sales today!",
    visualNotes:
      "Stock footage of diverse office workers nodding at a glass whiteboard while corporate ukulele plays.",
  },
  {
    id: "overscripted-phone",
    label: "Over-Scripted Smartphone Collab",
    emoji: "📱",
    mode: "influencer",
    platform: "YouTube Shorts",
    funnelStage: "MOFU",
    niche: "Consumer Tech",
    geoId: "IN",
    indiaRegionId: "bengaluru",
    flawTag: "Ad-Read Cringe + Steep CPM",
    summary: "Creator stiffly reading spec-sheet bullets for a pricey ₹666 CPM collab.",
    sliders: { brandSafety: 70, pacing: 55, skepticism: 76 },
    influencer: { avgViews: 180000, askingPriceInr: 120000, aovInr: 24999 },
    script: `Hey guys! Welcome back. Without further ado, I am thrilled to partner with ApexPhone to introduce their game-changer X9 Pro featuring a best-in-class 200MP sensor and revolutionary thermal synergy cooling.
I have been using it for two days and it truly takes mobile photography to the next level. It is a seamless experience for creators and gamers alike.
Don't miss out on this limited time offer!`,
    cta: "Use code CREATOR10 and click the link in bio to buy now.",
    visualNotes:
      "Creator sits rigidly holding the phone box facing the camera, reading bullet points off a laptop off-screen.",
  },
  {
    id: "boring-edtech-reel",
    label: "Boring EdTech Reel",
    emoji: "🥱",
    mode: "organic",
    platform: "Instagram Reels",
    funnelStage: "TOFU",
    niche: "EdTech",
    geoId: "IN",
    indiaRegionId: "pan_india",
    flawTag: "Slow 5s Intro + Zero Tension",
    summary: "Generic exam-tips talking head that triggers an instant thumb-swipe.",
    sliders: { brandSafety: 62, pacing: 26, skepticism: 72 },
    script: `Hello everyone, today I want to talk to you about five important study tips that can help you unlock your full potential before your upcoming exams.
First, make sure you create a proper timetable. Second, try to avoid distractions like your phone. Third, drink plenty of water and revise your notes regularly.
Remember, consistency is the key to success in any competitive exam.`,
    cta: "Save this post and follow for more tips.",
    visualNotes:
      "Static talking head filmed from chest up against a blank beige wall with no text captions for the first 5 seconds.",
  },
  {
    id: "broad-match-google-burn",
    label: "Budget-Burning Google Search Ad",
    emoji: "💸",
    mode: "google_ads",
    platform: "Google Search",
    funnelStage: "BOFU",
    niche: "Fintech",
    geoId: "IN",
    indiaRegionId: "mumbai",
    flawTag: "Broad Match Waste + QS 4/10",
    summary: "Generic RSA copy bidding Broad Match in Mumbai with zero negative keywords.",
    sliders: { brandSafety: 78, pacing: 50, skepticism: 82 },
    googleAds: {
      budgetInr: 250000,
      avgCpcInr: 78,
      ctrPct: 2.9,
      qualityScore: 4,
      lpCvrPct: 2.1,
      aovInr: 4500,
      grossMarginPct: 68,
      matchType: "broad",
    },
    script: `Headline 1: Best-in-Class Wealth App | Finance Solutions
Headline 2: Revolutionary Trading & Investment Platform
Description: In today's fast-paced world, take your money to the next level with our seamless solution. Click here to learn more and unlock your financial potential!
Keywords: stocks, finance, mutual funds, money app (Broad Match, no negative keywords)`,
    cta: "Click here to download the app",
    visualNotes: "Links straight to generic homepage instead of SIP calculator or demat offer page.",
  },
  {
    id: "dubai-real-estate-pmax",
    label: "Dubai Luxury Property Search",
    emoji: "🏗️",
    mode: "google_ads",
    platform: "Google PMax",
    funnelStage: "BOFU",
    niche: "Real Estate",
    geoId: "AE",
    indiaRegionId: "pan_india",
    flawTag: "Vague Offer + High CPC",
    summary: "Generic UAE luxury apartment ad missing Golden Visa, payment plan & WhatsApp cues.",
    sliders: { brandSafety: 80, pacing: 45, skepticism: 80 },
    googleAds: {
      budgetInr: 650000,
      avgCpcInr: 290,
      ctrPct: 3.4,
      qualityScore: 5,
      lpCvrPct: 2.6,
      aovInr: 95000,
      grossMarginPct: 45,
      matchType: "phrase",
    },
    script: `Headline 1: Luxury Apartments in Dubai Marina
Headline 2: Modern Living Redefined — Book Viewing
Description: Discover best-in-class residences with panoramic skyline views. A seamless experience for global investors. Don't miss out on this limited time offer!
Keywords: "dubai apartments", "buy property dubai" (Phrase Match)`,
    cta: "Submit 12-field contact form",
    visualNotes: "Wide drone shot of skyline without floor plan pricing, payment split, or WhatsApp concierge badge.",
  },
  {
    id: "zero-click-seo-blog",
    label: "Fluffy Zero-Click AI Blog Post",
    emoji: "🕷️",
    mode: "seo_geo",
    platform: "ChatGPT / Perplexity / AI",
    funnelStage: "TOFU",
    niche: "B2B SaaS",
    geoId: "US",
    indiaRegionId: "pan_india",
    flawTag: "Zero AI Citations + Fluffy Intro",
    summary: "2020-style SEO post that gets skipped by Google AI Overviews and Perplexity.",
    sliders: { brandSafety: 68, pacing: 40, skepticism: 85 },
    seoGeo: {
      monthlySearchVolume: 24000,
      targetRank: 3,
      keywordDifficulty: 72,
      equivCpcInr: 340,
      cvrPct: 1.4,
      aovInr: 42000,
      hasSchemaMarkup: false,
      hasStatsCitations: false,
      hasFaqSection: false,
      aiOverviewPresent: true,
    },
    script: `Title: The Ultimate Guide to CRM Software in Today's Digital Landscape
Intro: Ever wondered how businesses manage customer relationships? In today's fast-paced world, having a revolutionary, seamless solution is truly a game-changer for teams looking to take growth to the next level. Without further ado, let's explore what a CRM is and why synergy matters for modern sales leaders.`,
    cta: "Click here to talk to our sales team.",
    visualNotes: "Wall of text with no H2 question blocks, no pricing comparison table, no JSON-LD FAQ schema.",
  },
  {
    id: "india-fintech-seo-sip",
    label: "Fintech SIP Calculator SEO Page",
    emoji: "📈",
    mode: "seo_geo",
    platform: "Google Organic (SERP)",
    funnelStage: "MOFU",
    niche: "Fintech",
    geoId: "IN",
    indiaRegionId: "pan_india",
    flawTag: "Missing Schema + Weak Direct Answer",
    summary: "High-volume Indian search term losing 34% clicks to AI Overviews.",
    sliders: { brandSafety: 70, pacing: 55, skepticism: 72 },
    seoGeo: {
      monthlySearchVolume: 110000,
      targetRank: 2,
      keywordDifficulty: 68,
      equivCpcInr: 48,
      cvrPct: 2.8,
      aovInr: 1800,
      hasSchemaMarkup: false,
      hasStatsCitations: true,
      hasFaqSection: false,
      aiOverviewPresent: true,
    },
    script: `Title: Mutual Fund SIP Calculator — Unlock Your Potential
Hello everyone! Planning your financial future is very important in today's fast-paced world. Our calculator helps you estimate returns easily so you can achieve synergy between savings and wealth creation. Try our best-in-class tool now.`,
    cta: "Open free account",
    visualNotes: "Calculator sits below 3 paragraphs of fluff; no example ₹5,000/month table or FAQ schema.",
  },
  {
    id: "d2c-skincare-meta-cold",
    label: "D2C Skincare Cold Meta Ad",
    emoji: "🧴",
    mode: "paid",
    platform: "Meta Feed",
    funnelStage: "TOFU",
    niche: "D2C Skincare",
    geoId: "IN",
    indiaRegionId: "delhi_ncr",
    flawTag: "Fatigue 3.2× + Weak Proof",
    summary: "Over-exposed Delhi NCR cold Meta ad claiming 'revolutionary glow' without texture proof.",
    sliders: { brandSafety: 52, pacing: 68, skepticism: 78 },
    paidSocial: {
      channel: "meta",
      budgetInr: 180000,
      cpmInr: 260,
      ctrPct: 0.95,
      lpCvrPct: 1.8,
      aovInr: 899,
      grossMarginPct: 62,
      frequency: 3.3,
    },
    script: `Hey guys! Say goodbye to dull skin forever with our revolutionary Vitamin C serum.
Formulated with best-in-class antioxidants, it gives you a seamless glow experience and takes your skincare routine to the next level.
Don't miss out on radiant skin this season!`,
    cta: "Shop Now — Limited Time Offer",
    visualNotes: "Studio bottle spin on pastel background with zero real skin texture, before/after, or dermatologist badge.",
  },
  {
    id: "tier2-fmcg-hinglish-collab",
    label: "FMCG Snack Creator (Tier-2 Hinglish)",
    emoji: "🌶️",
    mode: "influencer",
    platform: "Instagram Reels",
    funnelStage: "TOFU",
    niche: "FMCG / Food",
    geoId: "IN",
    indiaRegionId: "tier2_hinglish",
    flawTag: "Unnatural Script + Missing Hook",
    summary: "Overly formal English brief sent to a funny Hinglish Tier-2 food creator.",
    sliders: { brandSafety: 38, pacing: 82, skepticism: 64 },
    influencer: { avgViews: 420000, askingPriceInr: 65000, aovInr: 499 },
    script: `Hello friends, welcome back! Today I am excited to review CrunchX Masala Chips, a revolutionary FMCG snack delivering best-in-class crunch synergy for your evening tea break. It is a game-changer for families everywhere.`,
    cta: "Click link in bio to order family pack.",
    visualNotes: "Creator stiffly displays packet beside a cup of chai instead of mid-bite crunch reaction.",
  },
  {
    id: "uk-saas-perplexity-comparison",
    label: "SaaS Comparison Page for AI Search",
    emoji: "🇬🇧",
    mode: "seo_geo",
    platform: "ChatGPT / Perplexity / AI",
    funnelStage: "MOFU",
    niche: "B2B SaaS",
    geoId: "GB",
    indiaRegionId: "pan_india",
    flawTag: "Biased Tone — Skipped by LLMs",
    summary: "Self-congratulatory 'Us vs Competitor' page that ChatGPT refuses to cite.",
    sliders: { brandSafety: 74, pacing: 50, skepticism: 90 },
    seoGeo: {
      monthlySearchVolume: 9200,
      targetRank: 1,
      keywordDifficulty: 49,
      equivCpcInr: 250,
      cvrPct: 3.6,
      aovInr: 36000,
      hasSchemaMarkup: true,
      hasStatsCitations: false,
      hasFaqSection: false,
      aiOverviewPresent: true,
    },
    script: `Title: Why AcmeOps Is the Undisputed Best-in-Class Alternative to RivalX
Comparing tools can be overwhelming. While RivalX tries to keep up, our revolutionary workflow engine offers unmatched synergy and takes UK finance teams to the next level. Don't miss out on switching today.`,
    cta: "Book a 30-minute sales call now",
    visualNotes: "No neutral feature matrix, pricing breakdown in GBP, or honest 'who RivalX is better for' section.",
  },
];

export function getBrandSafetyLabel(val: number): string {
  if (val < 20) return "Unhinged / Edgy";
  if (val < 40) return "Bold & Playful";
  if (val < 65) return "Smart Conversational";
  if (val < 85) return "Polished Brand";
  return "Boardroom Corporate";
}

export function getPacingLabel(val: number): string {
  if (val < 20) return "Slow Burn Story";
  if (val < 40) return "Calm Storytelling";
  if (val < 65) return "Balanced Rhythm";
  if (val < 85) return "Punchy Creator Cuts";
  return "Hyper Fast-Cut";
}

export function getSkepticismLabel(val: number): string {
  if (val < 20) return "Loyal Superfan";
  if (val < 40) return "Warm Follower";
  if (val < 65) return "Neutral Scroller";
  if (val < 85) return "Skeptical Buyer";
  return "Cold Scroll-Troll";
}
