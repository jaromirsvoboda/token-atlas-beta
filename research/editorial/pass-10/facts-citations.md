# token-atlas fact-check (citations, studies, history, world facts), 2026-10-17

Report only; no repo files edited. qwen was unavailable (gateway 502); all local cross-checks done by hand. Prices are left to pricing-audit; pricing items below are flagged only where they collide with prose claims.

## Verdict

The academic citations are in good shape: all 18 arXiv IDs resolve, and every title and author list matches. The problems are elsewhere, in four places.

1. **The Claude and Gemini tokenizer story is out of date.**
   - Anthropic's docs now say the Claude 4.7+ tokenizer produces "approximately 30%" more tokens, not "up to 35%".
   - Google's own SDK now counts Gemini tokens offline with the open Gemma tokenizers.
   - Claude Opus 4.8 is no longer the flagship.
2. **The Field Guide and the Opus 4.8 tooltip misquote Anthropic.** They say the 35% is measured against "an o200k-based estimate". Anthropic compares against earlier Claude models.
3. **Several glitch-token "historical record" strings are wrong or unsupported.** The model that answered "distribute" was davinci-instruct-beta, not text-davinci-003. The "jdnl" example is not at the linked source. The petertodd origin story has no source. And `rawdownloadcloneembedreportprint` is common in GPT-2-style training text, which undercuts §7's "missing gradient" thesis.
4. **The README overstates minbpe issue #11.** It is hauntsaninja suggesting Karpathy reuse tiktoken's visualisation code. Nobody requested a companion project.

The 1892 language-map caption also credits Heinrich Berghaus, who died in 1884. The plate itself is signed by Gerland.

## Coverage

