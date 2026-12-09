# Pricing-freshness audit: token-atlas (2026-10-17)

Verdict: STALE, with MAJOR DRIFT in the model lineup. Most existing prices unchanged; every provider shipped newer flagship/mid/small models; several notes are false.
Days since verified: file pins PRICING_VERIFIED = '2026-06-11' (pricing.ts:51), not 06-02 => 128 days (limit 30).

Could not verify (Groq): groq.com/pricing HTTP 200 but static HTML has no Llama rows. console.groq.com/docs/models HTTP 200 says: "Llama 3.1 8B Enterprise llama-3.1-8b-instant 560 Contact Sales Contact Sales" and "Llama 3.3 70B Enterprise llama-3.3-70b-versatile 280 Contact Sales Contact Sales". Both Llama rows AMBIGUOUS (no public per-token price). LiteLLM has no groq/llama-3.3-70b-versatile or groq/llama-3.1-8b-instant key. OpenRouter meta-llama/llama-3.3-70b-instruct 0.10/0.32 and llama-3.1-8b-instruct 0.05/0.08 are other hosts.

## 1. Per-row status (USD per 1M: input / output / cached input)
Sources: OpenAI https://developers.openai.com/api/docs/pricing ; Anthropic https://platform.claude.com/docs/en/about-claude/pricing ; Google https://ai.google.dev/gemini-api/docs/pricing. LiteLLM and OpenRouter agree with provider figures unless noted.

| Model | File | Published now | Drift | Verbatim |
|---|---|---|---|---|
| gpt-5.5 | 5/30 | 5/30/0.50 | none | "gpt-5.5 (<272K context length) \| $5.00 \| $0.50 \| $30.00" |
| gpt-5.4 | 2.5/15 | 2.5/15/0.25 | none | "gpt-5.4 (<272K context length) \| $2.50 \| $0.25 \| $15.00" |
| gpt-5.4-mini | 0.75/4.5 | same, cached 0.075 | none | "gpt-5.4-mini \| $0.75 \| $0.075 \| $4.50" |
| gpt-5.4-nano | 0.2/1.25 | same, cached 0.02 | price none; retirement new | "gpt-5.4-nano \| $0.20 \| $0.02 \| $1.25" |
| gpt-4o | 2.5/10 | 2.5/10/1.25 | price none; note wrong | "gpt-4o \| $2.50 \| $1.25 \| $10.00" |
| gpt-4o-mini | 0.15/0.6 | same, cached 0.075 | price none; note wrong | "gpt-4o-mini \| $0.15 \| $0.075 \| $0.60" |
| gpt-3.5-turbo | 0.5/1.5 | same, no cache price | none | "gpt-3.5-turbo \| $0.50 \| - \| $1.50" |
| claude-fable-5 | 10/50 | 10/50/1 | none; superseded | "Claude Fable 5 \| $10 / MTok \| $12.50 / MTok \| $20 / MTok \| $1 / MTok \| $50 / MTok" |
| claude-opus-4-8 | 5/25 | 5/25/0.50 | none | "Claude Opus 4.8 \| $5 / MTok \| $6.25 / MTok \| $10 / MTok \| $0.50 / MTok \| $25 / MTok" |
| claude-sonnet-4-6 | 3/15 | 3/15/0.30 | none | "Claude Sonnet 4.6 \| $3 / MTok \| $3.75 / MTok \| $6 / MTok \| $0.30 / MTok \| $15 / MTok" |
| claude-haiku-4-5 | 1/5 | 1/5/0.10 | none | "Claude Haiku 4.5 \| $1 / MTok \| $1.25 / MTok \| $2 / MTok \| $0.10 / MTok \| $5 / MTok" |
| gemini-3.1-pro | 2/12 | 2/12/0.20 | none; >200k is 4/18 | "$2.00, prompts <= 200k tokens" / "$4.00, prompts > 200k tokens"; "$12.00, prompts <= 200k tokens" / "$18.00, prompts > 200k"; caching "$0.20, prompts <= 200k tokens" |
| gemini-3.5-flash | 1.5/9 | not on pricing page | MISSING; superseded | see notes |
| gemini-2.5-pro | 1.25/10 | same, cached 0.125 | none | "$1.25, prompts <= 200k tokens" / "$2.50, prompts > 200k tokens"; "$10.00, prompts <= 200k tokens" / "$15.00, prompts > 200k" |
| gemini-2.5-flash | 0.3/2.5 | same, cached 0.03 | none | "$0.30 (text / image / video)"; "$2.50" |
| gemini-2.5-flash-lite | 0.1/0.4 | same, cached 0.01 | none | "$0.10 (text / image / video)"; "$0.40" |
| llama-3.3-70b-groq | 0.59/0.79 | n/a | AMBIGUOUS | none available |
| llama-3.1-8b-groq | 0.05/0.08 | n/a | AMBIGUOUS | none available |

