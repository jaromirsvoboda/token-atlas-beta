# Pass 11, wave 1: fact check of the rewrite (2026-12-08)

Scope: `git diff 083ee73 d8b7a89 -- src README.md index.html scripts` (56 files; tests and the
LiteLLM fixture read only for context). Every changed user-visible line that states a fact, number,
date, attribution, quote or link was recomputed with the shipped tokenizers and data, or checked
against the provider's or author's own page fetched today. The ledger
(`research/editorial/claims-ledger.md`) is updated: C-102 to C-130 added, 55 history lines, eight
price rows archived.

## Verdict

The rewrite is factually sound where it matters most. Every price in the 17-row table, the three
"as of 2026-12-08" flagship notes, the caching paragraphs, the batch-discount sentence, the OpenAI
token-count endpoint, all §7 figures and all §6 ranks check out. No P1. Three P2s are sentences
that a specialist can refute in a minute: two date claims in §9 that the page's own timeline or
earlier papers contradict, and a regex-playground sentence that is wrong for the o200k row it sits
under. Six P3s are polish.

## Coverage

86 claims · 86 verifiable · 82 supported (82/86 = 0.95); 2 partly true (rows 9, 28), 2 wrong (rows 85, 86).
28 URLs fetched (17 changed links all HTTP 200; 11 further primary sources). Diff range
083ee73..d8b7a89. Ledger entries cross-referenced: 55 existing rows given a history line.

## Coverage gaps

- **Embedding metadata not recomputed from GPT-2 weights.** §6 prose was checked against
  `public/cloud/cloud.meta.json`, which is unchanged since C-100. Recomputing needs torch and the
  GPT-2 checkpoint.
- **The published URL** (README.md:3, index.html:9 canonical) was not requested: it carries the
  owner's name and the brief forbids sending that out.
- **OpenAI and Google pages were read through WebFetch**, which summarizes. Table cells came back
  consistent across two fetches of the caching guide, but treat C-106, C-107 and the OpenAI and
  Google halves of C-116 as MEDIUM. Anthropic pages were read as raw markdown (HIGH).
- **GPT-3.5 Turbo's $0.50 / $1.50** cannot be re-read: the model is shut down and off the pricing
  page. The row says "the last listed rate is shown".
- **Not re-fetched, unchanged claims on reworded lines:** C-040 (Tao), C-060 (the "182" patch),
  C-069 (Berghaus), C-073 (Ahia), C-099 (Land & Bartolo), the Berghaus and Lenox licence quotes
  (dated 2026-05-24), C-114 (b) to (f). C-095's default-text count was not re-run.
- **UDHR "one of the most widely translated texts":** the OHCHR page returned 403; support is a UN
  page seen through search results only.
- **LiteLLM live overlay and fixture:** code behaviour, not prose; left to the technical review.
- Style, voice and logic lenses were out of scope for this task.

## Regression alarms

None. No changed line contradicts a prior TRUE verdict. (C-126 predates the rewrite and was never
in the ledger.)

## Findings

### P2-1 · "Research models have read raw bytes with no tokenizer since 2021" is false
- **Where:** `src/App.svelte:204-205`; echoed at `src/lib/FrontierTimeline.svelte:94-95`
  ("tokenizer-free models begin in 2021").
- **Problem:** 2021 is where this page's timeline starts its byte-level entries, not where the
  research starts. Gillick et al., "Multilingual Language Processing From Bytes" (arXiv:1512.00103,
  submitted 1 December 2015): the model "reads text as bytes and outputs span annotations." Choe et
  al., "Bridging the Gap for Tokenizer-Free Language Models" (arXiv:1908.10322, August 2019) has
  the phrase in its title.
- **Fix (App.svelte:204-207):** "Not yet: every model priced in §8 still bills by the token.
  Research models such as ByT5 (2021) read raw bytes with no tokenizer, and the newest, such as
  H-Net, learn for themselves where to split the bytes into chunks."
- **Fix (FrontierTimeline.svelte:94-95):** "Nine milestones from 1994 to 2025. Select a year; the
  tokenizer-free entries begin in 2021."
- Ledger: C-124. Confidence HIGH.

### P2-2 · "architectures that avoid paying for every byte date only from 2024 and 2025" contradicts the 2023 card
- **Where:** `src/lib/ByteVsSubword.svelte:68-70`.
- **Problem:** The timeline directly above says of MEGABYTE (2023): "A multiscale transformer that
  reads bytes in patches handles sequences of over a million bytes". Its abstract: "Megabyte
  segments sequences into patches and uses a local submodel within patches and a global model
  between patches." That is the same economy the sentence dates to 2024.
- **Fix:** "That multiplier is one reason frontier models still tokenize: the architectures that
  avoid paying for every byte are recent, MEGABYTE in 2023, BLT in 2024 and H-Net in 2025."
- Ledger: C-125. Confidence HIGH.

### P2-3 · Regex playground: o200k does not split off `'t`
- **Where:** `src/lib/RegexPlayground.svelte:52-54`: "with a straight apostrophe (`isn't`) the
  contraction rule splits off `'t`."
- **Problem:** True in the GPT-2 and cl100k rows only. o200k's pattern makes the contraction an
  optional suffix of the word, so its row shows `isn't` as one chunk. A reader who tries it sees
  the third row disagree with the sentence.
- **Evidence:** `R50K ["isn","'t"," that"]`, `CL100K ["isn","'t"," that"]`,
  `O200K ["isn't"," that"]` (gpt-tokenizer `encodingParams/constants.js`).
- **Fix:** "...which the patterns treat as punctuation; with a straight apostrophe
  (`isn't`), GPT-2 and cl100k split off `'t`, while o200k keeps the contraction in one chunk."
- Ledger: C-126. Confidence HIGH. The sentence predates the rewrite, which turned "try ... to see"
  into a flat statement.

