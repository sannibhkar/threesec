# ThreeSec — Quantitative Marketing Formulas & Benchmark Methodology

This document catalogs every **deterministic TypeScript calculation** used inside ThreeSec (`lib/metrics.ts` and `lib/geo.ts`).  
**Design Principle:** *LLMs excel at creative critique and hook synthesis — they are unreliable at arithmetic.* Therefore, **100% of financial, pacing, and readiness math executes deterministically in pure TypeScript** and is injected as immutable ground truth into the 5-agent Gemini diagnostic pipeline.

---

## 1. Attention & Creative Pacing (`lib/metrics.ts`)

| Metric | Formula | Benchmark / Threshold |
| --- | --- | --- |
| **Estimated Duration** | `wordCount / 2.6` seconds | Conversational short-form pace |
| **3-Second Hook Budget** | First sentence/line word count | Optimal: `≤ 8` words · Tight: `9` words · Bloated: `> 9` words |
| **Cringe / Jargon Score** | `min(100, highHits × 22 + medHits × 12)` | Regex-detected clichés (`"hey guys"`, `"game-changer"`, `"synergy"`, `"revolutionary"`, `"best-in-class"`, `"in today's fast-paced world"`, etc.) |

---

## 2. Meta & LinkedIn Paid Social Unit Economics

| Metric | Formula | Interpretation |
| --- | --- | --- |
| **Impressions** | `(Budget / CPM) × 1,000` | Total ad views delivered |
| **Reach** | `Impressions / Frequency` | Unique users reached |
| **Clicks** | `Impressions × (CTR / 100)` | Traffic driven to landing page |
| **Effective CPC** | `Budget / Clicks` | True cost per click |
| **Conversions** | `Clicks × (LP CVR / 100)` | Estimated orders or qualified leads |
| **CAC** | `Budget / Conversions` | Cost to acquire 1 customer |
| **Revenue & Net Profit** | `Revenue = Conversions × AOV`, `Net = (Revenue × GrossMargin) − Budget` | Unit profitability check |
| **ROAS vs. Break-Even ROAS** | `ROAS = Revenue / Budget`, `BE ROAS = 1 / GrossMargin` | At 50% margin, BE ROAS = `2.00×`; at 25% margin, `4.00×` |
| **Frequency Fatigue** | `≥ 2.8×` warning · `≥ 3.5×` critical | Signals cold-audience ad fatigue & rising CPM |

---

## 3. Google Ads (Search / PMax) Economics

| Metric | Formula / Model | Notes |
| --- | --- | --- |
| **Quality Score CPC Curve** | `Effective CPC = Base CPC × QS_Multiplier` | `QS 1→2.0×`, `QS 4→1.22×`, `QS 6→0.96×`, `QS 8→0.76×`, `QS 10→0.62×` |
| **Match-Type Waste Proxy** | `Broad: 28%`, `Phrase: 12%`, `Exact: 4%` | Illustrative irrelevant-query waste without negative keyword hygiene |
| **Usable Budget** | `Budget × (1 − WastePct)` | Net budget buying high-intent clicks |
| **Break-Even CPC** | `AOV × GrossMargin × LP CVR` | Maximum sustainable CPC before losing money per order |
| **Ad Rank Proxy (0–100)** | Weighted composite of QS, CPC headroom vs. BE CPC, and CTR | Directional competitiveness indicator |

---

## 4. SEO & Generative Engine Optimization (GEO / AEO)

| Metric | Formula / Model | Notes |
| --- | --- | --- |
| **Rank CTR Curve** | `#1: 27.6%`, `#2: 15.8%`, `#3: 11.0%`, `#5: 6.1%`, `#10: 2.4%` | Directional organic SERP CTR baseline |
| **AI Overview Zero-Click Tax** | `−34%` CTR when AI Overview is present | Reflects zero-click displacement on informational/mid-funnel queries |
| **Monthly Organic Visits** | `SearchVolume × EffectiveCTR` | Estimated monthly clicks captured |
| **Equivalent Traffic Value** | `OrganicVisits × EquivalentGoogleAdsCPC` | Annualized (`×12`) ad spend saved by ranking organically |
| **GEO / AI Citation Readiness (0–100)** | 5 deterministic checks (20 pts each): Direct Answer Lead (`≤28w`), Quantified Proof/Stats, Structured Lists/Tables, Schema + FAQ Markup, Natural Question Framing | Predicts extractability by ChatGPT, Perplexity & Google AI Overviews |

---

## 5. Influencer Collab Unit Economics

| Metric | Formula | Benchmark (India Market) |
| --- | --- | --- |
| **CPM** | `(Asking Price / Avg Views) × 1,000` | `≤ ₹250` Strong Value · `₹250–₹600` Market Rate · `> ₹600` Pricey |
| **CPV** | `Asking Price / Avg Views` | Exact rupee cost per view |
| **Break-Even Orders (Revenue)** | `⌈Asking Price / AOV⌉` | Gross top-line payback |
| **Break-Even Orders (50% Margin)** | `⌈Asking Price / (AOV × 0.5)⌉` | Conservative contribution-margin payback |

---

## 6. Global & India Geo Benchmarks (`lib/geo.ts`)

ThreeSec ships with **12 global markets** (`IN`, `US`, `GB`, `AE`, `SG`, `AU`, `CA`, `DE`, `FR`, `JP`, `BR`, `ID`) and **6 India city-tier sub-markets** (`Pan-India`, `Mumbai/MMR`, `Delhi NCR`, `Bengaluru`, `HYD/CHE/PNE`, `Tier-2 Hinglish Growth`), each storing:
- Directional Meta CPM, LinkedIn CPC, and Google Search CPC baselines
- SEO Competition Index (`0–100`) & AI Search Adoption (`%`)
- FX conversion rate for instant `₹ INR` ↔ Local Currency display
- Localization & cultural hook guidance injected directly into the 5-agent prompt

> *Disclaimer:* Default CPM, CPC, CTR, match-type waste, and Quality Score multipliers are illustrative planning benchmarks designed for rapid creative & media hypothesis testing. Always calibrate sliders with your live ad-account data.
