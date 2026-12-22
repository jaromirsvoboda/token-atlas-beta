# token-atlas — Design Document

An interactive, Distill-style web explainer about how large language models tokenize text. This is the full build spec. For always-loaded operating context see [CLAUDE.md](./CLAUDE.md).

Status: the original spec. The page has since changed (ten sections, not the seven in §5 below); current state is in [CLAUDE.md](./CLAUDE.md) and [TODO.md](./TODO.md).

---

## 1. Concept & positioning

A scrollytelling interactive essay where the reader learns what tokens are, where they come from, how different models see the same text, why non-English languages cost more, and why famous "anomalous tokens" break models. Runs entirely in the browser, no signup, MIT.

**Lead with practical value, not curiosity.** Tokens are the hidden unit of API spend and context-window consumption that most developers don't understand. The "strawberry has 2 R's" weirdness is the 5-second hook; the payoff is genuine token-economic literacy (why your Claude bill is higher in some languages, why you hit context limits sooner than expected, why digit-heavy or code-heavy text tokenizes differently).

**Target audience**: developers who use LLM APIs, ML-curious readers, HN. Realistic ceiling: HN front page (Karpathy's tokenizer video hit 640 points; Willison's static tokenizer post hit 432). Differentiator vs existing tools: modern tokenizers + cost framing + anomalous-token gallery + Distill-quality interactive design, none of which existing tools combine.

---

## 2. Critical architecture note: tokenizers are NOT models

This is the most important and most counterintuitive point. **There are no API costs and no BYOK in this project.**

The OpenAI tokenizers (cl100k_base for GPT-3.5/4, o200k_base for GPT-4o) and the LLaMA-3 tokenizer are **open lookup tables + merge rules**, shipped as JavaScript packages. Tokenizing text is a pure local function — the *same* lookup table OpenAI uses internally, run in your browser, never touching their API or model weights. tiktokenizer.vercel.app is the proof: full multi-tokenizer comparison, fully client-side, $0 operational cost.

| Item | Cost |
|---|---|
| Runtime API calls | $0 — all tokenizers local |
| Hosting | $0 — static deploy |
| User BYOK | none |
| Ongoing ops | $0 |

We are NEVER generating text (which would need a model + API). We are only *tokenizing* text (which is a local lookup).

---

## 3. Tech stack

- **Frontend**: Svelte 5 (runes) + Vite + TypeScript. Scaffold with `npm create vite@latest . -- --template svelte-ts`.
- **Tokenizers (all local, all open)**:
  - `gpt-tokenizer` (npm, pure JS, 0 deps) — GPT-2 + cl100k (GPT-3.5/4) + o200k (GPT-4o). Size "~50KB" UNVERIFIED (registry blocked at research time; likely core-code-only, excludes BPE rank tables) — measure a real build in Week 1.
  - `llama3-tokenizer-js` (zero deps) — LLaMA-3. Size "~1MB gzipped" UNVERIFIED (README states 3MB pre-gzip) — measure in Week 1.
  - Lazy-load: one tokenizer eager, the rest on tab-switch/click (loading all eagerly = 5-8MB, freezes page)
  - **CUT from v1**: Claude (Xenova port ~68% accurate — embarrassing), Gemma/Qwen/Phi (defer to v2)
- **Visualization**: D3 (merge trees, charts) + custom Canvas (50K-token embedding cloud)
- **Offline precompute (Python)**:
  - BPE training merge history → JSON (use `fast_minbpe`; naive JS training is too slow at scale)
  - Token embedding 2D coordinates via UMAP → ~2-3MB JSON (cannot extract GPT-2 embeddings live in browser; precompute)
  - Anomalous-token L2 norms → JSON metadata
- **Deploy**: GitHub Pages or Vercel static. MIT.

---

## 4. Aesthetic: old-time cartography

Sepia/parchment/ink palette, serif body type, hand-drawn line work, decorative section dividers, a "map legend" element for the color-coding key. Style prompts should reference "a page from an 1880s explorer's cartographic atlas," not "a modern web app." Aesthetic homage to Distill's "Activation Atlases" (2019).

The metaphor maps onto content:
- §4 multi-tokenizer comparison = "the same territory drawn by different cartographers"
- §5 multilingual tax = "some regions are mapped in far more detail than others"
- §6 anomalous tokens = "terra incognita / sea monsters at the edges of the map"

Fallback / section-level alternative aesthetic: "muddy field-naturalist's specimen handbook" (good for the anomalous-token gallery as a "bestiary of curious specimens").

