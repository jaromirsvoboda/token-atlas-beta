# Pass 11: pricing, model lineup and caching rules (2026-12-08)

Verdict: **MAJOR DRIFT in the lineup, one wrong price.** 14 of 15 rows still carry the published
price, but all three providers have shipped a new top model since 2026-10-18, one table row
(Gemini 4 Argon) is deprecated and has doubled in price, and the live page shows a past date in
the future tense. `PRICING_VERIFIED` is 51 days old (the freshness agent's limit is 30).

Sources were downloaded today as the providers' own markdown pages and read with grep, so every
quote below is literal page text, not a summariser's output. Files are in
`<scratch>/pricing/dl/`. The `curl` wrapper on this host refuses
`-o` downloads and names `/usr/bin/curl` as the logged route; I used that for 19 public GETs.

Source URLs (abbreviations used in the tables):

- **A-P** https://platform.claude.com/docs/en/about-claude/pricing
- **A-M** https://platform.claude.com/docs/en/about-claude/models/overview
- **A-D** https://platform.claude.com/docs/en/about-claude/model-deprecations
- **A-C** https://platform.claude.com/docs/en/build-with-claude/prompt-caching
- **A-T** https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview
- **O-P** https://developers.openai.com/api/docs/pricing
- **O-M** https://developers.openai.com/api/docs/models
- **O-D** https://developers.openai.com/api/docs/deprecations
- **O-C** https://developers.openai.com/api/docs/guides/prompt-caching
- **G-P** https://ai.google.dev/gemini-api/docs/pricing
- **G-M** https://ai.google.dev/gemini-api/docs/models
- **G-D** https://ai.google.dev/gemini-api/docs/deprecations
- **G-C** https://ai.google.dev/gemini-api/docs/caching
- **LL** https://raw.githubusercontent.com/BerriAI/litellm/main/model_prices_and_context_window.json
- **OR** https://openrouter.ai/api/v1/models

## Findings

### P1-1. Gemini 4 Argon: deprecated, price doubled, and the live page contradicts itself

Location: `src/lib/data/pricing.ts:97`, shown in §8 and selectable in the caching simulator.

Current: `inputPerM: 2, outputPerM: 10, cachedInputPerM: 0.1`, note "Google’s flagship.
Introductory rate; rises to $4 / $20 on 2026-12-01."

Problems:

1. The rise date passed a week ago. G-P now lists, under "Gemini 4 Argon", Standard tier: "Input
   price ... $4.00", "Output price (including thinking tokens) ... $20.00", "Context caching price
   ... $0.20". No "through November 30" wording remains.
2. The model is deprecated. G-P and G-D: "Gemini 4 Argon (`gemini-4-argon`) is deprecated.
   Effective December 15, 2026, it will no longer be available to select in Google AI Studio. API
   requests to `gemini-4-argon` will automatically route to Gemini 4 Carbon (`gemini-4-carbon`) at
   Gemini 4 Carbon rates."
3. It is no longer Google's flagship. G-M leads with Gemini 4 Carbon: "Our strongest reasoning
   model, built for complex software engineering, multimodal knowledge work, scientific reasoning,
   and cybersecurity defense."
4. Observed on the live build today (Chromium 1280 px, `http://127.0.0.1:4173/token-atlas/`,
   screenshot `<scratch>/pricing/argon-row-1280.png`): the
   LiteLLM overlay matched 15 of 15 ids and replaced Argon's rate with $4 / $20, so the row
   computes at the new price while its label still reads "rises to $4.00 / $20.00 per 1M tokens on
   2026-12-01" and its tooltip says "Introductory rate". The disclaimer under the table says
   "Prices as of 2026-10-18". With the overlay blocked (offline, CDN filtered) the row computes at
   $2 / $10, half the real price.
5. The caching simulator reads `MODEL_PRICES` directly, never the overlay, so it prices Argon at
   $2 input and $0.10 cached in every case. Both are half the published rate.

Fix: replace the row with Gemini 4 Carbon (patch below). Do not keep Argon as a legacy row: from
2026-12-15 the id is only an alias for Carbon.

### P1-2. Each provider's current top model is missing

A reader choosing a model today would not find these in the table:

| Provider | Missing model | Published rate (in / out / cache read / cache write) | Evidence |
|---|---|---|---|
| Anthropic | Claude Fable 5.2 | $8 / $40 / $0.20 / $10 | A-P: "\| Claude Fable 5.2 \| $8 / MTok \| $10 / MTok \| $16 / MTok \| $0.20 / MTok<sup>1</sup> \| $40 / MTok \|". A-M: "Use Claude Fable 5.2 for demanding reasoning and long-horizon agentic work". A-D: "\| claude-fable-5-2 \| Active \| N/A \| Not sooner than November 9, 2027 \|" |
| OpenAI | GPT-6.2 Astra | $8 / $40 / $0.40 / $10 (long context $16 / $60) | O-P: "\| gpt-6.2-astra \| $8.00 \| $40.00 \| $0.40 \| $10.00 \| $20.00 \| $16.00 \| $60.00 \| $0.80 \| $20.00 \| $40.00 \|". O-M: "use GPT-6.2 Astra, our flagship model for complex reasoning and coding" |
| OpenAI | GPT-6.2 Sol | $2 / $10 / $0.10 / $2.50 (long context $4 / $15) | O-P: "\| gpt-6.2-sol \| $2.00 \| $10.00 \| $0.10 \| $2.50 \| $5.00 \| $4.00 \| $15.00 \| $0.20 \| $5.00 \| $10.00 \|". O-M: "Our go-to model for everyday work" |
| Google | Gemini 4 Carbon | $4 / $20 / $0.20 | G-P, Standard: "Input price ... $4.00", "Output price (including thinking tokens) ... $20.00", "Context caching price ... $0.20 Implicit caching only (explicit caching is not supported)." |
| Google | Gemini 4 Neon | $3 / $15 / $0.15 | G-P, Standard: "$3.00", "$15.00", "$0.15 Implicit caching only". G-M: "Frontier-level intelligence with fast end-to-end task completion" |
| Google | Gemini 4 Hydrogen | $1.50 / $7.50 / $0.075 | G-P, Standard: "$1.50", "$7.50", "$0.075 Implicit caching only". G-M: "Brings cutting-edge intelligence to everyone" |

Column headers for the OpenAI rows, O-P: "Model \| Short context input \| Short context output \|
Short context cached input \| Short context 30m write \| Short context 12h write \| Long context
input \| Long context output \| Long context cached input \| ...". O-P footnote: "Short context:
≤272K input tokens. Long context: >272K input tokens."

Consequences in the current table:

- `pricing.ts:90` calls Fable 5.1 "Anthropic’s top tier". That is now Fable 5.2, which is also
  cheaper ($8 / $40 against $10 / $50). Fable 5.1 is still Active (A-D: "Not sooner than September
  1, 2027") but superseded.
- `pricing.ts:71-72`: GPT-6 Astra and GPT-6.1 Sol are still sold at the listed prices and are not
  on the deprecation list, but OpenAI's model page now leads with the 6.2 pair. GPT-6.2 Astra
  costs less than GPT-6 Astra.
- LiteLLM and OpenRouter both carry all six new models at the prices above.

Fix: patch below. I propose swapping Fable 5.1 for 5.2, GPT-6 Astra and GPT-6.1 Sol for the 6.2
pair, and Argon for Carbon, plus Neon and Hydrogen as new rows (17 rows total). If the parent wants
to hold the table at 15 rows, the minimal variant is the three swaps without Neon and Hydrogen;
both variants are correct.

### P1-3. `PRICING_VERIFIED` and the sources line

`pricing.ts:57` and `:63` say 2026-10-18. After the patch, set both to **2026-12-08**. The guard in
`pricing.test.ts:12-13` hardcodes the old date and must change with it.

### P2-1. GPT-3.5 Turbo is shut down, the note still reads as a schedule

`pricing.ts:86`: "OpenAI’s API shutdown date is 2026-10-23; last listed rate shown."

O-D now lists it under "Past deprecations": "\| **Oct 23, 2026** \| `gpt-3.5-turbo-0125`,
`gpt-3.5-turbo`, `gpt-3.5-turbo-completions` \| `gpt-5.6-terra` \| Apr 22, 2026 \|". O-P has no
`gpt-3.5` row any more (0 matches). The $0.50 / $1.50 figure cannot be re-verified against OpenAI;
LiteLLM still carries 0.5 / 1.5 with `deprecation_date: "2026-10-23"`.

Fix: "OpenAI shut it down on 2026-10-23; the last listed rate is shown." Keeping the row as the
cl100k exhibit is fine, it is already `legacy: true`.

### P2-2. Adding Gemini rows without aliases silently turns the live overlay off

`CostCalculator.svelte:63` applies the overlay only when every table id resolved
(`refreshedModelIds(p).length === MODEL_PRICES.length`). LiteLLM has no bare `gemini-4-carbon`,
`gemini-4-neon` or `gemini-4-hydrogen` key, only `gemini/gemini-4-carbon` and so on (checked with
`<scratch>/pricing/scripts/overlay.mjs`). Each new Gemini 4 row
therefore needs an entry in `LITELLM_ALIASES` (patch below), or the overlay never applies and
nothing tells the reader. `claude-fable-5-2`, `gpt-6.2-astra` and `gpt-6.2-sol` exist verbatim.

### P2-3. Dated price changes are not evaluated against today's date

`CostCalculator.svelte:138` prints "rises to X on <date>" whenever `priceChange` exists, and the
snapshot price is used whatever the date. That is how P1-1 item 4 happened, and it will happen
again on 2027-01-01 for Gemini 3.8 Flash (G-P: "$0.75 through December 31, 2026. $1.50 starting
January 1, 2027." / "$3.75 through December 31, 2026. $7.50 starting January 1, 2027." / caching
"$0.075 through December 31, 2026. $0.15 starting January 1, 2027."), 24 days after publication.

Fix (small, in the patch below): compare `priceChange.from` with today's date; once it has passed,
price the row at the risen rate and drop the "rises to" label. `priceChange` has no cached-rate
field, so the caching simulator's 3.8 Flash read price ($0.075) will still be stale from
2027-01-01; either add `cachedInputPerM` to `priceChange` or re-verify before that date.

### P2-4. Caching prose and code name models that the patch removes

These follow from P1-1 and P1-2 and must change in the same commit:

- `src/lib/cost.ts:23`: the 512-token regex names `Fable 5\.1`. A-C: "512 tokens for Claude Fable
  5.2, Claude Mythos 5.2, Claude Fable 5.1, Claude Mythos 5.1, Claude Opus 5.5, Claude Opus 5,
  Claude Sonnet 5.5, Claude Fable 5, Claude Mythos 5, and Claude Haiku 5.5". Without the change a
  Fable 5.2 row falls through to 1,024.
- `src/lib/cost.ts:24-26`: the 4,096 regex names `Gemini 4 Argon`. G-C lists 4,096 for Gemini 4
  Neon, Carbon, Hydrogen and Argon, and for 3.8 Flash. Without the change the Carbon row reads
  "Google lists no caching minimum for this model", which is false.
- `src/lib/CachingSimulator.svelte:38`: "Fable 5.1 at 0.025 times", "Fable 5.1, Opus 5.5, Sonnet
  5.5 and Haiku 5.5 have a 512-token minimum", "Gemini 4 Argon supports implicit caching only; it
  and 3.8 Flash have a 4,096-token minimum."
- Tests that hardcode the removed ids: `pricing.test.ts:32,35,39`, `livePricing.test.ts:20,38-39`,
  `cost.test.ts:75,81-84`, `CostCalculator.test.ts:61-62,103-107`.
- `research/editorial/claims-ledger.md`: the rows for these prices and caching rules need new
  quotes (the ones above can be pasted).

### P3-1. OpenAI's 12-hour cache write is not mentioned

`CachingSimulator.svelte:38` says GPT-5.6 and later "charge 1.25 times the input price for cache
writes. Eligible prefixes remain for 30 minutes." True for the default. O-C adds: "In the Responses
API, you can choose a 12-hour minimum lifetime at a write rate of 2.5× ordinary input." The
Anthropic sentence in the same paragraph does mention its one-hour option, so the two providers are
treated unevenly. Optional addition after "30 minutes.": "A 12-hour lifetime is available at 2.5
times the input price."

### P3-2. Two notes will go stale soon after publication

- `pricing.ts:76` GPT-4o: "scheduled to shut down on 2027-01-14". Still correct today (O-D: "\|
  **Jan 14, 2027** \| GPT-4o (`gpt-4o-2024-08-06`, `gpt-4o-2024-11-20`) \| `gpt-6-luna` \| Oct 14,
  2026 \|"). The caching simulator names GPT-4o as "a legacy row" with half-price reads; after
  2027-01-14 that needs the past tense.
- Gemini 3.8 Flash on 2027-01-01, see P2-3.

### P3-3. Stale housekeeping text

- `livePricing.ts:26-27`: "verified 2026-10-18 for all 15 table models" needs the new date and
  count.
- `.claude/agents/pricing-freshness.md` lists `openai.com/api/pricing`, `platform.openai.com/docs/deprecations`
  and `docs.claude.com/...` as sources, and Groq, which the table dropped in pass 10. The URLs in
  `PRICING_SOURCES` are the ones that serve markdown today (append `.md`, or `.md.txt` for Google).

## Every row: verdict and evidence

Prices are USD per 1M tokens, Standard tier. "LL/OR agree" means today's LiteLLM map and OpenRouter
list carry the same input / output rate.

| Row (`pricing.ts`) | File | Published today | Verdict | Quote |
|---|---|---|---|---|
| gpt-6-astra | 10 / 50, read 1, write 12.5, long 20 / 75 | same | Price correct. **Superseded** by GPT-6.2 Astra; not deprecated. Replace. | O-P: "\| gpt-6-astra \| $10.00 \| $50.00 \| $1.00 \| $12.50 \| $25.00 \| $20.00 \| $75.00 \| $2.00 \| $25.00 \| $50.00 \|" |
| gpt-6.1-sol | 2 / 10, read 0.1, write 2.5, long 4 / 15 | same | Price correct. **Superseded** by GPT-6.2 Sol (identical rates); not deprecated. Replace. | O-P: "\| gpt-6.1-sol \| $2.00 \| $10.00 \| $0.10 \| $2.50 \| $5.00 \| $4.00 \| $15.00 \| $0.20 \| $5.00 \| $10.00 \|" |
| gpt-6-luna | 0.1 / 0.5, read 0.01, write 0.125, long 0.20 / 0.75 | same | OK, current. | O-P: "\| gpt-6-luna \| $0.10 \| $0.50 \| $0.01 \| $0.125 \| $0.25 \| $0.20 \| $0.75 \| $0.02 \| $0.25 \| $0.50 \|". O-M: "GPT-6 Luna for cost-sensitive, high-vo[lume]" |
| gpt-5.5 | 5 / 30, read 0.5, long 10 / 45 | same | OK. Not on the deprecation list (only `gpt-5.5-cyber-preview` is). | O-P: "\| gpt-5.5 (<272K context length) \| $5.00 \| $30.00 \| $0.50 \| - \| - \| $10.00 \| $45.00 \| $1.00 \| - \| - \|" |
| gpt-5.4-mini | 0.75 / 4.5, read 0.075 | same | OK. Not on the deprecation list. | O-P: "\| gpt-5.4-mini \| $0.75 \| $4.50 \| $0.075 \|" |
| gpt-4o (legacy) | 2.5 / 10, read 1.25, shutdown 2027-01-14 | same | OK today, see P3-2. | O-P: "\| gpt-4o \| $2.50 \| $10.00 \| $1.25 \|"; O-D row quoted in P3-2 |
| gpt-3.5-turbo (legacy) | 0.5 / 1.5 | no longer listed | **Note tense wrong** (P2-1). Price unverifiable at OpenAI. | O-D row quoted in P2-1 |
| claude-fable-5-1 | 10 / 50, read 0.25, write 12.5 | same | Price correct. **"Top tier" is false**; superseded by Fable 5.2. Replace. | A-P: "\| Claude Fable 5.1 \| $10 / MTok \| $12.50 / MTok \| $20 / MTok \| $0.25 / MTok<sup>1</sup> \| $50 / MTok \|" |
| claude-opus-5-5 | 4 / 20, read 0.2, write 5 | same | OK. "Recommended default" still holds, and Opus 4.8 is still $5 / $25. | A-P: "\| Claude Opus 5.5 \| $4 / MTok \| $5 / MTok \| $8 / MTok \| $0.20 / MTok<sup>2</sup> \| $20 / MTok \|". A-M: "If you’re unsure which model to use, start with Claude Opus 5.5 for most workloads." A-P: "\| Claude Opus 4.8 \| $5 / MTok \| $6.25 / MTok \| $10 / MTok \| $0.50 / MTok \| $25 / MTok \|" |
| claude-sonnet-5-5 | 2 / 10, read 0.1, write 2.5 | same | OK. | A-P: "\| Claude Sonnet 5.5 \| $2 / MTok \| $2.50 / MTok \| $4 / MTok \| $0.10 / MTok<sup>2</sup> \| $10 / MTok \|" |
| claude-haiku-5-5 | 0.1 / 0.5, read 0.01, write 0.125; over 100K 0.50 / 2.50 | same | OK. | A-P: "\| Claude Haiku 5.5 (for prompts up to 100,000 tokens) \| $0.10 / MTok \| $0.125 / MTok \| $0.20 / MTok \| $0.01 / MTok \| $0.50 / MTok \|" and "\| Claude Haiku 5.5 (for prompts over 100,000 tokens) \| $0.50 / MTok \| $0.625 / MTok \| $1 / MTok \| $0.05 / MTok \| $2.50 / MTok \|" |
| claude-sonnet-4-6 (legacy) | 3 / 15, read 0.3, write 3.75 | same | OK. Still Active (A-D: "Not sooner than February 17, 2027"). Still the previous tokenizer. | A-P: "\| Claude Sonnet 4.6 \| $3 / MTok \| $3.75 / MTok \| $6 / MTok \| $0.30 / MTok \| $15 / MTok \|"; "Claude Sonnet 4.6 and earlier models use the previous tokenizer." |
| gemini-4-argon | 2 / 10, read 0.1, "rises 2026-12-01" | 4 / 20, read 0.20; deprecated | **WRONG.** P1-1. Replace with Carbon. | quotes in P1-1 |
| gemini-3.8-flash | 0.75 / 3.75, read 0.075, rises to 1.50 / 7.50 on 2027-01-01 | same | OK today, see P2-3. No shutdown date (G-D: "`gemini-3.8-flash` ... September 2, 2026 ... No shutdown date announced"). | quotes in P2-3 |
| gemini-3.5-flash-lite | 0.3 / 2.5, read 0.03 | same | OK. No shutdown date (G-D: "`gemini-3.5-flash-lite` ... July 21, 2026 ... No shutdown date announced"). | G-P: "$0.30 (text / image / video / audio)", "$2.50", "$0.03 $1.00 / 1,000,000 tokens per hour (storage price)" |

The table has no context-window column, so there was nothing to check there beyond the notes'
thresholds (272K for OpenAI, 100K for Haiku 5.5), which match. The request ledger's window choices
(128K, 200K, 1M) are generic and still plausible: A-M lists "1M tokens" for all current Claude
models.

## Caching rules

| Rule in the page | Where | Today's source | Verdict |
|---|---|---|---|
| Anthropic 5-minute write = 1.25x input, one-hour write = 2x | CachingSimulator:38, `cacheWritePerM` | A-P: "\| 5-minute cache write \| 1.25x base input price \|", "\| 1-hour cache write \| 2x base input price \|" | OK |
| Anthropic default lifetime 5 minutes, refreshed on use | CachingSimulator:38 | A-C: "By default, the cache has a 5-minute lifetime. The cache is refreshed for no additional cost each time the cached content is used." | OK |
| Anthropic reads 0.1x, except Opus 5.5 and Sonnet 5.5 at 0.05x and Fable 5.1 at 0.025x | CachingSimulator:38 | A-P: "Cache hits and refreshes on Claude Fable 5.2, Claude Mythos 5.2, Claude Fable 5.1, and Claude Mythos 5.1 are priced at 0.025x the base input price." / "Cache hits and refreshes on Claude Opus 5.5 and Claude Sonnet 5.5 are priced at 0.05x the base input price." / "All other models use the standard 0.1x multiplier." | True, but should name Fable 5.2 once the row changes (P2-4) |
| 512-token minimum for Fable 5.1, Opus 5.5, Sonnet 5.5, Haiku 5.5; 1,024 for Sonnet 4.6 | cost.ts:23, CachingSimulator:38 | A-C quote in P2-4; "1,024 tokens for Claude Opus 4.8, Claude Sonnet 5, Claude Sonnet 4.6, ..." | True; add Fable 5.2 (P2-4) |
| "as little as 2.5% on Anthropic’s top tier" | FieldGuide:28 | Fable 5.2: $0.20 on $8 = 0.025x | OK, holds for 5.2 |
| OpenAI GPT-5.6 and later: 1,024 minimum, 1.25x write, 30 minutes | CachingSimulator:38 | O-C: "The minimum cacheable prompt length is 1,024 tokens for GPT-5.6 and later and varies by request settings for earlier models." / "For GPT-5.6 and later, cache writes cost 1.25× the standard, uncached input-token rate for the default 30-minute lifetime." | OK (P3-1 for the 12-hour option) |
| Earlier OpenAI models: no write charge; GPT-5.5 around 30 minutes, up to 24 hours; others 5 to 10 minutes in memory or up to 24 hours | CachingSimulator:38 | O-C table: "No additional cache-write charge"; "Typically around 30 minutes, up to 24 hours"; "Typically 5 to 10 minutes inactive for `in_memory`, or up to 24 hours for `24h`" | OK |
| GPT-4o reads cached input at half price | CachingSimulator:38 | O-P: $1.25 on $2.50 | OK |
| OpenAI read rates on the new rows | (row data) | O-C: "Subsequent reads cost 0.1× the ordinary input rate on most of these models and 0.05× on GPT-6.2 Astra, GPT-6.2 Sol, GPT-6.1 Sol, and GPT-6.1 Terra" | Matches the proposed rows (0.40 on 8, 0.10 on 2) |
| Gemini 4 Argon implicit caching only; it and 3.8 Flash 4,096 minimum; none listed for 3.5 Flash-Lite | cost.ts:24-26, CachingSimulator:38 | G-C: "all Gemini 4 models support implicit caching only"; table rows "\| Gemini 4 Carbon (`gemini-4-carbon`) \| 4,096 \| 95% (all tiers) \| None \|", same for Neon, Hydrogen, Argon; "\| Gemini 3.8 Flash (`gemini-3.8-flash`) \| 4,096 \| 90% (all tiers) \| None \|". No Flash-Lite row on either the Interactions or the GenerateContent version of the page. | Rules hold; model names must change (P2-4) |
| Explicit Gemini caches bill hourly storage, listed for 3.8 Flash and 3.5 Flash-Lite | CachingSimulator:38 | G-P: 3.8 Flash "$0.50 / 1,000,000 tokens per hour (storage price) through December 31, 2026."; Flash-Lite "$1.00 / 1,000,000 tokens per hour (storage price)" | OK |
| Tool-use system prompt: 286 on Opus 5.5, Sonnet 5.5, Haiku 5.5 (auto/none); up to 589 on Sonnet 4.6 | RequestLedger:36-41, :84 | A-T: "\| Claude Opus 5.5 \| 286 tokens \|  \|", "\| Claude Sonnet 5.5 \| 286 tokens \|  \|", "\| Claude Sonnet 4.6 \| 497 tokens \| 589 tokens \|", "\| Claude Haiku 5.5 \| 286 tokens \| 406 tokens \|" | OK. The table has no Fable row, so a Fable 5.2 row correctly shows zero under the existing "Models without a published figure show zero" sentence. |

## The live overlay against today's LiteLLM map

Script: `<scratch>/pricing/scripts/overlay.mjs` (reimplements the
alias lookup and per-1M conversion of `parseLiteLlm`), run against the map downloaded today.

- All 15 current ids resolve. No zero, missing or out-of-range price, so the all-or-nothing gate
  passes and the overlay is live for every reader with network access (confirmed in the browser:
  "15 of 15 models matched").
- 14 ids return exactly the snapshot's input / output rate.
- `gemini-4-argon` (alias `gemini/gemini-4-argon`) returns 4 / 20 against the snapshot's 2 / 10,
  with `deprecation_date: "2026-12-15"`. This is the P1-1 contradiction.
- `claude-haiku-5-5` base fields are the up-to-100K rate (0.1 / 0.5), matching the row.
  `gpt-5.5` and the GPT-6 rows have `*_above_272k_tokens` fields that the parser ignores, which is
  consistent with the rows' "short-context rate" notes.
- The overlay refreshes input and output only. Cache read and write rates always come from the
  snapshot, in both §8 and the simulator.
- Candidate ids: `claude-fable-5-2` 8 / 40, `gpt-6.2-astra` 8 / 40, `gpt-6.2-sol` 2 / 10 exist
  verbatim. `gemini-4-carbon`, `gemini-4-neon`, `gemini-4-hydrogen` exist only with the `gemini/`
  prefix (4 / 20, 3 / 15, 1.5 / 7.5). See P2-2.
- OpenRouter agrees on every candidate: `anthropic/claude-fable-5.2` 8 / 40, `openai/gpt-6.2-astra`
  8 / 40, `openai/gpt-6.2-sol` 2 / 10, `google/gemini-4-carbon` 4 / 20, `google/gemini-4-neon`
  3 / 15, `google/gemini-4-hydrogen` 1.5 / 7.5, `google/gemini-4-argon` 4 / 20.

## The estimates (o200k proxies)

- **Claude, about 30% more tokens since 4.7:** unchanged. A-P today: "Claude 4.7 and later models
  and Claude Mythos Preview use a newer tokenizer that contributes to their improved performance on
  a wide range of tasks. This tokenizer produces approximately 30% more tokens for the same text.
  The exact increase depends on the content and workload shape. Claude Sonnet 4.6 and earlier
  models use the previous tokenizer." The wording in `pricing.ts:12-14`, the Opus 5.5 and Sonnet
  4.6 notes, `CostCalculator.svelte:184-185`, `FieldGuide.svelte:43` and `RequestLedger.svelte:87`
  matches it. Fable 5.2 is covered by "4.7 and later".
- **GPT-6 tokenizer unpublished:** unchanged. `tiktoken/model.py` on `main` today maps the prefix
  `"gpt-5": "o200k_base"` and has no `gpt-6` entry. That also covers the proposed 6.2 rows. I did
  not find, and did not search beyond tiktoken for, an OpenAI statement about the GPT-6 tokenizer.
- **Gemini offline counter covers none of the priced rows:** still true with the new rows.
  `google/genai/_local_tokenizer_loader.py` on `main` lists `gemini-2.0-*`, `gemini-2.5-*`,
  `gemini-3-pro-preview`, `gemini-3-flash-preview`, `gemini-3.5-flash`, `gemini-3.1-flash-lite` and
  `gemini-3.1-pro-preview`; no Gemini 4, 3.8 Flash or 3.5 Flash-Lite id.
- Not checked: whether `tokenizerLabel: 'SentencePiece'` is still an accurate description of the
  Gemini 4 tokenizer. I found no Google statement either way on the pages I read.

## Prose references checked and found fine

`App.svelte:102` and the labels in `MultilingualTax.svelte:22-24` name tokenizer generations
(GPT-2, GPT-4, GPT-4o, Llama 3), not current products, and need no change. `FieldGuide.svelte:8`
("GPT-4o and the GPT-5 family ... open lookup table") and `:38` are tokenizer statements that still
hold. `FrontierTimeline.svelte` carries no prices or current-model claims. No prose line outside
`pricing.ts` and `CachingSimulator.svelte:38` names Fable 5.1, Argon, GPT-6 Astra or GPT-6.1 Sol.
No Llama price remains anywhere.

## Proposed patch

Unified-diff text against `582328a`. Not applied; I did not run the tests against it.

```diff
--- a/src/lib/data/pricing.ts
+++ b/src/lib/data/pricing.ts
@@ -54,13 +54,13 @@
   note?: string
 }
 
-export const PRICING_VERIFIED = '2026-10-18'
+export const PRICING_VERIFIED = '2026-12-08'
 
 export const PRICING_DISCLAIMER =
   `Prices as of ${PRICING_VERIFIED}, in USD per 1M tokens (standard tier). Providers change rates and retire models frequently; check each provider's pricing page for current numbers.`
 
 export const PRICING_SOURCES =
-  'OpenAI (developers.openai.com/api/docs/pricing, deprecations page, tiktoken model.py), Anthropic (platform.claude.com/docs/en/about-claude/pricing, models overview), Google (ai.google.dev/gemini-api/docs/pricing, deprecations page); cross-checked against the LiteLLM cost map and the OpenRouter models API. Verified 2026-10-18.'
+  'OpenAI (developers.openai.com/api/docs/pricing, deprecations page, tiktoken model.py), Anthropic (platform.claude.com/docs/en/about-claude/pricing, models overview), Google (ai.google.dev/gemini-api/docs/pricing, deprecations page); cross-checked against the LiteLLM cost map and the OpenRouter models API. Verified 2026-12-08.'
 
 // Grouped by provider; within a provider, flagship first then cheaper/older
 // tiers. `tokenizerLabel` is the model's REAL tokenizer: the count column
@@ -68,8 +68,8 @@
 // (GPT-3.5's cl100k_base, Claude Sonnet 4.6's pre-4.7 tokenizer).
 export const MODEL_PRICES: readonly ModelPrice[] = [
   // OpenAI: GPT-5 family and GPT-4o exact (o200k_base), GPT-6 estimated
-  { id: 'gpt-6-astra', name: 'GPT-6 Astra', provider: 'OpenAI', encoding: 'o200k', tokenizerLabel: 'unpublished', inputPerM: 10, outputPerM: 50, cachedInputPerM: 1, cacheWritePerM: 12.5, estimated: true, note: 'OpenAI has not published GPT-6’s tokenizer; this row assumes o200k. Short-context (≤272K) rate; longer prompts cost $20 / $75.' },
-  { id: 'gpt-6.1-sol', name: 'GPT-6.1 Sol', provider: 'OpenAI', encoding: 'o200k', tokenizerLabel: 'unpublished', inputPerM: 2, outputPerM: 10, cachedInputPerM: 0.1, cacheWritePerM: 2.5, estimated: true, note: 'OpenAI has not published GPT-6’s tokenizer; this row assumes o200k. Short-context (≤272K) rate; longer prompts cost $4 / $15.' },
+  { id: 'gpt-6.2-astra', name: 'GPT-6.2 Astra', provider: 'OpenAI', encoding: 'o200k', tokenizerLabel: 'unpublished', inputPerM: 8, outputPerM: 40, cachedInputPerM: 0.4, cacheWritePerM: 10, estimated: true, note: 'OpenAI has not published GPT-6’s tokenizer; this row assumes o200k. Short-context (≤272K) rate; longer prompts cost $16 / $60.' },
+  { id: 'gpt-6.2-sol', name: 'GPT-6.2 Sol', provider: 'OpenAI', encoding: 'o200k', tokenizerLabel: 'unpublished', inputPerM: 2, outputPerM: 10, cachedInputPerM: 0.1, cacheWritePerM: 2.5, estimated: true, note: 'OpenAI has not published GPT-6’s tokenizer; this row assumes o200k. Short-context (≤272K) rate; longer prompts cost $4 / $15.' },
   { id: 'gpt-6-luna', name: 'GPT-6 Luna', provider: 'OpenAI', encoding: 'o200k', tokenizerLabel: 'unpublished', inputPerM: 0.1, outputPerM: 0.5, cachedInputPerM: 0.01, cacheWritePerM: 0.125, estimated: true, note: 'OpenAI has not published GPT-6’s tokenizer; this row assumes o200k. Short-context (≤272K) rate; longer prompts cost $0.20 / $0.75.' },
   { id: 'gpt-5.5', name: 'GPT-5.5', provider: 'OpenAI', encoding: 'o200k', tokenizerLabel: 'o200k_base', inputPerM: 5, outputPerM: 30, cachedInputPerM: 0.5, note: 'Short-context (≤272K) rate; longer prompts cost $10 / $45.' },
   { id: 'gpt-5.4-mini', name: 'GPT-5.4 mini', provider: 'OpenAI', encoding: 'o200k', tokenizerLabel: 'o200k_base', inputPerM: 0.75, outputPerM: 4.5, cachedInputPerM: 0.075 },
@@ -83,18 +83,20 @@
     inputPerM: 0.5,
     outputPerM: 1.5,
     legacy: true,
-    note: 'Older GPT generation: its cl100k tokenizer splits non-English text into many more tokens than o200k. OpenAI’s API shutdown date is 2026-10-23; last listed rate shown.',
+    note: 'Older GPT generation: its cl100k tokenizer splits non-English text into many more tokens than o200k. OpenAI shut it down on 2026-10-23; the last listed rate is shown.',
   },
 
   // Anthropic: ESTIMATED (no published tokenizer; o200k proxy)
-  { id: 'claude-fable-5-1', name: 'Claude Fable 5.1', provider: 'Anthropic', encoding: 'o200k', tokenizerLabel: 'proprietary', inputPerM: 10, outputPerM: 50, cachedInputPerM: 0.25, cacheWritePerM: 12.5, estimated: true, note: 'Anthropic’s top tier. Cache reads cost 2.5% of the input rate.' },
+  { id: 'claude-fable-5-2', name: 'Claude Fable 5.2', provider: 'Anthropic', encoding: 'o200k', tokenizerLabel: 'proprietary', inputPerM: 8, outputPerM: 40, cachedInputPerM: 0.2, cacheWritePerM: 10, estimated: true, note: 'Anthropic’s top tier. Cache reads cost 2.5% of the input rate.' },
   { id: 'claude-opus-5-5', name: 'Claude Opus 5.5', provider: 'Anthropic', encoding: 'o200k', tokenizerLabel: 'proprietary', inputPerM: 4, outputPerM: 20, cachedInputPerM: 0.2, cacheWritePerM: 5, estimated: true, note: 'Anthropic’s recommended default. Cheaper per token than Opus 4.8 ($5 / $25), though its tokenizer (Claude 4.7 and later) produces about 30% more tokens for the same text than pre-4.7 Claude models.' },
   { id: 'claude-sonnet-5-5', name: 'Claude Sonnet 5.5', provider: 'Anthropic', encoding: 'o200k', tokenizerLabel: 'proprietary', inputPerM: 2, outputPerM: 10, cachedInputPerM: 0.1, cacheWritePerM: 2.5, estimated: true },
   { id: 'claude-haiku-5-5', name: 'Claude Haiku 5.5', provider: 'Anthropic', encoding: 'o200k', tokenizerLabel: 'proprietary', inputPerM: 0.1, outputPerM: 0.5, cachedInputPerM: 0.01, cacheWritePerM: 0.125, estimated: true, note: 'Rate for prompts up to 100K tokens; longer prompts cost $0.50 / $2.50.' },
   { id: 'claude-sonnet-4-6', name: 'Claude Sonnet 4.6', provider: 'Anthropic', encoding: 'o200k', tokenizerLabel: 'proprietary', inputPerM: 3, outputPerM: 15, cachedInputPerM: 0.3, cacheWritePerM: 3.75, estimated: true, legacy: true, note: 'The last Claude generation on the previous tokenizer; Claude 4.7 and later produce about 30% more tokens for the same text.' },
 
   // Google: ESTIMATED (Gemma tokenizers not shipped here; o200k proxy)
-  { id: 'gemini-4-argon', name: 'Gemini 4 Argon', provider: 'Google', encoding: 'o200k', tokenizerLabel: 'SentencePiece', inputPerM: 2, outputPerM: 10, cachedInputPerM: 0.1, priceChange: { from: '2026-12-01', inputPerM: 4, outputPerM: 20 }, estimated: true, note: 'Google’s flagship. Introductory rate; rises to $4 / $20 on 2026-12-01.' },
+  { id: 'gemini-4-carbon', name: 'Gemini 4 Carbon', provider: 'Google', encoding: 'o200k', tokenizerLabel: 'SentencePiece', inputPerM: 4, outputPerM: 20, cachedInputPerM: 0.2, estimated: true, note: 'Google’s strongest Gemini 4 model. Cache reads cost 5% of the input rate.' },
+  { id: 'gemini-4-neon', name: 'Gemini 4 Neon', provider: 'Google', encoding: 'o200k', tokenizerLabel: 'SentencePiece', inputPerM: 3, outputPerM: 15, cachedInputPerM: 0.15, estimated: true },
+  { id: 'gemini-4-hydrogen', name: 'Gemini 4 Hydrogen', provider: 'Google', encoding: 'o200k', tokenizerLabel: 'SentencePiece', inputPerM: 1.5, outputPerM: 7.5, cachedInputPerM: 0.075, estimated: true },
   { id: 'gemini-3.8-flash', name: 'Gemini 3.8 Flash', provider: 'Google', encoding: 'o200k', tokenizerLabel: 'SentencePiece', inputPerM: 0.75, outputPerM: 3.75, cachedInputPerM: 0.075, priceChange: { from: '2027-01-01', inputPerM: 1.5, outputPerM: 7.5 }, estimated: true, note: 'Introductory rate; rises to $1.50 / $7.50 on 2027-01-01.' },
   { id: 'gemini-3.5-flash-lite', name: 'Gemini 3.5 Flash-Lite', provider: 'Google', encoding: 'o200k', tokenizerLabel: 'SentencePiece', inputPerM: 0.3, outputPerM: 2.5, cachedInputPerM: 0.03, estimated: true },
 ]
--- a/src/lib/data/livePricing.ts
+++ b/src/lib/data/livePricing.ts
@@ -24,9 +24,11 @@
 export const MAX_PRICE_BYTES = 8_000_000
 
 /** Our model id → LiteLLM key, where they differ. Every other id matches a
- *  LiteLLM key verbatim (verified 2026-10-18 for all 15 table models). */
+ *  LiteLLM key verbatim (verified 2026-12-08 for all 17 table models). */
 export const LITELLM_ALIASES: Record<string, string> = {
-  'gemini-4-argon': 'gemini/gemini-4-argon',
+  'gemini-4-carbon': 'gemini/gemini-4-carbon',
+  'gemini-4-neon': 'gemini/gemini-4-neon',
+  'gemini-4-hydrogen': 'gemini/gemini-4-hydrogen',
 }
 
 function perM(perToken: unknown): number | null {
--- a/src/lib/cost.ts
+++ b/src/lib/cost.ts
@@ -20,10 +20,10 @@
 }
 
 export function minimumCacheTokens(model: ModelPrice): number {
-  if (model.provider === 'Anthropic' && /Fable 5\.1|Opus 5\.5|Sonnet 5\.5|Haiku 5\.5/.test(model.name)) return 512
-  // Gemini context caching page (2026-10-13): 4,096 for Gemini 4 Argon and
-  // 3.8 Flash; none listed for 3.5 Flash-Lite.
-  if (model.provider === 'Google') return /Gemini 4 Argon|Gemini 3\.8 Flash/.test(model.name) ? 4096 : 0
+  if (model.provider === 'Anthropic' && /Fable 5\.[12]|Opus 5\.5|Sonnet 5\.5|Haiku 5\.5/.test(model.name)) return 512
+  // Gemini context caching page (2026-12-08): 4,096 for every Gemini 4 model
+  // and 3.8 Flash; none listed for 3.5 Flash-Lite.
+  if (model.provider === 'Google') return /Gemini 4 |Gemini 3\.8 Flash/.test(model.name) ? 4096 : 0
   return 1024
 }
```

`src/lib/CachingSimulator.svelte:38`, three replacements inside the one long paragraph:

| Current | Replacement |
|---|---|
| `except Opus 5.5 and Sonnet 5.5 at 0.05 times and Fable 5.1 at 0.025 times.` | `except Opus 5.5 and Sonnet 5.5 at 0.05 times and Fable 5.2 at 0.025 times.` |
| `Fable 5.1, Opus 5.5, Sonnet 5.5 and Haiku 5.5 have a 512-token minimum.` | `Fable 5.2, Opus 5.5, Sonnet 5.5 and Haiku 5.5 have a 512-token minimum.` |
| `Gemini 4 Argon supports implicit caching only; it and 3.8 Flash have a 4,096-token minimum.` | `The Gemini 4 models support implicit caching only; they and 3.8 Flash have a 4,096-token minimum.` |

`src/lib/CostCalculator.svelte`, for P2-3 (sketch, untested; `today` is the viewer's local date):

```diff
@@ script
+  const today = new Date().toLocaleDateString('sv') // YYYY-MM-DD
+  const risen = (m: ModelPrice) => !!m.priceChange && m.priceChange.from <= today
@@ estimates effect
-      const priced = overlay?.[m.id] ? { ...m, ...overlay[m.id] } : m
+      const base = risen(m) ? { ...m, inputPerM: m.priceChange!.inputPerM, outputPerM: m.priceChange!.outputPerM } : m
+      const priced = overlay?.[m.id] ? { ...base, ...overlay[m.id] } : base
@@ row
-              {#if m.priceChange}<small class="price-change">rises to ...
+              {#if m.priceChange && !risen(m)}<small class="price-change">rises to ...
```

Tests to update with the patch: `pricing.test.ts` (date; ids `gpt-6-astra`, `claude-fable-5-1`,
`gemini-4-argon`), `livePricing.test.ts` (Argon fixture and its 2 / 10 expectation),
`cost.test.ts:75-84` (Fable 5.1 and Argon lookups), `CostCalculator.test.ts:61-62,103-107` (the
"rises to" assertion should move to `row-gemini-3.8-flash` with "$1.50 / $7.50 per 1M tokens on
2027-01-01"; the `gpt-6-astra` test ids become `gpt-6.2-astra`).

## What should be removed

- `gemini-4-argon` (deprecated, alias for Carbon from 2026-12-15).
- `claude-fable-5-1`, `gpt-6-astra`, `gpt-6.1-sol` (active but superseded; keeping them beside
  their successors would add rows without adding a tokenizer generation or a price point).
- The `'gemini-4-argon'` alias in `livePricing.ts`.
- Nothing else. `gpt-3.5-turbo`, `gpt-4o` and `claude-sonnet-4-6` are deliberate legacy exhibits and
  are labelled as such.

## Not verified

- The GPT-3.5 Turbo rate (no longer on OpenAI's page; LiteLLM only).
- Batch, Flex, Priority and regional rates: the table states "standard tier" and I checked only
  that.
- Whether a newer Gemini Flash-Lite or a "3.6 Flash" should replace a current Google row: both
  current Flash rows are undeprecated, so I left them.
- The proposed patch has not been applied or run through `npm run check` / `vitest`.

## Verdict

1. One row is wrong today (Gemini 4 Argon: half the real price offline, a past "rises to" date
   online, deprecated, rerouted to Carbon on 2026-12-15); the other 14 prices match the providers.
2. The lineup is a generation behind at the top of all three providers: Claude Fable 5.2, GPT-6.2
   Astra and Sol, and the Gemini 4 Carbon, Neon and Hydrogen trio are missing.
3. Caching multipliers, minimums and lifetimes all still match the providers' pages; only the model
   names in `cost.ts` and the simulator paragraph need to follow the row changes.
4. The live overlay resolves 15 of 15 ids today; new Gemini 4 rows need `gemini/` aliases or the
   overlay switches itself off without notice.
5. Do not publish before applying the patch and setting `PRICING_VERIFIED` to 2026-12-08; re-check
   on or before 2027-01-01 (Gemini 3.8 Flash rise) and 2027-01-14 (GPT-4o shutdown).
