# Prior Art & Launch Data — Week 0 Research

Research date: 2026-05-20. Every tool and stat below is sourced with a URL. Items that
could not be confirmed are flagged `UNVERIFIED:`.

token-atlas's planned differentiators (used as the "what it lacks" yardstick below):
**(A)** modern tokenizers (GPT-4 / GPT-4o / LLaMA-3), **(B)** BPE training/merge animation,
**(C)** anomalous tokens (SolidGoldMagikarp etc.), **(D)** multilingual API-cost angle,
**(E)** Distill-quality interactive design / single cohesive essay.

---

## Competitor table

| Tool | URL | What it does | What it LACKS vs token-atlas (A–E) |
|---|---|---|---|
| **tiktokenizer** (dqbd) | https://tiktokenizer.vercel.app — repo https://github.com/dqbd/tiktokenizer | Paste-and-see utility for OpenAI `tiktoken` encodings. Shows token split, token IDs, and the total token count for a prompt. Supports chat-message formatting. MIT licensed, **1,601 GitHub stars** (verified via API, see launch table). Has the modern OpenAI encodings (cl100k / o200k). | No BPE merge animation (B). No anomalous-token exploration (C). No multilingual cost framing (D). It is a single-purpose counter, not an explainer — no narrative/Distill design (E). Has (A) for OpenAI only, no LLaMA-3. |
| **Xenova — The Tokenizer Playground** | https://huggingface.co/spaces/Xenova/the-tokenizer-playground | HF Space (Transformers.js). Paste text, pick a model from a dropdown, see color-coded token split + numeric IDs. Multi-model: GPT-4, LLaMA, T5, BERT, Gemma. ~665 likes. | Paste-and-see only. No merge animation (B), no anomalous tokens (C), no cost/multilingual analysis (D), no narrative explainer design (E). Strong on (A) breadth but purely a utility. |
| **context-lab.com tokenization demo** *(closest competitor)* | https://context-lab.com/llm-course/demos/tokenization/ | The nearest analogue. **Does** animate BPE: step/auto-play merge progression, merge tree, merge history. Toggle between "Simplified (Educational)" mode (16 hardcoded patterns) and "Real GPT-2 BPE" (5,000 merge rules). 3-model comparison + vocab browser: **GPT-2 (BPE, 50,257)**, **BERT (WordPiece, 30,522)**, **T5 (SentencePiece, 32,128)**. | Uses **old, 2018-era models** (GPT-2/BERT/T5) — no GPT-4/GPT-4o/LLaMA-3 (A). No anomalous tokens (C). No multilingual cost analysis or API pricing (D). It is a course demo widget, not a polished standalone essay (E). **This confirms the DESIGN.md positioning: differentiate via MODERN tokenizers + cost angle.** |
| **bpe-visualizer.com** | https://www.bpe-visualizer.com/ | Interactive educational BPE tool. Animates merge steps (step counter + speed control) on toy inputs ("Hello, world!", "ChatGPT is amazing!"). Focuses on the foundational BPE algorithm. | Toy corpus only. No production tokenizers — no GPT-4/GPT-4o/LLaMA-3 (A, beyond generic BPE). No anomalous tokens (C). No multilingual cost (D). Single-widget, not an essay (E). |
| **Brenndoerfer** (Michael Brenndoerfer) | BPE article: https://mbrenndoerfer.com/writing/byte-pair-encoding-subword-tokenization-guide (publ. 2025-04-11, upd. 2026-01-24). Also SentencePiece, WordPiece, Unigram, and a "Tokenization Challenges: Numbers, Code, Multilingual & Unicode" piece. | Prose guides described as "Interactive," with embedded widgets/tooltips and static charts, organized as a series of separate algorithm articles. Covers BPE/WordPiece/Unigram/SentencePiece and has a dedicated multilingual/Unicode edge-cases article. | Algorithm-tutorial format (prose + light interactivity), not a single cohesive Distill-grade explorable. No anomalous-token gallery (C). The multilingual piece covers edge cases but not the **API-cost / context-window economics** framing (D). Modern-tokenizer coverage is generic BPE rather than a GPT-4o-vs-LLaMA-3 head-to-head (A partial). NOTE: pages 403 to automated fetch; descriptions sourced from search snippets — treat format details as `UNVERIFIED:` pending manual visit. |
| **OpenAI official Tokenizer** (additional) | https://platform.openai.com/tokenizer | OpenAI's own page: paste text, see color-coded token split + count, supports GPT-4o/GPT-4/GPT-3.5, character/word ratios. | Counter/utility only. No merge animation (B), no anomalous tokens (C), no multilingual cost comparison across models (D), no narrative (E). (Page 403s to automated fetch; sourced from search + OpenAI help center.) |
| **gpt-tokenizer.dev** (additional) | https://gpt-tokenizer.dev — npm `gpt-tokenizer` | Playground/demo for the `gpt-tokenizer` JS library (the same lib token-atlas plans to use). Encode/decode + token visualization for cl100k/o200k. | Library demo, not an explainer. Same gaps B/C/D/E. Useful as an **implementation reference**, not a competitor essay. |

**Differentiation verdict:** The gap is real. Every existing tool is either (a) a paste-and-see
counter (tiktokenizer, Xenova, OpenAI, gpt-tokenizer.dev) or (b) a single-mechanism BPE
animation on old/toy models (context-lab, bpe-visualizer). **None** combines modern tokenizers
+ merge animation + anomalous tokens + the multilingual API-cost economics angle in one
Distill-quality essay. context-lab is the closest but is locked to 2018-era GPT-2/BERT/T5 and
has no cost or anomalous-token content.

