# Structural & Pedagogical Review: *Token Atlas*

**Review date:** 2026-10-17  
**Scope:** Independent linear read of `src/App.svelte`, all child components in `src/lib/*.svelte`, supporting modules in `src/lib/*.ts`, and datasets in `src/lib/data/*.ts`, evaluated against the positioning and target audience in `DESIGN.md` §1 (*developers who use LLM APIs, ML-curious readers, Hacker News*).

---

## 1. Reader Journey (Section-by-Section Walkthrough)

**Target reader profile (`DESIGN.md:11-13`):** A software engineer who calls LLM APIs (OpenAI, Anthropic, Gemini, open-weights Llama), knows billing and context windows are measured in "tokens," and has seen viral LLM failure memes ("how many R's in strawberry?"), but treats tokenization as a black-box string splitter.

---

### Masthead & Navigation (`src/App.svelte:26-40`, `src/lib/AtlasNav.svelte:1-119`)
* **What happens:** Sets the cartographic metaphor (*"Token Atlas — An interactive map of how language models read text"*, `src/App.svelte:38-39`) with a sticky 10-section rail on wide viewports (`>= 1150px`, `src/lib/AtlasNav.svelte:71`).
* **Pedagogical note:** Clean entry, though the subtitle frames the essay around *how models read text* (curiosity) without mentioning *what it costs you* (the practical hook emphasized in `DESIGN.md:11-12`).

---

### §1 · The Strawberry (`src/App.svelte:43-53`)
**Components:** `src/lib/StrawberryHook.svelte:1-81`, `src/lib/SpellItOut.svelte:1-133` (using `src/lib/TokenizedText.svelte:1-62`, `src/lib/TokenChips.svelte:1-89`, `src/lib/TokenInspector.svelte:1-80`)

* **What the reader knows on arrival:** LLMs famously struggled to count the three R's in "strawberry"; APIs process text as tokens.
* **New concepts introduced:**
  1. Models see atomic integer token IDs (`#73700`), not individual characters (`src/App.svelte:46-47`, `src/lib/StrawberryHook.svelte:47-52`).
  2. Leading whitespace (`␣strawberry`) is fused into the token itself (`src/lib/StrawberryHook.svelte:47`, `src/lib/SpellItOut.svelte:50`).
  3. Context sensitivity: adjacent characters (`"strawberry"`, `,strawberry`) cause the exact same letters to be re-cut into different subword tokens (`src/lib/SpellItOut.svelte:48-55`).
  4. Every token has an integer ID, a UTF-8 byte sequence (hex), and a decoded string (`src/lib/TokenInspector.svelte:17-26`).
  5. Why modern models pass: chain-of-thought spelling out letter-by-letter plus memorized spelling facts (`src/lib/SpellItOut.svelte:77-88`).
* **What the widgets ask them to do:**
  * `StrawberryHook`: Edit a textarea initialized to `'How many R’s are in the word strawberry?'` (`src/lib/StrawberryHook.svelte:7,38`) and hover token chips (`cl100k`).
  * `SpellItOut`: Edit a 3-line textarea initialized to `' strawberry\n"strawberry"\n,strawberry'` (`src/lib/SpellItOut.svelte:23,60-65`) where each line is tokenized independently in `cl100k`, and hover chips to compare IDs and splits.
