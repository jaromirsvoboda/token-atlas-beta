# CLAUDE.md — token-atlas

## What this project is

`token-atlas` is an **interactive, Distill-style web explainer about how LLMs tokenize text** — what tokens are, where they come from (BPE training), how different models tokenize the same text, why non-English languages cost more, and the famous anomalous tokens (SolidGoldMagikarp etc.). The goal is a single, beautiful, HN-postable interactive essay.

**Positioning**: lead with **practical token-economic literacy** (API costs, context-window consumption), NOT just the "strawberry has 2 R's" curiosity. The strawberry is the 5-second hook; the substance is helping developers build intuition for the hidden unit of API spend.

**Full spec is in [DESIGN.md](./DESIGN.md)** — read it before building any section.

## Hard constraints (do not violate)

- **NO backend. NO API calls. NO BYOK. NO signup. $0 runtime cost.** This is critical and counterintuitive: **tokenizers are NOT models.** The GPT-4 / GPT-4o / LLaMA-3 tokenizers are open lookup tables + merge rules shipped as JS libraries (`gpt-tokenizer`, `js-tiktoken`, `llama3-tokenizer-js`). Computing "what tokens does GPT-4 produce for this text?" is a pure local function call — never OpenAI's API, never their model weights. Do NOT architect a backend or a BYOK key flow. Everything runs client-side. (One sanctioned exception, decided 2026-06-11: §8 may fetch the public, keyless, CORS-open LiteLLM cost-map JSON at view time to refresh prices — a static-file fetch, not a model API call — and must always degrade to the baked snapshot in `src/lib/data/pricing.ts` when it fails.)
- **Static deploy** (GitHub Pages / Vercel free tier). MIT licensed.
- **Heavy computations are precomputed offline** (Python) and shipped as static JSON, then animated/played-back in the browser. This applies to: BPE training merge history, UMAP token-embedding coordinates, anomalous-token L2 norms. Do NOT attempt live in-browser BPE training at scale or live UMAP — both are too slow.

## Tech stack

- **Svelte 5 (with runes: `$state`, `$derived`, `$effect`) + Vite + TypeScript**. Use runes from day 1; do not fall back to Svelte 4 reactive syntax (`$:`, reactive `let`).
- Tokenizers: `gpt-tokenizer` (GPT-2 + cl100k + o200k), `llama3-tokenizer-js` (LLaMA-3). Claude tokenizer is CUT from v1 (Xenova port is only ~68% accurate vs Anthropic's real tokenizer — would be embarrassing to ship).
- Visualization: plain Svelte/SVG for the widgets + custom Canvas for the token-embedding cloud (no D3).
- Offline precompute: `scripts/genBpe.ts` for the BPE merge history; Python (scikit-learn/umap-learn, `precompute/`) for the embedding projection.

## Aesthetic

**Old-time cartography.** Sepia/parchment/ink palette, serif typography, hand-drawn line work, a "map legend" UI element for color-coding keys. The atlas metaphor maps onto sections: multi-tokenizer comparison = "the same territory drawn by different cartographers"; multilingual section = "some regions mapped in far more detail than others"; anomalous tokens = "terra incognita / sea monsters at the edges of the map." When styling, prompt for "a page from an 1880s explorer's cartographic atlas," not "a modern web app."

(Runner-up aesthetic, kept as fallback or for the anomalous-tokens section specifically: "muddy field-naturalist's handbook / specimen catalog.")

## Current status

Volatile state lives in [TODO.md](./TODO.md) (the action list) and git; do not copy counts here.

- Ten sections in `src/App.svelte` (§1 Strawberry … §10 Field Guide; since pass 10, §6 is glitch tokens and §7 the multilingual tax). `src/lib/AtlasNav.svelte` mirrors the order (guarded by its test).
- Default texts, presets and examples show precomputed results (`src/lib/data/baked`; run `npm run gen:baked` after changing a default text, preset, UDHR passage, cloud data or tokenizer version); tokenizers load when the reader reaches for a control (`src/lib/intent.ts`, `inView.ts`). Shipped: `gpt-tokenizer` (gpt2/cl100k/o200k) + `llama3-tokenizer-js`, plus Gemma 4, Qwen 3.5+ and DeepSeek V4 as pinned Hugging Face `tokenizer.json` files (`src/lib/data/vocab/`, regenerate with `scripts/fetchVocabs.py`) run by `@huggingface/tokenizers` in a Web Worker (`hfWorker.ts`). Claude and GPT-6 rows in §8 are o200k-proxy **estimates**, Gemini rows Gemma-4-proxy estimates (see `src/lib/data/pricing.ts`; `FEATURED` there names the model widgets open on). No exact open Claude tokenizer exists (see `research/recent-tokenizers-2026-12.md`).
- **Editorial discipline:** the claims ledger `research/editorial/claims-ledger.md` tracks every factual claim with a verbatim-quote verdict; update it when you change a fact-bearing line. Pass 10 (2026-10-17/18) reviews and synthesis: `research/editorial/pass-10/`.
- **Pricing is VOLATILE**: `PRICING_VERIFIED` in `pricing.ts`. Re-verify before any deploy (the weekly cloud routine was disabled 2026-10-18).
- Checks: `npm run check`, `npx vitest run`, and `VITE_BASE=/token-atlas/ npm run build:site` for the Pages build (site, revisions page and older versions listed in `revisions/versions.json`; needs full git history).
- Revision browser (`revisions/`, `src/revisions/`): the log is committed only sealed (`npm run revisions:seal`). The password lives outside the repo (see `scripts/revisions.ts`); never print or commit it.
- Licences of everything shipped are in full in `public/third-party-licenses.txt`; `src/lib/licenses.test.ts` checks them, so update both when a shipped tokenizer, font, image or package changes.

## Build commands

```bash
npm install
npm run dev      # local dev server
npm run build    # production build
npm run check    # svelte-check (type checking)
```

## Anti-embarrassment checkpoints (from prior-art research)

- **Verify every anomalous-token ID against `tiktoken`** (Python) before shipping — some IDs in DESIGN.md are flagged as needing verification (GPT-2 vs cl100k vocabulary confusion).
- **Cite academic papers** for multilingual fairness claims (Petrov 2023, Ahia 2023, Lundin 2025; the 2026 "Script Tax" preprint has no confirmed venue) — not just blog posts.
- **Differentiate from context-lab.com** (an existing BPE demo for GPT-2/BERT/T5) by featuring MODERN tokenizers (GPT-4/GPT-4o/LLaMA-3) and the cost angle.
- minbpe issue #11 ("Steal token visualisation code", open since Feb 2024) is a suggestion to reuse tiktoken's visualisation code, not a request for a companion project; describe it that way if you cite it.
