# Multilingual Tokenization Tax — Verified Research

Research for token-atlas §5 (multilingual essay) and §7 (cost calculator).
Compiled 2026-05-20. Sourcing rule: academic papers / primary sources only, with arXiv ID or DOI.

> **Status legend:** CONFIRMED = paper exists, attribution correct, claim verified.
> CORRECTED = paper exists but DESIGN.md got the title/venue/ID/number wrong (see "Correction").
> UNVERIFIED = could not confirm existence; do NOT cite as-is.

---

## 1. Verified Citations Table

| # | DESIGN.md claim | Real paper | ID / DOI | Status |
|---|-----------------|-----------|----------|--------|
| 1 | "Language Model Tokenizers Introduce Unfairness Between Languages", arXiv 2305.15425 (2023) | **Exact match.** Petrov, La Malfa, Torr, Bibi. NeurIPS 2023. | [arXiv:2305.15425](https://arxiv.org/abs/2305.15425) | **CONFIRMED** |
| 2 | "Tokenization efficiency for the Ukrainian language", Frontiers 2025 | Real title: **"Tokenization efficiency of current foundational large language models for the Ukrainian language."** Maksymenko & Turuta. *Frontiers in Artificial Intelligence*, Aug 2025. | [DOI:10.3389/frai.2025.1538165](https://doi.org/10.3389/frai.2025.1538165) | **CONFIRMED** (title slightly off in DESIGN.md) |
| 3 | "The Token Tax: Systematic Bias in Multilingual Tokenization", arXiv 2509.05486 (2025) | **Exact match.** Lundin, Zhang, Karim, Louzan, Wei, Adelani, Carroll. AfricaNLP 2026 workshop (ACL Anthology 2026.africanlp-main.10). | [arXiv:2509.05486](https://arxiv.org/abs/2509.05486) | **CONFIRMED** |
| 4 | EACL 2026 Workshop "Measuring the Script Tax" | **No such workshop/paper exists.** No EACL 2026 paper or workshop by that title. There IS a relevant arXiv preprint: **"The Script Tax: Measuring Tokenization-Driven Efficiency and Latency Disparities in Multilingual Language Models"**, Dixit & Dixit, arXiv:2602.11174 (Feb 2026) — but it is NOT an EACL 2026 workshop and the title differs. | [arXiv:2602.11174](https://arxiv.org/abs/2602.11174) | **CORRECTED** — venue & title wrong. Cite the arXiv preprint instead, or drop. |
| 5 | Occiglot EU Tokenizer Performance (2023) | Real: **"Tokenizer Evaluation on European Languages"**, Occiglot project blog post. Evaluated Mistral, Llama-2, Phi-2, Gemma across 29 European languages (Nov-2023 Wikipedia snapshot). | [occiglot.eu/posts/eu_tokenizer_perfomance](https://occiglot.eu/posts/eu_tokenizer_perfomance/) | **CONFIRMED** — but note: this is a **blog/project post, not a peer-reviewed paper.** Use for European-language framing only; pair with a real paper for any load-bearing claim. |

### Citation #1 verified content
Same text translated across languages differs in token length **by up to ~15×**; disparities persist even in tokenizers explicitly trained for multilingual use; even byte/char-level models show >4× difference. Explicitly frames the harm as **unfair cost of commercial API access, latency, and reduced context budget** for some language communities — directly the angle token-atlas wants. Companion site with interactive charts: <https://aleksandarpetrov.github.io/tokenization-fairness/>.

### Citation #2 verified content (this is THE source for our fertility table)
Compares 16 tokenizer implementations on Ukrainian (low-resource, morphologically rich). Reports fertility (tokens/word) per model, English baseline, transliteration experiments. Explicitly ties higher fertility to higher API cost. **All five numbers in DESIGN.md's fertility table match this paper (see §2).**

### Citation #3 verified content
Evaluated 10 LLMs on AfriMMLU (9,000 MCQA items, 5 subjects, 16 African languages). Finding: **fertility (tokens/word) reliably predicts accuracy** — higher fertility → lower accuracy across all models/subjects. Notes "a doubling in tokens results in quadrupled training cost and time." African-language focus (not Slavic/CJK), but the fertility→cost/accuracy mechanism is exactly our thesis.

### Citation #4 — READ THIS BEFORE SHIPPING
DESIGN.md attributes a paper "Measuring the Script Tax" to an **EACL 2026 Workshop**. **That attribution is not verifiable.** EACL 2026 accepted-papers and workshop lists contain tokenization papers (e.g. "Stop Taking Tokenizers for Granted", "AdaptBPE", "Morpheme Matters" for Korean) but **nothing titled "Measuring the Script Tax."** The only real "Script Tax" work is arXiv:2602.11174 (Dixit & Dixit, Feb 2026), a standalone preprint — different title, no EACL venue confirmed. **Do not ship the "EACL 2026 Workshop 'Measuring the Script Tax'" citation as written.** Either cite arXiv:2602.11174 with the correct title, or mark UNVERIFIED.

### Citation #5 verified content
Occiglot evaluated Mistral, Llama-2 (32k vocab), Phi-2 (51k), Gemma (256k) across 29 European languages. Finding: English best-supported for all; commercial tokenizers heavily English-optimized; larger vocab (Gemma 256k) helps non-English most. **It is a project blog post, not a paper** — flag if CLAUDE.md's "papers not blog posts" rule is applied strictly.

---

## 2. Ukrainian Fertility Table — VERIFIED against Frontiers paper (DOI:10.3389/frai.2025.1538165)

Source: Maksymenko & Turuta (2025). English baseline ≈ 1.07–1.10 tokens/word. **Every DESIGN.md number matches.**

| Tokenizer | Ukrainian (tok/word) | English baseline | Ukr/Eng ratio | DESIGN.md claim | Match? |
|-----------|----------------------|------------------|---------------|-----------------|--------|
| GPT-2 | **6.31** | 1.08 | **5.84×** | 6.31 (~5.8×) | YES |
| cl100k (GPT-3.5/4) | **3.32** | 1.08 | **3.07×** | 3.32 (~3×) | YES |
| o200k (GPT-4o/4o-mini) | **1.98** | 1.07 | **1.85×** | 1.98 (~2×) | YES |
| LLaMA-3.1 (128K) | **1.88** | 1.08 | **1.74×** | 1.88 (~2×) | YES |
| Claude 3 (approximated) | **3.45** | 1.10 | **3.14×** | 3.45 (~3×) | YES |

Notes:
- The paper labels the Claude 3 figure as **"approximated"** — carry that caveat into the UI; the project already cut the Claude tokenizer from v1 for accuracy reasons, so present 3.45 as an approximation, not a measured value.
- The paper's headline takeaway for recent models: even the best modern tokenizers still add up to ~2.5 extra tokens/word for Ukrainian vs English.

---

## 3. CJK / cross-script improvement claims (cl100k → o200k) — PARTIALLY CORRECTED

DESIGN.md claims: Chinese 56→18 tokens (~68% reduction), Arabic 70→21 (~70%), "Korean similar," and that o200k's gains were **CJK-focused, not pan-multilingual**.

### What OpenAI actually published (primary source: "Hello GPT-4o", openai.com/index/hello-gpt-4o/, May 2024)

OpenAI's official "Language tokenization" comparison reports reductions as **multipliers**, not the raw "56→18" counts. Consistently reported across multiple secondary summaries of that table:

| Language group | Official o200k vs cl100k reduction |
|----------------|------------------------------------|
| Indic (Gujarati, Hindi, Tamil, Telugu, Marathi) | **~2.9× – 4.4× fewer tokens** (Gujarati best, ~4.4×) |
| Arabic | **~2× fewer** |
| CJK + Vietnamese (Chinese, Japanese, Korean, Vietnamese) | **~1.4× – 1.7× fewer** |
| European / Latin-script (incl. English) | minimal change |

### CORRECTION — flag before using §3 numbers in the essay
- The **"Chinese 56→18 (~68% reduction)" and "Arabic 70→21 (~70%)" specific token counts are NOT OpenAI's official figures.** They appear to be illustrative blog-level examples and could not be traced to a primary source.
- They also **contradict OpenAI's own published multipliers**: OpenAI says **Chinese ~1.4–1.7×** (i.e. ~30–40% reduction), NOT ~68%. A ~68% reduction would be ~3×, which OpenAI reserves for **Indic** languages, not CJK.
- **Recommendation:** Replace the "56→18 / 70→21 / ~68–70%" figures with OpenAI's official multipliers (CJK 1.4–1.7×, Arabic ~2×, Indic 2.9–4.4×). If you want concrete token counts, recompute them yourself with `gpt-tokenizer` (cl100k vs o200k) on chosen sample sentences and cite your own measurement — do NOT attribute "56→18" to OpenAI.

### The "gains were CJK/script-focused, not pan-multilingual" narrative — SUPPORTED, with nuance
- Supported in spirit: OpenAI's biggest multipliers went to **Indic and Arabic scripts**; CJK got moderate gains; **Latin/European scripts barely moved.** The regex change (adding `\p{Lo}`, `\p{Lm}`, `\p{M}` Unicode categories) specifically targets non-Latin scripts and diacritics.
- Nuance/correction: the largest single-language wins were **Indic (up to 4.4×), not CJK** — so framing it as purely "CJK-focused" undersells the Indic gains. More accurate framing: **"o200k's gains concentrated on non-Latin scripts (Indic largest, then Arabic, then CJK); Latin/Slavic-Cyrillic languages saw little improvement."**
- The Ukrainian (Cyrillic) data backs the "Slavic stayed ~2-3× / didn't get the big win" claim: Ukrainian only went 3.32 → 1.98 (cl100k→o200k), i.e. ratio dropped from ~3× to ~1.85× — real but far smaller than Indic's 4.4×. Cyrillic optimization in practice requires custom tokenizers (e.g. Cyrillic-dense Qwen3 derivatives), per ongoing 2026 work.

---

## 4. Why non-English costs more (citable framing)

Mechanism (well-supported across citations #1, #3, and the Script Tax preprint):

1. **Training-data majority bias.** BPE/Unigram vocabularies are built by maximizing a frequency objective over the training corpus. In a corpus dominated by English/Latin text, frequent English subwords win the limited vocabulary slots; subwords needed for low-resource languages are excluded. (Stated directly in the EACL-2026-area framing and in Petrov et al.)
2. **Fewer merges learned → more fragmentation.** With few dedicated merges, non-English words fall back to many short pieces or to byte-level encoding. Fertility (tokens/word) rises.
3. **Byte-fallback for unseen scripts.** Scripts whose characters occupy 3 UTF-8 bytes (e.g. Shan, Burmese, many Indic) and lack dedicated tokens get encoded byte-by-byte → multiple tokens per character. Petrov et al.: ByT5 encodes Shan "မႂ်း" as 12 tokens vs English "you" as 3.
4. **Morphological richness compounds it.** Agglutinative/inflected languages (Ukrainian, Korean, Tamil) pack more meaning per word, so even good tokenization yields more tokens/word (Frontiers Ukrainian paper; Token Tax paper).

Consequence chain for the essay: *fewer merges → higher fertility → (a) higher per-request API cost, (b) faster context-window exhaustion, (c) measurably lower model accuracy (Token Tax, arXiv:2509.05486).*

---

## 5. Practical cost angle — citable real-world comparisons

OpenAI and Anthropic bill **per token**, so fertility translates linearly into money and context budget.

- **Petrov et al. (arXiv:2305.15425):** up to **~15× token-length difference** for the same content across languages → proportional API cost and latency penalty; users of some languages get far less usable context.
- **Companion data (tokenization-fairness page):** a Burmese sentence = **198 tokens vs 17 tokens** for the English equivalent → ~11× cost. Languages like Dzongkha, Odia, Santali, Shan exceed **12× English cost**.
- **Tom's Hardware** (popular-press write-up of Petrov et al., good for a footnote, not a primary cite): ["AI Fees Up to 15x Cheaper for English Than Other Languages."](https://www.tomshardware.com/news/ai-usage-fees-favor-english-over-other-languages)
- For the calculator (§7): Ukrainian on cl100k is **~3.07× English** tokens; on o200k **~1.85×**. So the same essay costs a Ukrainian user roughly 2–3× more on GPT-4-class models, ~1.9× on GPT-4o — and hits the context window 2–3× sooner. These are directly defensible from the Frontiers table.

---

## 6. Bonus citable papers found (newer, may strengthen §5)

- **"The Script Tax: Measuring Tokenization-Driven Efficiency and Latency Disparities in Multilingual Language Models"** — Dixit & Dixit, arXiv:2602.11174 (Feb 2026). Two orthographic variants, identical content: higher-fragmentation script shows **~3.4× fertility (6.73–6.85 vs 2.10–2.35 tok/word)** and **~16.5× inference slowdown** on identical hardware (mBERT, XLM-R). Strong, quotable latency datapoint. <https://arxiv.org/abs/2602.11174>
- **"Parity-Aware Byte-Pair Encoding: Improving Cross-lingual Fairness in Tokenization"** — arXiv:2508.04796. A fix-side paper.
- **"Beyond Fertility: Analyzing STRR as a Metric for Multilingual Tokenization Evaluation"** — arXiv:2510.09947. Useful if the essay wants to caveat fertility as a metric.
- **"Explaining and Mitigating Crosslingual Tokenizer Inequities"** — arXiv:2510.21909.
- **"Reducing Tokenization Premiums for Low-Resource Languages"** — arXiv:2601.13328.
(Not yet read in depth — listed as leads, verify before citing.)

---

## 7. Sources

- Petrov et al., "Language Model Tokenizers Introduce Unfairness Between Languages," arXiv:2305.15425, NeurIPS 2023 — https://arxiv.org/abs/2305.15425 ; companion site https://aleksandarpetrov.github.io/tokenization-fairness/
- Maksymenko & Turuta, "Tokenization efficiency of current foundational large language models for the Ukrainian language," Frontiers in AI 2025, DOI:10.3389/frai.2025.1538165 — https://www.frontiersin.org/journals/artificial-intelligence/articles/10.3389/frai.2025.1538165/full ; open-access PMC: https://pmc.ncbi.nlm.nih.gov/articles/PMC12380774/
- Lundin et al., "The Token Tax: Systematic Bias in Multilingual Tokenization," arXiv:2509.05486, AfricaNLP 2026 — https://arxiv.org/abs/2509.05486 ; https://aclanthology.org/2026.africanlp-main.10/
- Dixit & Dixit, "The Script Tax: Measuring Tokenization-Driven Efficiency and Latency Disparities in Multilingual Language Models," arXiv:2602.11174 (Feb 2026) — https://arxiv.org/abs/2602.11174
- Occiglot, "Tokenizer Evaluation on European Languages" (project blog, 2023) — https://occiglot.eu/posts/eu_tokenizer_perfomance/
- OpenAI, "Hello GPT-4o" (official tokenization comparison table, May 2024) — https://openai.com/index/hello-gpt-4o/ (note: returns 403 to automated fetch; figures corroborated via multiple secondary summaries)
- EACL 2026 main accepted papers (checked for "Script Tax" — not present) — https://2026.eacl.org/program/main-accepted/ ; workshops list — https://aclanthology.org/events/ws-2026/
- Tom's Hardware, "AI Fees Up to 15x Cheaper for English Than Other Languages" — https://www.tomshardware.com/news/ai-usage-fees-favor-english-over-other-languages