### P3-1 · "Reasoning models ... often ... spell the word out" has no source
- **Where:** `src/lib/SpellItOut.svelte:83-85`.
- **Problem:** The first half is documented (OpenAI: "Reasoning models use internal reasoning
  tokens before producing a response."). The behavioural half is common in published traces but
  the page cites nothing, in a paragraph that cites two papers for its other claims.
- **Fix:** soften one word: "can do what the last line does" in place of "often do what the last
  line does". Ledger: C-129. Confidence MEDIUM.

### P3-2 · "3 to 8 times" rounds 8.33 down
- **Where:** `src/lib/CostCalculator.svelte:190` with `:56` (`Math.round`).
- **Problem:** "Every model here charges 3 to 8 times as much" while Gemini 3.5 Flash-Lite charges
  8.33 times ($2.50 / $0.30). An "every ... to" range should contain every row.
- **Fix:** `high: Math.ceil(Math.max(...ratios))` and `low: Math.floor(Math.min(...ratios))`
  (gives "3 to 9"), or keep the rounding and write "about {low} to {high} times". Ledger: C-117.

### P3-3 · PRICING_SOURCES names a host that now redirects
- **Where:** `src/lib/data/pricing.ts:72` (`ai.google.dev/gemini-api/docs/pricing`).
- **Problem:** It redirects to `aistudio.google.com/docs/pricing`, the URL the prose links
  (`CachingSimulator.svelte:43`). Same page, two names.
- **Fix:** replace with `aistudio.google.com/docs/pricing`.

### P3-4 · udhr.json provenance says "Reproduced unaltered" and, next sentence, lists two alterations
- **Where:** `scripts/genUdhr.ts:167`, `src/lib/data/udhr.json` `provenance` (not rendered on the
  page; `UDHR_PROVENANCE` has no consumer in any component).
- **Fix:** "Reproduced with credit to the UN, as the UDHR terms require; the wording is unaltered.
  Passages are normalized to Unicode NFC, and the Thai passage carries the correction its source
  marks in brackets." Low priority because it is not user-visible.

### P3-5 · "every current model in the table" leans on an unstated exclusion
- **Where:** `src/lib/CachingSimulator.svelte:22`.
- **Problem:** The GPT-4o row in the same table reads at 50%. The paragraph two below says so
  ("GPT-4o, a legacy row, reads cached input at half price"), so this is not an error, but the
  first sentence is the one a skimmer checks against the table.
- **Fix (optional):** "on every current model in the table (the legacy GPT-4o row reads at half
  price)". Ledger: C-117.

### P3-6 · GPT-4o row note expires on 2027-01-14
- **Where:** `src/lib/data/pricing.ts:85`: "Its remaining snapshots are scheduled to shut down on
  2027-01-14."
- **Problem:** True today (C-109). Unlike the Gemini 3.8 Flash price change, this date has no
  `priceChange`-style switch, so the note goes stale five weeks after publication.
- **Fix:** nothing now; add it to the pre-deploy pricing checklist, or word the note so it reads
  correctly on both sides of the date ("OpenAI shuts down its remaining snapshots on 2027-01-14").

## Claims checked

Verdicts: T = TRUE, PT = PARTLY_TRUE, MF = MOSTLY_FALSE, F = FALSE, NV = not verifiable. Evidence
is quoted in full in the ledger row named in the last column.

### §1 to §5 (computed with `src/lib/tokenize.ts`)

| # | Claim | Location | Verdict | Evidence | Ledger |
|---|---|---|---|---|---|
| 1 | The strawberry question reaches GPT-4 as ten tokens | App.svelte:61 | T | `cl100k ... -> 10: 4438:"How" \| ... \| 73700:" strawberry" \| 30:"?"` | C-113 |
| 2 | ␣strawberry is one cl100k token, #73700, 3 R's | StrawberryHook.svelte:56 | T | `cl100k " strawberry" -> 1: 73700` | C-001 |
| 3 | In quotes: str, aw, berry | SpellItOut.svelte:49 | T | `"\"strawberry\"" -> 5: 1 \| 496:"str" \| 675:"aw" \| 15717:"berry" \| 1` | C-113 |
| 4 | After a comma, the comma fuses onto str | SpellItOut.svelte:51 | T | `",strawberry" -> 3: 43421:",str" \| 675 \| 15717` | C-113 |
| 5 | Spelled with spaces, one token per letter | SpellItOut.svelte:51 | T | `"s t r a w b e r r y" -> 10` | C-113 |
| 6 | Spelling knowledge emerges late (arXiv:2505.14172) | SpellItOut.svelte:76 | T | "we show that such capabilities emerge suddenly and only late in training." | C-041 |
| 7 | Counting is hard in its own right (arXiv:2412.18626) | SpellItOut.svelte:79 | T | "the strongest correlation occurs with the number of letters with counts larger than one." | C-042 |
| 8 | Reasoning models write out intermediate steps | SpellItOut.svelte:83 | T | "Reasoning models use internal reasoning tokens before producing a response." | C-129 |
| 9 | ...and often spell the word out there | SpellItOut.svelte:84 | PT | no source on the page (P3-1) | C-129 |
| 10 | "the" is 3 characters, 3 bytes, 1 token | WhatIsAToken.svelte:42 | T | `o200k "the" -> 1: 3086` | C-113 |
| 11 | Default text: 8 characters, 9 tokens | WhatIsAToken.svelte:46 | T | `default chars 8 ... bytes 15 ; o200k 9` | C-113 |
| 12 | 🍓 is two fragments, 𠜎 four, 🙏 one | WhatIsAToken.svelte:73 | T | `o200k "🍓" -> 2 ; "𠜎" -> 4 ; "🙏" -> 1` | C-081, C-113 |
| 13 | $45 to send the default a million times to GPT-5.5 | WhatIsAToken.svelte:63 | T | 9 tokens × $5.00 per 1M (OpenAI: "gpt-5.5 (<272K) \| $5.00") | C-127 |
| 14 | BPE is the method behind the GPT and Llama 3 tokenizers; toy runs on Sonnet 18 | App.svelte:89-92 | T | bpe-merges.json `source`: "William Shakespeare, Sonnet 18 (public domain)" | C-128 |
| 15 | 351 tokens, 39 characters, 57 merges, 96 pieces, 186 tokens, 53% | BpeAnimation.svelte:79 | T | `bpe start 351 end 186 init 39 steps 57 endVocab 96 share 53` | C-128 |
| 16 | First merges glue a space to the end of a word (e␣) | BpeAnimation.svelte:88 | T | `{"step":1,"a":"e","b":" ","merged":"e "}` | C-128 |
| 17 | Python preset: GPT-2 needs almost twice as many tokens | App.svelte:116 | T | `py gpt2 36 / cl100k 20 / o200k 20 / llama3 20` (1.8x) | C-113 |
| 18 | Presets diverge most on non-English text, emoji sequences and code | App.svelte:114 | T | max/min: 2.26, 1.80, 1.35 against 1.19, 1.14, 1.00 | C-113 |
| 19 | 1234567 is 123\|456\|7 on GPT-4, GPT-4o, Llama 3 | NumberTokens.svelte:56 | T | all three: `"123" \| "456" \| "7"` | C-028 |
| 20 | With separators 1\|,\|234\|,\|567, two extra tokens | NumberTokens.svelte:89 | T | 5 tokens against 3 | C-028 |
| 21 | GPT-2: 123\|45\|67 | NumberTokens.svelte:92 | T | `gpt2 "1234567" -> 10163:"123" \| 2231:"45" \| 3134:"67"` | C-027 |
| 22 | GPT-3.5 and GPT-4 use cl100k_base; GPT-4o and GPT-5 family use o200k_base | TokenizerInternals.svelte:50 | T | tiktoken: `"gpt-5": "o200k_base"`, `"gpt-4o-": "o200k_base"`, `"gpt-4-": "cl100k_base"`, `"gpt-3.5-turbo": "cl100k_base"` | C-111 |
| 23 | Спасибо: one o200k token, six cl100k | TokenizerInternals.svelte:110 | T | `o200k -> 1: 175687 ; cl100k -> 6` | C-029 |
| 24 | 約: one o200k token, two cl100k fragments | TokenizerInternals.svelte:111 | T | `o200k "約" -> 1 ; cl100k -> 2` | C-030 |
| 25 | ␣🙏 is two o200k fragments; 🍓 two even alone | TokenizerInternals.svelte:114 | T | `o200k " 🙏" -> 2: 113592 \| 237` | C-113 |
| 26 | o200k splits letter runs at a case change | TokenizerInternals.svelte:122 | T | `O200K [" Lot","Of","Money"]` | C-126 |
| 27 | cl100k and o200k cap digit runs at three; GPT-2 keeps the run | RegexPlayground.svelte:49 | T | `R50K [" 1234567"]` ; `CL100K ["123","456","7"]` | C-126 |
| 28 | Straight apostrophe: contraction rule splits off 't | RegexPlayground.svelte:53 | PT | `O200K ["isn't"," that"]` (P2-3) | C-126 |
| 29 | Llama 2 70B should have had at least 216K tokens, seven times 32K | VocabTradeoff.svelte:122 | T | stored quote, not re-fetched | C-040 |

