# Pass 11: shared brief for the pre-publication review (2026-12-08)

The owner wants to publish token-atlas at jaromirsvoboda.github.io/token-atlas/ and it must be
top-notch: right, current, well designed, well executed, and free of obvious AI-writing tells.
This pass is a set of independent read-only reviews; a parent session synthesises and applies.

## The project

- Repo: `the repo`, branch `pass-10` at `582328a` (not yet on `main`).
- An interactive, Distill-style essay about how LLMs tokenize text, leading with token-economic
  literacy (API cost, context window, the multilingual multiplier). Svelte 5 runes + Vite + TS,
  no backend, static deploy. Read `CLAUDE.md` first (hard constraints, aesthetic), then skim
  `DESIGN.md` and `TODO.md`.
- User-visible prose lives in `src/App.svelte`, `src/lib/*.svelte`, and strings in
  `src/lib/data/*.ts`; also `index.html` (title, meta, OG), `README.md`, `public/`.
- History: pass 10 (ten reviews, all applied) is summarised in
  `research/editorial/pass-10/SYNTHESIS.md`. Do not re-report what it already fixed; do report
  if a fix regressed or was done badly. Every factual claim is tracked in
  `research/editorial/claims-ledger.md` (C-001..C-101).
- Existing guards: `src/lib/editorial-invariants.test.ts` (e.g. zero em-dashes in prose).
- Today is **2026-12-08**. Pricing was last verified 2026-10-18 (`PRICING_VERIFIED` in
  `src/lib/data/pricing.ts`).

## The live build

- `http://127.0.0.1:4173/token-atlas/` serves the production build (`VITE_BASE=/token-atlas/`).
  Do not stop it. If it is down, run your own `npx vite preview --port <free port>` from the
  repo after `VITE_BASE=/token-atlas/ npm run build` into a scratch `--outDir`, never over `dist/`
  while others may read it (prefer just using 4173).
- Playwright is installed in `<ai-tells repo>/node_modules` (`@playwright/test`,
  `playwright-core`); Chromium builds are in `~/.cache/ms-playwright`. Write scripts in your own
  scratch dir and run them with `NODE_PATH=<ai-tells repo>/node_modules node script.mjs`
  (or import by absolute path).
- Python with `tiktoken` is in `.venv`.

## Reference material

- AI-tells catalogue (the owner's own site, https://jaromirsvoboda.github.io/ai-tells/):
  digest of the text, design, chat-leftover and code tells at
  `<scratch>/ai-tells-digest.md` (full data:
  `<ai-tells repo>/catalogue.json`).
- Owner's writing rules: `the owner's writing rules (writing.md)`; the fuller
  editor rubric: `the editor agent rubric (editor.md)` (Lens 4).

## Rules for every reviewer

- Read-only on the repo except your single report file in `research/editorial/pass-11/`.
  No edits to source, no `git add`, no commits, no branch changes, no `npm install` in the repo.
- Scratch work (scripts, screenshots, downloads) goes in
  `<scratch>/<your-lens>/`.
- Never put the owner's name or email into web searches or outside requests.
- Evidence over opinion: quote the current text with `file:line`; for facts, cite the source URL
  and quote it; for UI, cite the screenshot path and viewport.
- Report format: findings ranked **P1** (must fix before publishing), **P2** (should fix),
  **P3** (polish). Each finding: location, current text/behaviour, the problem, evidence, and a
  concrete fix (exact replacement text for prose, exact change for code). Say what you checked
  and found fine, briefly, so the parent knows coverage. End with a five-line verdict.
- Do not invent facts, numbers or anecdotes in proposed rewrites; take them from the existing
  text or a cited source.
