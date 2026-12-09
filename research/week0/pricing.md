# API Pricing Data — Cost Calculator (§7)

**Gathered: 2026-05-20** by research agent.
**Assistant knowledge cutoff: January 2026** — so any figure NOT confirmed by a live page fetch is flagged **"FROM MEMORY — re-verify"** below. Prefer live WebFetch of the official pricing pages over recalled numbers at every refresh.

> **VOLATILITY CAVEAT (read before shipping):** API token prices change frequently and models get deprecated. The OpenAI legacy lineup (GPT-4, GPT-4 Turbo, GPT-3.5-turbo) is actively being retired through 2026 — see notes below. **RE-CHECK EVERY FIGURE AGAINST THE PROVIDER PAGE AT LAUNCH**, and again on any subsequent redeploy. Bake the "verified-on" date into the UI (see disclaimer text at the bottom).

---

## How to read this / fetch reliability

- **OpenAI:** `platform.openai.com/pricing` and `openai.com/api/pricing` both returned **HTTP 403** to the fetcher and could not be read directly. The current official page (`developers.openai.com/api/docs/pricing`, fetched live) now lists **only the GPT-5.x family** — GPT-4o and all older models have been pushed off the headline page. GPT-4o / GPT-4o-mini figures below were therefore confirmed live from **two independent pricing trackers** (pricepertoken.com dated 2026-05-13, and a March 2026 pricing article), which agree exactly. The truly legacy models (GPT-4 Turbo, GPT-4 8k/32k, GPT-3.5-turbo) are no longer on any current page and are given **FROM MEMORY**.
- **Anthropic:** `anthropic.com/pricing` 301-redirects to `claude.com/pricing` (consumer plans only). The **API token table was fetched live and in full** from `platform.claude.com/docs/.../pricing` — high confidence.
- **LLaMA-3 hosts:** Together AI 8B and Groq fetched live; Together 70B/405B via live web search; Fireworks via its live serverless pricing-tier doc. Open-weights = competitive market, so prices vary by host (a teachable point for the section).

---

## Comparison table — model → encoding → $/1M input → $/1M output → source → date

### OpenAI (maps to project's shipped tokenizers: cl100k for GPT-3.5/GPT-4/Turbo, o200k for GPT-4o)