### §6

| # | Claim | Location | Verdict | Evidence | Ledger |
|---|---|---|---|---|---|
| 30 | Until a February 2023 patch, ChatGPT answered "182" for TheNitromeFan | App.svelte:142 | T | stored quote, not re-fetched | C-060 |
| 31 | Centroid observation holds for two of seven specimens on GPT-2 small | App.svelte:145 | T | percentiles 0.0 and 0.00099; the other five are 0.29 to 0.999 | C-120 |
| 32 | ␣externalToEVA is the closest of all 50,257 tokens | EmbeddingCloud.svelte:239 | T | `'centroid_percentile': 0.0` | C-120 |
| 33 | ␣RandomRedditor ranks 51st | EmbeddingCloud.svelte:240 | T | round(0.000995 × 50257) + 1 = 51 | C-120 |
| 34 | 29% to 50% of tokens are closer than the four named specimens | EmbeddingCloud.svelte:241 | T | 0.2857, 0.3550, 0.4171, 0.4989 | C-120 |
| 35 | rawdownloadcloneembedreportprint is farther out than 99.9% | EmbeddingCloud.svelte:243 | T | 0.999124 | C-120 |
| 36 | Lao Mein found it in 4,398 of 20,610 OpenWebText files; Pastebin text | EmbeddingCloud.svelte:245 | T | "(out of 20610)" ; `['30906', 'rawdownloadcloneembedreportprint', '4398']` | C-064 |
| 37 | Rumbelow & Watkins: centroid crowding in GPT-2 small and GPT-J, reversed in XL | EmbeddingCloud.svelte:233 | T | "turned out to be correct for GPT2-small and GPT-J" ; "the opposite was true for GPT2-xl" | C-065 |
| 38 | SolidGoldMagikarp's neighbours include ␣RandomRedditorWithNo and ␣davidjl | EmbeddingCloud.svelte:262 | T | `neighbors_768d: [36174, 32437, 46600, 183, 178, 23282, ...]` | C-120 |
| 39 | PCA 768 to 50, then UMAP (cosine) | EmbeddingCloud.svelte:270 | T | `'metric': 'cosine', 'pca_predims': 50` | C-120 |
| 40 | cl100k splits all but ␣davidjl (99944); o200k splits all seven | GlitchTokens.svelte:80 | T | `cl100k " davidjl" 1 99944 ; o200k 2` | C-031, C-096 |
| 41 | `\n//` is [198, 393] alone, token 3914 after `~` | GlitchTokens.svelte:85 | T | `o200k "~\n//" -> 93:"~" \| 3914:"\n//"` | C-097 |
| 42 | externalToEVA source is Magikarp III (Watkins & Rumbelow, 2023) | glitchTokens.ts:100 | T | "these two tokens turn out to come from the same source, along with ExternalToEVA" | C-112 |
| 43 | Reddit usernames, a Pastebin button bar, a space game's field names | EmbeddingCloud.svelte:294 | T | rows 36, 42 and "one of the six Redditors" | C-112 |

### §7