Notes:
- gpt-3.5-turbo shutdown 2026-10-23 (6 days): "| October 23, 2026 | `gpt-3.5-turbo-0125` \| `gpt-3.5-turbo`, `gpt-3.5-turbo-completions` | `gpt-5.6-terra` |".
- gpt-5.4-nano: "| Apr 1, 2027 | `gpt-5.4-nano` | `gpt-6-luna` |".
- gpt-4o / gpt-4o-mini file notes are wrong: both ARE on the standard page, and OpenAI announced 2026-10-14: "| January 14, 2027 | GPT-4o (`gpt-4o-2024-08-06`, `gpt-4o-2024-11-20`) | `gpt-6-luna` |" and "| January 14, 2027 | GPT-4o mini (`gpt-4o-mini-2024-07-18`) | `gpt-6-luna` |". Snapshot gpt-4o-2024-05-13 (shutdown 2026-10-23) shows "gpt-4o-2024-05-13 | $5.00 | - | $15.00".
- gemini-3.5-flash: Google deprecations page: "gemini-3.5-flash May 19, 2026 N/A gemini-3.6-flash (not available to select in Google AI Studio; the endpoint is not shutting down". Absence from pricing page is per the fetch summary only. LiteLLM still has 1.5/9, deprecation_date 2027-05-19.
- Gemini 2.5 models not deprecated: "These models are not deprecated and will continue to be served until further notice through the API", but limited to past users; new projects told to use 3.5 Flash-Lite or 3.8 Flash. LiteLLM deprecation_date 2026-10-20 for them contradicts Google ("No shutdown date announced"); trust Google.

## 2. Current models the table should carry

Anthropic (cache write = 5-minute):
| Model | In | Out | Cache read | Write | Verbatim |
|---|---|---|---|---|---|
| Claude Fable 5.1 | 10 | 50 | 0.25 | 12.50 | "Claude Fable 5.1 \| $10 / MTok \| $12.50 / MTok \| $20 / MTok \| $0.25 / MTok<sup>1</sup> \| $50 / MTok" |
| Claude Opus 5.5 | 4 | 20 | 0.20 | 5 | "Claude Opus 5.5 \| $4 / MTok \| $5 / MTok \| $8 / MTok \| $0.20 / MTok<sup>2</sup> \| $20 / MTok" |
| Claude Sonnet 5.5 | 2 | 10 | 0.10 | 2.50 | "Claude Sonnet 5.5 \| $2 / MTok \| $2.50 / MTok \| $4 / MTok \| $0.10 / MTok<sup>2</sup> \| $10 / MTok" |
| Claude Haiku 5.5 (<=100k) | 0.10 | 0.50 | 0.01 | 0.125 | "Claude Haiku 5.5 (for prompts up to 100,000 tokens) \| $0.10 / MTok \| $0.125 / MTok \| $0.20 / MTok \| $0.01 / MTok \| $0.50 / MTok" |
| Claude Haiku 5.5 (>100k) | 0.50 | 2.50 | 0.05 | 0.625 | "Claude Haiku 5.5 (for prompts over 100,000 tokens) \| $0.50 / MTok \| $0.625 / MTok \| $1 / MTok \| $0.05 / MTok \| $2.50 / MTok" |
- Footnotes: "Cache hits and refreshes on Claude Fable 5.1 and Claude Mythos 5.1 are priced at 0.025x the base input price." / "Cache hits and refreshes on Claude Opus 5.5 and Claude Sonnet 5.5 are priced at 0.05x the base input price."
- Opus 5 ($5/$25), Sonnet 5 ($2/$10) also Active. Active ids / "not sooner than": claude-fable-5-1 Sep 1 2027; claude-opus-5-5 Sep 22 2027; claude-sonnet-5-5 Sep 28 2027; claude-haiku-5-5 Oct 7 2027.
- New deprecation since 2026-06-11: "| November 30, 2026 | `claude-sonnet-4-5-20250929` | `claude-sonnet-5-5` |" (not in table). Opus 4.1 retired 2026-08-05.
- Existing ids all Active: opus-4-8 (not sooner than May 28 2027), sonnet-4-6 (Feb 17 2027), haiku-4-5-20251001 ("Not sooner than October 15, 2026" - date now past).

