export type ThreeSecMode =
  | "organic"
  | "paid"
  | "google_ads"
  | "seo_geo"
  | "influencer";

export type Platform =
  | "Instagram Reels"
  | "YouTube Shorts"
  | "Meta Feed"
  | "LinkedIn"
  | "Google Search"
  | "Google PMax"
  | "Google Organic (SERP)"
  | "ChatGPT / Perplexity / AI";

export type FunnelStage = "TOFU" | "MOFU" | "BOFU";

// Allows both built-in niches and custom user-typed niches
export type Niche = string;

export type GeoId =
  | "IN"
  | "US"
  | "GB"
  | "AE"
  | "SG"
  | "AU"
  | "CA"
  | "DE"
  | "FR"
  | "JP"
  | "BR"
  | "ID";

export type IndiaRegionId =
  | "pan_india"
  | "mumbai"
  | "delhi_ncr"
  | "bengaluru"
  | "south_metros"
  | "tier2_hinglish";

export interface GeoMarket {
  id: GeoId;
  isoNumeric: string; // matches world-atlas/countries-110m.json
  name: string;
  shortName: string;
  flag: string;
  region: string;
  coordinates: [number, number]; // [lon, lat]
  currencyCode: string;
  currencySymbol: string;
  inrPerUnit: number; // approximate FX rate for local display
  cpmBenchmarkInr: number; // Meta/IG feed baseline
  metaCpcBenchmarkInr: number;
  linkedinCpcBenchmarkInr: number;
  googleCpcBenchmarkInr: number;
  seoCompetitionIndex: number; // 0-100
  aiSearchAdoptionPct: number; // % of searches using AI Overviews/ChatGPT/Perplexity
  cpmMultiplier: number;
  cpcMultiplier: number;
  culturalCue: string;
  languageHint: string;
}

export interface IndiaRegion {
  id: IndiaRegionId;
  label: string;
  cities: string;
  coordinates: [number, number]; // [lon, lat]
  cpmMultiplier: number;
  cpcMultiplier: number;
  tierLabel: string;
  culturalCue: string;
}

export interface ChaosSliders {
  brandSafety: number; // 0 = Playful/Edgy, 100 = Boardroom Corporate
  pacing: number; // 0 = Calm Storytelling, 100 = Hyper Fast-Cut
  skepticism: number; // 0 = Loyal Superfan, 100 = Cold Scroll-Troll
}

export interface InfluencerInputs {
  avgViews: number; // 10_000 - 2_000_000
  askingPriceInr: number; // 5_000 - 500_000
  aovInr: number; // 299 - 25_000
}

export interface PaidSocialInputs {
  channel: "meta" | "linkedin";
  budgetInr: number;
  cpmInr: number;
  ctrPct: number;
  lpCvrPct: number;
  aovInr: number;
  grossMarginPct: number;
  frequency: number;
}

export interface GoogleAdsInputs {
  budgetInr: number;
  avgCpcInr: number;
  ctrPct: number;
  qualityScore: number; // 1-10
  lpCvrPct: number;
  aovInr: number;
  grossMarginPct: number;
  matchType: "broad" | "phrase" | "exact";
}

export interface SeoGeoInputs {
  monthlySearchVolume: number;
  targetRank: number; // 1, 2, 3, 5, 10
  keywordDifficulty: number; // 0-100
  equivCpcInr: number;
  cvrPct: number;
  aovInr: number;
  hasSchemaMarkup: boolean;
  hasStatsCitations: boolean;
  hasFaqSection: boolean;
  aiOverviewPresent: boolean;
}

export interface CringeMatch {
  phrase: string;
  matchedText: string;
  index: number;
  length: number;
  severity: "high" | "medium";
  reason: string;
}

export interface SpeakingMetrics {
  wordCount: number;
  estimatedSeconds: number;
  hookText: string;
  hookWordCount: number;
  hookEstimatedSeconds: number;
  isHookTooLong: boolean;
  hookStatus: "optimal" | "tight" | "bloated";
  targetHookWords: string;
}

export interface InfluencerEconomics {
  cpm: number;
  cpv: number;
  breakEvenOrders: number;
  breakEvenOrdersCeil: number;
  breakEvenOrders50Margin: number;
  breakEvenOrders50MarginCeil: number;
  cpmVerdict: "great" | "fair" | "steep";
  cpmVerdictLabel: string;
}

export interface PaidSocialEconomics {
  channel: "meta" | "linkedin";
  impressions: number;
  reach: number;
  clicks: number;
  effectiveCpcInr: number;
  conversions: number;
  cacInr: number;
  revenueInr: number;
  grossProfitInr: number;
  netProfitInr: number;
  roas: number;
  breakEvenRoas: number;
  merStatus: "profitable" | "breakeven" | "bleeding";
  frequencyWarning: string | null;
}

export interface GoogleAdsEconomics {
  effectiveCpcInr: number;
  qsMultiplier: number;
  qsVerdict: string;
  wastedSpendPct: number;
  wastedSpendInr: number;
  usableBudgetInr: number;
  clicks: number;
  impressions: number;
  conversions: number;
  cplOrCacInr: number;
  revenueInr: number;
  grossProfitInr: number;
  netProfitInr: number;
  roas: number;
  breakEvenRoas: number;
  breakEvenCpcInr: number;
  isCpcProfitable: boolean;
  adRankProxy: number; // 0-100 illustrative index
}