| # | Claim | Location | Verdict | Evidence | Ledger |
|---|---|---|---|---|---|
| 44 | 29 of the 39 translations cost 1.2 to 2 times the English on o200k | App.svelte:167 | T | `o200k en 33 n 39 in[1.2,2.0] 29` | C-103 |
| 45 | Khmer 3.5, Amharic 6.2 | App.svelte:168 | T | `Khmer:116:3.515 Amharic:206:6.242` | C-103 |
| 46 | Hindi 1.6 / 5.5 / 9.0 on GPT-4o / GPT-4 / GPT-2 | MultilingualTax.svelte:82 | T | `54:1.636 ; 182:5.515 ; 296:8.97` | C-103 |
| 47 | English and 39 other languages | MultilingualTax.svelte:79, README.md:5 | T | `langs 40` | C-130 |
| 48 | Source stores Vietnamese tone marks as combining characters; ả = a + combining hook | MultilingualTax.svelte:157 | T | `"Tất cả" ... U+0063 U+0061 U+0309` | C-102 |
| 49 | Vietnamese: 112 tokens as stored, 50 in NFC | MultilingualTax.svelte:162 | T | `vie upstream tokens 112 ... shipped 50` | C-102 |
| 50 | Every passage is NFC | MultilingualTax.svelte:159 | T | `allNFC true` | C-103 |
| 51 | NFC is the form many keyboards produce | MultilingualTax.svelte:160 | T | W3C: "this is what many (but not all) keyboards tend to produce." | C-121 |
| 52 | Chinese passage: fullwidth commas, as upstream | udhr.json:275 | T | `upstream.NFC==shipped true` ; `zh old U+002C new U+FF0C` | C-122 |
| 53 | Thai passage keeps the bracketed correction | genUdhr.ts:125 | T | upstream has `เกียรติศักด[เกียรติศักดิ์]`; 72 → 63 tokens | C-104 |
| 54 | Petrov: more tokens cost more, take longer, fit less context | MultilingualTax.svelte:148 | T | "the processing time and latency, as well as the amount of content that can be provided as context to the models." | C-035 |
| 55 | Ahia, Lundin: speakers pay more for poorer results | MultilingualTax.svelte:150 | T | stored quotes, not re-fetched | C-073, C-037 |
| 56 | UDHR is one of the most widely translated texts | MultilingualTax.svelte:78 | T | search-level only (see gaps) | C-121 |
| 57 | Field guide: 1.2 to 2 for most, about 3.5 Khmer, 6 Amharic | FieldGuide.svelte:40 | T | row 44, 45 | C-103 |

### §8

| # | Claim | Location | Verdict | Evidence | Ledger |
|---|---|---|---|---|---|
| 58 | GPT-6.2 Astra $8/$40, cached $0.40, write $10, long $16/$60; flagship | pricing.ts:80 | T | "gpt-6.2-astra \| $8.00 \| $0.40 \| $10.00 / $20.00 \| $40.00 \| $16.00 \| ... \| $60.00" ; "use GPT-6.2 Astra, our flagship model" | C-107 |
| 59 | GPT-6.2 Sol $2/$10, $0.10, $2.50, long $4/$15 | pricing.ts:81 | T | "gpt-6.2-sol \| $2.00 \| $0.10 \| $2.50 / $5.00 \| $10.00 \| $4.00 ... $15.00" | C-107 |
| 60 | GPT-6 Luna $0.10/$0.50, $0.01, $0.125, long $0.20/$0.75 | pricing.ts:82 | T | "gpt-6-luna \| $0.10 \| $0.01 \| $0.125 / $0.25 \| $0.50 \| $0.20 ... $0.75" | C-107 |
| 61 | GPT-5.5 $5/$30, $0.50, long $10/$45 | pricing.ts:83 | T | "gpt-5.5 (<272K) \| $5.00 \| $0.50 \| - \| $30.00 \| $10.00 \| $1.00 \| - \| $45.00" | C-107 |
| 62 | GPT-5.4 mini $0.75/$4.50, $0.075 | pricing.ts:84 | T | "gpt-5.4-mini \| $0.75 \| $0.075 \| $4.50" | C-107 |
| 63 | GPT-4o $2.50/$10, $1.25; snapshots shut down 2027-01-14 | pricing.ts:85 | T | "gpt-4o \| $2.50 \| $1.25 \| $10.00" ; "Jan 14, 2027 \| GPT-4o (gpt-4o-2024-08-06, gpt-4o-2024-11-20)" | C-109 |
| 64 | GPT-3.5 Turbo shut down 2026-10-23 | pricing.ts:95 | T | "Oct 23, 2026 \| gpt-3.5-turbo-0125, gpt-3.5-turbo, gpt-3.5-turbo-completions" | C-109 |
| 65 | Fable 5.2 $8/$40, read $0.20 (2.5%), write $10; top tier | pricing.ts:99 | T | "\| Claude Fable 5.2 \| $8 / MTok \| $10 / MTok \| $16 / MTok \| $0.20 / MTok \| $40 / MTok \|" | C-105 |
| 66 | Opus 5.5 $4/$20; recommended start; cheaper than Opus 4.8 ($5/$25) | pricing.ts:100 | T | "start with Claude Opus 5.5 for most workloads" ; "\| Claude Opus 4.8 \| $5 / MTok ... $25 / MTok \|" | C-105 |
| 67 | Sonnet 5.5 $2/$10; Haiku 5.5 $0.10/$0.50 to 100K, $0.50/$2.50 above; Sonnet 4.6 $3/$15 | pricing.ts:101-103 | T | table rows quoted in the ledger | C-105 |
| 68 | Carbon $4/$20 (strongest reasoning), Neon $3/$15, Hydrogen $1.50/$7.50 | pricing.ts:106-108 | T | "Our most capable reasoning model" ; $4.00 / $20.00 / $0.20 etc. | C-106 |
| 69 | 3.8 Flash $0.75/$3.75 until 2026-12-31, then $1.50/$7.50; Flash-Lite $0.30/$2.50 | pricing.ts:110-111 | T | "$0.75 → $1.50 \| $3.75 → $7.50 \| $0.075 → $0.15", second values from January 1, 2027 | C-106 |
| 70 | 17 rows; 80-fold input spread | App.svelte:190, FieldGuide.svelte:25 | T | `rows 17 spread 80` | C-117 |
| 71 | Output costs 3 to 8 times input on every row | CostCalculator.svelte:190 | T (rounded) | 3.00 to 8.33 (P3-2) | C-117 |
| 72 | All three providers sell a Batch API at half price | CostCalculator.svelte:193 | T | OpenAI "50% cost discount compared to synchronous APIs" ; Anthropic "a 50 percent discount on both input and output tokens" ; Google "Batch API (50% cost reduction)" | C-116 |
| 73 | Reasoning models bill thinking as output | CostCalculator.svelte:191 | T | OpenAI: reasoning tokens "are billed as output tokens" | C-092 |
| 74 | Exact counts for GPT-5 family, GPT-4o, GPT-3.5; no published tokenizer for Claude, Gemini, GPT-6 | CostCalculator.svelte:199 | T | tiktoken has no "gpt-6" key; genai loader has no gemini-4 / 3.8 / 3.5-flash-lite key | C-111, C-119 |
| 75 | Cache reads cost 10% or less on every current row | CachingSimulator.svelte:22 | T | 0.025 to 0.100 on non-legacy rows (P3-5) | C-117 |
| 76 | OpenAI GPT-5.6+: 1,024 minimum, 1.25x write, at least 30 minutes; 12 hours at 2.5x in the Responses API | CachingSimulator.svelte:40 | T | three sentences quoted in the ledger | C-110 |
| 77 | Earlier models: no write charge; GPT-5.5 about 30 minutes, up to 24 hours; older 5 to 10 minutes or up to 24 hours | CachingSimulator.svelte:40 | T | "No additional cache-write charge." ; "Typically around 30 minutes, up to 24 hours." ; "around 5 to 10 minutes of inactivity, up to one hour." | C-110 |
| 78 | Anthropic: 5 minutes refreshed; 1.25x and 2x writes; 0.1x, 0.05x, 0.025x reads; 512 and 1,024 minimums | CachingSimulator.svelte:41 | T | quoted in the ledger | C-118 |
| 79 | Google: storage listed for 3.8 Flash and 3.5 Flash-Lite; Gemini 4 implicit only; 4,096 minimum | CachingSimulator.svelte:42 | T | "all Gemini 4 models support implicit caching only." ; "at least 4,096 input tokens on Gemini 4 and Gemini 3 models" | C-106 |
| 80 | Anthropic tool-use prompt: 286 on Opus/Sonnet/Haiku 5.5; up to 589 on Sonnet 4.6 | RequestLedger.svelte:90 | T | "\| Claude Sonnet 4.6 \| 497 tokens \| 589 tokens \|" etc. | C-118 |
| 81 | OpenAI `POST /v1/responses/input_tokens` returns the exact input count; cached reads at `usage.input_tokens_details.cached_tokens` | RequestLedger.svelte:93 | T | "the API returns the exact count the model will receive." | C-108, C-119 |
| 82 | Anthropic count_tokens: free, rate-limited, an estimate; about 30% more tokens since 4.7 | RequestLedger.svelte:94, FieldGuide.svelte:50 | T | "**free to use** but subject to requests per minute rate limits" ; "approximately 30% more tokens" | C-118 |
| 83 | Gemini count_tokens; offline Gemma tokenizers cover none of the priced models | RequestLedger.svelte:95 | T | "Call `count_tokens` with the input of the request." | C-119 |
| 84 | Compacting: 34 to 20 tokens, 41% fewer; tabs 36 | StructuredTax.svelte:87 | T | `struct 34 20 ... 0.4118 ; tabs 36` | C-128 |