OpenAI (standard, short context):
| Model | In | Cached | Out | Verbatim |
|---|---|---|---|---|
| gpt-6-astra | 10 | 1.00 | 50 | "gpt-6-astra \| $10.00 \| $1.00 \| $50.00" |
| gpt-6.1-sol | 2 | 0.10 | 10 | "gpt-6.1-sol \| $2.00 \| $0.10 \| $10.00" |
| gpt-6-sol | 2 | 0.20 | 10 | "gpt-6-sol \| $2.00 \| $0.20 \| $10.00" |
| gpt-6-luna | 0.10 | 0.01 | 0.50 | "gpt-6-luna \| $0.10 \| $0.01 \| $0.50" |
| gpt-5.6-sol | 4 | 0.40 | 20 | "gpt-5.6-sol \| $4.00 \| $0.40 \| $20.00" |
| gpt-5.6-terra | 2 | 0.20 | 12 | "gpt-5.6-terra \| $2.00 \| $0.20 \| $12.00" |
| gpt-5.6-luna | 0.20 | 0.02 | 1.20 | "gpt-5.6-luna \| $0.20 \| $0.02 \| $1.20" |
- OpenAI page has no cache-write column (OpenRouter write rates not authoritative, omitted).
- Tokenizers for gpt-6 / gpt-5.6 NOT verified (tiktoken model.py not fetched); o200k is assumed.

Google:
| Model | Rate | Cached |
|---|---|---|
| Gemini 4 Argon | $2.00 in / $10.00 out (through Nov 30 2026) | $0.10 |
| Gemini 3.8 Flash | $0.75 / $3.75 (through Dec 31 2026) | $0.075 |
| Gemini 3.5 Flash-Lite | $0.30 / $2.50 | $0.03 |
| Gemini 3.1 Pro Preview | $2.00 / $12.00 (>200k 4/18) | $0.20 |
- Dated rises (AMBIGUOUS for a single-number table). Verbatim: Argon "$2.00 through November 30, 2026. $4.00 starting December 1, 2026." / output "$10.00 through November 30, 2026. $20.00 starting December 1, 2026." / caching "$0.10 through November 30, 2026. $0.20 starting December 1, 2026." 3.8 Flash "$0.75 through December 31, 2026. $1.50 starting January 1, 2027." / output "$3.75 through December 31, 2026. $7.50 starting January 1, 2027." / caching "$0.075 through December 31, 2026. $0.15 starting January 1, 2027." 3.6 Flash same schedule.
- Needs a decision: show promo rate, post-change rate, or both.
- Could not tell whether Argon is the flagship tier; only Gemini 4 entry; no Pro newer than 3.1 on the page.

