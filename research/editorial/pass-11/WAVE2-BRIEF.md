# Pass 11, wave 2: code, design and accessibility fixes (parent decisions, 2026-12-08)

Wave 1 (prose, pricing, data) is merged on `pass-10`. Wave 2 applies the findings of
`technical.md`, `design.md` and `a11y.md` (all in this directory) on top of it, in three lanes with
disjoint files. Read `CLAUDE.md` (hard constraints, aesthetic: an 1880s explorer's atlas) and your
reports before starting.

## Already done in wave 1 (do not redo)

technical P1-3 (shared live overlay), P2 ledger tokenizer, P2 formatUsd grouping; design's stale
Gemini price line; README/meta/OG tags; the closing epigram; Vietnamese/NFC; heading case.

## Rules

- Your worktree may start from an old commit. First run `git log --oneline -1`; if it is not
  `888ef1c` or later, run `git merge --ff-only pass-10` (the tree is clean, nothing is lost).
- `node_modules`: use a hardlink copy, `cp -al node_modules node_modules`
  (a symlink breaks vitest).
- Keep the prose as wave 1 left it. You may add or change UI strings your fix needs (labels,
  legends, captions, aria text); keep them short, plain, sentence case, no em-dashes, and run
  them past the style sheet in `voice-second-read.md` §4.
- Test first where the behaviour is testable; prove each fix with a test or a measurement
  (Playwright against your own `vite preview` of your worktree on a free port; Playwright lives in
  `<ai-tells repo>/node_modules`). Do not use or rebuild the repo's `dist/`.
- Run `npm run check` and your files' tests (`npx vitest run <files> --dir src`). The host is
  loaded; a 5 s timeout in an untouched test is noise, say so rather than chase it.
- Do not commit or stage. Report: each finding ID you fixed (file:line, how verified), each you
  skipped and why, and bounded check output.

## Lane X: runtime, loading, robustness

Files: `src/lib/tokenize.ts`, `src/lib/TokenizedText.svelte`, `src/lib/urlState.ts`,
`src/lib/inView.ts`, `src/main.ts`, `vite.config.ts` (and any vitest config), `package.json`
scripts, `probe*.mjs`, `public/cloud/`, `src/lib/WhatIsAToken.svelte` (loading only),
`src/lib/StrawberryHook.svelte` (loading only), `.github/workflows/`.

- technical P1-1 special tokens (`disallowedSpecial: new Set()`), with a test.
- technical P2: chunk-load failure (`vite:preloadError` reload once, plus a visible failed state
  in TokenizedText instead of `0 tokens` / `…` forever); cap drawn chips per row (~2,000, with a
  "first N of M tokens shown" line); cap share-URL length by encoded size; delete `probe2.mjs` /
  `probe4.mjs` if unused; move `public/cloud/norms.f32.bin` out of the deployed tree to
  `precompute/out/` (it backs ledger claims; keep it in the repo, update any script paths).
- vitest: exclude `.claude/**`; raise `testTimeout` (e.g. 20 s) so tokenizer-loading tests do not
  fail under host load.
- design P2 first paint: o200k (989 KiB) must not load before first paint; gate it like the other
  sections (`inView`) and measure first paint / first chips on a throttled profile before and
  after.
- technical P3 items in your files; check the deploy workflow once more against the report.

## Lane Y: shared components, global style, chrome

Files: `src/app.css`, `src/lib/TokenChips.svelte`, `src/lib/TokenInspector.svelte`,
`src/lib/Plate.svelte`, `src/lib/AtlasNav.svelte`, `public/favicon.svg`, `public/og-card.png`
(and its generator if any), `index.html` (favicon link only), `src/App.svelte` (masthead byline
style and plate props only).

- design P1-1 favicon: replace Vite's lightning bolt with an atlas-style mark (ink on parchment;
  e.g. a compass rose or a tokenized letter), legible at 16 px, works in dark tabs.
- design P1-2 dark mode: invert only the woodcut; photographs and colour plates keep their
  colours (dim them slightly if needed).
- design P2: navigation below 1,240 px (a compact section menu that fits the atlas look);
  token inspector readout visible after a tap on phones; Hunt-Lenox plate not upscaled beyond
  its pixels; one `h3` style; buttons inherit the page font; rationalise the rust left rule;
  plate-credit and badge contrast to 4.5:1; byline style moved from inline into `app.css`.
- a11y P1-1 (TokenChips focus index clamp), a11y P2 token names (leading space audible),
  row names (tokenizer + count), pinned token reset when the text changes, CSS decorations
  silent (`content: '…' / ''`).
- design P3 items in your files; the OG card's empty bottom third if it can be fixed cleanly.

## Lane Z: section components

Files: `MultilingualTax`, `CostCalculator`, `RequestLedger`, `CachingSimulator`, `StructuredTax`,
`FrontierTimeline`, `BpeAnimation`, `VocabTradeoff`, `RegexPlayground`, `GlitchTokens`,
`EmbeddingCloud`, `TokenizerComparison`, `NumberTokens`, `TokenizerInternals`, `ByteVsSubword`,
`FieldGuide`, `SpellItOut`, `FourAlgorithms` (all `.svelte` in `src/lib/`), plus a new
`src/lib/Announce.svelte` for polite live announcements (debounced ~700 ms, summary only).
Lane X may touch the loading code of `WhatIsAToken`/`StrawberryHook`; you may add an `Announce`
there too (separate hunk).

- a11y P1-2: `lang` (and `dir` where RTL) on every UDHR passage and on token text from it.
- a11y P2: live announcements for counts and results that change as you type; §8 table
  semantics (row headers, scopes, a caption, notes visible without hover); timeline tab names
  unique (two "2025"), Home/End; BPE slider `aria-valuetext`; ledger bar with a non-colour cue
  and a key; 320 px overflow from the `VocabTradeoff` table.
- design P1-3 specimen heading `overflow-wrap: anywhere`; GlitchTokens thumbnail inversion (with
  lane Y's dark-mode rule); RegexPlayground `white-space: pre` widening the page; timeline 9 nodes
  on an 8-column grid; ledger bar and embedding cloud legends; cost-table "≈" orphan.
- remaining a11y/design P2/P3 items that live in your files.