| Model | Tokenizer / encoding | $/1M input | $/1M output | Cached input | Source | Verified |
|---|---|---|---|---|---|---|
| GPT-4o | `o200k_base` | **2.50** | **10.00** | 1.25 | pricepertoken.com (tracker; OpenAI official page 403'd) | 2026-05-20 (page dated 2026-05-13) |
| GPT-4o-mini | `o200k_base` | **0.15** | **0.60** | 0.075 | nicolalazzari.ai pricing article (tracker; OpenAI page 403'd) | 2026-05-20 (page dated 2026-03) |
| GPT-4 Turbo | `cl100k_base` | **10.00** | **30.00** | n/a | **FROM MEMORY — re-verify** (retired from API; not on any current page) | 2026-05-20 |
| GPT-4 (8k) | `cl100k_base` | **30.00** | **60.00** | n/a | **FROM MEMORY — re-verify** (model retired ~2026-02-13) | 2026-05-20 |
| GPT-4 (32k) | `cl100k_base` | **60.00** | **120.00** | n/a | **FROM MEMORY — re-verify** (model retired ~2026-02-13) | 2026-05-20 |
| GPT-3.5-turbo | `cl100k_base` | **0.50** | **1.50** | n/a | **FROM MEMORY — re-verify** (deprecated; shutdown scheduled late 2026) | 2026-05-20 |

> **OpenAI deprecation status (live search, 2026-05-20):** GPT-4 (8k/32k) officially **retired ~2026-02-13**. GPT-4 Turbo preview variants go dark **2026-03-26**. GPT-3.5-turbo is **deprecated but still callable**, with shutdown dates in **late 2026**. For a *historical* tokenization explainer these legacy prices are still pedagogically useful (they show how expensive the original GPT-4 was), but label them clearly as legacy/last-known.

### Anthropic (Claude tokenizer is CUT from v1 per CLAUDE.md — included for cost narrative only)

Fetched live and in full from `platform.claude.com` API pricing docs, 2026-05-20. High confidence.

| Model | Tokenizer | $/1M input | $/1M output | 5m cache write | cache read | Source | Verified |
|---|---|---|---|---|---|---|---|
| Claude Opus 4.7 | Anthropic (proprietary; new tokenizer, see note) | **5.00** | **25.00** | 6.25 | 0.50 | platform.claude.com docs pricing | 2026-05-20 |
| Claude Opus 4.5/4.6 | Anthropic (proprietary) | **5.00** | **25.00** | 6.25 | 0.50 | platform.claude.com docs pricing | 2026-05-20 |
| Claude Opus 4.1 | Anthropic (proprietary) | **15.00** | **75.00** | 18.75 | 1.50 | platform.claude.com docs pricing | 2026-05-20 |
| Claude Sonnet 4.5/4.6 | Anthropic (proprietary) | **3.00** | **15.00** | 3.75 | 0.30 | platform.claude.com docs pricing | 2026-05-20 |
| Claude Haiku 4.5 | Anthropic (proprietary) | **1.00** | **5.00** | 1.25 | 0.10 | platform.claude.com docs pricing | 2026-05-20 |
| Claude Haiku 3.5 (retired exc. Bedrock/Vertex) | Anthropic (proprietary) | **0.80** | **4.00** | 1.00 | 0.08 | platform.claude.com docs pricing | 2026-05-20 |

> **Tokenizer caveat for the narrative:** Anthropic's docs note **Opus 4.7 uses a NEW tokenizer that can use up to ~35% MORE tokens for the same fixed text** vs prior models. This is itself a great teaching point — same dollar/token rate, but a less efficient tokenizer means a higher effective cost per character. The project does NOT ship a Claude tokenizer (Xenova port too inaccurate), so any Claude token *counts* shown must be clearly labeled as estimates, not computed.

### LLaMA-3 hosted (no first-party API → third-party hosting; prices vary by host = teachable point)

| Model | Tokenizer | Host | $/1M input | $/1M output | Source | Verified |
|---|---|---|---|---|---|---|
| Llama 3.1 8B | Llama-3 BPE (tiktoken-style, 128k vocab) | Groq (3.1 8B Instant) | **0.05** | **0.08** | groq.com/pricing | 2026-05-20 |
| Llama 3 8B | Llama-3 BPE | Together (8B Instruct Lite) | **0.10** | **0.10** | together.ai/pricing | 2026-05-20 |
| Llama 3.x 8B | Llama-3 BPE | Fireworks (4B–16B tier) | **0.20** | **0.20** | docs.fireworks.ai/serverless/pricing | 2026-05-20 |
| Llama 3.3 70B | Llama-3 BPE | Groq (3.3 70B Versatile) | **0.59** | **0.79** | groq.com/pricing | 2026-05-20 |
| Llama 3.1 70B | Llama-3 BPE | Together | **0.88** | **0.88** | together.ai (via live search, Apr 2026) | 2026-05-20 |
| Llama 3.x 70B | Llama-3 BPE | Fireworks (16B–80B tier) | **0.90** | **0.90** | docs.fireworks.ai/serverless/pricing | 2026-05-20 |
| Llama 3.1 405B | Llama-3 BPE | Together | **3.50** | **3.50** | together.ai (via live search, Apr 2026) | 2026-05-20 |
| Llama 3.1 405B | Llama-3 BPE | Fireworks (>80B tier) | **0.90** | **0.90** | docs.fireworks.ai/serverless/pricing | 2026-05-20 |

> **Teaching point — open weights = competitive hosting market:** The same Llama-3 70B costs **$0.59 / $0.79 on Groq vs $0.88 flat on Together vs $0.90 flat on Fireworks**, and 405B ranges from **$0.90 (Fireworks tier) to $3.50 (Together)**. Identical model weights, identical tokenizer, very different price — because anyone can host open weights. Contrast with the closed OpenAI/Anthropic models, which have exactly one seller. Use a representative figure in the calculator (suggest Groq or Together as the "headline" host) and surface the spread as the lesson. The Fireworks numbers are flat *parameter-tier* rates (input=output), not per-model quotes — note that nuance if displaying them.

---

## Per-provider source URLs (for citation in the build)

- **OpenAI** — official (current, GPT-5.x only): https://developers.openai.com/api/docs/pricing · also https://openai.com/api/pricing/ and https://platform.openai.com/pricing (both 403'd the fetcher — open in a browser at launch to re-verify). Deprecations: https://platform.openai.com/docs/deprecations
  - GPT-4o / 4o-mini confirmation trackers: https://pricepertoken.com/pricing-page/model/openai-gpt-4o · https://nicolalazzari.ai/articles/openai-api-pricing-explained-2026
- **Anthropic** — https://platform.claude.com/docs/en/docs/about-claude/pricing (canonical API table) · https://claude.com/pricing (redirect target; consumer plans)
- **Together AI** — https://www.together.ai/pricing
- **Groq** — https://groq.com/pricing
- **Fireworks** — https://docs.fireworks.ai/serverless/pricing
- (Not gathered, available as additional hosts: Replicate, AWS Bedrock, Vertex AI.)

---

## How to use these numbers in the calculator (§7)

**Core formula:**

```
cost = (input_tokens  / 1e6) × input_price_per_1M
     + (output_tokens / 1e6) × output_price_per_1M
```

- For a **tokenization explainer, INPUT cost is the headline.** The user is feeding *text in* and watching it get tokenized — the natural quantity is "this paragraph = N tokens = $X to send." So the **input price is the primary lever**; treat output as a secondary "and if the model replies with M tokens…" extension, optionally collapsed by default.
- Token counts come **for free from the shipped tokenizers** (`gpt-tokenizer` for cl100k/o200k, `llama3-tokenizer-js`) — no API call needed. Multiply the local token count by the table's input price. This keeps the whole calculator client-side and $0 runtime, per the hard constraints.
- **Map encoding → price correctly:** o200k text → GPT-4o row; cl100k text → GPT-4/Turbo/3.5 rows; Llama-3 BPE → pick a representative host (suggest Groq or Together) and show the multi-host spread as the teaching beat.
- For Claude, you can show the *rate* but must label any token *count* as an estimate (no shipped Claude tokenizer).
- Consider a "cached input" toggle for GPT-4o / Claude — cached input is ~half (OpenAI) to one-tenth (Claude cache-read) of base, which is a real cost lever worth teaching.

**Disclaimer text the UI MUST show (fill in the date at build):**

> *Prices as of 2026-05-20 (input/output per 1M tokens). API pricing changes often and models get retired — check the provider's pricing page for current rates before relying on these figures. OpenAI legacy models (GPT-4, GPT-4 Turbo, GPT-3.5) are being retired through 2026.*

---

## 2026-05-21 refresh — full multi-provider verification (3 research agents)

Re-verified for the §7 expansion to Claude / Gemini / current ChatGPT. Sources accessed **2026-05-21**. This supersedes the table above; `src/lib/data/pricing.ts` now reflects these figures, and the legacy FROM-MEMORY GPT-4 Turbo / GPT-3.5 rows were **dropped** (unverifiable on any live page) rather than shipped.

### Tokenizer feasibility — the load-bearing finding
- **OpenAI:** every *current* chat/reasoning model (GPT-5/5-mini/5-nano, GPT-4.1 family, GPT-4o family, o1/o3/o4-mini) maps to **`o200k_base`**; only legacy `gpt-4-*` / `gpt-3.5-turbo-*` use `cl100k_base`. Verified verbatim from `tiktoken/model.py` (`MODEL_PREFIX_TO_ENCODING`). One non-API exception: open-weight `gpt-oss-` → `o200k_harmony` (we don't list it). → **All current OpenAI counts are EXACT** with our shipped o200k.
- **Anthropic:** **No client-side exact tokenizer exists, full stop.** The only official open tokenizer (`@anthropic-ai/tokenizer`) predates Claude 3 and its own README says it's inaccurate for Claude 3+. The Xenova community port is **~68% within 10% error** (DEV benchmark vs the real `count_tokens` API on Haiku 4.5; mean abs error 12.5%, worst on non-English/symbols). Exact counts require the **network** `count_tokens` API → forbidden by our $0/no-backend rule. **Opus 4.7 specifically uses a NEW tokenizer that can run ~35% higher** than older Claude. → **Counts ESTIMATED (o200k proxy + loud caveat).**
- **Google Gemini:** Gemini reuses the **public Gemma SentencePiece** vocab (unigram, 262,144 tokens), so an in-browser port (`@lenml/tokenizer-gemini`, transformers.js + Gemma `tokenizer.json`, ~4 MB) *could* count offline — BUT Google publishes **no byte-exact equivalence guarantee** for current Gemini 3.x, and no validation study exists vs `countTokens` for 3.x. `countTokens`/`@google/generative-ai` counting hits the network. → For now **counts ESTIMATED (o200k proxy + caveat)**; a real Gemma tokenizer is a viable future upgrade if empirically verified first.

### Verified prices (USD per 1M tokens, standard tier)
| Model | input | output | encoding | count |
|---|---|---|---|---|
| GPT-5 | 1.25 | 10 | o200k | exact |
| GPT-5 mini | 0.25 | 2 | o200k | exact |
| GPT-5 nano | 0.05 | 0.40 | o200k | exact |
| GPT-4.1 | 2 | 8 | o200k | exact |
| GPT-4o | 2.50 | 10 | o200k | exact |
| GPT-4o mini | 0.15 | 0.60 | o200k | exact |
| Claude Opus 4.7 | 5 | 25 | o200k (proxy) | **est.** (new tokenizer ~+35%) |
| Claude Sonnet 4.6 | 3 | 15 | o200k (proxy) | **est.** |
| Claude Haiku 4.5 | 1 | 5 | o200k (proxy) | **est.** |
| Gemini 3.5 Flash | 1.50 | 9 | o200k (proxy) | **est.** |
| Gemini 2.5 Pro | 1.25 | 10 | o200k (proxy) | **est.** (≤200K tier; >200K = 2.50/15) |
| Gemini 2.5 Flash | 0.30 | 2.50 | o200k (proxy) | **est.** |
| Gemini 2.5 Flash-Lite | 0.10 | 0.40 | o200k (proxy) | **est.** |
| Llama 3.3 70B (Groq) | 0.59 | 0.79 | llama3 | exact |
| Llama 3.1 8B (Groq) | 0.05 | 0.08 | llama3 | exact |

### Sources (accessed 2026-05-21)
- OpenAI: `tiktoken/model.py` (raw GitHub, encoding map verbatim); openai.com/api/pricing (403 to fetcher) corroborated via developers.openai.com/api/docs/pricing + pricepertoken.com + tldl.io. Medium-confidence flags: GPT-5.4/5.5 flagship tiers (trackers disagree $2.50–5/$15–30) and o4-mini ($1.10/$4.40 vs $4/$16) — **not shipped** pending a clean read of the canonical page.
- Anthropic: platform.claude.com/docs pricing + model-deprecations; tokenizer status from anthropics/anthropic-tokenizer-typescript README + DEV benchmark (dev.to/jerown) + Xenova/claude-tokenizer.
- Google: ai.google.dev/gemini-api/docs/pricing + /models + /tokens; Gemma-tokenizer equivalence from glaforge.dev, dejan.ai, developers.googleblog.com Gemma-3 post; @lenml/tokenizer-gemini (npm).

**Anti-embarrassment for next refresh:** pin the medium-confidence OpenAI flagship/o-series numbers against the canonical openai.com page; if Gemini gets promoted to an exact tokenizer, spot-check the JS Gemma output against live `countTokens` for current model ids first.