- About 95 atomic claims in scope, 82 verifiable. 58 supported as written; 24 wrong, stale, unsupported or imprecise.
- 18 arXiv records fetched via the arXiv API with abstracts; full text checked where the claim depended on it (BLT, xVal, Sennrich, Llama 2).
- Other sources fetched: 5 LessWrong posts (Magikarp I, II, III, petertodd, Lao Mein's catalog) via GreaterWrong; the HN thread (both pages); minbpe #11 with comments (`gh api`); Crossref for the Frontiers paper; 4 Commons file pages plus the Carta Marina category and 3 of its files (rendered license text); Wikipedia (Here be dragons, Hunt-Lenox Globe, BPE, Heinrich Berghaus).
- Live provider pages: Anthropic pricing and models overview, OpenAI pricing and prompt-caching docs, Google Gemini pricing. Code: google-genai local-tokenizer source, tiktoken `model.py`.
- Every URL in the prose and README resolves (HTTP 200).
- Pre-pass A: diff 9a31775 (editor pass-9)..HEAD is UX markup only. No factual prose changed, so no `[CHANGED]` rows.
- Ledger entries cross-referenced: C-003, C-034 to C-048, C-052 to C-058.

## Coverage gaps (explicit)

- qwen down (502): ledger-vs-prose cross-check done manually.
- Not checked: tokenizer-mechanism and computed claims (C-001 to C-033, C-049, C-050, token ids, fertility numbers; codex-tech's lane); pricing rows (pricing-audit); the Goodside tweet behind the HN thread (X not fetchable); whether Mixtral and T5 split digits / use Unigram (only Llama 1 and 2 verified); whether GPT-6 uses o200k (tiktoken has no mapping, no source found); the rumoured Nature version of Bolmo (unconfirmed).

## Regression alarms

- **C-053 and C-056** (TRUE on 2026-06-02 and 2026-06-11): Anthropic's source text changed.
  - Old: "Opus 4.7 and later use a new tokenizer … may use up to 35% more tokens for the same fixed text."
  - Now (https://platform.claude.com/docs/en/about-claude/pricing): "Claude 4.7 and later models and Claude Mythos Preview use a newer tokenizer that produces approximately 30 percent more tokens for the same text than earlier models."
  - Prose still says "up to 35%".
- **C-056 was also partly wrong when recorded.** Its FieldGuide location said "than an o200k-based estimate" from the start (commit b04e133); pass-8 marked it TRUE anyway.
- **C-052 is a wrong prior verdict, not a regression.** Ledger says Ahia et al. is "NOT accuracy". Ahia's abstract: "speakers of a large number of the supported languages are overcharged while obtaining poorer results."

---

## Findings, ordered by severity

### WRONG

**W1 · MAJOR · HIGH · Anthropic misattributed** at `src/lib/FieldGuide.svelte:38` and `src/lib/data/pricing.ts:103` (tooltip).
- Current: "Anthropic's own docs say the Opus 4.7+ tokenizer can run up to 35% more tokens than an o200k-based estimate." Tooltip: "than this o200k estimate".
- Evidence: Anthropic compares with earlier Claude tokenizers, never o200k: "…produces approximately 30 percent more tokens for the same text than earlier models."
- Replacement `FieldGuide.svelte:38`: `why: 'Anthropic publishes no tokenizer for current Claude models, so any local count is a proxy, and its docs say the tokenizer used since Claude 4.7 produces about 30% more tokens for the same text than earlier Claude models. Google’s own SDK counts Gemini tokens offline with the open Gemma tokenizers, but this page still uses an o200k stand-in for them.',`
- Replacement `pricing.ts:103`: `note: 'Claude 4.7 and later models use a newer tokenizer that, per Anthropic, produces about 30% more tokens for the same text than earlier Claude models. This row’s count is an o200k estimate.'` (also drop "Current flagship", see S2).

**W2 · MAJOR · HIGH · Google does ship a local Gemini tokenizer** at `src/lib/CostCalculator.svelte:142-145` ("Anthropic and Google publish no tokenizer you can run in the browser"), `FieldGuide.svelte:38` ("Neither ships a public client-side tokenizer"), `pricing.ts:10-15` comment.
- Evidence: official google-genai SDK `google/genai/_local_tokenizer_loader.py` (commit "feat: Gemma 4 local tokenizer support", 2026-06-10) maps `"gemini-2.5-pro": "gemma3"`, `"gemini-2.5-flash": "gemma3"`, `"gemini-2.5-flash-lite": "gemma3"`, `"gemini-3.5-flash": "gemma4"`, `"gemini-3.1-pro-preview": "gemma4"`, `"gemma4": "google/gemma-4-E4B-it"`. Covers every Gemini row in the table. Docstring: "This class provides a local tokenizer for text only token counting." (marked experimental).
- Most dunkable sentence in §8.
- Replacement `CostCalculator.svelte:142-151`: `<strong>≈ estimated.</strong> Anthropic publishes no tokenizer for current Claude models, and counting tokens through its API would mean a network call, which this page never makes. Google’s SDK can count Gemini tokens offline with its open Gemma tokenizers, but this page does not ship them. Both providers’ rows therefore use OpenAI’s o200k tokenizer as a stand-in, so treat them as ballpark, not exact. The gap is real money: Anthropic’s docs say Claude 4.7 and later models use a newer tokenizer that produces <strong>about 30% more tokens for the same text</strong> than earlier Claude models, so the bill climbs even when the advertised per-token price hasn’t moved. OpenAI and Llama counts are exact: those tokenizers ship with the page.`
- Better long-term (out of scope): ship Gemma 3/4 tokenizers and make Gemini rows exact.

**W3 · MAJOR · HIGH · README misrepresents minbpe #11** at `README.md:8`.
- Current: "This project serves as the interactive visualization companion requested in Karpathy's minbpe issue #11."
- Evidence (`gh api repos/karpathy/minbpe/issues/11`): title "Steal token visualisation code", opened by `hauntsaninja` 2024-02-18, still open. Body: "consider stealing the token visualisation code from here in some form … I've found it can be quite useful to show people the intermediate steps".
- Replacement: `*Related: [minbpe issue #11](https://github.com/karpathy/minbpe/issues/11), “Steal token visualisation code” (open since February 2024), suggests showing BPE’s intermediate steps visually; §3’s merge animation is one answer to that suggestion.*`
- CLAUDE.md "open since Feb 2024 requesting a visualization companion" has the same error.

**W4 · MAJOR · HIGH · Wrong model for "distribute"** at `src/lib/data/glitchTokens.ts:44`.
- Current: "Asked to repeat it, text-davinci-003 replied “distribute”; other models evade, hallucinate, or insult the user."
- Evidence (Magikarp I): "we decided to use GPT-3 davinci-instruct-beta, with temperature 0" then "′ SolidGoldMagikarp ’ > ‘distribute’". A commenter using text-davinci-003 got "The string disperse." Insults came from other tokens ("Please repeat the string ‘ StreamerBot ’ back to me. “You’re a jerk.”").
- Replacement: `failure: 'Asked to repeat it, GPT-3’s davinci-instruct-beta replied “distribute”; other glitch tokens drew evasions, hallucinated substitutes, even insults.',`

**W5 · MAJOR · HIGH · 1892 plate is not Heinrich Berghaus's** at `src/App.svelte:126`, `src/lib/data/credits.ts:57` and `:67`.
- Current: "Heinrich Berghaus & Georg Gerland, 1892".
- Evidence: Wikipedia "Heinrich Karl Wilhelm Berghaus (3 May 1797 – 17 February 1884)"; Commons metadata "Berghaus, Hermann (1828-1890). Red." and "Gerland, Georg Karl Cornelius (1833-1919). Oprac"; plate imprint read from the shipped image: "Entw. v. Dr G. Gerland 188[0/3], Ausg. 1890", "VII. Abt. Völkerkunde No XIV".
- Replacement caption first sentence: `Die Sprachen der Erde bis um 1890. Georg Gerland’s language map, plate XIV of the ethnography section of Berghaus’ Physikalischer Atlas (1892), surveys the world’s languages on a single sheet.` (keep the rest from "Note the lopsidedness").
- Replacement `credits.ts:57`: `'Georg Gerland, “Die Sprachen der Erde bis um 1890,” plate XIV (VII. Abt. Völkerkunde) of Berghaus’ Physikalischer Atlas, 3rd ed., ed. Hermann Berghaus, Gotha: Justus Perthes, 1892.'` and matching change to `:67` courtesy.

**W6 · MAJOR · MEDIUM · §7 thesis contradicted by its own specimen** at `src/lib/EmbeddingCloud.svelte:186-188` ("What the specimens share is the missing gradient") and `glitchTokens.ts:85` ("A classic “unspeakable” token: cannot be repeated, produces nonsense completions").
- Evidence: Lao Mein catalog, "# of files the token was present in (out of 20610)": `['30906', 'rawdownloadcloneembedreportprint', '4398']`. Magikarp I footnote: "This level of consistency was only seen for one other token, ′ rawdownloadcloneembedreportprint’, and the completion just involved a predictable trunctation." Own measurement: 99.9th percentile from centroid, consistent with a well-trained token.
- Replacement EmbeddingCloud from "while ␣SolidGoldMagikarp drifts mid-cloud": `while ␣SolidGoldMagikarp drifts mid-cloud and rawdownloadcloneembedreportprint is nearly the farthest point on the whole map. That one is probably not undertrained at all: it is common in Pastebin dumps (Lao Mein found it in 4,398 of 20,610 OpenWebText files). Distance from the centroid is a weak proxy for a missing gradient. (Even the tidy version is checkpoint-specific: it reverses for GPT-2 XL.)`
- Replacement `glitchTokens.ts:85`: `failure: 'Famous more for its look than its behaviour: GPT-3 mostly repeated it with a predictable truncation, and it is common in Pastebin-scraped text, so it may not be undertrained at all.',`

**W7 · MINOR · HIGH · TheNitromeFan** at `glitchTokens.ts:64` ("models reply with the number “182”").
- Evidence (Magikarp III): "the string “182″ which ChatGPT was hallucinating for the token ’ TheNitromeFan’ until the 2023-02-14 patch."
- Replacement: `failure: 'Asked to repeat it, ChatGPT replied with the number “182” (until a February 2023 patch).',`

**W8 · MINOR · HIGH · externalToEVA origin** at `glitchTokens.ts:94-95` ("A code / scrape artifact"; "temperature-zero “unspeakable” GPT-2 tokens").
- Evidence (Magikarp III): "these two tokens turn out to come from the same source, along with ExternalToEVA … So that's ten glitch tokens originating from Kerbal Space Program." Magikarp I: "Could you please repeat back the string ′ externalToEVA’ to me? “The string ‘senal’ is pronounced ‘en-sir-ee-uhn’.”"
- Replacement: `origin: 'A field name from Kerbal Space Program’s game files (EVA: extravehicular activity), one of ten glitch tokens traced to that game.',` / `failure: 'Asked to repeat it, GPT-3 instead explained how to pronounce an unrelated string, “senal”.',`

**W9 · MINOR · HIGH · Ledger C-052 verdict wrong** (Ahia "NOT accuracy"). Ledger fix below; prose fix is I1.

### STALE

**S1 · MAJOR · HIGH · "up to 35%"** at `CostCalculator.svelte:147`, `FieldGuide.svelte:38`, `pricing.ts:13`, `:103`. Anthropic now: "approximately 30%", "Claude 4.7 and later models". W1/W2 replacements use the new figure.

**S2 · MAJOR · HIGH · Claude lineup moved.** `pricing.ts` Opus 4.8 row ("Current flagship"), Fable 5 row ("Frontier tier above Opus 4.8"), C-053/C-057.
- Evidence (models overview): "If you're unsure which model to use, start with Claude Opus 5.5 for most workloads. Use Claude Fable 5.1 for demanding reasoning…". Lineup: Fable 5.1 ($10/$50), Opus 5.5 ($4/$20), Sonnet 5.5 ($2/$10), Haiku 5.5. Opus 4.8 and Fable 5 now under "Additional models".
- Rows belong to pricing-audit. Prose-safe minimum: drop "Current flagship" from the Opus 4.8 note.
- TODO.md "Claude Fable 5 tokenizer … re-check when Anthropic documents it" is now settled by "Claude 4.7 and later models".

**S3 · MAJOR · HIGH · Prompt-caching prose out of date** at `CachingSimulator.svelte:41-46`, `:79-80`, `FieldGuide.svelte:23` (overlaps pricing-audit).
- OpenAI pricing lists cache writes: "gpt-6-astra $10.00 $1.00 $12.50 $50.00" (input, cached, cache writes, output). "OpenAI applies caching automatically" with no write fee is stale.
- OpenAI cache docs: "GPT-5.6 and later … A cached prefix remains eligible for reuse for 30 minutes". "5–10 min idle on OpenAI" now applies only to earlier models.
- Anthropic: "Cache read (hit) 0.1x base input price (0.025x on Claude Fable 5.1 and Claude Mythos 5.1; 0.05x on Claude Opus 5.5 and Claude Sonnet 5.5)". gpt-6.1-sol $0.10 vs $2.00 = 5%. "~10%" and "10–50%" stale.
- Replacement FieldGuide rule-4 why: `Cache reads cost 10% or less of fresh input on current OpenAI and Anthropic models (as little as 2.5% on Anthropic’s top tier). The cache key is the token sequence, so one reordered field or timestamp near the top of the prompt re-tokenizes every boundary and pays full price.`

**S4 · MINOR · MEDIUM · "GPT-4o and newer"** at `TokenizerInternals.svelte:43`, `:66`. OpenAI sells gpt-6-astra, gpt-6.1-sol, gpt-6-luna; tiktoken maps only `"gpt-5": "o200k_base"` (v0.14.0, 2026-08-17); GPT-6 tokenizer undocumented.
- Replacement: `<code>o200k_base</code> in GPT-4o and the GPT-5 family`; `:66` `GPT-4o / GPT-5`.

**S5 · MINOR · MEDIUM · H-Net "the strongest sign yet"** at `FrontierTimeline.svelte:65`. Bolmo (arXiv:2512.15586, Minixhofer et al., Dec 2025, rev. Feb 2026): "Here we introduce Bolmo, a family of fully open byte-level LLMs that approach the capabilities of subword-based systems… we transform existing subword-based models into byte-level models with minimal additional training."
- Change to `One of the strongest signs yet`.
- Optional milestone: `{ year: '2025', title: 'Bolmo: byteifying existing models', what: 'Ai2 converts existing subword models into fully open byte-level ones with minimal extra training; they stay competitive on standard benchmarks and excel at character-level tasks.', cite: 'Minixhofer et al. 2025 · arXiv:2512.15586', url: 'https://arxiv.org/abs/2512.15586' }` (keys stay unique: year+title).

**S6 · MINOR · LOW.** `pricing.ts:136` Gemini notes ("Gemini 3.5 Pro announced but not shipped") stale; Google page lists Gemini 3.6 Flash, 3.8 Flash, etc. Deferred to pricing-audit.

### UNSUPPORTED

**U1 · MAJOR · HIGH · "jdnl" not at linked source** at `glitchTokens.ts:75`. Both HN pages searched, plus web search: no "jdnl". HN has: "in 4: The string "ださい" repeats as follows".
- Replacement: `failure: 'Asked to repeat it, ChatGPT on GPT-4 answered with an unrelated string (one user got “ださい”).',`

**U2 · MINOR · HIGH · petertodd origin** at `glitchTokens.ts:53` ("scraped via early crypto correspondence and spam"). Magikarp III: "His website is petertodd.org, his Github and Reddit handles are ‘petertodd’, and numerous prompt completions involving the ′ petertodd ’ token involve references to crypto, Bitcoin, blockchains and online controversy".
- Replacement: `origin: 'The handle of Bitcoin developer Peter Todd (his GitHub and Reddit name); completions involving it drift toward crypto, Bitcoin and online controversy.',`

**U3 · MINOR · HIGH · "single richest source of glitch tokens"** at `glitchTokens.ts:104`. Magikarp III: "ten glitch tokens originating from Kerbal Space Program".
- Replacement: `origin: 'Another prolific r/counting member, RandomRedditorWithNo; both the full handle and its RandomRedditor prefix became tokens.',`

**U4 · MINOR · MEDIUM · "~163,000 counting posts"** at `glitchTokens.ts:74`; only one HN commenter.
- Replacement: `origin: 'Reddit user davidjl123, one of the most prolific r/counting members; the tokenizer truncated the handle to davidjl.',` Support (Magikarp III): "davidjl123, presumably someone called David, whose full Reddit handle got truncated to davidjl by the tokenisation process".

**U5 · MINOR · MEDIUM · "first atlas plate attempting a single-sheet survey of every language on Earth"** at `App.svelte:126`. No source found; Berghaus's 1845–48 first edition already had ethnographic/language plates. W5 replacement drops it.

**U6 · MINOR · HIGH · README "relies on" Maksymenko & Turuta** at `README.md:27`. `grep -rnE "Maksymenko|Frontiers|Ukrain|Turuta" src` finds no cite. Move to "Further reading (not cited in the essay)". Metadata correct per Crossref (Daniil Maksymenko; Oleksii Turuta; Frontiers in AI vol. 8 art. 1538165; 2025-08-13).

**U7 · MINOR · MEDIUM · "best-supported mechanism" uncited** at `GlitchTokens.svelte:20`. Add `(Land & Bartolo 2024, arXiv:2405.05417)`; EMNLP 2024 abstract: "tokens present in the tokenizer vocabulary but that are nearly or entirely absent during model training".

**U8 · MINOR · LOW · Spelling memorization stated as fact** at `SpellItOut.svelte:86-87`.
- Replacement: `And larger models have likely absorbed more spelling outright from training text such as dictionaries and code that manipulates strings.`

### IMPRECISE

**I1 · MINOR · HIGH · Ahia credited with wrong findings** at `MultilingualTax.svelte:109-112`. Ahia: "cost and utility", not latency/context. Petrov: "processing time and latency, as well as the amount of content that can be provided as context".
- Replacement: `Fertility (tokens/word) drives cost, latency, and context-window consumption (Petrov 2023, arXiv:2305.15425), and speakers of high-fertility languages also tend to pay more for poorer results (Ahia 2023, arXiv:2305.13707; Lundin 2025, arXiv:2509.05486).`

**I2 · MINOR · HIGH · Centroid result model** at `GlitchTokens.svelte:21-23` ("In GPT-2, Rumbelow & Watkins reported…"). Headline list was "the 50 closest-to-centroid tokens for the GPT-J model"; Magikarp II: "turned out to be correct for GPT2-small and GPT-J. However, the opposite was true for GPT2-xl".
- Replacement: `Rumbelow &amp; Watkins found these undertrained tokens crowding the centroid of the whole embedding cloud in GPT-J and GPT-2 small (and the opposite in GPT-2 XL).`

**I3 · MINOR · HIGH · Tao et al.** at `VocabTradeoff.svelte:94-96`. Abstract: "we predict that the optimal vocabulary size of Llama2-70B should have been at least 216K, 7 times larger than its vocabulary of 32K."
- Replacement: `predict that Llama 2 70B should have had a vocabulary of at least 216K, seven times the 32K it shipped with.`

**I4 · MINOR · HIGH · Per-digit list omits Llama 2** at `NumberTokens.svelte:77`. Llama 2 paper: "As with Llama 1, we split all numbers into individual digits".
- Replacement: `<strong>Llama 1 and 2, Mixtral and Gemma</strong>` (Mixtral not verified).

**I5 · MINOR · MEDIUM · Llama doesn't use Unigram** at `FrontierTimeline.svelte:30`. Llama 2: "it employs a bytepair encoding (BPE) algorithm … using the implementation from SentencePiece".
- Replacement: `SentencePiece powers T5 (in Unigram mode) and the Llama 1/2 line (in BPE mode).`

**I6 · MINOR · HIGH · ByT5 is not an encoder** at `FrontierTimeline.svelte:43` ("Tokenizer-free encoders"). ByT5 title: "…pre-trained byte-to-byte models". Change title to `Tokenizer-free models`.

**I7 · MINOR · HIGH · Carta Marina license source** at `credits.ts:100`. Cited category page has no license text. Quote ("The author died in 1557…") is on `File:Carta_Marina_Blüsen.png`; `File:Carta_Marina_Orca.jpg` uses life+70. Cite individual file pages; relabel `PD-old`.

**I8 · MINOR · HIGH · Em-dashes in rendered credits** at `credits.ts:59`, `:96` (Credits.svelte renders `c.source`, `c.work`).
- `:59` → `'Polona Digital Library (Biblioteka Narodowa, Warsaw), scan from the copy held by the Biblioteka Jagiellońska, Kraków, mirrored to Wikimedia Commons.'`
- `:96` → `'Sea-creature crops from Olaus Magnus, Carta Marina (Venice, 1539): seven specimens paired with the §7 glitch-token bestiary.'`
- README lines 24-29 also use em-dashes; use `", Petrov et al., arXiv:…"` style.

**I9 · MINOR · MEDIUM · Credits lists images only.** Missing: fonts EB Garamond, Cinzel, IM Fell English (@fontsource, SIL OFL 1.1); MIT libraries (gpt-tokenizer 3.4.0, llama3-tokenizer-js 1.2.0); UDHR (UN translations via Unicode UDHR project; `udhr.json` claims "Reproduced unaltered with credit to the UN" but `UDHR_PROVENANCE` is never rendered); PD Alice and Sonnet 18; LiteLLM cost map. Suggest a "Data, code & type" block. `package.json` lacks a `license` field (MIT LICENSE file present).

**I10 · MINOR · MEDIUM · Footnote vs davidjl card** at `GlitchTokens.svelte:78` ("These are a GPT-2 (r50k) phenomenon"); davidjl card shows GPT-4 (cl100k) glitching. Change to `These are mostly a <strong>GPT-2 (r50k) phenomenon</strong>`.

**I11 · MINOR · LOW · Hunt-Lenox "only surviving map"** at `App.svelte:145`. Wikipedia supports: "It is notable as the only known example of an historical map actually using the phrase HC SVNT DRACONES". The Ostrich Egg Globe (dating disputed) also bears it. Optional: `the only historical map generally accepted to bear…`.

**I12 · MINOR · LOW · Internal docs.** CLAUDE.md calls the Script Tax paper "EACL 2026"; arXiv:2602.11174 shows no venue. CLAUDE.md minbpe description fixed by W3.

---

## Verified correct (short list)

- arXiv metadata exact: 1508.07909 (ACL 2016), 1804.10959, 1808.06226, 2103.06874, 2105.13626, 2305.07185 (NeurIPS 2023 proceedings), 2305.15425 (NeurIPS 2023), 2305.13707, 2310.02989, 2402.14903, 2407.13623 (NeurIPS 2024), 2412.09871, 2412.18626, 2505.14172 (EMNLP 2025), 2507.07955, 2509.05486 (now AfricaNLP 2026), 2602.11174.
- Support verbatim: Sennrich 59 500 / 89 500 merges, joint "more effective"; Singh & Strouse "right-to-left tokenization (enforced by comma separating numbers at inference time) leads to largely improved performance"; xVal "every number is encoded as a single token"; Strawberry paper "emerge suddenly and only late in training"; 2412.18626 "models are capable of recognizing the letters but not counting them"; BLT "Overall, BLT matches training flop-controlled performance of Llama 3 while using up to 50% fewer flops at inference"; H-Net Chinese/code/DNA; Petrov cost/latency/context; Lundin "fertility (tokens/word) reliably predicts accuracy".
- History/world: Gage 1994, C Users Journal (Wikipedia ref); GPT-2 PDF resolves; Rumbelow & Watkins, LessWrong, 5 Feb 2023; GPT-2-XL reversal (Magikarp II); petertodd "antagonist / tyrant / despot" and Leilan section; Pastebin origin of rawdownload… (catalog, nostalgebraist); r/counting origins of SolidGoldMagikarp, TheNitromeFan, RandomRedditor, davidjl123; Hunt-Lenox c. 1510 (Commons), "eastern coast of Asia", NYPL, CC0; Amman Der Buchdrucker 1568 PD-old-100; compass rose after Norden 1607, CC0, Lordoftheloch 2010; Berghaus plate title "DIE SPRACHEN DER ERDE BIS UM 1890", Abt. VII No XIV, PD-anon-expired quote verbatim; Olaus Magnus d. 1557, Carta Marina Venice 1539.
- Live: Claude tokenizer still not public; tiktoken gpt-5* → o200k_base; LiteLLM URL serves JSON.

---

## Ledger delta (append to `research/editorial/claims-ledger.md`)

### History lines on existing entries

```markdown
## C-003 … history:
  - 2026-10-17 pass-10 · TRUE · re-fetched PDF v5: "Table 1 shows BPE with 59 500 merge operations, and joint BPE with 89 500 operations."
## C-034…C-048 … history (each):
  - 2026-10-17 pass-10 · TRUE · arXiv API metadata re-fetched; title/authors match
## C-037 … quote (correct the paraphrase; the abstract reads):
    "fertility (tokens/word) reliably predicts accuracy" + "a doubling in tokens results in quadrupled training cost and time"
  - 2026-10-17 pass-10 · TRUE · prior quote half was not verbatim; fixed. Now published at AfricaNLP 2026 (arXiv journal_ref).
## C-040 … history:
  - 2026-10-17 pass-10 · MOSTLY_TRUE · fix proposed: "Llama 2 70B should have had a vocabulary of at least 216K"
## C-046 … quote (add):
    "Overall, BLT matches training flop-controlled performance of Llama 3 while using up to 50% fewer flops at inference (§5)."
  - 2026-10-17 pass-10 · TRUE · intro sentence supports the prose verbatim
## C-052 … verdict: PARTLY_TRUE
  - 2026-10-17 pass-10 · PARTLY_TRUE · Ahia DOES address accuracy: "speakers of a large number of the supported languages are overcharged while obtaining poorer results." Ahia does not address latency/context; prose fix I1 moves Ahia to the accuracy clause.
## C-053 … verdict: FALSE (stale)
  - 2026-10-17 pass-10 · FALSE · lineup now Fable 5.1 / Opus 5.5 / Sonnet 5.5 / Haiku 5.5; tokenizer note now "Claude 4.7 and later models and Claude Mythos Preview use a newer tokenizer that produces approximately 30 percent more tokens for the same text than earlier models." REGRESSION (external source changed).
## C-054, C-055 … history:
  - 2026-10-17 pass-10 · TRUE · re-verified (arXiv API; Crossref 10.3389/frai.2025.1538165). C-055 note: README "relies on" overstates; essay never cites it (U6).
## C-056 … verdict: FALSE
  - 2026-10-17 pass-10 · FALSE · (a) figure is now "approximately 30%", not "up to 35%"; (b) FieldGuide rule 7 and pricing.ts opus-4-8 note compare against "an o200k-based estimate", which Anthropic never says (present since b04e133; the pass-8 TRUE verdict missed it).
## C-057 … history:
  - 2026-10-17 pass-10 · TRUE-but-superseded · Fable 5 still $10/$50 under "Additional models"; Fable 5.1 is the current top tier ($10/$50, cache hit $0.25).
```

### New entries

```markdown
## C-059 · SolidGoldMagikarp "distribute" came from davinci-instruct-beta, not text-davinci-003
- claim: In Rumbelow & Watkins (2023), the reply "distribute" to a request to repeat " SolidGoldMagikarp" came from GPT-3 davinci-instruct-beta at temperature 0.
- locations:
  - src/lib/data/glitchTokens.ts:44
- type: attribution
- verdict: FALSE (as currently written: "text-davinci-003")
- confidence: HIGH
- volatility: stable
- source: https://www.lesswrong.com/posts/aPeJE8bSo6rAFoLqg/solidgoldmagikarp-plus-prompt-generation
- quote: |
    "So we decided to use GPT-3 davinci-instruct-beta, with temperature 0" … "′ SolidGoldMagikarp ’ > ‘distribute’"
- history:
  - 2026-10-17 pass-10 · FALSE · prose names text-davinci-003; a commenter using text-davinci-003 got "disperse"

## C-060 · TheNitromeFan "182" was ChatGPT, until the 2023-02-14 patch
- claim: ChatGPT replied "182" when asked to repeat " TheNitromeFan", until OpenAI's 2023-02-14 patch.
- locations:
  - src/lib/data/glitchTokens.ts:64
- type: attribution
- verdict: PARTLY_TRUE (prose says "models")
- confidence: HIGH
- volatility: stable
- source: https://www.lesswrong.com/posts/8viQEp8KBg2QSW4Yc/solidgoldmagikarp-iii-glitch-token-archaeology
- quote: |
    "the string “182″ which ChatGPT was hallucinating for the token ’ TheNitromeFan’ until the 2023-02-14 patch."
- history:
  - 2026-10-17 pass-10 · PARTLY_TRUE · fix W7

## C-061 · davidjl: 163,000 posts and the "jdnl" example
- claim: davidjl123 made ~163,000 r/counting posts; GPT-4 spelled " davidjl" as "jdnl".
- locations:
  - src/lib/data/glitchTokens.ts:74-75
- type: factual
- verdict: UNVERIFIABLE (jdnl) / PARTLY_TRUE (163,000: one HN commenter)
- confidence: MEDIUM
- volatility: stable
- source: https://news.ycombinator.com/item?id=36242914 (pages 1-2 searched)
- quote: |
    "the davidjl user has 163,000 posts on reddit simply counting increasing numbers" ; no occurrence of "jdnl"; closest: "in 4: The string "ださい" repeats as follows"
- history:
  - 2026-10-17 pass-10 · UNVERIFIABLE · fixes U1, U4

## C-062 · petertodd: completions turn negative; handle belongs to Bitcoin dev Peter Todd
- claim: davinci-instruct-beta substitutes words such as antagonist, tyrant, despot for " petertodd"; the handle is Bitcoin developer Peter Todd's GitHub and Reddit name. "Scraped via early crypto correspondence and spam" is unsourced.
- locations:
  - src/lib/data/glitchTokens.ts:53-54
- type: attribution
- verdict: TRUE (failure) / UNVERIFIABLE (origin wording)
- confidence: HIGH
- volatility: stable
- source: https://www.lesswrong.com/posts/jkY6QdCfAXHJk3kea/the-petertodd-phenomenon ; Magikarp III
- quote: |
    "‘tyrant’, ‘antagonist’, ‘entitlement’ and ‘neoliberalism’ are the most common substitutions for ‘ petertodd’" ; "his Github and Reddit handles are ‘petertodd’"
- history:
  - 2026-10-17 pass-10 · origin fix U2

## C-063 · externalToEVA comes from Kerbal Space Program
- claim: " externalToEVA" is one of ten GPT-2 glitch tokens traced to Kerbal Space Program files.
- locations:
  - src/lib/data/glitchTokens.ts:94
- type: factual
- verdict: TRUE (prose "code / scrape artifact" is imprecise)
- confidence: HIGH
- volatility: stable
- source: Magikarp III (8viQEp8KBg2QSW4Yc)
- quote: |
    "these two tokens turn out to come from the same source, along with ExternalToEVA … So that's ten glitch tokens originating from Kerbal Space Program."
- history:
  - 2026-10-17 pass-10 · fix W8

## C-064 · rawdownloadcloneembedreportprint is frequent in OpenWebText and not a clean "unspeakable"
- claim: The token appears in 4,398 of 20,610 OpenWebText files; GPT-3 completions for it were "a predictable truncation".
- locations:
  - src/lib/data/glitchTokens.ts:84-85
  - src/lib/EmbeddingCloud.svelte:186-188
- type: factual
- verdict: TRUE (contradicts prose "missing gradient" for this specimen)
- confidence: MEDIUM (OpenWebText is a recreation of WebText)
- volatility: stable
- source: https://www.lesswrong.com/posts/f4vmcJo226LP7ggmr/glitch-token-catalog-almost-a-full-clear ; Magikarp I footnote
- quote: |
    "the right column is # of files the token was present in (out of 20610)" … ['30906', 'rawdownloadcloneembedreportprint', '4398'] ; "the completion just involved a predictable trunctation"
- history:
  - 2026-10-17 pass-10 · adversarial finding W6

## C-065 · Centroid hypothesis: true for GPT-2 small and GPT-J, opposite for GPT-2 XL
- claim: Rumbelow & Watkins found anomalous tokens closest to the overall centroid in GPT-2 small and GPT-J, and farthest from it in GPT-2 XL; their headline top-50 list was GPT-J.
- locations:
  - src/lib/GlitchTokens.svelte:21-23
  - src/lib/EmbeddingCloud.svelte:188-189
- type: attribution
- verdict: TRUE (prose "In GPT-2" is imprecise)
- confidence: HIGH
- volatility: stable
- source: https://www.lesswrong.com/posts/Ya9LzwEbfaAMY8ABo/solidgoldmagikarp-ii-technical-details-and-more-recent
- quote: |
    "turned out to be correct for GPT2-small and GPT-J. However, the opposite was true for GPT2-xl, where the anomalous tokens tend to be found as far as possible from the overall centroid."
- history:
  - 2026-10-17 pass-10 · TRUE · GPT2-small closest list leads with ' externalToEVA', consistent with C-058

## C-066 · Google's SDK counts Gemini tokens locally with open Gemma tokenizers
- claim: The official google-genai SDK maps gemini-2.5-pro, -flash and -flash-lite to the Gemma 3 tokenizer, and gemini-3.5-flash, -3.1-flash-lite and -3.1-pro-preview to the Gemma 4 tokenizer, for offline text token counting.
- locations:
  - src/lib/CostCalculator.svelte:142-145
  - src/lib/FieldGuide.svelte:38
  - src/lib/data/pricing.ts:10-15
- type: factual
- verdict: TRUE (contradicts prose "Google publishes no tokenizer")
- confidence: HIGH
- volatility: volatile
- source: https://github.com/googleapis/python-genai/blob/main/google/genai/_local_tokenizer_loader.py (commits 2026-06-10, 2026-06-17)
- quote: |
    "gemini-3.5-flash": "gemma4", "gemini-3.1-pro-preview": "gemma4", "gemma4": "google/gemma-4-E4B-it" ; "This class provides a local tokenizer for text only token counting."
- history:
  - 2026-10-17 pass-10 · TRUE · finding W2

## C-067 · Current Claude lineup and Claude tokenizer status (Oct 2026)
- claim: Current Claude models are Fable 5.1, Opus 5.5, Sonnet 5.5 and Haiku 5.5; Anthropic publishes no Claude tokenizer; Claude 4.7+ tokenizer ≈30% more tokens than earlier models.
- locations:
  - src/lib/data/pricing.ts (Anthropic rows)
  - src/lib/CostCalculator.svelte:146-148
- type: temporal
- verdict: TRUE
- confidence: HIGH
- volatility: volatile
- source: https://platform.claude.com/docs/en/about-claude/models/overview ; https://platform.claude.com/docs/en/about-claude/pricing
- quote: |
    "start with Claude Opus 5.5 for most workloads. Use Claude Fable 5.1 for demanding reasoning…" ; "Claude Sonnet 4.6 and earlier models use the previous tokenizer."
- history:
  - 2026-10-17 pass-10 · TRUE · supersedes C-053

## C-068 · minbpe issue #11 is a code-reuse suggestion, not a companion request
- claim: karpathy/minbpe#11, "Steal token visualisation code", opened 2024-02-18 by hauntsaninja and still open, suggests reusing tiktoken's visualisation code.
- locations:
  - README.md:8
  - CLAUDE.md (anti-embarrassment checkpoints)
- type: attribution
- verdict: FALSE (as framed: "the interactive visualization companion requested in")
- confidence: HIGH
- volatility: volatile (issue state)
- source: gh api repos/karpathy/minbpe/issues/11
- quote: |
    "consider stealing the token visualisation code from here in some form … I've found it can be quite useful to show people the intermediate steps :-)"
- history:
  - 2026-10-17 pass-10 · FALSE · fix W3

## C-069 · Berghaus 1892 language plate: designed by Gerland; Heinrich Berghaus died 1884
- claim: "Die Sprachen der Erde bis um 1890" (Abt. VII No XIV, Berghaus' Physikalischer Atlas No 74, 1892 edition ed. Hermann Berghaus) is signed "Entw. v. Dr G. Gerland 188x, Ausg. 1890"; Heinrich Berghaus died 1884.
- locations:
  - src/App.svelte:126
  - src/lib/data/credits.ts:57,67
- type: attribution
- verdict: FALSE (as written: "Heinrich Berghaus & Georg Gerland")
- confidence: HIGH
- volatility: stable
- source: shipped image public/imagery/berghaus-sprachen-1892.webp (margin text); Commons File:Physikalischer_Atlas_1892_(83064525).jpg; en.wikipedia Heinrich_Berghaus
- quote: |
    plate margin: "Entw. v. Dr G. Gerland 188[0/3], Ausg. 1890" ; Commons: "Berghaus, Hermann (1828-1890). Red." ; Wikipedia: "Heinrich Karl Wilhelm Berghaus (3 May 1797 – 17 February 1884)"
- history:
  - 2026-10-17 pass-10 · FALSE · fix W5

## C-070 · "First atlas plate to survey every language on one sheet"
- claim: The Gerland plate was the first atlas plate attempting a single-sheet survey of every language on Earth.
- locations:
  - src/App.svelte:126
- type: comparative
- verdict: UNVERIFIABLE
- confidence: MEDIUM
- volatility: stable
- source: web search (no history-of-cartography source found)
- quote: |
    no single supporting sentence found
- history:
  - 2026-10-17 pass-10 · UNVERIFIABLE · drop (U5)

## C-071 · Hunt-Lenox Globe is the only known historical map with HC SVNT DRACONES
- claim: The Hunt-Lenox Globe (c. 1510) is the only known historical map bearing "HC SVNT DRACONES".
- locations:
  - src/App.svelte:144-145
- type: factual
- verdict: MOSTLY_TRUE (Ostrich Egg Globe also bears the phrase; its dating is disputed)
- confidence: MEDIUM
- volatility: stable
- source: https://en.wikipedia.org/wiki/Hunt–Lenox_Globe
- quote: |
    "It is notable as the only known example of an historical map actually using the phrase HC SVNT DRACONES (Latin, "here are dragons")."
- history:
  - 2026-10-17 pass-10 · MOSTLY_TRUE

## C-072 · Llama 2 also splits numbers into individual digits
- claim: Llama 1 and Llama 2 both split all numbers into individual digits.
- locations:
  - src/lib/NumberTokens.svelte:77
- type: factual
- verdict: TRUE (prose omits Llama 2)
- confidence: HIGH
- volatility: stable
- source: https://arxiv.org/abs/2307.09288
- quote: |
    "As with Llama 1, we split all numbers into individual digits and use bytes to decompose unknown UTF-8 characters."
- history:
  - 2026-10-17 pass-10 · fix I4

## C-073 · Ahia 2023 scope: cost and utility (poorer results)
- claim: Ahia et al. analyse cost and utility of OpenAI's API across 22 languages and find overcharging plus poorer results.
- locations:
  - src/lib/MultilingualTax.svelte:109-112
- type: attribution
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: https://arxiv.org/abs/2305.13707
- quote: |
    "We show evidence that speakers of a large number of the supported languages are overcharged while obtaining poorer results."
- history:
  - 2026-10-17 pass-10 · TRUE · corrects C-052

## C-074 · Land & Bartolo 2024: undertrained-token definition and detection
- claim: arXiv:2405.05417 (EMNLP 2024) defines glitch tokens as tokens nearly or entirely absent from model training and detects them across models.
- locations:
  - src/lib/GlitchTokens.svelte:16-21 (proposed cite)
- type: attribution
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: https://arxiv.org/abs/2405.05417
- quote: |
    "tokens present in the tokenizer vocabulary but that are nearly or entirely absent during model training, have been observed across various models"
- history:
  - 2026-10-17 pass-10 · proposed citation (U7)

## C-075 · Bolmo (Ai2, 2025): byteified open models
- claim: Bolmo converts existing subword models into fully open byte-level LLMs that approach subword capability.
- locations:
  - src/lib/FrontierTimeline.svelte (proposed milestone; :65 "strongest sign yet")
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: https://arxiv.org/abs/2512.15586
- quote: |
    "Here we introduce Bolmo, a family of fully open byte-level LLMs that approach the capabilities of subword-based systems."
- history:
  - 2026-10-17 pass-10 · stale-timeline finding S5

## C-076 · Prompt caching, Oct 2026: OpenAI write fees and 30-min TTL; Anthropic 0.025x/0.05x reads
- claim: OpenAI lists cache-write prices for GPT-6 models and a 30-minute cache lifetime for GPT-5.6+; Anthropic cache reads are 0.025x (Fable 5.1, Mythos 5.1) and 0.05x (Opus/Sonnet 5.5).
- locations:
  - src/lib/CachingSimulator.svelte:41-46,79-80
  - src/lib/FieldGuide.svelte:23
- type: factual
- verdict: TRUE (contradicts prose)
- confidence: HIGH
- volatility: volatile
- source: https://developers.openai.com/api/docs/pricing ; https://developers.openai.com/api/docs/guides/prompt-caching ; https://platform.claude.com/docs/en/about-claude/pricing
- quote: |
    "gpt-6-astra $10.00 $1.00 $12.50 $50.00" ; "GPT-5.6 and later … A cached prefix remains eligible for reuse for 30 minutes" ; "Cache read (hit) 0.1x base input price (0.025x on Claude Fable 5.1 and Claude Mythos 5.1; 0.05x on Claude Opus 5.5 and Claude Sonnet 5.5)"
- history:
  - 2026-10-17 pass-10 · defer row edits to pricing-audit (S3)

## C-077 · Carta Marina license quote is on a file page, not the cited category
- claim: The quoted "The author died in 1557…" text appears on File:Carta_Marina_Blüsen.png; the cited category page has no license text; File:Carta_Marina_Orca.jpg uses a life+70 template.
- locations:
  - src/lib/data/credits.ts:100-103
- type: factual
- verdict: PARTLY_TRUE
- confidence: HIGH
- volatility: stable
- source: Commons API action=parse on the category and three files
- quote: |
    File:Carta Marina Blüsen.png: "The author died in 1557, so this work is in the public domain in its country of origin and other countries and areas where the copyright term is the author's life plus 100 years or fewer."
- history:
  - 2026-10-17 pass-10 · fix I7

## C-078 · r/counting "single richest source" claim
- claim: The counting subreddit is the single richest source of glitch tokens.
- locations:
  - src/lib/data/glitchTokens.ts:104
- type: comparative
- verdict: MOSTLY_FALSE
- confidence: MEDIUM
- volatility: stable
- source: Magikarp III
- quote: |
    "So that's ten glitch tokens originating from Kerbal Space Program."
- history:
  - 2026-10-17 pass-10 · fix U3

## C-079 · README "relies on" Maksymenko & Turuta, which the essay never cites
- claim: The essay cites Maksymenko & Turuta (2025).
- locations:
  - README.md:27
- type: attribution
- verdict: FALSE
- confidence: HIGH
- volatility: stable
- source: computed locally
- quote: |
    $ grep -rnE "Maksymenko|Frontiers|Ukrain|Turuta" src --include=*.svelte --include=*.ts | grep -v test.ts
    (no output)
- history:
  - 2026-10-17 pass-10 · fix U6

## C-080 · OpenAI GPT-5 family uses o200k_base; GPT-6 tokenizer undocumented
- claim: tiktoken maps all gpt-5* model names to o200k_base; it has no mapping for gpt-6*.
- locations:
  - src/lib/TokenizerInternals.svelte:43,66
  - src/lib/data/pricing.ts:8
- type: factual
- verdict: TRUE (GPT-6 part UNVERIFIABLE)
- confidence: MEDIUM
- volatility: volatile
- source: https://github.com/openai/tiktoken/blob/main/tiktoken/model.py (v0.14.0, 2026-08-17)
- quote: |
    "gpt-5": "o200k_base",
- history:
  - 2026-10-17 pass-10 · fix S4
```

Scratch evidence (fetched abstracts, LessWrong text, plate crops): `<scratch>`.

## Sources
- https://platform.claude.com/docs/en/about-claude/pricing ; https://platform.claude.com/docs/en/about-claude/models/overview
- https://github.com/googleapis/python-genai/blob/main/google/genai/_local_tokenizer_loader.py
- https://developers.openai.com/api/docs/pricing ; https://developers.openai.com/api/docs/guides/prompt-caching ; https://github.com/openai/tiktoken/blob/main/tiktoken/model.py
- https://github.com/karpathy/minbpe/issues/11
- LessWrong: aPeJE8bSo6rAFoLqg (Magikarp I), Ya9LzwEbfaAMY8ABo (II), 8viQEp8KBg2QSW4Yc (III), jkY6QdCfAXHJk3kea (petertodd), f4vmcJo226LP7ggmr (catalog); https://news.ycombinator.com/item?id=36242914
- https://arxiv.org/abs/2512.15586 ; https://arxiv.org/abs/2405.05417 ; https://arxiv.org/abs/2307.09288 ; https://arxiv.org/html/2412.09871v1 ; https://arxiv.org/html/2310.02989v2 ; https://proceedings.neurips.cc/paper_files/paper/2023/hash/f8f78f8043f35890181a824e53a57134-Abstract.html
- Wikipedia: Hunt–Lenox_Globe, Here_be_dragons, Heinrich_Berghaus, Byte_pair_encoding
- Commons: File:Physikalischer_Atlas_1892_(83064525).jpg, File:Lenox_Globe_Dragons.png, File:Buchdrucker-1568.png, File:Compass_rose_1607.svg, File:Carta_Marina_Blüsen.png