### §9, §10, credits, README, metadata

| # | Claim | Location | Verdict | Evidence | Ledger |
|---|---|---|---|---|---|
| 85 | Byte-reading research models since 2021 | App.svelte:205 | F | Gillick et al., December 2015: "reads text as bytes" (P2-1) | C-124 |
| 86 | Byte-grouping architectures date only from 2024 and 2025 | ByteVsSubword.svelte:69 | MF | MEGABYTE, May 2023: "segments sequences into patches" (P2-2) | C-125 |
| 87 | Gage 1994; MT picks BPE up two decades later | FrontierTimeline.svelte:16 | T | "first described in 1994 by Philip Gage, for encoding strings of text into smaller strings" ; Sennrich 2015/2016 | C-114, C-123 |
| 88 | o200k is about twice the size of cl100k | FrontierTimeline.svelte:58 | T | 200,019 / 100,277 = 1.99 | C-123 |
| 89 | MEGABYTE, BLT, H-Net, Bolmo descriptions | FrontierTimeline.svelte:51-72 | T | abstracts quoted in the ledger; BLT's Llama 3 and 50% are in the paper body; Bolmo "little extra training" MEDIUM | C-123 |
| 90 | Nine milestones, 1994 to 2025 | FrontierTimeline.svelte:94 | T | nine `year:` entries | C-123 |
| 91 | Eight rules | App.svelte:216 | T | eight `rule:` strings | n/a |
| 92 | Three licence quotes dated 2026-12-08 are word for word, skip marked | credits.ts:40, 51, 107 | T | Commons file pages, quoted in the ledger | C-115 |
| 93 | One request to another site (LiteLLM), at §8 | README.md:9 | T | only absolute-URL fetch is livePricing.ts:22 | C-130 |
| 94 | OG card: the question cut into ten tokens | index.html:19 | T | og-card.png shows ten chips | C-130 |
| 95 | minbpe #11 open since February 2024 | README.md:15 | T | `"created_at":"2024-02-18...","state":"open"` | C-130 |

The tables list 95 rows; nine of them (14, 22, 43, 47, 50, 57, 74, 91, 93) restate a claim scored
elsewhere, which is how the coverage line arrives at 86 distinct claims. Rows 9 and 28 are the
partly-true ones; 85 and 86 the wrong ones. Opinion or definition, not scored: "Larger models have
likely absorbed more spelling", "it is likely to persist", the embedding and d_model definitions.

## Links

All 17 URLs on added or changed lines return HTTP 200 (curl, browser user agent, redirects
followed): the three `aistudio.google.com/docs/{caching,pricing,tokens}` pages, both arXiv ids in
§1, `File:Carta_Marina_Blüsen.png`, the OpenAI prompt-caching, token-counting and responses
reference pages, the three LessWrong posts, the ACL Anthology page, the python-genai loader, minbpe
issue #11, and both Anthropic guides. Each was also read for the content it is cited for, except
the ACL Anthology page and the OpenAI responses reference (status only).

## First-reader notes

- §9 says tokenizer-free models "begin in 2021" twice (lede and timeline intro), then the byte
  widget says the useful ones date "only from 2024 and 2025", while the 2023 card sits between.
  Three dates for one idea; P2-1 and P2-2 reduce it to one consistent story.
- §8 states the cached-read ceiling ("10% of the input price or less") before the reader meets
  the GPT-4o exception two paragraphs later (P3-5).

## Ledger delta

- **Added:** C-102 to C-130 (29 rows). C-102 to C-115 take the IDs and subjects proposed in
  `facts.md`, re-verified against the code after the rewrite; C-116 to C-130 are new.
- **Open:** C-124 (FALSE), C-125 (MOSTLY_FALSE), C-126 (PARTLY_TRUE), C-129 (PARTLY_TRUE).
- **Superseded, kept active with a pointer:** C-006 → C-109; C-067 → C-105; C-076 → C-110, C-118;
  C-082 → C-103; C-085, C-088 → C-118; C-087 → C-110; C-089 → C-106.
- **Closed:** C-077 (Carta Marina link), C-056 (30% wording now matches Anthropic).
- **Archived (model no longer in the table, price not re-verified):** C-012, C-016, C-017, C-018,
  C-019, C-020, C-021, C-022.