## 3. livePricing.ts ids
- groq/llama-3.3-70b-versatile and groq/llama-3.1-8b-instant absent from LiteLLM => silent fallback; comment "verified ... for all 18 table models" (livePricing.ts:25) is false.
- Other 16 ids resolve (incl. gemini-3.1-pro -> gemini-3.1-pro-preview).
- All proposed new ids exist verbatim in LiteLLM (no aliases needed): claude-fable-5-1, claude-opus-5-5, claude-sonnet-5-5, claude-haiku-5-5, gpt-6-astra, gpt-6.1-sol, gpt-6-luna, gemini-3.8-flash, gemini-4-argon, gemini-3.5-flash-lite.
- claude-haiku-5-5: LiteLLM base input_cost_per_token is the <=100k rate => overlay 0.10/0.50, matches proposed row.
- LiteLLM shows promo rates for Argon (2/10) and 3.8 Flash (0.75/3.75); overlay will disagree with a post-change snapshot until LiteLLM updates.
- parseLiteLlm ignores *_above_200k (fine for <=200k rows).

## 4. Prose / other files made wrong
- Tokenizer %: Anthropic now says "Claude 4.7 and later models and Claude Mythos Preview use a newer tokenizer that contributes to their improved performance on a wide range of tasks. This tokenizer produces approximately 30% more tokens for the same text." and "Claude Sonnet 4.6 and earlier models use the previous tokenizer." Still "up to 35%" in: pricing.ts header comment (lines 11-13) and Opus 4.8 note; CostCalculator.svelte:146-147; FieldGuide.svelte:38. "Opus 4.7 and later" is too narrow: covers all 4.7+ (Opus 4.7-5.5, Sonnet 5/5.5, Haiku 5.5, Fable 5/5.1); Sonnet 4.6 and Haiku 4.5 are the last old-tokenizer rows.
- CachingSimulator.svelte: comment says Anthropic 0.1x; false for Opus 5.5 / Sonnet 5.5 (0.05x) and Fable 5.1 (0.025x). OpenAI cache read: 0.1x for gpt-5.5, 5.4, mini, nano, gpt-6-luna, gpt-6-astra, gpt-5.6-*, gpt-6-sol; 0.05x for gpt-6.1-sol; 0.5x for gpt-4o and gpt-4.1. Anthropic 5-min write 1.25x still holds. RATE=2.5 (GPT-4o) still correct but anchored to a model with 2027-01-14 snapshot shutdown.
- Stale pricing.ts notes: gpt-5.5 "Current flagship" / "doubled versus GPT-5.4"; opus-4-8 "Current flagship"; Opus 5.5 ($4/$20) is cheaper than Opus 5/4.8 so the "flagship prices don't only fall" angle needs rechecking; gemini-3.1-pro "3.5 Pro announced but had not shipped"; fable-5 "above Opus 4.8"; gpt-4o and gpt-4o-mini notes (see section 1).
- FrontierTimeline.svelte: no prices or current-model names; no drift. CostCalculator has no hardcoded default model.
- Tests hardcoding ids/date: pricing.test.ts:12-13 (date == 2026-06-11), :20 (PRICING_SOURCES contains "Verified {date}"), :32-39 (gpt-5.5, gpt-4o, claude-fable-5, claude-opus-4-8, claude-sonnet-4-6, gemini-3.1-pro, gemini-3.5-flash, gemini-2.5-pro); CostCalculator.test.ts:60-61 (estimated-claude-opus-4-8, estimated-gemini-3.5-flash) plus gpt-4o/llama testids; cost.test.ts:6-8 (gpt-4o, llama-3.1-8b-groq, claude-opus-4-8); App.test.ts:42 (cost-gpt-4o). Removing gemini-3.5-flash or claude-fable-5 breaks tests.

## 5. Proposed new rows
ModelPrice has no cached-input / cache-write fields; optional cachedInputPerM / cacheWritePerM would let CachingSimulator stop hardcoding.