**Aesthetic references to study**:
- Distill "Why Momentum Really Works" (https://distill.pub/2017/momentum/) — interaction model
- Distill "Augmented RNNs" (https://distill.pub/2016/augmented-rnns/) — layout, two-column, small-multiples
- The Pudding (https://pudding.cool/) — visual-essay scrollytelling
- Nicky Case explorables (https://blog.ncase.me/explorable-explanations/)
- **Do NOT emulate** Transformer Explainer's aesthetic (readers pattern-match it).

---

## 5. Storyboard (7 sections, ~20 min read)

| § | Heading | Read time | Goal | Core interaction |
|---|---|---|---|---|
| 1 | The Strawberry Hook | 45s | Model can't count R's because it sees one token, not letters | Type "How many R's in strawberry?" → "strawberry" highlights as a SINGLE token in GPT-4 |
| 2 | What Is a Token? | 2min | Tokens ≠ words ≠ characters | Hover any token → tooltip: ID, bytes, frequency |
| 3 | Where Do Tokens Come From? (BPE Training) | 4min | Animated playback of BPE merges on a small corpus | Scrub merge history; speed control; pause to inspect any merge |
| 4 | How Do GPT-2, GPT-4, GPT-4o, LLaMA-3 See the Same Text? | 4min | Side-by-side reveals dramatic differences (incl. the GPT-2 → modern progression) | Paste text → 4-column simultaneous tokenization (GPT-2 / cl100k / o200k / LLaMA-3); switch input |
| 5 | The Multilingual Tokenization Tax | 3min | Non-English pays 2-3× tokens; the cost story | Switch language (Korean/Chinese/Arabic/Russian/English) → token counts + "you're paying 2.4× more" callout |
| 6 | Anomalous Tokens — Terra Incognita | 4min | SolidGoldMagikarp etc. gallery + embedding cloud | Click a token in the gallery → highlight in 2D UMAP cloud; show neighbors; explain origin |
| 7 | Why This Matters (cost & context) | 2min | Practical implications: cost, context window | Cost calculator: same text in N languages × N models |

**Hero hook**: strawberry is the iconic LLM-weirdness meme of 2024-2026 — use it as the 5-second attention grab, but pivot quickly to the practical-cost substance.

> **Verified nuance for §1 (gpt-tokenizer 3.4.0, 2026-05-20 — regression-tested in `src/lib/tokenize.test.ts`):** the single-token claim holds only for the **in-sentence** form ` strawberry` (with a leading space) — that is ONE token in gpt2/cl100k/o200k (cl100k id 73700, o200k 101830, gpt2 41236). The **bare word** `strawberry` is THREE tokens (`str`/`aw`/`berry`) in every encoding. So the hook must highlight the word *as it appears in the prompt sentence* ("…in the word strawberry?"), never the standalone word, or the "one token" claim is false.

---

## 6. Demo prompt set

Ship these as the default examples:

1. **Simple English baseline**: "The quick brown fox jumps over the lazy dog."
2. **Strawberry failure mode**: "How many R's are in the word strawberry?" (show "strawberry" as 1 token)
3. **Code**: a Python snippet — shows `->`, `==`, `def ` as single tokens
4. **Numbers/math**: "The answer is 1234567.89" — shows digit-splitting differences (GPT-2 vs GPT-4)
5. **Emoji / Unicode**: text with emoji + combining characters — shows byte-fallback behavior
6. **Trailing whitespace**: "Hello" vs "Hello " — shows whitespace-sensitivity
7. **Multilingual samples**: parallel sentence in Korean / Chinese / Arabic / Russian / English (for §5)
8. **A line containing an anomalous token** (for §6 tie-in)

---

## 7. Anomalous tokens gallery

Curated list (NOT programmatic detection — that needs model inference, out of scope). Ship as JSON with stories. **All IDs below verified against Python `tiktoken` 0.13.0 on 2026-05-20** (full log in [research/week0/anomalous-tokens.md](./research/week0/anomalous-tokens.md)); re-verify if the curated list changes.

GPT-2 anomalous token IDs (encoding `gpt2`; from LessWrong Glitch Token Catalog — all verified): 43453 ` SolidGoldMagikarp`, 37444 ` petertodd`, 42090 ` TheNitromeFan`, 36173 ` RandomRedditor`, 30906 `rawdownloadcloneembedreportprint`, 30212 ` externalToEVA`, 23282 ` davidjl`
GPT-4o unreachable token IDs (encoding `o200k_base`; from Sander Land's Substack — all verified, decode→re-encode round-trip confirmed unreachable): 147008 `无码AV`, 99494 ` 亚洲AV`, 182292 ` 天天中彩票APP`, 193819 `亚洲AV`, 3914 `\n//`, 24091 `\r\n//`
SmartyHeaderCode: cl100k ID **99168** (verified; no leading space — ` SmartyHeaderCode` is NOT a single token)
"davidjl" ID 23282 — **GPT-2 vocabulary ONLY** (resolved: in cl100k 23282=`821`, in o200k 23282=`erten`). Note ` davidjl` also survives as cl100k token 99944, but use GPT-2 23282 for the classic story.

Definitely-include tokens with known stories:
- " SolidGoldMagikarp" — the original; a Reddit r/counting username
- " petertodd" — Bitcoin developer's name; went viral on Twitter
- "rawdownloadcloneembedreportprint" — Reddit comment-action button artifact
- A modern anomalous token if verifiable (GPT-4o unreachable tokens per Sander Land)

For each: token string, ID, model, the story/cause, the failure mode it surfaced, source citation.

Sources:
- SolidGoldMagikarp: https://www.lesswrong.com/posts/aPeJE8bSo6rAFoLqg/solidgoldmagikarp-plus-prompt-generation
- Glitch Token Catalog: https://www.lesswrong.com/posts/f4vmcJo226LP7ggmr/glitch-token-catalog-almost-a-full-clear
- GPT-4o unreachable tokens: https://tokencontributions.substack.com/p/unreachable-tokens-in-gpt-4o

---

## 8. Multilingual fertility data (for §5)

Tokens-per-word fertility, using Ukrainian as a Slavic proxy (from Frontiers 2025 study). Czech/Polish/Russian profiles are similar.

| Tokenizer | Ukrainian tokens/word | ≈ ratio vs English |
|---|---|---|
| GPT-2 | 6.31 | ~5.8× |
| cl100k (GPT-3.5/4) | 3.32 | ~3× |
| o200k (GPT-4o) | 1.98 | ~2× |
| LLaMA-3 (128K) | 1.88 | ~2× |
| Claude 3 (approx) | 3.45 | ~3× |

Story arc: GPT-2 = horror; GPT-4 cl100k still 3× worse than English; GPT-4o improved to 2× but CJK got the attention, not Slavic. The "tokenization tax" is real and still mostly unfixed in 2026.

Cross-script improvements (cl100k → o200k), per OpenAI's official "Hello GPT-4o" table (May 2024): **Indic ~2.9–4.4× fewer tokens** (Gujarati best, ~4.4×), **Arabic ~2×**, **CJK + Vietnamese ~1.4–1.7×**, Latin/European minimal. The earlier "Chinese 56→18 (~68%)" / "Arabic 70→21 (~70%)" figures were illustrative blog numbers, NOT OpenAI's, and contradict the official multipliers — do not use them; if concrete counts are wanted, recompute them locally with `gpt-tokenizer` and cite our own measurement. Accurate framing: o200k's gains concentrated on **non-Latin scripts (Indic largest, then Arabic, then CJK)**; Slavic/Cyrillic barely moved (Ukrainian only 3.32→1.98). Headline languages for §5 stay CJK/Arabic for audience width, with Indic as the biggest-win callout and Slavic as the "still-unfixed" footnote.

Academic citations for the essay:
- "Language Model Tokenizers Introduce Unfairness Between Languages" — arXiv 2305.15425 (2023)
- "Tokenization efficiency for the Ukrainian language" — Frontiers 2025
- "The Token Tax: Systematic Bias in Multilingual Tokenization" — arXiv 2509.05486 (2025)
- "The Script Tax: Measuring Tokenization-Driven Efficiency and Latency Disparities in Multilingual Language Models" — Dixit & Dixit, arXiv 2602.11174 (2026). NOTE: replaces the previously-listed "EACL 2026 Workshop 'Measuring the Script Tax'", which DOES NOT EXIST (no such venue/title — verified against EACL 2026 program). This standalone preprint is the real source; it reports ~3.4× fertility and ~16.5× inference slowdown for a higher-fragmentation script.
- Occiglot "Tokenizer Evaluation on European Languages" (project BLOG post, 2023 — not peer-reviewed; use for European framing only, pair with a paper for load-bearing claims): https://occiglot.eu/posts/eu_tokenizer_perfomance/

---

## 9. 4-week build plan

### Week 0 (pre-work, ~6-8h) — non-negotiable
- Karpathy "Let's Build the GPT Tokenizer" video (2h13m), coding along
- Skim Sennrich et al. 2015 (BPE) + Kudo et al. 2018 (SentencePiece)
- Tour incumbents: tiktokenizer.vercel.app, Xenova playground, context-lab.com demo, 5-min Brenndoerfer sanity check

### Week 1 (20-25h) — scaffold + core tokenizer + multilingual section
- `npm create vite@latest . -- --template svelte-ts`; Distill-cartography CSS scaffold
- §1 strawberry hook (live cl100k tokenization)
- §2 what is a token (interactive color-coded display)
- §5 multilingual tax (Korean/Chinese/Arabic/Russian fertility + interactive counter)

### Week 2 (25-30h) — BPE training animation (CORE TECHNICAL RISK)
- Python offline: `fast_minbpe` on Tiny Shakespeare → merge history JSON
- §3 animated step-through with playback controls
- Buffer day for animation polish (most likely scope-creep trap)

### Week 3 (20-25h) — embedding viz + anomalous tokens
- Python offline: extract GPT-2 embeddings → UMAP → 2D JSON + L2 norms
- §6 D3/Canvas 50K-token cloud, search/highlight
- Curated anomalous tokens gallery; **verify IDs against tiktoken**

### Week 4 (15-20h) — multi-tokenizer comparison + polish + launch
- §4 4-column side-by-side: GPT-2 vs cl100k (GPT-4) vs o200k (GPT-4o) vs LLaMA-3 — shows the full 2019→modern progression. Mind the narrow/mobile layout for 4 columns (collapse to stacked or horizontal-scroll).
- §7 cost calculator
- Distill-quality prose writing (allocate 3-4 days — writing is load-bearing, not polish)
- README (link Karpathy minbpe issue #11) + HN post draft
- Deploy; post to HN Tuesday 8-10am US Pacific

**Total**: ~80-100h.

### Cuts from v1
- Live in-browser BPE training at scale (precompute instead)
- Claude/Gemma/Qwen/Phi tokenizers (defer to v2)
- In-browser UMAP (precomputed coordinates instead)
- Programmatic anomalous-token detection (curated list + L2 metadata instead)

---

## 10. Competitive landscape (so we don't re-investigate)

- **tiktokenizer.vercel.app** (MIT, 1.6k stars) — paste-and-see-tokens utility, no pedagogy. We differentiate on narrative + animation + anomalous tokens + cost.
- **Xenova Tokenizer Playground** (HF Space) — multi-tokenizer, no pedagogy.
- **context-lab.com/llm-course/demos/tokenization/** — closest competitor: BPE animation + 3-model comparison, BUT uses GPT-2/BERT/T5 (2018-era), no anomalous tokens, no cost angle, embedded in a course. **We differentiate by featuring modern tokenizers (GPT-4/GPT-4o/LLaMA-3) + cost framing.**
- **Karpathy "Let's Build the GPT Tokenizer"** (640 HN pts) — definitive video, NO interactive web companion. minbpe issue #11 (open since Feb 2024) explicitly requests one. We answer it.
- **Simon Willison "Understanding GPT Tokenizers"** (432 HN pts, 2023) — static prose. Validates demand.
- **bpe-visualizer.com** — BPE animation only, toy corpus, no real models.
- **Brenndoerfer mbrenndoerfer.com** — prose + tooltips + static charts, NOT live interactive. Covers conceptual territory but different modality.
- **Distill.pub** — never covered tokenization; dormant since 2021. The aesthetic niche is vacated.

No artifact combines: modern tokenizers + BPE animation + anomalous tokens + multilingual cost + Distill-quality interactive design. That's the gap.

---

## 11. Launch strategy

- **Twitter amplification is the biggest signal lift.** Two paths: (1) Karpathy — post with explicit reply to minbpe issue #11 ("the visualization companion you requested in Feb 2024"); (2) Willison — the multilingual fairness data + unbuilt-since-2023 gap fits his interests.
- HN Show HN, Tuesday 8-10am US Pacific. Title should include the cost hook, e.g., "Show HN: An interactive atlas of how LLMs tokenize text (and what it costs you)".
- README links Karpathy minbpe issue #11 + cites the academic multilingual-fairness papers.

---

## References

- Karpathy minbpe: https://github.com/karpathy/minbpe
- Karpathy tokenizer video HN (640 pts): https://news.ycombinator.com/item?id=39443965
- Willison tokenizers (432 pts): https://news.ycombinator.com/item?id=36248633
- gpt-tokenizer: https://www.npmjs.com/package/gpt-tokenizer
- js-tiktoken: https://www.npmjs.com/package/js-tiktoken
- llama3-tokenizer-js: https://github.com/belladoreai/llama3-tokenizer-js
- fast_minbpe: https://yanivle.github.io/ai/2024/02/23/fast_minbpe.html
- umap-js: https://github.com/PAIR-code/umap-js
- Distill momentum (aesthetic ref): https://distill.pub/2017/momentum/