---

## Launch-data table

| Claim | Verified value | Source URL |
|---|---|---|
| Karpathy "Let's Build the GPT Tokenizer" HN — claimed 640 pts | **CONFIRMED: 640 points.** Title: "Let's Build the GPT Tokenizer [video]". Submitted **2024-02-20** (claim said the thread, dated correctly). Links to YouTube `zduSFxRajkE`. | https://news.ycombinator.com/item?id=39443965 (verified via HN Algolia API `/items/39443965`) |
| Simon Willison "Understanding GPT Tokenizers" (2023) HN — claimed 432 pts | **CONFIRMED: 432 points.** Title: "Understanding GPT tokenizers". Submitted **2023-06-08** by simonw. | HN: https://news.ycombinator.com/item?id=36248633 — Blog: https://simonwillison.net/2023/Jun/8/gpt-tokenizers/ (verified via HN Algolia API) |
| minbpe issue #11 requests a viz/web companion, OPEN, Feb 2024 | **CONFIRMED.** Title: **"Steal token visualisation code"**. State: **OPEN**. Created **2024-02-18**. Body asks Karpathy to adopt tiktoken's `_educational.py` token-visualisation code to "show people the intermediate steps." This is a viz request (the "companion you asked for" pitch holds), though framed as reusing tiktoken's code rather than a full web app. | https://github.com/karpathy/minbpe/issues/11 (verified via `gh api`) |
| Distill.pub dormant (last article ~2021), never covered tokenization | **CONFIRMED.** On hiatus per 2021-07-02 editorial ("After five years, Distill will be taking a break"). Last articles **2021-09-02** (two graph-neural-network pieces). No tokenization/LLM-tokenizer article exists. | https://distill.pub/ |
| Distill "Activation Atlases" (2019) as aesthetic homage target | **CONFIRMED.** "Activation Atlas," Carter, Armstrong, Schubert, Johnson, Olah, Distill 2019, DOI 10.23915/distill.00015. Explorable atlas of network activations — the explicit design north-star. | https://distill.pub/2019/activation-atlas/ |
| tiktokenizer is MIT, ~1.6k stars | **CONFIRMED.** License **MIT**, **1,601 stars** (as of 2026-05-20). | https://github.com/dqbd/tiktokenizer (verified via `gh api repos/dqbd/tiktokenizer`) |
| HN best-time-to-post "Tuesday 8–10am US Pacific" | **FOLKLORE / weakly supported.** No authoritative study. Practical guides converge on Tue–Thu mornings ~7–10am Pacific (≈14:00–17:00 UTC), aligning with US tech-audience peak (~9am Pacific / 12pm Eastern). A large older analysis found submission time alone does *not* strongly predict virality; a June 2025 23k-post analysis argued Sunday ~midnight–1am Pacific had best odds (lower competition). Treat timing as a soft default, not data-backed law. | https://blog.alcazarsec.com/tech/posts/best-time-to-post-on-hacker-news ; https://simonhartcher.com/posts/2025-09-10-best-times-to-post-on-hacker-news-according-to-claude/ |

---

## Sources

- tiktokenizer repo & stars/license: https://github.com/dqbd/tiktokenizer (via `gh api`)
- tiktokenizer live: https://tiktokenizer.vercel.app
- Xenova Tokenizer Playground: https://huggingface.co/spaces/Xenova/the-tokenizer-playground
- Xenova model list (GPT-4/LLaMA/T5/BERT/Gemma): https://x.com/xenovacom/status/1760051224043213305
- context-lab tokenization demo: https://context-lab.com/llm-course/demos/tokenization/
- bpe-visualizer: https://www.bpe-visualizer.com/
- Brenndoerfer BPE guide: https://mbrenndoerfer.com/writing/byte-pair-encoding-subword-tokenization-guide
- Brenndoerfer multilingual/Unicode: https://mbrenndoerfer.com/writing/tokenization-challenges-numbers-code-multilingual-unicode
- OpenAI tokenizer: https://platform.openai.com/tokenizer
- gpt-tokenizer.dev: https://gpt-tokenizer.dev
- Karpathy HN: https://news.ycombinator.com/item?id=39443965 (Algolia: https://hn.algolia.com/api/v1/items/39443965)
- Simon Willison HN: https://news.ycombinator.com/item?id=36248633 — blog: https://simonwillison.net/2023/Jun/8/gpt-tokenizers/
- minbpe issue #11: https://github.com/karpathy/minbpe/issues/11
- Distill home (hiatus + last articles): https://distill.pub/
- Distill Activation Atlas: https://distill.pub/2019/activation-atlas/
- HN timing folklore: https://blog.alcazarsec.com/tech/posts/best-time-to-post-on-hacker-news ; https://simonhartcher.com/posts/2025-09-10-best-times-to-post-on-hacker-news-according-to-claude/

### Caveats
- `mbrenndoerfer.com` and `platform.openai.com/tokenizer` return HTTP 403 to automated fetch;
  their feature descriptions are sourced from search snippets and should be confirmed by a
  manual browser visit before being cited verbatim. `UNVERIFIED:` Brenndoerfer's exact
  interactivity depth (prose+tooltips vs full app).