```ts
// OpenAI (o200k_base assumed for gpt-6 / gpt-5.6; NOT verified)
{ id: 'gpt-6-astra',  name: 'GPT-6 Astra',  provider: 'OpenAI', encoding: 'o200k', tokenizerLabel: 'o200k_base', inputPerM: 10,  outputPerM: 50 },   // cached 1.00
{ id: 'gpt-6.1-sol',  name: 'GPT-6.1 Sol',  provider: 'OpenAI', encoding: 'o200k', tokenizerLabel: 'o200k_base', inputPerM: 2,   outputPerM: 10 },   // cached 0.10
{ id: 'gpt-6-luna',   name: 'GPT-6 Luna',   provider: 'OpenAI', encoding: 'o200k', tokenizerLabel: 'o200k_base', inputPerM: 0.1, outputPerM: 0.5 },  // cached 0.01
// keep: gpt-5.5 (5/30), gpt-5.4 (2.5/15), gpt-5.4-mini (0.75/4.5)
// drop or mark legacy: gpt-5.4-nano (retires 2027-04-01)
// gpt-4o 2.5/10, gpt-4o-mini 0.15/0.6: legacy:true, snapshots retire 2027-01-14; fix notes
// gpt-3.5-turbo 0.5/1.5: legacy:true, shuts down 2026-10-23

// Anthropic (estimated; new tokenizer except the two legacy rows)
{ id: 'claude-fable-5-1',  name: 'Claude Fable 5.1',  inputPerM: 10,  outputPerM: 50 },  // cached 0.25, write 12.5
{ id: 'claude-opus-5-5',   name: 'Claude Opus 5.5',   inputPerM: 4,   outputPerM: 20 },  // cached 0.20, write 5
{ id: 'claude-sonnet-5-5', name: 'Claude Sonnet 5.5', inputPerM: 2,   outputPerM: 10 },  // cached 0.10, write 2.5
{ id: 'claude-haiku-5-5',  name: 'Claude Haiku 5.5',  inputPerM: 0.1, outputPerM: 0.5 }, // >100k prompts: 0.5/2.5; cached 0.01
// keep as old-tokenizer exhibits (legacy:true): claude-sonnet-4-6 (3/15), claude-haiku-4-5 (1/5)
// claude-opus-4-8 (5/25): legacy:true, new tokenizer
// drop claude-fable-5 (superseded by 5.1)

// Google (estimated)
{ id: 'gemini-4-argon',        name: 'Gemini 4 Argon',        inputPerM: 2,    outputPerM: 10   }, // 4/20 from 2026-12-01; cached 0.10
{ id: 'gemini-3.8-flash',      name: 'Gemini 3.8 Flash',      inputPerM: 0.75, outputPerM: 3.75 }, // 1.5/7.5 from 2027-01-01; cached 0.075
{ id: 'gemini-3.5-flash-lite', name: 'Gemini 3.5 Flash-Lite', inputPerM: 0.3,  outputPerM: 2.5  }, // cached 0.03
// keep: gemini-3.1-pro 2/12 (>200k 4/18), gemini-2.5-pro 1.25/10, gemini-2.5-flash 0.3/2.5, gemini-2.5-flash-lite 0.1/0.4
// drop gemini-3.5-flash

// Meta/Groq: keep the two Llama rows labeled "last verified 2026-06-11; Groq no longer publishes a public price", or drop them. Do not change the numbers.
```

Housekeeping: bump PRICING_VERIFIED to 2026-10-17; update PRICING_SOURCES and its "Verified {date}" suffix; update the tests above; add Anthropic and OpenAI deprecation pages to PRICING_SOURCES; run the editor agent over CostCalculator.svelte, CachingSimulator.svelte, FieldGuide.svelte afterward.

Evidence: LiteLLM/OpenRouter downloads in <scratch> ; full Anthropic pricing table at <local> OpenAI and Google pages were read through a summarizing fetch tool; quotes come from its output, not raw HTML.