* **What they should be able to do or predict afterwards:** Predict that a common English word mid-sentence is a single opaque token ID (hiding its internal letters), that punctuation/spaces before a word change how it splits, and that separating letters (`s t r a w b e r r y`) forces each letter into its own token so the model can count them.
* **Does the section achieve that? Flags:**
  * **Broken widget–prose contract in `SpellItOut` (`src/lib/SpellItOut.svelte:13-17,23,77-88`):** The closing paragraph (`src/lib/SpellItOut.svelte:78-86`) states: *"Spelling the word out turns each letter into its own token, and counting becomes tractable... Reasoning models learned to do exactly what this demo does: spell the word out letter by letter in their working text before counting."* As the comment at `src/lib/SpellItOut.svelte:13-17` admits, an earlier "spell-it-out" toggle was removed, and the default input (`' strawberry\n"strawberry"\n,strawberry'`, line 23) never spells the word out letter-by-letter! In all three default rows, the double `rr` remains hidden inside the single subword token `berry`.
  * **Fragile callout condition in `StrawberryHook` (`src/lib/StrawberryHook.svelte:25-27,45-54`):** `strawberryToken` looks for `tokens.find((t) => t.text.trim().toLowerCase() === 'strawberry')`. If a curious reader edits the textarea to just `strawberry` (removing the leading space) or `"strawberry"`, the word splits into `str|aw|berry`, `strawberryToken` becomes `null`, and the entire explanation callout (`{#if strawberryToken}`, lines 45–54) disappears instead of explaining *why* removing the leading space split the word into three tokens (where `berry` *still* hides two R's).
  * **Concepts used before introduction:**
    * `TokenInspector.svelte:18-26` immediately exposes hex byte values (`20 73 74 72...`) and `partial UTF-8 byte sequence` on hover before §2 introduces UTF-8 bytes.
    * `TokenChips.svelte:21` renders spaces as `␣` and newlines as `⏎` with alternating parchment backgrounds (`src/lib/TokenChips.svelte:26`), without a one-line visual key on first appearance explaining that each bordered box is one token and `␣` denotes a space character belonging to that token.

---

### §2 · What Is a Token? (`src/App.svelte:55-62`)
**Component:** `src/lib/WhatIsAToken.svelte:1-172`

* **What the reader knows on arrival:** Models read tokens (not letters), and surrounding spaces/punctuation change how words split.
* **New concepts introduced:**
  1. The three simultaneous representations of a string: Unicode **characters**, **UTF-8 bytes**, and **tokens** (`src/lib/WhatIsAToken.svelte:37-40,53-57`).
  2. The **256-byte base alphabet** ("byte floor") and **byte-fallback fragments** (hatched `◌` chips, `src/lib/TokenChips.svelte:28,67-83`): why any Unicode string is encodable without an `[UNK]` token (`src/lib/WhatIsAToken.svelte:61-67`).
  3. Word-boundary markers across tokenizer families: `Ġ` (GPT-2 byte-level BPE), `▁` (SentencePiece / T5 / Llama 1–2), and `##` (WordPiece / BERT) (`src/lib/WhatIsAToken.svelte:26-30,70-84`).
* **What the widget asks them to do:** Edit an input initialized to `'café 🍓 𠜎'` (`src/lib/WhatIsAToken.svelte:7,45`) or click 6 preset buttons (`'café 🍓 𠜎'`, `'the'`, `'strawberry'`, `'価格'`, `'🇺🇦'`, `'\t  if x:'`, `src/lib/WhatIsAToken.svelte:9,47-51`), watch character / UTF-8 byte / token (`o200k`) counters update, and hover hatched `◌` chips to see raw byte fragments.
* **What they should be able to do or predict afterwards:** Predict that ASCII characters take 1 UTF-8 byte while emoji/rare CJK take 3–4 bytes; predict that characters absent from a tokenizer's learned merges shatter into multiple byte-level tokens rather than failing.
* **Does the section achieve that? Flags:**
  * **Unannounced tokenizer switch (`cl100k` → `o200k`) and confusing `'strawberry'` preset (`src/lib/WhatIsAToken.svelte:9,18,56`):** §1 used `cl100k` (labeled "GPT-4"); §2 switches to `o200k` (labeled only with a muted `(o200k)` tag at line 56 before `o200k` is ever defined). Worse, clicking the preset button `'strawberry'` (`src/lib/WhatIsAToken.svelte:9`) inputs bare `strawberry` *without* a leading space, which splits into **3 tokens** (`str|aw|berry`)—contradicting the reader's fresh memory of §1 if they missed the leading-space nuance.
  * **Disconnected subsection (`<h3>Where did the spaces go? The boundary-marker decoder ring</h3>`, `src/lib/WhatIsAToken.svelte:70-84`):** This table introduces `Ġ`, `▁`, and `##` as the "costumes" spaces wear. **None of these three markers appear anywhere in the widget above!** Because `TokenChips.svelte:21` converts decoded spaces to `␣`, the reader never sees `Ġ` or `▁` anywhere in the essay, and `##` only appears in §3's `FourAlgorithms.svelte:11,49`. Placing this table in §2 answers a question the widget never raised and introduces `SentencePiece` and `WordPiece` before §3.

---

### §3 · Where Tokens Come From (`src/App.svelte:64-83`)
**Components:** `src/lib/Plate.svelte:1-109`, `src/lib/BpeAnimation.svelte:1-146` (`src/lib/bpeTrain.ts:1-119`, `src/lib/data/bpe-merges.json:1-620`), `src/lib/FourAlgorithms.svelte:1-150` (`src/lib/miniTokenizers.ts:1-99`, `src/lib/data/mini-tokenizers.json:1-10143`)

* **What the reader knows on arrival:** Tokens are learned chunks built on top of bytes.
* **New concepts introduced:**
  1. **Byte-Pair Encoding (BPE) training:** Starting from an initial character/byte vocabulary, counting adjacent pairs in a training corpus, and iteratively fusing the most frequent pair into a new token (`src/App.svelte:67-70`, `src/lib/BpeAnimation.svelte:48-61`).
  2. The inverse relationship between vocabulary size and token sequence length during BPE training (`src/lib/BpeAnimation.svelte:49-50`).
  3. Three subword algorithms trained on the same corpus (*Alice in Wonderland*, vocab 1,000): **BPE** (replays ranked merge list), **WordPiece** (greedy longest-prefix match with `##`), and **Unigram** (probabilistic segmentation via Viterbi) (`src/lib/FourAlgorithms.svelte:9-13,21-26,56-63`).
* **What the widgets ask them to do:**
  * `BpeAnimation`: Click Play/Pause or drag a range scrubber from step `0` to `64` (`src/lib/BpeAnimation.svelte:34-45`) over Shakespeare's Sonnet 18, watching the most frequent adjacent pair merge and highlight in rust (`tok--new`).
  * `FourAlgorithms`: Click 9 preset word buttons (`tokenization`, `unhappiness`, `transformers`, etc., `src/lib/FourAlgorithms.svelte:28-37`) to compare how BPE, WordPiece, and Unigram segment each word.
* **What they should be able to do or predict afterwards:** Step through how BPE constructs a merge table from corpus frequencies and understand how BPE encoding replays that merge priority list.
* **Does the section achieve that? Flags:**
  * **Pedagogical contradiction in `BpeAnimation` (`src/lib/data/bpe-merges.json:48-115`, `src/lib/bpeTrain.ts:61-118`):** Because `BpeAnimation` runs naive character-level BPE over the raw sonnet *without* pre-tokenization, **Step 1 merges `'e'` + `' '` → `'e␣'`**, Step 2 merges `'s'` + `' '` → `'s␣'`, Step 3 merges `'d'` + `' '` → `'d␣'`, and later steps merge across words and newlines (`',\n'`, `'e␣t'`, `';\nAnd␣'`)! In §1 and §2, the reader was taught that spaces attach to the **start** of words (`␣strawberry`, `"Ġthe" = " the"`). Watching `BpeAnimation` glue spaces onto the **ends** of words (`e␣`, `s␣`, `d␣`) and merge across word boundaries—with zero explanation until §5 introduces pre-tokenization regexes—teaches the wrong mechanics at the exact moment the reader is watching the algorithm work.
  * **Undefined jargon & restricted interactivity in `FourAlgorithms` (`src/lib/FourAlgorithms.svelte:12,28-37,60`):**
    * Uses *"Viterbi over piece probabilities"* (`src/lib/FourAlgorithms.svelte:12,60`) without defining Viterbi or piece probabilities.
    * Component is named `FourAlgorithms.svelte` (comment at line 4 says *"Four algorithms, one word... plus the byte/character floor"*), yet only shows **3 columns**.
    * Only allows clicking 9 preset buttons (`src/lib/FourAlgorithms.svelte:28-37`), even though `src/lib/miniTokenizers.ts:92-98` implements live client-side `bpeEncode`, `wordpieceEncode`, and `unigramEncode` capable of tokenizing any lowercase English word the user types!
    * Doesn't tell the reader which real-world models use WordPiece (BERT) vs. Unigram (T5, Llama 1/2, Gemma) vs. byte-level BPE (GPT-2/4/4o, Llama 3), making it feel like an academic detour.

---

### §4 · The Same Text, Four Mapmakers (`src/App.svelte:85-94`)
**Components:** `src/lib/TokenizerComparison.svelte:1-115`, `src/lib/NumberTokens.svelte:1-135`

* **What the reader knows on arrival:** How BPE learns merges from a corpus and how individual tokens are inspected.
* **New concepts introduced:**
  1. Direct comparison of 4 real production tokenizers (`GPT-2`, `GPT-4`, `GPT-4o`, `Llama 3`, `src/lib/TokenizerComparison.svelte:17-22`) on the same input.
  2. How tokenizers split numbers: `GPT-2` has arbitrary learned digit runs (`123|45|67`), whereas `cl100k`, `o200k`, and `Llama 3` cap digit runs at **up to 3 digits left-to-right** (`123|456|7`), shifting a digit's place value depending on number length (`src/lib/NumberTokens.svelte:45-48,74-76`).
  3. Why per-digit tokenization (Llama 1, Mixtral, Gemma), right-to-left comma grouping (`1,234,567` → `1|,|234|,|567`), or value-scaled tokens (xVal) improve arithmetic (`src/lib/NumberTokens.svelte:53-56,76-82`).
* **What the widgets ask them to do:**
  * `TokenizerComparison`: Edit a shared textarea (default `'The answer is 1234567.89; 你好, world!'`, `src/lib/TokenizerComparison.svelte:9,43`) and inspect 4 side-by-side columns.
  * `NumberTokens`: Type digits into an input (default `'1234567'`, `src/lib/NumberTokens.svelte:7,52`) and toggle `"add thousands separators"` (`src/lib/NumberTokens.svelte:54-56`).
* **What they should be able to do or predict afterwards:** Predict that `GPT-4o` and `Llama 3` compress non-English text into fewer tokens than `GPT-2`/`GPT-4`, and predict that any integer in `GPT-4`/`GPT-4o`/`Llama 3` is sliced left-to-right into 3-digit chunks unless commas force right-to-left thousands alignment.
* **Does the section achieve that? Flags:**
  * `NumberTokens.svelte` is one of the best pedagogical widgets in the entire essay: a tight hypothesis, a single checkbox that visibly flips `123|456|7` (left-aligned) into `1|,|234|,|567` (place-value aligned), and a clear explanation of the downstream model effect.
  * **`TokenizerComparison.svelte` is under-scaffolded (`src/lib/TokenizerComparison.svelte:40-66`):** Unlike `DESIGN.md:89-100` (which specified 8 curated demo prompts: simple English, strawberry, Python code, numbers, emoji/Unicode, trailing whitespace, multilingual, anomalous token), `TokenizerComparison` has **no preset buttons and zero explanatory prose**. A reader who does not invent their own test strings for Python indentation, `CamelCase`, trailing spaces, or UUIDs will only see the single default sentence before scrolling straight into `NumberTokens`.

---

### §5 · Under the Hood: Why the Counts Differ (`src/App.svelte:96-114`)
**Components:** `src/lib/TokenizerInternals.svelte:1-231`, `src/lib/RegexPlayground.svelte:1-121` (`src/lib/pretokenize.ts:1-34`), `src/lib/VocabTradeoff.svelte:1-162`

* **What the reader knows on arrival:** `GPT-2`, `GPT-4`, `GPT-4o`, and `Llama 3` produce different token counts on the same text.
* **New concepts introduced:**
  1. OpenAI's tokenizer names and exact vocabulary sizes: `cl100k_base` (`100,277` tokens) vs. `o200k_base` (`200,019` tokens) (`src/lib/TokenizerInternals.svelte:10,41-44,95-96`).
  2. The **two-stage architecture of byte-level BPE**: Stage 1 is the **pre-tokenization regex** (splits text into coarse chunks that merges can never cross); Stage 2 is the greedy **byte-pair merge loop** within each chunk (`src/lib/TokenizerInternals.svelte:83-91`).
  3. Vocabulary budget allocation: `o200k` spent its extra ~100k slots on multilingual words, CJK, and emoji, eliminating `cl100k`'s UTF-8 byte-fallback fragments (`src/lib/TokenizerInternals.svelte:93-111`).
  4. Evolution of the pre-tokenization regex across `r50k`, `cl100k`, and `o200k` (digit-run cap `\p{N}{1,3}`, CamelCase splitting, contractions, whitespace, `src/lib/TokenizerInternals.svelte:113-128`, `src/lib/RegexPlayground.svelte:23-55`).
  5. The **vocabulary size trade-off**: **fertility** (tokens/word) vs. **embedding/unembedding parameter inflation** (`2 × vocab × d_model`) and undertrained rare tokens (`src/lib/TokenizerInternals.svelte:130-138`, `src/lib/VocabTradeoff.svelte:40-52,90-100`).
* **What the widgets ask them to do:**
  * `TokenizerInternals`: Edit a textarea (`'Спасибо! 🙏 訂閱を解約'`, `src/lib/TokenizerInternals.svelte:15,49`) comparing `cl100k_base` (`18` tokens, heavy `◌` byte fallback) vs. `o200k_base` (`8` tokens).
  * `RegexPlayground` (inside `<details class="expedition">`, `src/App.svelte:104-112`): Edit `'The price is 1234567, isn’t that a LotOfMoney?\n  indented'` (`src/lib/RegexPlayground.svelte:7,32`) to inspect pre-BPE regex chunks across `GPT-2 · r50k`, `GPT-4 · cl100k`, and `GPT-4o · o200k`.
  * `VocabTradeoff`: Toggle between `Russian` and `English` samples (`src/lib/VocabTradeoff.svelte:14-18,55-60`) and drag a `d_model` slider (`768` to `8192`, default `4096`, `src/lib/VocabTradeoff.svelte:22,61-71`) to watch `Embedding params` (`2 × vocab × d_model`) change alongside `Fertility (tok/word)`.
* **What they should be able to do or predict afterwards:** Explain the two stages of byte-level BPE, predict where `o200k`'s pre-tokenizer prevents merges (across CamelCase, 3-digit groups, punctuation), and explain why vocabulary size cannot be increased without bound.
* **Does the section achieve that? Flags:**
  * **Cognitive overload:** §5 packs 3 interactive widgets, 2 `<details>` disclosures, and 5 major concepts into one section.
  * **Undefined transformer architecture jargon (`src/lib/TokenizerInternals.svelte:133-135`, `src/lib/VocabTradeoff.svelte:41,50-51,62`):** Uses `d_model`, *"the token-embedding and output matrices are each `vocab × d_model`"*, and *"the final softmax"* without ever defining `d_model` (the width of each token's embedding vector) or why `params = 2 * vocab * dModel` multiplies by 2 (input embedding matrix + output unembedding/LM-head matrix).
  * **Decorative / non-revelatory slider in `VocabTradeoff` (`src/lib/VocabTradeoff.svelte:41,61-71`):** Dragging the `d_model` slider from `768` to `8192` simply multiplies the right-hand column (`2 * vocab * dModel`) by a scalar constant for all rows equally. It does not change fertility, does not compare embedding parameters against total model parameters (e.g., showing that a 200k vocab is a huge fraction of a 1B model's weights but a tiny fraction of a 70B model's weights—which is the actual point of the Tao et al. 2024 scaling law cited at lines 93–96!).

---

### §6 · The Multilingual Tax (`src/App.svelte:116-132`)
**Components:** `src/lib/Plate.svelte:1-109`, `src/lib/MultilingualTax.svelte:1-186` (`src/lib/taxStats.ts:1-60`, `src/lib/data/udhr.ts:1-36`, `src/lib/data/udhr.json:1-370`)

* **What the reader knows on arrival:** Tokenizers have finite vocabularies; scripts under-represented in the vocabulary split into shorter subwords or raw UTF-8 bytes.
* **New concepts introduced:**
  1. Measuring the cross-linguistic **tokenization tax** (`tokens(lang) / tokens(English)`) across 25 languages translating the exact same passage (UDHR Article 1, `src/lib/taxStats.ts:25-26,38-55`).
  2. **Effective context-window compression**: a language with a `2.5×` token ratio fits only `40%` (`1 / ratioVsEnglish`) as much meaning into a 128K context window (`src/lib/MultilingualTax.svelte:58-60,106-115`).
  3. How vocabulary expansion (`cl100k` → `o200k`) compresses non-Latin scripts and re-orders the ranking, without eliminating the structural English baseline advantage (`src/lib/MultilingualTax.svelte:16-38,112-115`).
* **What the widget asks them to do:** Click among 25 language buttons (dynamically sorted by multiplier badge `1.0×`–`4.9×+`, defaulting to Korean `'ko'`, `src/lib/MultilingualTax.svelte:7,65-77`) and toggle between `GPT-4` (`cl100k`), `GPT-4o` (`o200k`), and `GPT-2` (`gpt2`) (`src/lib/MultilingualTax.svelte:10-14,78-87`).
* **What they should be able to do or predict afterwards:** Quantify the 1.5×–4×+ token surcharge and proportional context-window reduction for non-English text, and see how `o200k` slashes that surcharge compared to `cl100k`.
* **Does the section achieve that? Flags:**
  * **Strong, instructive widget:** Opening on Korean (`selected = 'ko'`, line 7) and dynamically re-sorting the 25 language buttons with live `×` badges when switching between `GPT-4`, `GPT-4o`, and `GPT-2` delivers the thesis immediately and visually.
  * **Minor omission:** `ENCODINGS` (`src/lib/MultilingualTax.svelte:10-14`) includes `GPT-4`, `GPT-4o`, and `GPT-2`, omitting `Llama 3` (which was present in §4 and §5 and has a 128k vocab that sits interestingly between `cl100k` and `o200k`).

---

### §7 · Terra Incognita: Glitch Tokens (`src/App.svelte:134-152`)
**Components:** `src/lib/Plate.svelte:1-109`, `src/lib/GlitchTokens.svelte:1-234` (`src/lib/data/glitchTokens.ts:1-111`), `src/lib/EmbeddingCloud.svelte:1-235`

* **What the reader knows on arrival:** Tokenizers build vocabularies from corpus frequency (§3), and large vocabularies can leave rare tokens with little training signal (§5).
* **New concepts introduced:**
  1. **Corpus mismatch between tokenizer and model:** Strings that repeated thousands of times in raw web scrapes used to train the `GPT-2` (`r50k_base`) tokenizer (e.g., Reddit `r/counting` usernames `␣SolidGoldMagikarp`, `␣davidjl`, or Pastebin UI text `rawdownloadcloneembedreportprint`) earned single token IDs, but were filtered out of the *model's* training set (`src/lib/GlitchTokens.svelte:16-20`, `src/lib/data/glitchTokens.ts:38-110`).
  2. **Undertrained embeddings:** Because the model rarely or never saw those token IDs during training, their embedding vectors received almost no gradient updates, causing refusals, substitutions, and hallucinations when prompted (`src/lib/GlitchTokens.svelte:18-25`).
  3. **Lifecycle across tokenizer generations:** In `cl100k`, 6 of the 7 classic GPT-2 glitch strings shatter into ordinary subwords (leaving `␣davidjl` #99944 as the lone survivor, `src/lib/GlitchTokens.svelte:58-70`), while `o200k` exhibits a different bug: **"unreachable" tokens** (like id 3914 `\n//`) that exist in the vocabulary table but can never be emitted because the pre-tokenization regex splits them first (`src/lib/GlitchTokens.svelte:77-84`).
  4. **Embedding-space geometry (`EmbeddingCloud`):** Testing the folklore claim that GPT-2 glitch tokens cluster near the centroid of the 50,257-token embedding cloud (`src/lib/EmbeddingCloud.svelte:157-191`).
* **What the widgets ask them to do:**
  * `GlitchTokens`: Click 7 specimen cards (`src/lib/GlitchTokens.svelte:28-51`) to inspect each token's GPT-2 ID, origin, failure mode, and live `cl100k` re-tokenization (`src/lib/GlitchTokens.svelte:53-75`).
  * `EmbeddingCloud`: Click a second row of 7 glitch-token buttons (`src/lib/EmbeddingCloud.svelte:165-174`) to highlight that token and its 10 nearest 768D neighbors on a 2D UMAP canvas and read its centroid distance percentile (`src/lib/EmbeddingCloud.svelte:176-191`).
* **What they should be able to do or predict afterwards:** Explain how a tokenizer/model training-data mismatch creates "unspeakable" glitch tokens, why re-tokenizing usually cures them, and how pre-tokenization regexes can create dead/unreachable vocabulary entries.
* **Does the section achieve that? Flags:**
  * **Broken widget coupling (`src/lib/GlitchTokens.svelte:10` vs. `src/lib/EmbeddingCloud.svelte:31,165-174`):** `GlitchTokens` and `EmbeddingCloud` sit stacked in the same section (`src/App.svelte:150-151`) and display the **exact same 7 specimens**, yet their selection states are completely independent! Clicking `davidjl` or `rawdownloadcloneembedreportprint` in the `GlitchTokens` cabinet does not update `EmbeddingCloud` below it (violating `DESIGN.md:80`: *"Click a token in the gallery → highlight in 2D UMAP cloud; show neighbors"*).
  * **`EmbeddingCloud` canvas is largely decorative / un-inspectable (`src/lib/EmbeddingCloud.svelte:112-127,157-191`):**
    * The prompt text says *"Select one to see its ten nearest neighbors in the original 768-dimensional space"* (`src/lib/EmbeddingCloud.svelte:160-162`), and the canvas draws 10 rust lines to `sel.neighbors_768d` (`lines 117-125`), **but never displays the text or IDs of those 10 neighbor tokens!** Nor can the user hover or click any point on the canvas. Seeing 10 unlabeled straight lines spiderweb across a 2D UMAP projection (where 2D Euclidean distance doesn't even equal 768D distance) teaches the reader nothing about *which* tokens neighbor the glitch token.
    * Undefined ML jargon: *"UMAP"*, *"centroid"*, *"gradient"*, and *"checkpoint-specific: it reverses for GPT-2 XL"* (`src/lib/GlitchTokens.svelte:19-23`, `src/lib/EmbeddingCloud.svelte:158-190`) are used without brief explanation.

---

### §8 · What It Costs You (`src/App.svelte:154-163`)
**Components:** `src/lib/CostCalculator.svelte:1-270` (`src/lib/cost.ts:1-32`, `src/lib/data/pricing.ts:1-202`, `src/lib/data/livePricing.ts:1-78`), `src/lib/StructuredTax.svelte:1-135`, `src/lib/CachingSimulator.svelte:1-167`

* **What the reader knows on arrival:** Token counts vary by tokenizer, script, and vocabulary size.
* **New concepts introduced:**
  1. Translating token counts into dollar bills across 18 models (OpenAI, Anthropic, Google, Meta/Groq): **price per token varies by >100×** across tiers while token count varies by ~1.5–2× (`src/lib/CostCalculator.svelte:81-138`, `src/lib/data/pricing.ts:62-201`).
  2. **Open vs. proprietary tokenizers:** OpenAI (`o200k_base`, `cl100k_base`) and Meta (`Llama 3`) publish open tokenizers that run locally; Anthropic and Google do not, so local counts are `o200k` proxies, and Claude Opus 4.7+ uses a tokenizer that can emit **up to 35% more tokens** (`src/lib/CostCalculator.svelte:140-152`).
  3. **The structured-text tax:** Pretty-printed JSON indentation and newlines are billed tokens; minifying JSON cuts token count by ~40% (`src/lib/StructuredTax.svelte:49-78`).
  4. **Prompt caching economics:** Reusing a byte-identical token prefix discounts cache reads by 50%–90% (with a 1.25× write fee on Anthropic's 5-min TTL), and changing a single early token invalidates the cache (`src/lib/CachingSimulator.svelte:40-86`).
* **What the widgets ask them to do:**
  * `CostCalculator`: Edit a textarea (`'¿Cómo cancelo mi suscripción? 訂閱を解約したい。Спасибо! 🙏'`, `src/lib/CostCalculator.svelte:17,69`) and choose request volume (`1`, `1,000`, `1,000,000`, `src/lib/CostCalculator.svelte:22,74-78`) to compare token counts and input cost across 18 models.
  * `StructuredTax`: Edit a pretty-printed JSON payload (`src/lib/StructuredTax.svelte:5-11,56`) and click `Minify` (`src/lib/StructuredTax.svelte:60`) to see the `o200k` token count drop.
  * `CachingSimulator`: Adjust `system-prompt tokens` (`1500`), `unique tokens / call` (`120`), `requests` slider (`1`–`2000`, default `200`), and toggle `OpenAI (automatic)` vs. `Anthropic (explicit)` (`src/lib/CachingSimulator.svelte:49-61`).
* **What they should be able to do or predict afterwards:** Estimate API spend across model tiers, minify machine-to-machine JSON in prompts, and design prompts with a static prefix to maximize cache hits.
* **Does the section achieve that? Flags:**
  * **Omits Output and Reasoning tokens (`src/lib/CostCalculator.svelte:86,125`, `src/lib/cost.ts:14-20`):** See §3 (Gaps) and §4 (Arguments) below—`CostCalculator` only computes *input* cost even though `src/lib/data/pricing.ts:36-37,64-200` has `outputPerM` for every model.
  * **`StructuredTax` hides the token chips (`src/lib/StructuredTax.svelte:59-70`):** Clicking `Minify` changes a number (`39 tokens` → `22 tokens`), but doesn't render `<TokenChips>` so the reader cannot visually see the indentation (`␣␣␣␣`, `⏎`) tokens vanish.
  * **Misleading provider toggle in `CachingSimulator` (`src/lib/CachingSimulator.svelte:10,17-21,57-60`):** See §4 (Arguments) below.

---

### §9 · Is Tokenization on Its Way Out? (`src/App.svelte:165-174`)
**Components:** `src/lib/FrontierTimeline.svelte:1-170`, `src/lib/ByteVsSubword.svelte:1-135`

* **What the reader knows on arrival:** Subword tokenization compresses text into fewer units but introduces arbitrary boundary quirks, multilingual skew, and glitch tokens.
* **New concepts introduced:**
  1. Chronological history from 1994 (Gage's BPE) through 2016–2019 subword tokenizers to 2021–2025 tokenizer-free / dynamic-chunking models (`ByT5`, `CANINE`, `MEGABYTE`, Meta's `Byte Latent Transformer`, `H-Net`, `src/lib/FrontierTimeline.svelte:12-69`).
  2. Why subword tokenization persists at frontier scale: raw UTF-8 bytes are ~3–4× longer than subword token sequences, and transformer attention cost grows quadratically with sequence length (`src/lib/ByteVsSubword.svelte:28-33,55-72`).
* **What the widgets ask them to do:**
  * `FrontierTimeline`: Click 8 year tabs (`1994` to `2025`, `src/lib/FrontierTimeline.svelte:79-94`) to read a short card for each milestone.
  * `ByteVsSubword`: Edit an input (`'नमस्ते दुनिया, tokenization tax 🌍'`, `src/lib/ByteVsSubword.svelte:7,37`) to see `characters`, `tokens (o200k)`, `UTF-8 bytes`, and the `bytes / tokens` multiplier (`src/lib/ByteVsSubword.svelte:40-59`).
* **What they should be able to do or predict afterwards:** Explain the trade-off between fixed subword vocabularies and byte-level models (sequence length blowup in quadratic attention vs. learned dynamic byte patches in BLT/H-Net).
* **Does the section achieve that? Flags:**
  * **Decorative / redundant widgets:**
    * `FrontierTimeline.svelte:79-102` is a tab switcher hiding 8 short text blurbs behind 8 clicks; nodes `1994`, `2016`, `2018`, and `2019` (`lines 13-40`) repeat history already covered in §2–§5.
    * `ByteVsSubword.svelte:40-53` is a near-exact duplicate of the 3-counter widget in §2 (`WhatIsAToken.svelte:53-57`), minus the token chips! Furthermore, while its prose argues that attention cost grows with *"the square of the sequence length"* (`src/lib/ByteVsSubword.svelte:31-32`), the widget only computes the linear ratio `bytes / tokens` (`line 24`), never showing the quadratic $(N_{\text{bytes}} / N_{\text{tokens}})^2$ attention blowup or how dynamic byte patching (BLT/H-Net) groups high-entropy vs. low-entropy bytes.

---

### §10 · The Field Guide & Credits (`src/App.svelte:176-186`)
**Components:** `src/lib/FieldGuide.svelte:1-96`, `src/lib/Credits.svelte:1-119` (`src/lib/data/credits.ts:1-109`)

* **What the reader knows on arrival:** The complete conceptual and economic story of tokenization.
* **New concepts introduced:** Synthesizes 7 actionable engineering rules with section cross-references (`§2, §8`, `§8`, `§6`, `§4, §8`, `src/lib/FieldGuide.svelte:5-41`).
* **What the widget asks them to do:** Static numbered list (no interactive widget), followed by `Credits.svelte`.
* **What they should be able to do or predict afterwards:** Apply the 7 rules in production LLM engineering.
* **Does the section achieve that? Flags:**
  * The 7 rules in `FieldGuide.svelte:5-41` and the closing epigram (*"The map is not the territory, but the bill is computed on the map. Read the map."*, `lines 53-56`) are sharp and memorable.
  * However, `Credits.svelte:9-33` immediately follows that closing line with a huge uncollapsed `<footer class="credits">` printing 5 full verbatim legal license blockquotes (~300 words), which visually anticlimaxes the ending of the essay.

---

## 2. Flow, Pacing, Repetitions, and Section Order

### Where Momentum Sags
1. **Sag 1 — Late §2 through late §3 (`src/lib/WhatIsAToken.svelte:70-84` & `src/lib/FourAlgorithms.svelte:1-150`):** Right after the fast, high-interest Strawberry hook (§1) and byte-fallback counter (§2), the essay detours into `Ġ`/`▁`/`##` notation (`WhatIsAToken.svelte:70-84`) and a 3-column comparison of `BPE` vs. `WordPiece` vs. `Unigram`/Viterbi (`FourAlgorithms.svelte:1-150`). Because all 4 real tokenizers in the rest of the essay (`gpt2`, `cl100k`, `o200k`, `llama3`) use byte-level BPE, front-loading WordPiece and Unigram before the reader has even seen two real LLM tokenizers compared (§4) slows the first act down.
2. **Sag 2 — The middle of §5 (`src/App.svelte:103-114`, `src/lib/TokenizerInternals.svelte:113-139`, `src/lib/RegexPlayground.svelte`, `src/lib/VocabTradeoff.svelte`):** Stacking three widgets and two `<details>` blocks in a single section creates an academic wall right before the essay's most visceral human and economic sections (§6 Multilingual Tax and §8 Cost).
3. **Sag 3 — §9 (`src/lib/FrontierTimeline.svelte` + `src/lib/ByteVsSubword.svelte`):** After the practical climax of §8, clicking through 8 static timeline tabs starting in 1994 and seeing the §2 character/byte/token counter a second time feels repetitive rather than forward-looking.

### Missing or Weak Transitions
1. **Structural splice error inside §5 (`src/App.svelte:103-114` vs. `src/lib/TokenizerInternals.svelte:113-139`):**
   * Look at the end of `TokenizerInternals.svelte`:
     * Lines `113-128` introduce `<h3>Difference 2: the pre-tokenization regex (a minor tweak)</h3>` with an inline `<details>` showing the abridged regex patterns.
     * Lines `130-138` introduce `<h3>“Better” is a trade-off, not a free lunch</h3>` (explaining `vocab × d_model` embedding matrices and undertrained glitch tokens).
   * Then `src/App.svelte:104-113` inserts `<details class="expedition"><summary>Side expedition: the pre-tokenizer regex</summary>...<RegexPlayground /></details>` **after** line 138 of `TokenizerInternals`, and then renders `<VocabTradeoff />` (which opens at `src/lib/VocabTradeoff.svelte:47-52` by re-introducing the exact same `vocab × d_model` trade-off!).
   * In other words, `RegexPlayground` is spliced *between* the `“Better” is a trade-off` heading (`TokenizerInternals.svelte:130`) and its own widget (`VocabTradeoff.svelte`)!
2. **Missing subheadings / bridges inside §4 and §8:**
   * In §4 (`src/App.svelte:92-93`), `TokenizerComparison.svelte` ends with `<TokenInspector>` (`line 65`) and `NumberTokens.svelte` starts with `<p>Numbers aren’t tokenized digit-by-digit...</p>` (`line 44`) with no `<h3>` subheading or visual divider.
   * In §8 (`src/App.svelte:160-162`), `CostCalculator.svelte`, `StructuredTax.svelte`, and `CachingSimulator.svelte` are stacked back-to-back with **no `<h3>` subheadings** in `StructuredTax.svelte:48` or `CachingSimulator.svelte:39`. After `CostCalculator`'s muted legal disclaimer (`CostCalculator.svelte:154-163`), `StructuredTax` just starts as an unlabeled paragraph.
3. **Broken thematic bridge across §5 → §6 → §7 → §8 (`src/App.svelte:113-163`):**
   * `VocabTradeoff.svelte:97-100` (at the end of §5) explicitly sets up **Glitch Tokens**: *"...leaving some embeddings undertrained, which is the very mechanism behind the glitch tokens of §7."*
   * Instead of going to Glitch Tokens next, the essay jumps to **§6 · The Multilingual Tax** (`src/App.svelte:116-132`), which ends on token cost and context-window consumption (*"so it costs that much more to send and fills the context window that much faster"*, `MultilingualTax.svelte:125-126`).
   * Then, instead of going straight from Multilingual Tax to **§8 · What It Costs You**, the essay interrupts the cost story with **§7 · Terra Incognita: Glitch Tokens** (`src/App.svelte:134-152`), only to return to cost in §8!

### Where the Essay Repeats Explanations It Already Gave
1. **The 256-byte base alphabet & byte-fallback fragments (`◌`) — explained 4 times:**
   * `src/lib/WhatIsAToken.svelte:61-67` (§2): Full explanation of the 256-byte floor, no "unknown" token, and hatched `◌` chips (`"Hover any chip for its id and bytes"`).
   * `src/lib/FourAlgorithms.svelte:61-63` (§3): Re-explains that GPT tokenizers run BPE over raw bytes so they never need `[UNK]`.
   * `src/lib/TokenizerInternals.svelte:76-81` & `104-109` (§5): Repeats the hatched `◌` chip legend verbatim (`"The hatched ◌ chips are byte-fallback fragments... Hover any chip for its id and bytes"`) and re-explains the 256-byte base alphabet in lines 104–109.
   * `src/lib/FrontierTimeline.svelte:36-37` (§9): Repeats it a fourth time in the 2019 milestone card.
2. **Vocabulary size vs. `vocab × d_model` embedding matrices & undertrained glitch tokens — explained twice within 20 lines in §5:**
   * `src/lib/TokenizerInternals.svelte:130-138` and `src/lib/VocabTradeoff.svelte:47-52,90-100` make the exact same three points (compression vs. `vocab × d_model` matrix size, diminishing returns on English vs. non-English, and rare tokens getting less gradient signal leading to glitch tokens).
3. **The pre-tokenization regex — explained 3 times in §5:**
   * `src/lib/TokenizerInternals.svelte:85-88` & `113-128` (prose + abridged regex `<details>`), `src/App.svelte:105-110` (`expedition` lede), and `src/lib/RegexPlayground.svelte:23-28,49-55` repeat the same explanation of pre-tokenization chunking and the 3-digit cap.
4. **Verbatim sentence repeated in §5 and §8:**
   * *"A token count is a property of the tokenizer, not the model."* appears word-for-word at `src/lib/TokenizerInternals.svelte:41` and `src/lib/CostCalculator.svelte:134`.
5. **Characters vs. UTF-8 bytes vs. `o200k` tokens & tokenizer-free citations — repeated in §2 and §9:**
   * `src/lib/ByteVsSubword.svelte:40-53` (§9) repeats the 3-stat counter from `src/lib/WhatIsAToken.svelte:53-57` (§2).
   * `src/lib/ByteVsSubword.svelte:61-67` repeats the exact same list of 4 papers and arXiv IDs (`ByT5 arXiv:2105.13626`, `MEGABYTE arXiv:2305.07185`, `BLT arXiv:2412.09871`, `H-Net arXiv:2507.07955`) that the reader just clicked through inches above in `src/lib/FrontierTimeline.svelte:43-68`!

### Proposed Section Order and Justification

The essay's 10 sections naturally form a **three-act learning journey**, which is currently scrambled in the middle because §6 (Multilingual Tax) and §7 (Glitch Tokens) are inverted:

| Proposed Order | Section | Pedagogical Role & Causal Bridge |
|---|---|---|
| **Act I: What Tokens Are & How Models See Text** | | |
| **§1** | **The Strawberry** (`StrawberryHook` + fixed `SpellItOut`) | **Hook:** Models see atomic token IDs, not letters; context (`␣`, `"`, `,`) re-cuts words; spelling out isolates letters. |
| **§2** | **What Is a Token?** (`WhatIsAToken`, *without* the `Ġ`/`▁`/`##` table) | **Foundation:** Characters vs. UTF-8 bytes vs. tokens; the 256-byte floor and `◌` byte fallback. |
| **§3** | **Where Tokens Come From** (`BpeAnimation` + `<details>` side-expedition for `FourAlgorithms` & the `Ġ`/`▁`/`##` decoder ring) | **Mechanism:** How BPE learns merges from frequency; notes why naive BPE merges `e␣` across word boundaries, setting up §5's regex; keeps WordPiece/Unigram optional so the main path stays fast. |
| **§4** | **The Same Text, Four Mapmakers** (`TokenizerComparison` with presets + `NumberTokens`) | **Observation:** Compare `GPT-2`, `GPT-4`, `GPT-4o`, `Llama 3` on text, code, and numbers (`≤3`-digit left-to-right chunks vs. comma alignment). |
| **Act II: Why Tokenizers Differ & Where They Break** | | |
| **§5** | **Under the Hood: Why the Counts Differ** (`TokenizerInternals` → `<details>` `RegexPlayground` → `VocabTradeoff`) | **Deep Mechanism:** Two-stage byte-level BPE (pre-tokenization regex + merge table); `cl100k` vs. `o200k` vocab budget; ends on `VocabTradeoff` showing why huge vocabularies leave rare tokens undertrained. |
| **§6** *(was §7)* | **Terra Incognita: Glitch Tokens** (linked `GlitchTokens` + `EmbeddingCloud`) | **Pathology (follows directly from §5 `VocabTradeoff`):** What happens when a vocabulary token gets zero training gradient (`SolidGoldMagikarp`, `davidjl`, `o200k`'s unreachable `\n//`). |
| **Act III: Token Economics & What Comes Next** | | |
| **§7** *(was §6)* | **The Multilingual Tax** (`MultilingualTax`) | **Global Cost & Context Impact:** Pivots from mechanics to economics—how vocabulary allocation taxes non-English languages in both money and 128K context window capacity. |
| **§8** | **What It Costs You** (`CostCalculator` + `StructuredTax` + `CachingSimulator`, with `<h3>` subheadings) | **Practical Payoff (follows directly from §7):** Translates token counts into API dollars (input + output/reasoning), JSON minification savings, and prefix caching. |
| **§9** | **Is Tokenization on Its Way Out?** (Trimmed 2021–2025 `FrontierTimeline` + quadratic-attention `ByteVsSubword`) | **Horizon:** Why we still pay the tokenization tax (quadratic attention on 3–4× longer byte sequences) and how dynamic byte patching (`BLT`, `H-Net`) may replace static vocabularies. |
| **§10** | **The Field Guide** (`FieldGuide` + collapsed `<details>` `Credits`) | **Takeaway Synthesis:** 7 concrete engineering rules with interactive jump-links. |

**Why this order is strictly stronger:**
1. Every transition becomes causal: `§5 VocabTradeoff` (rare tokens in big vocabularies get no gradient) leads directly into `§6 Glitch Tokens` (the specimen cabinet of undertrained tokens), and `§7 Multilingual Tax` (non-English costs 2–4× more tokens and shrinks context windows) leads directly into `§8 What It Costs You` (API pricing, payload minification, and caching).
2. Collapsing `FourAlgorithms` + the `Ġ`/`▁`/`##` decoder ring into a §3 side-expedition gets the reader from §1 (`Strawberry`) to §4 (`Four Mapmakers`) in under 4 minutes.

---

## 3. Gaps, Cuts/Optional Material, and Reading-Time Estimate

### Practical Gaps (What an API Developer Expects to Know at the End)
1. **Input vs. Output vs. Reasoning ("Thinking") Tokens (`src/lib/CostCalculator.svelte:81-138`, `src/lib/cost.ts:14-20`):**
   * `src/lib/data/pricing.ts:36-37,64-200` already includes `outputPerM` for all 18 models (`$30/1M` output vs. `$5/1M` input on `GPT-5.5`; `$25/1M` vs. `$5/1M` on `Claude Opus 4.8`; `$12/1M` vs. `$2/1M` on `Gemini 3.1 Pro`), yet `CostCalculator.svelte` **never displays or calculates output token cost**.
   * Worse, §1 (`src/lib/SpellItOut.svelte:84-86`) explicitly mentions that *reasoning models* solve the strawberry problem by spelling words out in their working text—yet §8 never mentions that **reasoning / thinking tokens are billed at the 4×–8× higher output token rate**, or that output token count (not input token count) is what dominates generation latency!
2. **Chat-Template, Multi-Turn, and Tool-Call / Schema Overhead:**
   * `src/lib/tokenize.ts:75` strips special tokens (`{ bos: false, eos: false }`). In production APIs, developers don't send raw strings; they send structured message arrays (`system`, `user`, `assistant`, `tool`) wrapped in special control tokens (`<|im_start|>`, `<|start_header_id|>`, etc.), plus **JSON Schema tool definitions (`tools: [...]`)** that are tokenized and billed on every turn of an agentic loop. A developer who uses `FieldGuide.svelte:7-9` (Rule 1: *"count in CI with gpt-tokenizer"*) on their bare user prompt string will miss the hundreds or thousands of hidden tokens added by tool schemas, system prompts, and multi-turn conversation history.
3. **Code, Identifiers, and High-Entropy Strings (UUIDs / Base64 / URLs):**
   * `DESIGN.md:12,95` promised to show *"why digit-heavy or code-heavy text tokenizes differently"*, and `FieldGuide.svelte:32-34` (Rule 6) states *"Treat numbers and code as their own dialects... a tab indent is cheaper than the equivalent spaces"*. Yet the essay never actually shows a code snippet in §4 (`TokenizerComparison`) or §8 (`StructuredTax` only shows 6 lines of JSON), nor does it warn developers about the worst token-budget traps in real payloads: **UUIDs, hex hashes, JWTs, and Base64 strings** (where random alphanumeric transitions defeat BPE merges and explode into ~1–1.5 characters per token).
4. **How to Count Tokens for Claude and Gemini in Production (`src/lib/CostCalculator.svelte:140-152`, `src/lib/FieldGuide.svelte:37-39`):**
   * Rule 7 (`FieldGuide.svelte:37-39`) tells the reader *"Trust only the provider’s own count for Claude and Gemini"*, and `CostCalculator.svelte:141-151` explains why the browser page can't call their APIs. However, neither tells the developer **how** to get exact counts in their own backend/CI: both Anthropic (`client.messages.count_tokens`) and Google (`model.count_tokens`) provide free, zero-inference token-counting API endpoints (and response `usage` headers) specifically for pre-flight budgeting.
5. **Multimodal Tokenization (Images / PDFs) — 1-Sentence Scope Note:**
   * Because API bills unify text and vision/PDF inputs into a single token count, a 1-sentence note in §8 clarifying that images and PDFs are also discretized into "patch/tile tokens" (~85–1,600 tokens per image) on the same invoice prevents a major blind spot.

### Conceptual Gaps (Needed to Follow the Essay's Own Arguments)
1. **The Missing 2-Sentence Bridge from Token IDs to Embeddings (`vocab × d_model`) and Softmax (`src/lib/TokenizerInternals.svelte:133-135`, `src/lib/VocabTradeoff.svelte:41,50-52`, `src/lib/EmbeddingCloud.svelte:158`):**
   * Between §2 (where a token is an integer ID like `73700`) and §5/§7 (where the essay suddenly discusses `vocab × d_model` embedding matrices, output softmaxes, 768-dimensional vectors, and missing gradients), the essay never states the 2-sentence conceptual bridge: *A tokenizer's only output is a sequence of integer IDs. Inside the neural network, each ID is just a row index into an embedding lookup table (`vocab` rows × `d_model` numbers per row), and at the very end of the network, a matching output table scores all `vocab` rows to pick the next token ID.*
2. **Why `BpeAnimation` (§3) Merges Trailing Spaces (`e␣`) While GPT Tokenizers (§1–§2) Have Leading Spaces (`␣strawberry`):**
   * As flagged in §1 of this review, `BpeAnimation.svelte` runs naive corpus BPE without pre-tokenization, so its very first merges glue spaces to the *ends* of words (`e␣`, `s␣`, `d␣`) and merge across words. Adding two sentences right below `BpeAnimation.svelte:71` explaining that naive BPE blindly merges common word suffixes with spaces—and that real tokenizers prevent this with a pre-tokenization split rule (§5)—turns a confusing contradiction into a great setup.

### What to Cut or Make Optional for a Single-Sitting Read
1. **Wrap `FourAlgorithms.svelte` (`src/App.svelte:82`) + the §2 Boundary-Marker Decoder Ring (`src/lib/WhatIsAToken.svelte:70-84`) in a `<details class="expedition">` in §3:** Just like `RegexPlayground` in §5 (`src/App.svelte:104-112`), `WordPiece` (`##`), `Unigram`/Viterbi, and `SentencePiece` (`▁`) are a fascinating side-expedition for NLP-curious readers, but optional for the main byte-level BPE story.
2. **Cut the duplicate prose & regex `<details>` in `src/lib/TokenizerInternals.svelte:121-138`:** Fold the 4-line regex snippet (`lines 121-128`) into `RegexPlayground.svelte` and delete `lines 130-138` (which duplicate `VocabTradeoff.svelte:47-52,90-100`).
3. **Cut the 1994–2019 tabs from `src/lib/FrontierTimeline.svelte:13-40` and the duplicate paper list in `src/lib/ByteVsSubword.svelte:61-67`:** The 1994–2019 milestones were already taught in §2–§5, and the 2021–2025 milestones are written out twice in §9.
4. **Collapse `src/lib/Credits.svelte:9-33` into a `<details>` colophon at the page foot:** Preserves the verbatim public-domain license audit trail without adding 300 words of legal blockquotes to the main reading column.

### Current Reading-Time Estimate
* **Total visible prose:** ~2,950 words across the 10 sections (plus ~300 words in `Credits.svelte` = ~3,250 words total).
* **Prose reading time (at ~220 wpm for dense technical prose with inline citations):** **~13–14 minutes**.
* **Widget interaction time across all 17 interactive components/plates:** **~10–14 minutes** for an engaged reader who experiments with inputs, scrubs `BpeAnimation`, clicks the `FourAlgorithms` words, toggles `NumberTokens`, opens `RegexPlayground`, explores `MultilingualTax`, clicks through the 7 `GlitchTokens` + `EmbeddingCloud` buttons, and tests the 3 calculators in §8 + 8 timeline tabs in §9.
* **Total current sitting time:** **~23–28 minutes** for a thorough reader (~14–16 minutes for a fast skimmer). Making the cuts/collapses above trims the core path to **~15–18 minutes** while preserving 100% of the depth in side-expeditions.

---

## 4. Flawed Arguments & Misleading Widget Defaults

1. **§1 `SpellItOut.svelte` — Conclusion claims the demo shows letter-by-letter spelling, which was removed from the widget (`src/lib/SpellItOut.svelte:13-17,23,78-88`):**
   * **The claim (`src/lib/SpellItOut.svelte:78-86`):** *"Spelling the word out turns each letter into its own token, and counting becomes tractable: proof the information is recoverable... Reasoning models learned to do exactly what this demo does: spell the word out letter by letter in their working text before counting."*
   * **What the widget actually shows (`src/lib/SpellItOut.svelte:23`):** The default input is `' strawberry\n"strawberry"\n,strawberry'`, which produces `[␣strawberry]`, `["][str][aw][berry]["]`, and `[,][str][aw][berry]`. **None of the three lines spell the word out letter-by-letter**, and in every line the two `r`s in `berry` remain fused inside a single multi-character token (`berry`). The conclusion at lines 78–88 does not follow from what the widget displays unless the user manually types `s t r a w b e r r y` or `s-t-r-a-w-b-e-r-r-y`.

2. **§2 `WhatIsAToken.svelte` — "Where did the spaces go? The boundary-marker decoder ring" (`src/lib/WhatIsAToken.svelte:26-30,70-84`) explains symbols that never appear in the widget:**
   * **The claim (`src/lib/WhatIsAToken.svelte:71-74`):** *"Where did the spaces go?... Each family marks them differently, so the same token shows up wearing a different costume: `Ġ` / `▁` / `##`."*
   * **What the widget actually shows (`src/lib/WhatIsAToken.svelte:7,59` & `src/lib/TokenChips.svelte:21`):** The widget renders spaces as `␣` (`TokenChips.svelte:21`), and its default string (`'café 🍓 𠜎'`) is a demonstration of UTF-8 multibyte fallback (`◌`), not word boundaries. A reader looking at the widget above the decoder ring will never see `Ġ`, `▁`, or `##`.

3. **§3 `BpeAnimation.svelte` — Character-level BPE without pre-tokenization teaches trailing-space merges (`e␣`, `s␣`, `d␣`), contradicting §1–§2 (`src/lib/BpeAnimation.svelte:10-12`, `src/lib/data/bpe-merges.json:48-65`):**
   * **The claim (`src/App.svelte:67-70`):** *"Byte-pair encoding starts from the smallest units... and repeatedly fuses the most frequent adjacent pair. Scrub through it building a vocabulary from scratch."*
   * **What the widget actually shows (`src/lib/data/bpe-merges.json:48-115`):** Step 1 merges `e` + `␣` → `e␣` (11 occurrences); Step 2 merges `s` + `␣` → `s␣`; Step 3 merges `d` + `␣` → `d␣`; later steps merge across words and punctuation (`;\nAnd␣`). Because §1 (`StrawberryHook.svelte:47`) and §2 (`WhatIsAToken.svelte:27`) just taught the reader that GPT tokenizers attach **leading** spaces to words (`␣strawberry`, `"Ġthe" = " the"`), showing an uncontextualized BPE animation that attaches **trailing** spaces (`e␣`) and merges across words misleads the reader about how GPT BPE actually builds tokens.

4. **§8 `CachingSimulator.svelte` — Apples-to-oranges `OpenAI (automatic)` vs. `Anthropic (explicit)` comparison (`src/lib/CachingSimulator.svelte:10,17-21,57-60,78-85`):**
   * **What the widget shows:** Two provider buttons labeled `OpenAI (automatic)` and `Anthropic (explicit)` (`src/lib/CachingSimulator.svelte:57-60`). At the default settings (`1500` prefix tokens, `120` unique tokens, `200` requests), clicking `OpenAI (automatic)` shows **45% saved** (`$0.44` vs `$0.81`), whereas clicking `Anthropic (explicit)` shows **81% saved** (`$0.15` vs `$0.81`).
   * **Why this misleads (`src/lib/CachingSimulator.svelte:10,17-21,42-44`):** The code hardcodes `RATE = 2.5` (`$2.50/1M`, which is both `GPT-4o` and `GPT-5.4`'s input rate in `src/lib/data/pricing.ts:65,68`), but assigns `cacheRead = 0.5` (50% discount, legacy GPT-4o) to `OpenAI (automatic)` and `cacheRead = 0.1` (90% discount) to `Anthropic (explicit)`—even though the component's own prose (`lines 19-20, 43-44`) and `FieldGuide.svelte:23` state that **newer OpenAI models (`GPT-5.4`/`5.5`) also charge `0.1×` (90% discount), with no `1.25×` write fee!** Labeling legacy GPT-4o's 50% discount simply as `OpenAI (automatic)` makes OpenAI caching look nearly half as effective as Anthropic's when at 2026 frontier rates (`GPT-5.4`, also `$2.50/1M`) OpenAI saves **82%** vs. Anthropic's **81%**.

5. **§8 `CostCalculator.svelte` — Default input and input-only calculation undercut the section's own takeaway (`src/lib/CostCalculator.svelte:12-17,84-138`):**
   * **The claim (`src/lib/CostCalculator.svelte:134-138`):** *"Every model sharing OpenAI’s `o200k` reads this text as the same number, while the older `cl100k` (GPT-3.5) and Llama 3 land elsewhere. The price per token swings far more than the count does."*
   * **Why the table setup misleads:**
     1. Because 15 of the 18 models in `src/lib/data/pricing.ts:62-178` use `o200k` (6 current OpenAI models + 4 Anthropic `o200k` proxies + 5 Google `o200k` proxies), 15 out of 18 rows in the `"Tokens"` column display the exact same number (`20` or `≈ 20`), making the `"Tokens"` column mostly uniform and burying the 35% Claude Opus 4.7+ tokenizer inflation warning in a footnote (`lines 146-149`) instead of reflecting or bounding it in the table.
     2. By computing only **input cost** on a 20-token string (`cost.ts:18-19`), the calculator ignores `outputPerM` (which is **4× to 8× higher** per token in `pricing.ts:64-200` and typically makes up 60%–90% of a real API bill, especially with reasoning models).

6. **§9 `ByteVsSubword.svelte` — Claims a quadratic attention penalty in prose, but computes only a linear ratio in the widget (`src/lib/ByteVsSubword.svelte:24,28-33,55-59`):**
   * **The claim (`src/lib/ByteVsSubword.svelte:30-32`):** *"...a tokenizer-free byte model would read it as raw bytes: far more steps through an attention mechanism whose cost grows with the square of the sequence length."*
   * **What the widget actually shows (`src/lib/ByteVsSubword.svelte:24,55-59`):** Computes `multiplier = bytes / tokens` (`3.4× more units`), which is linear sequence length, never displaying $(N_{\text{bytes}} / N_{\text{tokens}})^2 \approx 11.4\times$ self-attention pairs.

---

## 5. Comparison with Exemplary Interactive Explainers

Comparing *Token Atlas* against three reference explainers highlights four structural devices that would elevate the essay:

### 1. Bartosz Ciechanowski (*UTF-8*, *Floating Point*, *Mechanical Watch*) — **The Single Recurring Specimen**
* **What Ciechanowski does:** Introduces one concrete artifact early and passes that **same specimen** through successively deeper mechanical lenses so the reader never has to mentally parse a new test input while learning a new mechanism.
* **How *Token Atlas* compares:** *Token Atlas* currently uses **12 different default strings across 12 widgets** (`'How many R’s...'` in `StrawberryHook`, `'café 🍓 𠜎'` in `WhatIsAToken`, Sonnet 18 in `BpeAnimation`, `'tokenization'` in `FourAlgorithms`, `'The answer is 1234567.89; 你好, world!'` in `TokenizerComparison`, `'Спасибо! 🙏 訂閱を解約'` in `TokenizerInternals`, `'The price is 1234567...'` in `RegexPlayground`, Russian/English fox in `VocabTradeoff`, UDHR in `MultilingualTax`, `'¿Cómo cancelo...'` in `CostCalculator`, JSON in `StructuredTax`, `'नमस्ते दुनिया...'` in `ByteVsSubword`) and switches back and forth between `cl100k` and `o200k` without warning (`StrawberryHook.svelte:42` → `WhatIsAToken.svelte:59` → `TokenizerInternals.svelte:60`).
* **Device to adopt:** **A shared preset bar + URL-synced "Your Prompt" thread.** Give `TokenizerComparison` (§4), `TokenizerInternals` (§5), and `CostCalculator` (§8) a shared set of 5–6 canonical presets (from `DESIGN.md:89-100`: *Strawberry*, *Python Code*, *Math/Numbers*, *Multilingual Support*, *JSON Payload*) plus a persistent *"Use my custom text across sections"* state (already half-built in `src/lib/urlState.ts:1-34` via `?text=` and `?cost=`).

### 2. Red Blob Games / Amit Patel (*A\* Pathfinding*, *Hexagonal Grids*) — **Problem → Failure → Fix Pipeline Progression**
* **What Red Blob Games does:** Builds algorithms incrementally: shows a simple rule (e.g. Greedy Best-First Search), demonstrates a concrete input where that simple rule breaks, and introduces the next component (e.g. Dijkstra cost-so-far → A\*) as the direct fix for that failure.
* **How *Token Atlas* compares:** In §3 (`BpeAnimation.svelte`), naive BPE visibly merges trailing spaces (`e␣`, `s␣`) and merges across word/line boundaries (`;\nAnd␣`), while the fix—the pre-tokenization regex (`RegexPlayground.svelte`)—is hidden two sections later in §5 as a "minor tweak" (`TokenizerInternals.svelte:113`)!
* **Device to adopt:** **Explicit Pipeline-Stage Progression (`Bytes → Pre-tokenizer Regex → BPE Merge Loop → Token IDs`).** In §3, explicitly point out that naive BPE glues `e␣` and crosses word boundaries in `BpeAnimation`, and frame §5's pre-tokenization regex as the exact guardrail invented to stop merges from crossing word, number, and punctuation boundaries.

### 3. Distill.pub (*Activation Atlases*, *Feature Visualization*, *Why Momentum Really Works*) — **Synchronized Small Multiples & Two-Tier Progressive Disclosure**
* **What Distill does:** Keeps the main narrative spine tight by pushing historical surveys and secondary algorithms into collapsible margin/detail blocks, and **synchronizes selection state** across every view inside a multi-part figure.
* **How *Token Atlas* compares:** §5 already uses `<details class="expedition">` (`src/App.svelte:104-112`) for `RegexPlayground`, which works very well. By contrast, §3 puts `FourAlgorithms` inline on the main path, §7 leaves `GlitchTokens.svelte` and `EmbeddingCloud.svelte` with disconnected selection state (`GlitchTokens.svelte:10` vs. `EmbeddingCloud.svelte:31`), and §9 uses an 8-click tab bar (`FrontierTimeline.svelte:79-94`) instead of a scannable visual comparison.
* **Devices to adopt:**
  1. **Synchronized selection state in §7** (`GlitchTokens` ↔ `EmbeddingCloud`) with labeled 768D neighbor tokens.
  2. **A Running "API Call Budget" Breakdown in §8** (showing how System Prompt + Tool Schemas + User Input + Reasoning/Output Tokens combine into the real invoice and context window) and **interactive jump-links in §10 (`FieldGuide`)** that load each rule's example directly into the corresponding widget.

---

## 6. Top 5 Structural Changes (Ranked, Concrete)

### 1. Overhaul §8 (`CostCalculator`, `StructuredTax`, `CachingSimulator`) to teach complete API token economics: Output/Reasoning tokens, Prompt/Tool overhead, visual JSON chips, and a fair Caching comparison
* **Files & lines:** `src/App.svelte:154-163`, `src/lib/CostCalculator.svelte:66-164`, `src/lib/cost.ts:7-20`, `src/lib/StructuredTax.svelte:48-79`, `src/lib/CachingSimulator.svelte:10-29,56-86`
* **Why #1:** `DESIGN.md:11-12` states: *"Lead with practical value, not curiosity. Tokens are the hidden unit of API spend and context-window consumption... the payoff is genuine token-economic literacy."* Currently §8 calculates only input cost on a 20-token sentence, omits output and reasoning tokens (even though `outputPerM` is already in `src/lib/data/pricing.ts:36-37,64-200`), lacks subheadings between its three widgets, hides the token chips in `StructuredTax`, and compares legacy GPT-4o (`0.5×` cache read) against current Anthropic (`0.1×` cache read) in `CachingSimulator`.
* **Concrete changes:**
  1. **Add Output / Reasoning tokens to `CostCalculator.svelte` & `cost.ts`:** Add an output/reasoning token control (e.g., expected output tokens or a preset selector: *Short reply (200 tok)*, *Code generation (1,500 tok)*, *Reasoning model w/ thinking tokens (4,000 tok)*) using `model.outputPerM` from `src/lib/data/pricing.ts:37`, displaying `Input cost`, `Output cost`, and `Total cost` side-by-side so readers see why output/reasoning tokens (at 4×–8× the input rate) dominate real bills. Add a 2-sentence note on chat-template, multi-turn history, and tool-schema (`tools: [...]`) token overhead, plus mention Anthropic/Google's free `count_tokens` API endpoints (`CostCalculator.svelte:141-151`).
  2. **Fix the unfair provider toggle in `CachingSimulator.svelte:10-21,57-60`:** Either update the OpenAI preset to `GPT-5.4` (`RATE = 2.5`, `cacheRead = 0.1`, `writeMult = 1.0`) vs. `Anthropic` (`cacheRead = 0.1`, `writeMult = 1.25`), or provide three explicit buttons (`OpenAI GPT-5.4 (0.1× read, auto)`, `OpenAI GPT-4o (0.5× read, auto)`, `Anthropic (0.1× read, 1.25× write)`).
  3. **Add `<h3>` subheadings and `<TokenChips>` in §8:** Add `<h3>The structured-data tax: whitespace is billed</h3>` to `StructuredTax.svelte:48` and `<h3>Prompt caching: reusing the token prefix</h3>` to `CachingSimulator.svelte:39`, and render `<TokenizedText text={text} encoding="o200k" />` inside `StructuredTax.svelte` so clicking `Minify` visibly strips the `␣` and `⏎` chips.

---

### 2. Reorder §5–§8 so the Mechanics arc (`§5 Internals` → `§6 Glitch Tokens`) and the Economics arc (`§7 Multilingual Tax` → `§8 What It Costs You`) each flow uninterrupted, and fix the §5 splice
* **Files & lines:** `src/App.svelte:96-163`, `src/lib/AtlasNav.svelte:8-19`, `src/lib/TokenizerInternals.svelte:113-139`, `src/lib/VocabTradeoff.svelte:46-52,90-100`, `src/lib/FieldGuide.svelte:29`
* **Why #2:** Right now, `§7 Glitch Tokens` interrupts the two halves of the cost/context story (`§6 Multilingual Tax` and `§8 What It Costs You`), while `§5 VocabTradeoff` (`src/lib/VocabTradeoff.svelte:97-100`) ends by explicitly setting up Glitch Tokens! Meanwhile, inside §5 (`src/App.svelte:103-114`), `<details class="expedition">` (`RegexPlayground`) is spliced *between* `TokenizerInternals.svelte:130-138` (`<h3>“Better” is a trade-off, not a free lunch</h3>`) and `VocabTradeoff.svelte`.
* **Concrete changes:**
  1. **Swap §6 and §7 in `src/App.svelte:116-152`** (and update the section numbers/titles in `src/lib/AtlasNav.svelte:14-15`, `src/lib/VocabTradeoff.svelte:99`, and `src/lib/FieldGuide.svelte:29`):
     * `§5 · Under the Hood: Why the Counts Differ`
     * `§6 · Terra Incognita: Glitch Tokens` (directly follows `VocabTradeoff`'s conclusion about rare tokens in large vocabularies getting no training gradient)
     * `§7 · The Multilingual Tax` (pivots from model mechanics to human/context/cost impact)
     * `§8 · What It Costs You` (directly follows `MultilingualTax`'s cost and context-window surcharge)
  2. **Fix the §5 internal splice and cut duplicate prose:** Delete `src/lib/TokenizerInternals.svelte:130-138` (which duplicates `VocabTradeoff.svelte:47-52,90-100`) and move the abridged regex `<details>` (`TokenizerInternals.svelte:121-128`) inside `RegexPlayground.svelte`. That way `TokenizerInternals` ends on `"Difference 2: the pre-tokenization regex"`, is followed immediately by `<details class="expedition"><RegexPlayground /></details>`, and then transitions cleanly into `VocabTradeoff` (where we also add 1 sentence defining `d_model` as the embedding vector width and why input + output tables equal `2 × vocab × d_model`).

---

### 3. Fix the three foundational disconnects in §1–§3 (`SpellItOut` missing its spelled-out row, `BpeAnimation` trailing-space `e␣` contradiction, and `FourAlgorithms` + Decoder Ring blocking the main path)
* **Files & lines:** `src/lib/StrawberryHook.svelte:25-27,45-54`, `src/lib/SpellItOut.svelte:23,77-88`, `src/lib/WhatIsAToken.svelte:9,56,70-84`, `src/lib/BpeAnimation.svelte:48-72`, `src/lib/FourAlgorithms.svelte:1-150`, `src/App.svelte:81-83`
* **Why #3:** The first three sections build the reader's core mental model of tokenization, and currently contain three unforced self-contradictions that confuse attentive readers.
* **Concrete changes:**
  1. **Make `SpellItOut.svelte:23` actually spell the word out:** Change the default `word` state in `src/lib/SpellItOut.svelte:23` from `' strawberry\n"strawberry"\n,strawberry'` to `' strawberry\n"strawberry"\n,strawberry\ns-t-r-a-w-b-e-r-r-y'` (and update `rows="4"` at line 61) so the 4th line visibly isolates every `r` into its own token, matching the claim in `src/lib/SpellItOut.svelte:78-86`. In `src/lib/StrawberryHook.svelte:45-54`, add an `{:else}` fallback to `{#if strawberryToken}` so if the user deletes the leading space in `strawberry`, the callout explains that bare `strawberry` splits into 3 subwords (`str|aw|berry`) where `berry` *still* hides two R's.
  2. **Bridge `BpeAnimation`'s trailing-space merges (`e␣`) to §5's pre-tokenization regex:** In `src/lib/BpeAnimation.svelte:71`, add a short note explaining why Step 1 merges `e␣` (trailing space) and later steps merge across words: *naive BPE over raw text has no concept of word boundaries, which is why real GPT tokenizers run a pre-tokenization regex (§5) before merging, keeping leading spaces attached to words (`␣the`).*
  3. **Move the boundary-marker decoder ring (`WhatIsAToken.svelte:70-84`) into `FourAlgorithms.svelte` and wrap `FourAlgorithms` in a `<details class="expedition">` in `src/App.svelte:82`:** Also clarify in `WhatIsAToken.svelte:70-84` that this page displays raw whitespace as `␣`/`⏎` while internal vocabulary tables store `Ġ`/`▁`/`##`, and replace or pair the preset buttons in `FourAlgorithms.svelte:28-37` with a text `<input bind:value={word}>` so readers can test their own words across BPE, WordPiece, and Unigram.

---

### 4. Synchronize `GlitchTokens` and `EmbeddingCloud` selection state and display the 10 nearest-neighbor tokens in the cloud
* **Files & lines:** `src/App.svelte:150-151`, `src/lib/GlitchTokens.svelte:10,28-51`, `src/lib/EmbeddingCloud.svelte:11-23,31-32,112-127,165-191`
* **Why #4:** `GlitchTokens` and `EmbeddingCloud` are two halves of the same specimen exhibit, yet clicking a specimen card in `GlitchTokens` does not select it in `EmbeddingCloud`, forcing the reader to use a duplicate row of 7 buttons (`EmbeddingCloud.svelte:165-174`). Worse, `EmbeddingCloud.svelte:160-162` invites the reader to *"Select one to see its ten nearest neighbors in the original 768-dimensional space"*, and draws 10 lines on the canvas (`lines 117-125`), without ever telling the reader **what those 10 neighbor tokens are**.
* **Concrete changes:**
  1. **Share selection state between `GlitchTokens` and `EmbeddingCloud`:** Lift `selectedGpt2Id` into `src/App.svelte` (or pass a shared prop) so clicking any specimen card in `GlitchTokens.svelte:30-49` or in `EmbeddingCloud` updates both views simultaneously, and remove or compact the duplicate button bar in `EmbeddingCloud.svelte:165-174`.
  2. **Decode and display the 10 nearest-neighbor token strings (`sel.neighbors_768d`):** Since `gpt2` (`r50k_base`) is already shipped in `src/lib/tokenize.ts:85-89`, decode the 10 token IDs in `selected.neighbors_768d` (`EmbeddingCloud.svelte:17`) and render them as a row of `<TokenChips>` (or labeled callout chips) inside `p.reading` (`EmbeddingCloud.svelte:178-191`) and as canvas labels on hover so the reader can actually inspect what tokens live next to `SolidGoldMagikarp` or `rawdownloadcloneembedreportprint` in 768D space.

---

### 5. Add a developer-workload preset bar to §4 (`TokenizerComparison`) and tighten §9 (`FrontierTimeline` + `ByteVsSubword`) & `Credits`
* **Files & lines:** `src/lib/TokenizerComparison.svelte:9-13,40-45`, `src/lib/FrontierTimeline.svelte:12-72,79-102`, `src/lib/ByteVsSubword.svelte:24,40-72`, `src/lib/Credits.svelte:9-33`
* **Why #5:** `TokenizerComparison.svelte` is the main 4-way tokenizer comparison workbench, yet it offers zero presets and zero guided observations, leaving most of `DESIGN.md §6`'s planned developer demos (Python code indentation, trailing whitespace, UUIDs/Base64, emoji) unseen unless the reader types them from scratch. Meanwhile, §9 repeats §2's counter and §2–§5's history, and `Credits.svelte` appends 300 words of legal text inline after §10's conclusion.
* **Concrete changes:**
  1. **Add 6 preset buttons + 1-line guided takeaways to `TokenizerComparison.svelte:40-45`:** Add buttons for *Multilingual + Numbers (default)*, *Python code (4-space vs tab indent)*, *UUID & Base64 (worst-case splitting)*, *Trailing space (`"Hello"` vs `"Hello "`)*, *Emoji & ZWJ (`👨‍👩‍👧‍👦`)*, and *Strawberry*, plus a `"Send this text to §8 Cost Calculator →"` link (syncing `?text=` and `?cost=` in `src/lib/urlState.ts`).
  2. **Tighten §9 (`FrontierTimeline.svelte` & `ByteVsSubword.svelte`):** Trim `FrontierTimeline.svelte:12-69` to focus on the post-subword frontier (`2021 ByT5` → `2023 MEGABYTE` → `2024 BLT` → `2025 H-Net`), delete the duplicate arXiv list in `ByteVsSubword.svelte:61-67`, and add a 4th stat box in `ByteVsSubword.svelte:40-53` showing **Quadratic Attention Cost (`(bytes / tokens)² = 11.4×`)** so the widget visually proves its own quadratic-attention claim (`ByteVsSubword.svelte:31-32`).
  3. **Wrap the `<ol>` license audit list in `src/lib/Credits.svelte:16-32` inside a `<details>` element** so the essay ends cleanly on `FieldGuide.svelte:53-56` (*"The map is not the territory, but the bill is computed on the map. Read the map."*) while keeping the full public-domain provenance one click away on the same page.
