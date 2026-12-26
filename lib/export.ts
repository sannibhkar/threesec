import { formatCurrency, getEffectiveGeoBenchmarks } from "./geo";
import { formatCompactNumber, formatInr } from "./metrics";
import type {
  AnalysisPayload,
  AnalysisResult,
  HookAngleVariant,
} from "./types";

export function getExportTitle(mode: AnalysisPayload["mode"]): string {
  if (mode === "organic") return "Creator Shot-List & Script Pack";
  if (mode === "paid") return "Paid Social A/B & ROAS Spec";
  if (mode === "google_ads") return "Google Ads QS & Keyword Spec";
  if (mode === "seo_geo") return "SEO + GEO / AI Citation Blueprint";
  return "Influencer Approval Memo";
}

export function getExportFilename(mode: AnalysisPayload["mode"]): string {
  const slugMap: Record<AnalysisPayload["mode"], string> = {
    organic: "creator-shot-list",
    paid: "paid-social-roas-spec",
    google_ads: "google-ads-qs-spec",
    seo_geo: "seo-geo-blueprint",
    influencer: "influencer-approval-memo",
  };
  return `threesec-${slugMap[mode]}.md`;
}

export function buildMarkdownExport(
  payload: AnalysisPayload,
  result: AnalysisResult,
  selectedAngle: HookAngleVariant
): string {
  const headerTitle = getExportTitle(payload.mode);
  const delta = result.projectedScore - result.overallScore;
  const deltaStr = delta >= 0 ? `+${delta}` : `${delta}`;
  const geoInfo = getEffectiveGeoBenchmarks(payload.geoId, payload.indiaRegionId);

  const lines: string[] = [
    `# ThreeSec — ${headerTitle}`,
    ``,
    `> Generated on ${new Date(result.analyzedAt).toLocaleString()} · Model: \`${result.modelUsed}\``,
    ``,
    `## Campaign & Geography Context`,
    `- **Mode:** ${payload.mode.toUpperCase()}`,
    `- **Target Geography:** ${geoInfo.displayLabel} (${geoInfo.geo.region})`,
    `- **AI Search Adoption in Market:** ${geoInfo.geo.aiSearchAdoptionPct}%`,
    `- **Platform:** ${payload.platform}`,
    `- **Funnel Stage:** ${payload.funnelStage}`,
    `- **Niche:** ${payload.niche}`,
    `- **Score Lift:** **${result.overallScore}/100 → ${result.projectedScore}/100 (${deltaStr} pts)**`,
    `- **Reading / Speaking Length:** ${result.deterministic.speaking.wordCount} words (~${result.deterministic.speaking.estimatedSeconds}s at 2.6 w/s) | Opening: ${result.deterministic.speaking.hookWordCount} words`,
  ];

  if (payload.mode === "influencer" && result.deterministic.influencer) {
    const econ = result.deterministic.influencer;
    lines.push(
      ``,
      `## Influencer Unit Economics (Deterministic)`,
      `- **Avg. Views:** ${formatCompactNumber(payload.influencer.avgViews)}`,
      `- **Asking Price:** ${formatInr(payload.influencer.askingPriceInr)}`,
      `- **AOV:** ${formatInr(payload.influencer.aovInr)}`,
      `- **CPM:** ${formatInr(econ.cpm, 1)} (${econ.cpmVerdictLabel})`,
      `- **CPV:** ${formatInr(econ.cpv, 2)}`,
      `- **Break-Even Orders (Revenue):** ${econ.breakEvenOrdersCeil} orders`,
      `- **Break-Even Orders (50% Margin):** ${econ.breakEvenOrders50MarginCeil} orders`
    );
  }

  if (payload.mode === "paid" && result.deterministic.paidSocial) {
    const ps = result.deterministic.paidSocial;
    lines.push(
      ``,
      `## Meta / LinkedIn Paid Social Math (Deterministic)`,
      `- **Channel:** ${ps.channel.toUpperCase()} | **Budget:** ${formatCurrency(payload.paidSocial.budgetInr, geoInfo.geo, "inr")}`,
      `- **Impressions / Reach:** ${formatCompactNumber(ps.impressions)} / ${formatCompactNumber(ps.reach)} (${payload.paidSocial.frequency.toFixed(1)}× freq)`,
      `- **Clicks / Eff. CPC:** ${formatCompactNumber(ps.clicks)} clicks @ ${formatCurrency(ps.effectiveCpcInr, geoInfo.geo, "inr", 1)}`,
      `- **Conversions / CAC:** ${ps.conversions.toFixed(1)} orders @ ${formatCurrency(ps.cacInr, geoInfo.geo, "inr")}`,
      `- **ROAS vs Break-Even ROAS:** **${ps.roas.toFixed(2)}×** vs ${ps.breakEvenRoas.toFixed(2)}× (${ps.merStatus})`,
      `- **Est. Net Profit:** ${formatCurrency(ps.netProfitInr, geoInfo.geo, "inr")}`
    );
  }

  if (payload.mode === "google_ads" && result.deterministic.googleAds) {
    const ga = result.deterministic.googleAds;
    lines.push(
      ``,
      `## Google Ads Economics (Deterministic)`,
      `- **Quality Score:** ${payload.googleAds.qualityScore}/10 (${ga.qsVerdict})`,
      `- **Match Type:** ${payload.googleAds.matchType.toUpperCase()} (Est. Waste: ${ga.wastedSpendPct}% / ${formatInr(ga.wastedSpendInr)})`,
      `- **Effective CPC vs Break-Even CPC:** ${formatInr(ga.effectiveCpcInr, 1)} vs ${formatInr(ga.breakEvenCpcInr, 1)} (${ga.isCpcProfitable ? "Profitable" : "Overpaying"})`,
      `- **Clicks / Conversions:** ${formatCompactNumber(ga.clicks)} / ${ga.conversions.toFixed(1)}`,
      `- **ROAS vs Break-Even:** **${ga.roas.toFixed(2)}×** vs ${ga.breakEvenRoas.toFixed(2)}×`,
      `- **Ad Rank Proxy:** ${ga.adRankProxy}/100`
    );
  }

  if (payload.mode === "seo_geo" && result.deterministic.seoGeo) {
    const sg = result.deterministic.seoGeo;
    lines.push(
      ``,
      `## SEO & GEO / AI Search Math (Deterministic)`,
      `- **Search Volume:** ${formatCompactNumber(payload.seoGeo.monthlySearchVolume)}/mo | **Target Rank:** #${payload.seoGeo.targetRank}`,
      `- **Effective CTR:** ${sg.effectiveCtrPct}% (Base ${sg.baseCtrPct}%, AI Overview tax: -${sg.aiOverviewTaxPct}%)`,
      `- **Monthly Organic Visits:** ${formatCompactNumber(sg.organicVisitsMonthly)}`,
      `- **Equivalent Traffic Value:** ${formatInr(sg.trafficValueInr)}/mo (${formatInr(sg.annualizedTrafficValueInr)}/yr)`,
      `- **GEO / AI Citation Readiness:** **${sg.citationReadinessScore}/100**`,
      ...sg.signals.map((s) => `- ${s.passed ? "✅" : "❌"} **${s.label}:** ${s.detail}`)
    );
  }

  lines.push(
    ``,
    `## Rebuilt Version — ${selectedAngle.type} Angle`,
    `**Opening Hook / Lead:** "${selectedAngle.hook}"`,
    `**Predicted Lift Metric:** ${selectedAngle.predictedHookRate}`,
    ``,
    `\`\`\`text`,
    selectedAngle.fullScript,
    `\`\`\``,
    ``,
    `**Why It Works:** ${selectedAngle.whyItWorks}`,
    ``,
    `## Visual / Layout / Execution Cues`,
    `| Timestamp / Block | Shot / Element | Audio / Copy Overlay | Tool Cue |`,
    `| --- | --- | --- | --- |`,
    ...result.headOfCreative.visualPacingCues.map(
      (c) => `| ${c.timestamp} | ${c.visual} | ${c.audioOrText} | ${c.toolCue} |`
    ),
    ``,
    `## 5-Agent Diagnostic Summary`,
    `### 1. The Doom-Scroller`,
    `- **Swipe / Bounce Risk:** ${result.doomScroller.swipeRiskScore}/100 (${result.doomScroller.severity})`,
    `- **Kill Word:** \`${result.doomScroller.killWord}\` at ~${result.doomScroller.timestampSeconds}s`,
    `- **Reaction:** "${result.doomScroller.innerMonologue}"`,
    ``,
    `### 2. The Performance Hawk`,
    `- **Offer / Intent Clarity:** ${result.performanceHawk.offerClarityScore}/100`,
    `- **Funnel Fit:** ${result.performanceHawk.funnelMismatch}`,
    `- **CTA Friction:** ${result.performanceHawk.ctaFriction}`,
    `- **LP / Query Scent:** ${result.performanceHawk.landingPageScent}`,
    ``,
    `### 3. The Creator / Editor Reality Check`,
    `- **Cringe Score:** ${result.creatorRealityCheck.cringeScore}/100`,
    ...result.creatorRealityCheck.adReadFlags.map(
      (f) => `- ❌ "${f.original}" → ✅ "${f.rewrite}" _(${f.why})_`
    ),
    ``,
    `### 4. The Algorithm & AI Search Auditor`,
    `- **Thumb-Stop / SERP CTR:** ${result.algorithmAuditor.thumbStopEstimate}`,
    `- **Hook / Snippet Capture:** ${result.algorithmAuditor.hookRateEstimate}`,
    `- **Hold / AI Citation Odds:** ${result.algorithmAuditor.holdRateEstimate}`,
    `- **Curiosity Gap / Answer Fit:** ${result.algorithmAuditor.curiosityGapNote}`,
    ``,
    `### 5. Experiment & UTM Spec`,
    `- **Hypothesis:** ${result.headOfCreative.abTestSpec.hypothesis}`,
    `- **Variant A:** ${result.headOfCreative.abTestSpec.variantA}`,
    `- **Variant B:** ${result.headOfCreative.abTestSpec.variantB}`,
    `- **Primary Metric:** ${result.headOfCreative.abTestSpec.primaryMetric}`,
    `- **UTM String:** \`${result.headOfCreative.abTestSpec.utmString}\``,
    ``,
    `---`,
    `*Generated by **ThreeSec** — named after the 3-second window that decides if people swipe, click, or trust.*`
  );

  return lines.join("\n");
}