export interface SeoGeoSignal {
  label: string;
  passed: boolean;
  detail: string;
}

export interface SeoGeoEconomics {
  baseCtrPct: number;
  effectiveCtrPct: number;
  aiOverviewTaxPct: number;
  organicVisitsMonthly: number;
  trafficValueInr: number;
  projectedConversions: number;
  projectedRevenueInr: number;
  annualizedTrafficValueInr: number;
  citationReadinessScore: number; // 0-100
  wordCount: number;
  questionCount: number;
  statCount: number;
  hasDirectAnswerLead: boolean;
  difficultyLabel: "Easy" | "Moderate" | "Hard" | "Brutal";
  signals: SeoGeoSignal[];
}

export interface DeterministicMetrics {
  speaking: SpeakingMetrics;
  cringeMatches: CringeMatch[];
  cringeScore: number; // 0-100 (higher = cringier)
  influencer: InfluencerEconomics | null;
  paidSocial: PaidSocialEconomics | null;
  googleAds: GoogleAdsEconomics | null;
  seoGeo: SeoGeoEconomics | null;
}

export type HookAngleType = "Contrarian" | "Story-Loop" | "Proof-First";

export interface DoomScrollerOutput {
  swipeRiskScore: number;
  killWord: string;
  killWordContext: string;
  timestampSeconds: number;
  innerMonologue: string;
  fixSummary: string;
  severity: "critical" | "high" | "medium";
}

export interface PerformanceHawkOutput {
  offerClarityScore: number;
  funnelMismatch: string;
  ctaFriction: string;
  landingPageScent: string;
  verdict: string;
  topFixes: string[];
}

export interface AdReadFlag {
  original: string;
  rewrite: string;
  why: string;
}

export interface CreatorRealityCheckOutput {
  cringeScore: number;
  naturalnessVerdict: string;
  adReadFlags: AdReadFlag[];
  deliveryNote: string;
}

export interface AlgorithmAuditorOutput {
  thumbStopEstimate: string;
  hookRateEstimate: string;
  holdRateEstimate: string;
  patternInterruptScore: number;
  curiosityGapNote: string;
  saveShareTrigger: string;
  missingElements: string[];
}

export interface HookAngleVariant {
  id: string;
  type: HookAngleType;
  hook: string;
  fullScript: string;
  whyItWorks: string;
  predictedHookRate: string;
}

export interface VisualPacingCue {
  timestamp: string;
  visual: string;
  audioOrText: string;
  toolCue: string;
}

export interface AbTestSpec {
  hypothesis: string;
  variantA: string;
  variantB: string;
  primaryMetric: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  utmContent: string;
  utmString: string;
  targetNote: string;
}

export interface HeadOfCreativeOutput {
  executiveSummary: string;
  rebuiltScore: number;
  hookAngles: HookAngleVariant[];
  visualPacingCues: VisualPacingCue[];
  abTestSpec: AbTestSpec;
}

export interface RetentionPoint {
  second: number;
  label: string;
  originalRetention: number;
  rebuiltRetention: number;
  dipReason: string;
  recoveryNote: string;
}

export interface AnalysisResult {
  overallScore: number;
  projectedScore: number;
  modelUsed: string;
  analyzedAt: string;
  deterministic: DeterministicMetrics;
  doomScroller: DoomScrollerOutput;
  performanceHawk: PerformanceHawkOutput;
  creatorRealityCheck: CreatorRealityCheckOutput;
  algorithmAuditor: AlgorithmAuditorOutput;
  headOfCreative: HeadOfCreativeOutput;
  retentionCurve: RetentionPoint[];
}

export interface GeneratedDraft {
  title: string;
  script: string;
  cta: string;
  visualNotes: string;
  flawHint: string;
  modelUsed: string;
}

export interface ExtractedUpload {
  fileName: string;
  fileSize: number;
  fileType: string;
  hook: string;
  body: string;
  cta: string;
  visualNotes: string;
  summary: string;
  rawText: string;
}

export interface ToastMessage {
  id: string;
  type: "info" | "success" | "warning" | "error";
  title: string;
  description?: string;
}

export interface AnalysisPayload {
  mode: ThreeSecMode;
  platform: Platform;
  funnelStage: FunnelStage;
  niche: Niche;
  geoId: GeoId;
  indiaRegionId: IndiaRegionId;
  sliders: ChaosSliders;
  influencer: InfluencerInputs;
  paidSocial: PaidSocialInputs;
  googleAds: GoogleAdsInputs;
  seoGeo: SeoGeoInputs;
  script: string;
  cta: string;
  visualNotes: string;
}

export type MarketingTermKey =
  | "thumb_stop"
  | "hook_rate"
  | "hold_rate"
  | "funnel_stages"
  | "curiosity_gap"
  | "pattern_interrupt"
  | "landing_page_scent"
  | "cta_friction"
  | "cpm"
  | "cpv"
  | "break_even"
  | "native_blend"
  | "utm_tracking"
  | "cac_roas"
  | "speaking_speed"
  | "quality_score"
  | "ad_rank"
  | "impression_share"
  | "break_even_cpc"
  | "match_type"
  | "cpc"
  | "ctr"
  | "cvr"
  | "frequency"
  | "break_even_roas"
  | "keyword_difficulty"
  | "zero_click"
  | "eeat"
  | "geo_aeo"
  | "schema_markup"
  | "traffic_value";
