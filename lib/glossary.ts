import type { MarketingTermKey } from "./types";

export interface GlossaryEntry {
  key: MarketingTermKey;
  term: string;
  simpleTitle: string;
  explanation: string;
  benchmark?: string;
}

export const GLOSSARY: Record<MarketingTermKey, GlossaryEntry> = {
  thumb_stop: {
    key: "thumb_stop",
    term: "Thumb-Stop Ratio",
    simpleTitle: "Did they pause scrolling?",
    explanation:
      "The percentage of people who stop scrolling to watch at least 3 seconds of your video instead of flicking past.",
    benchmark: "Good: 25–35%+",
  },
  hook_rate: {
    key: "hook_rate",
    term: "Hook Rate",
    simpleTitle: "Did the opening grab them?",
    explanation:
      "3-second video views divided by total impressions. It grades only your opening line and first visual frame.",
    benchmark: "Strong: >30%",
  },
  hold_rate: {
    key: "hold_rate",
    term: "Hold Rate",
    simpleTitle: "Did they stick around after the hook?",
    explanation:
      "Out of the people who stayed for 3 seconds, how many kept watching through to 15 seconds (or ThruPlay). It measures your storytelling grip.",
    benchmark: "Healthy: 20–30%+",
  },
  funnel_stages: {
    key: "funnel_stages",
    term: "TOFU / MOFU / BOFU",
    simpleTitle: "How warm is the viewer?",
    explanation:
      "TOFU = strangers just discovering you. MOFU = people comparing options. BOFU = warm buyers ready to click 'Buy' or 'Book Demo'.",
  },
  curiosity_gap: {
    key: "curiosity_gap",
    term: "Curiosity Gap",
    simpleTitle: "The open itch in their brain",
    explanation:
      "Teasing an intriguing fact or result without revealing the answer right away, so viewers stay to close the loop.",
  },
  pattern_interrupt: {
    key: "pattern_interrupt",
    term: "Pattern Interrupt",
    simpleTitle: "Breaking the zombie scroll",
    explanation:
      "A sudden visual change, bold claim, angle shift, or sound cue in the first 2 seconds that snaps the brain out of autopilot.",
  },
  landing_page_scent: {
    key: "landing_page_scent",
    term: "Ad-to-Landing-Page Scent",
    simpleTitle: "Does the click match the promise?",
    explanation:
      "When someone clicks your ad, the landing page should repeat the exact same headline, offer, and vibe so they don't bounce thinking they hit the wrong page.",
  },
  cta_friction: {
    key: "cta_friction",
    term: "CTA Friction",
    simpleTitle: "How scary is your ask?",
    explanation:
      "The mental effort required to obey your button. Asking cold strangers to 'Book a 45-min Enterprise Demo' has huge friction compared to 'See the 60s demo'.",
  },
  cpm: {
    key: "cpm",
    term: "CPM",
    simpleTitle: "Cost per 1,000 eyeballs",
    explanation:
      "How much you pay to show your ad or collab 1,000 times. Formula: (Spend ÷ Views) × 1,000.",
    benchmark: "India Reels avg: ₹150–₹450 | US: ₹1,000+",
  },
  cpv: {
    key: "cpv",
    term: "CPV",
    simpleTitle: "Price of one single view",
    explanation:
      "The exact cost for one viewer to watch your content. Lower CPV means more eyeballs per rupee spent.",
  },
  break_even: {
    key: "break_even",
    term: "Break-Even Conversions",
    simpleTitle: "Orders needed to not lose money",
    explanation:
      "How many sales you must close just to earn back the spend or creator fee. Always check the margin-adjusted number too.",
  },
  native_blend: {
    key: "native_blend",
    term: "Native Blend / Ad-Read Cringe",
    simpleTitle: "Ad in disguise vs. reading a script",
    explanation:
      "Native content sounds like the creator's normal posts. 'Ad-read cringe' happens when they stiffen up and talk like a brochure.",
  },
  utm_tracking: {
    key: "utm_tracking",
    term: "UTM Tracking",
    simpleTitle: "Name tags on your links",
    explanation:
      "Tags added to a URL (?utm_source=...) so analytics tells you exactly which campaign, keyword, creator, or hook drove the sale.",
  },
  cac_roas: {
    key: "cac_roas",
    term: "CAC / ROAS",
    simpleTitle: "Cost to win a buyer / Return multiplier",
    explanation:
      "CAC is ad spend to win 1 paying customer. ROAS is revenue returned per ₹1 spent (Revenue ÷ Ad Spend).",
  },
  speaking_speed: {
    key: "speaking_speed",
    term: "Speaking Speed (2.6 w/s)",
    simpleTitle: "The 3-second word budget",
    explanation:
      "Punchy creators speak around 2.6 words per second. If your opening hook exceeds 8–9 words, it spills past the critical 3-second swipe window.",
  },
  quality_score: {
    key: "quality_score",
    term: "Quality Score (1–10)",
    simpleTitle: "Google's relevance discount card",
    explanation:
      "Google rates your keyword match, ad CTR, and landing page out of 10. Higher scores lower your CPC; scores under 5 quietly tax your bids up to +50–100%.",
    benchmark: "Target: 7–10/10",
  },
  ad_rank: {
    key: "ad_rank",
    term: "Ad Rank",
    simpleTitle: "Who wins the #1 Google slot",
    explanation:
      "Not just the highest bidder! Google ranks ads by Bid × Quality Score × Ad Extensions/Assets.",
  },
  impression_share: {
    key: "impression_share",
    term: "Impression Share",
    simpleTitle: "Slice of searches you actually showed up for",
    explanation:
      "If 1,000 people searched your keyword and your ad showed 400 times, your Impression Share is 40% (the rest lost to budget or Ad Rank).",
  },
  break_even_cpc: {
    key: "break_even_cpc",
    term: "Break-Even CPC",
    simpleTitle: "Max you can afford per click",
    explanation:
      "Formula: AOV × Gross Margin % × Landing Page CVR %. Paying above this per click means every sale loses money.",
  },
  match_type: {
    key: "match_type",
    term: "Broad / Phrase / Exact Match",
    simpleTitle: "How strict Google is with your keywords",
    explanation:
      "Exact = tight intent (lowest waste). Phrase = keeps meaning. Broad = chases loosely related searches (can burn 25–35% of budget without negatives).",
  },
  cpc: {
    key: "cpc",
    term: "CPC",
    simpleTitle: "Cost per single click",
    explanation:
      "How much you pay when someone actually clicks your ad link. Formula: Total Spend ÷ Total Clicks (or CPM ÷ (1000 × CTR)).",
  },
  ctr: {
    key: "ctr",
    term: "CTR",
    simpleTitle: "Click-through rate",
    explanation:
      "Percentage of people who saw your ad or search result and clicked it. Higher CTR tells Meta & Google your message resonates.",
    benchmark: "Meta: 1.0–2.5% | Search: 4–8%+",
  },
  cvr: {
    key: "cvr",
    term: "CVR",
    simpleTitle: "Conversion rate",
    explanation:
      "Out of 100 people who click onto your landing page, how many actually buy, sign up, or book a call.",
    benchmark: "D2C: 1.8–4% | B2B LP: 3–8%",
  },
  frequency: {
    key: "frequency",
    term: "Ad Frequency",
    simpleTitle: "How many times one person sees your ad",
    explanation:
      "Impressions ÷ Reach. On cold audiences, creeping above 3.0–3.5× triggers creative fatigue, rising CPMs, and annoyed scrollers.",
    benchmark: "Cold sweet spot: 1.5–2.8×",
  },
  break_even_roas: {
    key: "break_even_roas",
    term: "Break-Even ROAS",
    simpleTitle: "Minimum return to avoid losing money",
    explanation:
      "Formula: 1 ÷ Gross Margin %. At 50% margin, you need 2.0× ROAS just to break even; at 25% margin, you need 4.0×!",
  },
  keyword_difficulty: {
    key: "keyword_difficulty",
    term: "Keyword Difficulty (KD)",
    simpleTitle: "How hard it is to beat page-1 rivals",
    explanation:
      "A 0–100 score estimating how many authoritative websites and backlinks you need to outrank existing Google winners.",
  },
  zero_click: {
    key: "zero_click",
    term: "Zero-Click / AI Overview Tax",
    simpleTitle: "When Google answers before the click",
    explanation:
      "When an AI Overview or featured snippet answers the question right on the results page, organic clicks drop ~25–45% — making brand citations critical.",
  },
  eeat: {
    key: "eeat",
    term: "E-E-A-T",
    simpleTitle: "Why Google trusts real experts",
    explanation:
      "Experience, Expertise, Authoritativeness, and Trustworthiness. First-hand data, named authors, and real screenshots separate winners from generic AI fluff.",
  },
  geo_aeo: {
    key: "geo_aeo",
    term: "GEO / AEO (AI Search Optimization)",
    simpleTitle: "Getting cited by ChatGPT & Perplexity",
    explanation:
      "Generative/Answer Engine Optimization structures your page with direct answers, original stats, comparison tables, and clear entities so LLMs quote you as a source.",
  },
  schema_markup: {
    key: "schema_markup",
    term: "Schema / FAQ Markup",
    simpleTitle: "Cheat-sheet labels for bots",
    explanation:
      "Hidden JSON-LD code telling Google & AI engines 'this is an FAQ, this is a price, this is a review' — boosting rich snippets and citation odds.",
  },
  traffic_value: {
    key: "traffic_value",
    term: "Equivalent Traffic Value",
    simpleTitle: "What your free SEO clicks save in ad spend",
    explanation:
      "Formula: Monthly Organic Visits × Equivalent Google Ads CPC. Shows CFOs and clients the exact rupee value of ranking organically.",
  },
};
