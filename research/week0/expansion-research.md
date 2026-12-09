# Expansion Research — Foundations, Quirks, Frontiers (2026-05-21)

Consolidated, source-verified backbone for the content expansion (tracks A–D).
Compiled from three parallel research agents; every citation below was fetched
or measured. **Confidence flags are explicit.** This note is the reference for
the new sections; cite from here, and recompute any token id/count locally
(via `gpt-tokenizer`/`tiktoken`) before shipping it.

---

## 1. Foundations & algorithms

### 1.1 Sennrich 2016 merge count — RESOLVED (supersedes the "32k" flag)
Pulled `arxiv.org/pdf/1508.07909`: the experiments use **59,500 merges** (BPE-60k)
and **89,500 joint merges** (BPE-J90k); neural vocab shortlist τ = 30,000. The
widely-cited **"32,000 merges" is NOT from this paper** — 32k is the LLaMA-1/2
SentencePiece vocab, a different lineage. When writing §3 prose attribute
"~60k / 89.5k merges" to Sennrich. **Confidence: high (read from PDF).**
Source: Sennrich, Haddow & Birch 2016, ACL P16-1162 / **arXiv:1508.07909**.

### 1.2 WordPiece — RESOLVED + new teaching point
Merge criterion: `score = freq(pair) / (freq(a)·freq(b))` — the operationalization
of Wu et al. 2016's "select wordpieces that maximize corpus LM likelihood" (8k–32k
recommended). Google never open-sourced WordPiece *training* — present the formula
as "the field's reconstruction (HF), consistent with Wu 2016," not verbatim Google.
**New, visualizable point:** WordPiece differs from BPE at *inference* too — it
discards the merge list, keeps the final vocab, and encodes by **greedy
longest-prefix match** (`##` continuation; whole-word `[UNK]` on failure), whereas
BPE *replays its ordered merge list*. Same fixed vocab, `"hugs"` → BPE `["hu","##gs"]`
vs WordPiece `["hug","##s"]`. **Confidence: high (formula); medium (Google internals).**
Sources: HF NLP Course ch.6; Wu et al. 2016 **arXiv:1609.08144**; Schuster & Nakajima 2012.

### 1.3 Byte-level BPE vs byte *fallback* — two routes to "no UNK"
- **Byte-level BPE** (GPT-2, cl100k, o200k, **Llama-3**): base alphabet *is* the 256
  byte values by construction → never an UNK; bytes are the floor.
- **Chars + `byte_fallback`** (SentencePiece: LLaMA-1/2, T5): base alphabet is
  *characters*; 256 byte tokens reserved, used only when a codepoint is outside
  `character_coverage` (with `byte_fallback=False` you get literal `<unk>`).
This is why Llama-3's switch from SentencePiece to tiktoken-style byte-level BPE
matters (route 2 → route 1). **Measured (gpt-tokenizer):** rare CJK U+FA13 → o200k
ids `[171,101,241]` = its exact 3 UTF-8 bytes; 🍓 (4 bytes) → o200k `[102415,241]`
(2 tokens); `the` → 1 token. **Confidence: high (measured).**

### 1.4 Vocabulary-size economics — the on-thesis trade-off
- **Cost:** embedding + output(softmax) matrices are each `vocab × d_model`; they
  dominate params at small scale (~80% of memory for ~30k-vocab NMT; >90% for an
  ~800k-vocab LM — GroupReduce, **arXiv:1806.06950**). Every added token ≈ `2·d_model` params.
- **Benefit:** larger vocab → lower fertility → shorter sequences → cheaper attention.
- **Headline result:** "Scaling Laws with Vocabulary: Larger Models Deserve Larger
  Vocabularies," Tao et al., **NeurIPS 2024, arXiv:2407.13623** — compute-optimal
  vocab scales with model size; *predict* Llama2-70B optimum ≥216K (~7× its 32K);
  32K→43K lifts ARC-Challenge 29.1→32.0 at equal FLOPs. Companion: **arXiv:2402.01035**.
- **Diminishing returns / rare-token under-training** is the mechanism that *creates
  glitch tokens* (ties to §6). **Confidence: high (the 216K is a fitted prediction, label it so).**