- **History line only (55 rows in total, including the above):** C-001, C-002, C-011, C-013,
  C-015, C-023 to C-032, C-035, C-040 to C-042, C-045 to C-047, C-050, C-060, C-064 to C-066,
  C-068, C-069, C-073 to C-075, C-080, C-081, C-086, C-090 to C-097, C-099, C-100.
- `src/lib/editorial-invariants.test.ts` passes after the ledger edit (6 of 6).

## Addendum: four items from the voice re-grade (2026-12-08)

### A1 · ByteVsSubword.svelte:68-70, "date only from 2024 and 2025": the timeline is right, this sentence is wrong (P2)
Same finding as P2-2 above (ledger C-125). MEGABYTE, submitted 12 May 2023: "Megabyte segments
sequences into patches and uses a local submodel within patches and a global model between
patches." It avoids paying full price per byte in the same way BLT and H-Net do, a year earlier.
- **Fix (lines 68-70):** "That multiplier is one reason frontier models still tokenize: the
  architectures that avoid paying for every byte are recent, MEGABYTE in 2023, BLT in 2024 and
  H-Net in 2025."
- Line 62 ("BLT and H-Net (2024 and 2025 in the timeline) group bytes into patches") names two
  examples without excluding others and can stay.

### A2 · Cached reads "10% or less": true on every current row, Gemini included; FieldGuide is the narrower one (P3)
Cached-read rate divided by input rate, from `PRICE_SNAPSHOT` at d8b7a89 (each rate confirmed on
the provider page today, C-105 to C-107):

| Row | Ratio | Row | Ratio |
|---|---|---|---|
| GPT-6.2 Astra | 0.05 | Claude Haiku 5.5 | 0.10 |
| GPT-6.2 Sol | 0.05 | Gemini 4 Carbon | 0.05 |
| GPT-6 Luna | 0.10 | Gemini 4 Neon | 0.05 |
| GPT-5.5 | 0.10 | Gemini 4 Hydrogen | 0.05 |
| GPT-5.4 mini | 0.10 | Gemini 3.8 Flash | 0.10 (also 0.10 after 2027-01-01: $0.15 / $1.50) |
| Claude Fable 5.2 | 0.025 | Gemini 3.5 Flash-Lite | 0.10 |
| Claude Opus 5.5 | 0.05 | *legacy* Claude Sonnet 4.6 | 0.10 |
| Claude Sonnet 5.5 | 0.05 | *legacy* GPT-4o 0.50 · GPT-3.5 Turbo none | |

- **Verdict:** `CachingSimulator.svelte:22` is TRUE as written, given that "current" excludes the
  three legacy rows. `FieldGuide.svelte:35` ("on current OpenAI and Anthropic models") is also
  TRUE but leaves Google out for no reason the data supports.
- **Fix (FieldGuide.svelte:35), to match the simulator:** "Past each model's minimum cacheable
  length, cache reads cost 10% or less of fresh input on every current model in §8, and 2.5% on
  Anthropic's top tier."
- **Optional (CachingSimulator.svelte:22), closes P3-5:** "Reading from the cache costs 10% of the
  input price or less on every current model in the table; the legacy GPT-4o row reads at half
  price."
- Ledger: C-117.

### A3 · §6 lede: the source said "many", about a set it found by looking near centroids, and its list was GPT-J (P2)
What Rumbelow & Watkins wrote, first post: "a revised hypothesis, that many of these tokens we
were seeing were among those closest to the centroid of the entire set of 50,257 tokens, turned
out to be correct." "These tokens" are the ones that "kept" turning up as "the nearest legal token
embedding to the centroid of each cluster". The list that follows is "the 50 closest-to-centroid
tokens for the GPT-J model". Second post: the hypothesis "turned out to be correct for GPT2-small
and GPT-J. However, the opposite was true for GPT2-xl".
- **Is the framing fair?** Partly. The direction is the source's own (weird tokens → near the
  centroid), so the essay does not test a converse the authors never stated. Two things are lost.
  The source says "many", the lede says "glitch tokens sit near the center", which reads as all.
  And the authors' set was selected by nearness to cluster centroids in the first place, with
  GPT-J as the headline list, while five of our seven specimens are famous for their behaviour
  and are measured on GPT-2 small. "Holds for two of seven" is therefore a correct measurement
  that does not contradict the authors' claim, and the lede should not read as if it did.
- **Fix (App.svelte:144-147):** "We tested a published observation, that many glitch tokens sit
  near the center of a model's embedding space. On GPT-2 small it holds for two of the seven
  specimens below."