### 1.5 Digit grouping — verified table (correct the "Llama = per-digit" myth)
Measured locally; `1234567` →
| | GPT-2 | cl100k | o200k | Llama-3 |
|---|---|---|---|---|
| split | `123\|45\|67` | `123\|456\|7` | `123\|456\|7` | `123\|456\|7` |
GPT-2 had unbounded `\p{N}+`; cl100k/o200k/**Llama-3** cap at `\p{N}{1,3}` (≤3 digits),
grouped **left-to-right & vocab-dependent** (not clean thousands). **Per-digit splitting
is Llama-1 / Mixtral / Gemma, NOT Llama-3.** `strawberry` bare = 3 tokens; ` strawberry`
(leading space) = 1 token. **Confidence: high (measured).**

---

## 2. Quirks & failure modes

### 2.1 Character blindness — be honest about cause
Tokenization is a *contributing* cause, not the whole story. Mechanism (verified):
cl100k `strawberry`→`str|aw|berry`, o200k→`st|raw|berry`, so the R's are buried inside
atomic chunks. But character ability is *also* hard for non-tokenization reasons:
"The Strawberry Problem" (**arXiv:2505.14172**, EMNLP 2025) — char understanding
emerges late in training (low token↔char mutual information); "Why Do LLMs Struggle
to Count Letters?" (**arXiv:2412.18626**) — errors correlate with letter *repetition*,
i.e. the counting operation. CoT spell-out largely fixes it → recoverable, not a hard
wall. **Confidence: high (mechanism); medium-high (the nuance).**

### 2.2 Arithmetic
Singh & Strouse, "Tokenization counts" (**arXiv:2402.14903**) — forcing right-to-left
grouping (commas) aligns digit positions and improves addition (reported GPT-3.5
75.6→97.8%, GPT-4 84.4→98.9%; ⚠️ **exact %s from a summary, not the PDF body — flag
before quoting**; the R2L>L2R *direction* is high-confidence). xVal (**arXiv:2310.02989**)
— encode a number as one value-scaled token (the "what's the fix" counterpoint).

### 2.3 Glitch tokens (§6) — VERIFIED single-token GPT-2 ids
Provenance: Rumbelow & Watkins, "SolidGoldMagikarp (plus, prompt generation)",
LessWrong, **2023-02-05** (+ "SolidGoldMagikarp II"). Cause: tokens in the
*tokenizer's* corpus but rare/absent in the *model's* → undertrained embeddings
(Reddit r/counting usernames, e-commerce backend strings, gaming logs). Found via
k-means of GPT-2/GPT-J embeddings → anomalous tokens cluster near the centroid.
**Verified GPT-2 (r50k) ids (run locally):** ` SolidGoldMagikarp` 43453, ` TheNitromeFan`
42090, ` guiActiveUn` 29372, ` davidjl` 23282, ` petertodd` 37444, ` RandomRedditor`
36173, ` RandomRedditorWithNo` 36174, `rawdownloadcloneembedreportprint` 30906,
` externalToEVA` 30212, ` Smartstocks` 32437, ` Mechdragon` 35579.
**⚠️ anti-embarrassment:** these are single tokens **only in GPT-2/r50k**; in cl100k
they shatter into ordinary subwords. **Exception: ` davidjl` survives as cl100k id
99944.** Two secondary-source entries are WRONG (` PsyNetMessage`, ` SpaceEngineers`
are NOT single GPT-2 tokens) — re-verify any id via tiktoken. The "near centroid"
claim holds for **GPT-2 small**, REVERSES for GPT-2 XL → scope §6 copy to GPT-2 small.
Model misbehavior can't be reproduced client-side → quote LessWrong's documented
outputs as historical record with citation. **Confidence: high (ids); medium (counts/lists).**

### 2.4 Token-boundary effects
`the` (cl100k 1820) vs ` the` (279) are different tokens; leading-space variants are
the natural mid-sentence forms. **Trailing-whitespace bug / token healing:** a prompt
ending in a space forces continuation from a partial token, making the many ` xxx`
tokens unreachable; token healing backs up over the last token(s) and re-grows.
Sources: guidance docs (Lundberg), HF transformers token-healing, "Are you going to
finish that?" (**arXiv:2601.23223**). **TokenBreak** (**arXiv:2506.07948**, defensive
framing only) — re-tokenizing a word ("instructions"→"finstructions") can evade a
classifier whose tokenizer differs from the target's.

### 2.5 Structured-text token tax (measured cl100k/o200k)
Pretty JSON `{\n "name": "value", "count": 42 }` = 16 tok; minified = 9 (~44% off);
8-space indent = 5 tok vs tab = 4; `--------------------` (20 dashes) = 1 (cl100k) vs
2 (o200k — *o200k is worse here*). **Confidence: high (measured).**

---

## 3. History, frontiers & economics

### 3.1 Timeline (all verified)
1994 BPE as compression (Gage, *C Users Journal* — pre-arXiv, universally cited) →
2015/16 BPE-for-NMT (Sennrich, **1508.07909**) → 2018 Unigram/subword-regularization
(Kudo, **1804.10959**) + SentencePiece (Kudo & Richardson, **1808.06226**) → 2019
byte-level BPE in GPT-2 (Radford et al., OpenAI report) → ~2022 tiktoken/cl100k
(n_vocab 100,277; merge table 100,256) → 2024 o200k (n_vocab 200,019; merge table 199,998; adds `\p{Lo}\p{Lm}\p{M}` classes → CJK win). Use **n_vocab** (the embedding-matrix dimension) as "vocabulary size" in UI: GPT-2 50,257 · cl100k 100,277 · Llama-3 128,256 · o200k 200,019.

### 3.2 Tokenizer-free / byte- & patch-level frontier (verified to exist)
CANINE (**2103.06874**, TACL) · ByT5 (**2105.13626**, TACL 2022) · Charformer/GBST
(**2106.12672**, ICLR 2022) · MEGABYTE (**2305.07185**, NeurIPS 2023) · **Byte Latent
Transformer / BLT** (Meta, **2412.09871**, Dec 2024 — entropy-based dynamic patching,
matches Llama-3 at FLOP-controlled scale, up to 50% fewer inference FLOPs) · **H-Net /
dynamic chunking** (**2507.07955**, Jul 2025 — learns chunk boundaries from raw bytes;
big wins on Chinese/code/DNA). ⚠️ "Fast BLT" (**arXiv:2605.08044**, May 2026) and the
H-Net papers are recent preprints — cite as such. **Why tokenization persists:**
byte/char models → much longer sequences → quadratic attention + more decode steps;
tokenization is a simple fixed compression win the whole cost/context/cache ecosystem
is built on. As of mid-2026, frontier production LLMs still ship fixed subword tokenizers.

### 3.3 Vocabulary transfer & fairness (the §5 academic backbone — VERIFIED)
Transfer: WECHSEL (**2112.06598**, NAACL 2022), FOCUS (**2305.14481**, EMNLP 2023).
Fairness — use these, **drop the unverified "EACL Script Tax / Occiglot-as-paper /
Frontiers" framings**:
- **Petrov et al. 2023**, "Language Model Tokenizers Introduce Unfairness **Between**
  Languages," NeurIPS 2023, **arXiv:2305.15425** (note: "Between", not "Across") — up
  to **15×** length disparity; even byte/char models >4× for some pairs.
- **Ahia et al. 2023**, "Do All Languages Cost the Same?…," EMNLP 2023, **arXiv:2305.13707**
  — speakers of many languages are overcharged AND get worse results. Strongest §5/§7 cite.
- **Rust et al. 2021**, "How Good is Your Tokenizer?…," ACL 2021, **arXiv:2012.15613** —
  the canonical "how good is your tokenizer" paper (≠ "Occiglot", which is a blog).
- **Lundin et al. 2026**, "The Token Tax…," AfricaNLP 2026, **arXiv:2509.05486** —
  fertility reliably predicts accuracy across 16 African languages.
- Frontiers (Ukrainian) DOI:10.3389/frai.2025.1538165 — confirmed (already in notes).
- Dixit & Dixit "Script Tax" **arXiv:2602.11174** — a preprint (NOT EACL); cite cautiously.

### 3.4 Economics beyond raw $
Tokens are the true context-window unit (high-fertility languages fill it faster —
a second-order fairness cost, Petrov). **Prompt caching:** cache *read* ≈ 0.1× input
(90% off) on OpenAI (automatic) and Anthropic (explicit `cache_control`; write 1.25×
@5-min / 2.0× @1-hr). The cache key is the token sequence → **tokenization defines
cache boundaries**; a tokenizer change reshuffles them. Throughput: higher fertility
→ more autoregressive steps → proportionally slower. **Confidence: high (mechanism);
medium (exact cache multipliers — gate behind the verified-date pattern).**