- `EmbeddingCloud.svelte:233-236` ("found glitch tokens crowding the centroid ... in GPT-2 small
  and GPT-J (in GPT-2 XL the pattern was reversed)") matches the second post and can stay; adding
  "many" there too ("found many glitch tokens crowding") would make the two passages agree.
- Ledger: C-065 (history line). Verdict on the lede as written: MOSTLY_TRUE, confidence HIGH on
  the quotes, MEDIUM on the fairness judgement.

### A4 · Hunt-Lenox caption: it is a globe; the ostrich-egg globe's authenticity is contested (P2)
`src/App.svelte:153`: "The Hunt-Lenox Globe (c. 1510), the only historical map generally accepted
to bear the literal inscription HC SVNT DRACONES at the edge of the known world."
- Wikipedia, Hunt–Lenox Globe: "It is notable as the only known example of an historical map
  actually using the phrase HC SVNT DRACONES". "The Lenox Globe is a hollow red copper globe".
  "The phrase HIC SVNT DRACONES appears just below the equator on the eastern coast of Asia."
- Wikipedia, Ostrich Egg Globe: its map is "an extremely close, if not identical, match to the
  Hunt–Lenox Globe, a copper globe reliably dated to about 1510"; an "international research team
  dealing with the question of the globe's authenticity concluded that the globe is a synthetic
  replica, presumably made during a facsimile campaign of the Hunt-Lenox Globe in 1984-1985."
- **Verdict:** "generally accepted" is a fair hedge for the ostrich-egg dispute, and a globe is a
  map in the cartographic sense the source itself uses. The sentence still calls a globe "the
  only historical map" one clause after naming it a globe, and "at the edge of the known world"
  is looser than the source ("eastern coast of Asia", which the image alt text already says).
  MOSTLY_TRUE; both sources are Wikipedia, so MEDIUM confidence.
- **Fix:** "The Hunt-Lenox Globe (c. 1510). It is the only early globe or map generally accepted
  as authentic that bears the inscription HC SVNT DRACONES, here on the eastern coast of Asia."
- Ledger: C-071.

## Verdict in five lines

1. No P1: prices, caching rules, batch discount, token-count endpoint, §6 ranks and §7 figures are right.
2. Fix five sentences before publishing (P2-1, P2-2, P2-3, and addendum A3, A4); each has a replacement above.
3. Six P3s are optional; P3-2 and P3-6 are the ones most likely to be noticed later.
4. Google and OpenAI figures are MEDIUM confidence (summarized fetch); Anthropic and all computed claims are HIGH.
5. The ledger now covers every fact-bearing line the rewrite touched; pricing rows expire with the next provider change.

## Round 2 (wave 3)

Scope: `git diff 5e2d45b 669025b -- src README.md index.html scripts` (33 files). Same method:
recomputed on 669025b with the shipped tokenizers and `pricing.ts`; provider facts compared with
the pages fetched earlier today (quotes in ledger rows C-105 to C-119), plus one fresh fetch
(Land & Bartolo abstract).

**Verdict.** No P1, no P2. All five sentences flagged in round 1 are fixed and now check out. The
new reference panel is correct in every cell. Two P3s remain, both a single word.

**Coverage.** 54 claims (11 round-1 re-checks, 24 panel cells, 19 other changed lines) · 54 verifiable · 52 supported (0.96); 2 mostly true (P3). The provider
pages were not fetched again in this round; they were read 30 to 60 minutes before the diff
landed. OpenAI and Google cells stay at MEDIUM confidence for the reason given above.

### Findings

**R2-P3-1 · "the most expensive language in §7" holds on GPT-4o's tokenizer only**
- `src/App.svelte:203-204`: "Amharic, the most expensive language in §7, needs 6.2 times as many
  GPT-4o tokens as English."
- §7 lets the reader switch tokenizer, and on the other two Tamil leads: `cl100k Amharic 9.24,
  Khmer 9.36, Georgian 9.82, Tamil 10.0`; `gpt2 Tamil 20.1, Khmer 16.6, Georgian 13.7, Amharic
  9.36`. The 6.2 itself is right (`o200k Amharic:206:6.242`).
- Fix: "Amharic, the most expensive language in §7 for GPT-4o, needs 6.2 times as many tokens as
  English." Ledger C-132.

**R2-P3-2 · "a diverse set of newer models" adds a word the source does not have**
- `src/lib/GlitchTokens.svelte:82-83`. Abstract: "Our findings demonstrate the prevalence of such
  tokens across a diverse set of models." The abstract names no models.
- Fix: delete "newer" ("find undertrained tokens in a diverse set of models"). The preceding
  sentence, "The problem outlived these seven", already carries the point. Ledger C-099.

### Round-1 findings, re-checked

| Finding | Now | Verdict |
|---|---|---|
| P2-1 "since 2021" | App.svelte:221-223 "since 2015 (Gillick et al., arXiv:1512.00103)"; FrontierTimeline.svelte:97-98 "the tokenizer-free entries begin in 2021" | TRUE: submitted 1 December 2015, "reads text as bytes and outputs span annotations." |
| P2-2 / A1 "only from 2024 and 2025" | ByteVsSubword.svelte:88-90 "MEGABYTE, BLT and H-Net (2023 to 2025 in the timeline) group bytes into patches or learned chunks"; :94-95 "only a few years old" | TRUE; agrees with the timeline cards |
| P2-3 contraction | RegexPlayground.svelte:53-55 "GPT-2 and cl100k split off 't, while o200k keeps the contraction in one chunk" | TRUE: `R50K ["isn","'t"]`, `CL100K ["isn","'t"]`, `O200K ["isn't"]` |
| A3 §6 lede | App.svelte:162-164 "many glitch tokens sit near the center of a model's embedding space"; EmbeddingCloud.svelte:258 "found many glitch tokens crowding" | TRUE to the source's "many of these tokens" |
| A4 Hunt-Lenox | App.svelte:170 "Of the early maps and globes generally accepted as authentic, it is the only one inscribed HC SVNT DRACONES, here on the eastern coast of Asia." | TRUE (Wikipedia, MEDIUM) |
| P3-1 "often" | SpellItOut.svelte:99-102 "they can do what the last line of the box does" | fixed |
| P3-2 "3 to 8" | CostCalculator.svelte:218-225 "3 to 8.3 times"; "3,000 to 8,300 tokens of prompt" | TRUE: ratios 3.00 to 8.33; 1,000 × 3.0 and 1,000 × 8.3 |
| P3-3 ai.google.dev | pricing.ts:73 names aistudio.google.com/docs/pricing | fixed |
| P3-4 "unaltered" | genUdhr.ts:167 "the wording is unaltered", then the two changes | fixed |
| P3-5 / A2 cache reads | CachingSimulator.svelte:28 "(the legacy GPT-4o row pays half)"; FieldGuide.svelte:35 "every current model in §8" | TRUE; the two now agree |
| P3-6 GPT-4o note | pricing.ts:86 "OpenAI shuts down its remaining snapshots on 2027-01-14." | TRUE until that date; update the row afterwards |

### The §8 reference panel (`src/lib/CostReference.svelte`), cell by cell

"How to count exactly":

| Cell | Verdict | Evidence (ledger) |
|---|---|---|
| OpenAI, on your machine: GPT-5 family and GPT-4o with o200k_base | T | tiktoken `"gpt-5": "o200k_base"`, `"gpt-4o": "o200k_base"` (C-111) |
| OpenAI, API: `POST /v1/responses/input_tokens`, exact, tools and images; GPT-6 unpublished | T | "the API returns the exact count the model will receive." (C-108) |
| OpenAI, note: `usage.input_tokens_details.cached_tokens` | T | quoted path on the prompt-caching guide (C-119) |
| Anthropic, on your machine: not possible | T | no published tokenizer (C-118, C-067) |
| Anthropic, API: `POST /v1/messages/count_tokens`, free, rate-limited, system prompts, tools, images, PDFs; an estimate | T | "**free to use** but subject to requests per minute rate limits" ; "The token count is an **estimate**." (C-118) |
| Anthropic, note: about 30% more tokens since Claude 4.7; Claude against Claude | T | "approximately 30% more tokens for the same text" (C-118) |
| Google, on your machine: Gemma tokenizers, earlier models only, none priced here | T | loader keys stop at gemini-3.5-flash and 3.1; no gemini-4, 3.8 or 3.5-flash-lite key (C-119) |
| Google, API: count_tokens | T | "Call `count_tokens` with the input of the request." (C-119) |

"Prompt caching rules":

| Row | Minimum | Writing | Reading | Lifetime | Verdict |
|---|---|---|---|---|---|
| OpenAI GPT-5.6 and later | 1,024 | 1.25×; 2.5× for 12 hours | 5% Astra and Sol (0.40/8, 0.10/2), 10% Luna (0.01/0.10) | at least 30 minutes; 12 hours in the Responses API | T (C-110, C-117) |
| OpenAI, earlier | "varies by request settings"; 1,024 is the page's stated assumption | "No additional cache-write charge." | 10% on GPT-5.5 and 5.4 mini, 50% on GPT-4o | GPT-5.5 "Typically around 30 minutes, up to 24 hours."; older "5 to 10 minutes of inactivity" or 24h retention | T (C-110) |
| Anthropic | 512 on Fable 5.2, Opus 5.5, Sonnet 5.5, Haiku 5.5; 1,024 on Sonnet 4.6 | 1.25×; 2× one-hour | 10%; 5% Opus and Sonnet 5.5; 2.5% Fable 5.2 | 5 minutes, refreshed on use; one hour optional | T (C-118) |
| Google | 4,096 on Gemini 4 and 3.8 Flash; none listed for 3.5 Flash-Lite | hourly storage on explicit caches, listed for 3.8 Flash and 3.5 Flash-Lite | 5% on Gemini 4 (0.20/4, 0.15/3, 0.075/1.5), 10% on 3.8 Flash and 3.5 Flash-Lite | Gemini 4: implicit caching only | T (C-106) |

All nine source links under the two tables are the ones checked in round 1 (HTTP 200, content
read). Ledger C-131.

### Other changed lines

| Claim | Location | Verdict | Evidence |
|---|---|---|---|
| GPT-2 needs 2.3 times as many tokens as GPT-4o for the default three-language text | App.svelte:132 | T | `Three languages 52/29/23/27`; 52/23 = 2.26; the default is `PRESETS[0]` |
| ...and almost twice as many as the others for the Python preset | App.svelte:133 | T | `Python code 36/20/20/20` (1.8) |
| Amharic needs 6.2 times as many GPT-4o tokens as English | App.svelte:203 | T | `Amharic:206:6.242` |
| Amharic is the most expensive language in §7 | App.svelte:203 | MT | R2-P3-1 |
| Most expensive model charges 80 times the cheapest per input token | App.svelte:207-208, FieldGuide.svelte:25 | T | `rows 17 spread 80` |
| 2024 card: Hindi drops from 5.5 times the English to 1.6 | FrontierTimeline.svelte:59 | T | `cl100k Hindi:182:5.515` ; `o200k Hindi:54:1.636` |
| Llama 2 70B: at least 216K, almost seven times 32K | VocabTradeoff.svelte:127 | T | 216/32 = 6.75; paper: "at least 216K, 7 times larger than its vocabulary of 32K" |
| Field guide 1: o200k runs in CI; GPT-6, Claude, Gemini have endpoints; 4 characters per token is a rule of thumb | FieldGuide.svelte:15 | T | C-108, C-111, C-118, C-119 |
| Field guide 2: output costs several times input on every model; thinking billed as output | FieldGuide.svelte:20 | T | ratios 3.00 to 8.33; C-092 |
| Field guide 3: 80 times; "The essay does not measure quality" | FieldGuide.svelte:25 | T | C-117 |
| Field guide 4: compact JSON 41% fewer tokens | FieldGuide.svelte:30 | T | `struct 34 20`, 0.4118 |
| Field guide 5: reads 10% or less on every current model in §8; 2.5% on Anthropic's top tier | FieldGuide.svelte:35 | T | per-row ratios in C-131 |
| Field guide 6: 1.2 to 2 for most; 3.5 Khmer; 6.2 Amharic | FieldGuide.svelte:40 | T | 29 of 39; 3.515; 6.242 |
| Field guide 7: groups of up to three digits | FieldGuide.svelte:45 | T | unchanged, C-028 |
| Field guide 8: about 30% more tokens since Claude 4.7 | FieldGuide.svelte:50 | T | C-118 |
| Land & Bartolo: undertrained tokens in a diverse set of newer models | GlitchTokens.svelte:82 | MT | R2-P3-2 |
| "Google lists no caching minimum for this model" (3.5 Flash-Lite) | CachingSimulator.svelte:38 | T | the caching page's table lists Gemini 4, 3.8 Flash and 3.6 Flash only (MEDIUM) |
| Tool-use prompt 286 / up to 589; zero where unpublished | RequestLedger.svelte:98 | T | unchanged, C-118 |
| README: 39 other languages; one external request; estimates for Claude, Gemini, GPT-6 | README.md:5, 9, 13 | T | unchanged, C-130 |
| Title and subtitle "what each token costs (you)" | index.html:8, 15, 23; App.svelte:56 | n/a | not a factual claim; the three titles are identical |

### Numbers stated in more than one place

All agree on 669025b: Amharic 6.2 (App.svelte:186, :203; FieldGuide:40); Khmer 3.5 (App:185;
FieldGuide:40); Hindi 1.6 and 5.5 (MultilingualTax:124-125; FrontierTimeline:59); 29 of 39
(App:184) against "most languages" (FieldGuide:40); 80 times (App:208 and FieldGuide:25, both from
`PRICE_SPREAD`); 41% (StructuredTax:101; FieldGuide:30); about 30% (CostReference:29;
FieldGuide:50); 2.5% (CostReference:69; FieldGuide:35); "10% or less" (CachingSimulator:28;
FieldGuide:35; CostReference reading column); 1,024 (CachingSimulator:22, CostReference:53, :60,
:67; `cost.ts`); 2015 for the first byte model (App:221) against "entries begin in 2021" for the
timeline (FrontierTimeline:97), which no longer conflict. The provider paragraphs that round 1
checked in CachingSimulator and RequestLedger are gone from those files, so each caching and
counting rule is now stated once, in the panel.

### Ledger delta, round 2

Added C-131 (reference panel) and C-132 (Amharic superlative). History lines dated
"2026-12-08 pass-11 wave 3" on C-040, C-065, C-071, C-099, C-103, C-104, C-106, C-108, C-109,
C-110, C-113, C-117, C-118, C-119, C-124, C-125, C-126, C-129. C-124, C-125, C-126, C-129 and
C-071 are marked fixed. Open: C-132 and C-099 (one word each).

