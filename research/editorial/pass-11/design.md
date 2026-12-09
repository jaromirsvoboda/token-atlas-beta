# Pass 11: visual design, interaction and accessibility

Reviewer lens: the rendered page, judged as an interactive essay. Date 2026-12-08, branch `pass-10` at `582328a`.

## How this was tested

- Build under test: a copy of `dist/` as it stood at 13:20 (`assets/index-Bl4SnWMT.js`), served from the scratch dir on `http://127.0.0.1:4273/token-atlas/` with gzip. The shared preview on 4173 could not be used: after `dist/` was rebuilt under it, it answered the new bundle URL with the `index.html` fallback and the page stayed blank (0 sections mounted). Reported to the parent session. Nothing on 4173 was touched.
- Playwright 1.64 (Chromium), 1440, 1150, 768 and 390 px wide, light and dark. Full-page and per-section screenshots, all in `<scratch>/design/shots/` (called `SHOTS/` below). Chromium leaves full-page captures white below 16,384 px, so the late sections were read from the per-section files.
- I looked at: every section at 1440 light and 390 light, the top of the page at 1150 light, 768 dark and 390 dark, §6 and all three plates at 1440 dark. I did **not** look at §1 to §5 and §8 to §10 in dark mode or at any section at 768 and 1150 beyond the top of the page; for those I rely on the measurements (same single 720 px column, section heights identical at 768, 1150 and 1440; zero axe violations; zero computed contrast failures in dark).
- Scripts and raw output in `<scratch>/design/`: `shots.mjs` + `shots.json` (overflow, axe-core, console), `inter.mjs` + `inter.log` (every text field with emoji ZWJ, CJK, RTL, HTML, a 400-character unbroken word, lone surrogate and bidi override, 20,000 characters, empty; every number input, select, slider, checkbox and all 85 buttons), `kb.mjs` (keyboard only, reduced motion, mobile taps), `contrast.mjs`, `perf.mjs`, `ov.mjs`, `m2.mjs`.

Numbers at a glance:

| Check | Result |
|---|---|
| Console errors, failed requests (8 viewport and scheme combinations, plus all widget exercises) | 0 |
| axe-core violations (8 combinations) | 0. Its contrast rule could not judge 560 to 616 nodes because of the textured background, so contrast was computed separately |
| Computed contrast failures | light: 2 kinds (plate credits 3.69:1, "estimated" badge 4.3:1). Dark: 0 |
| Horizontal overflow on load | none at 1440, 1150, 768. **8 px at 390** (§5 table) |
| Tab stops, desktop | 161, all with a visible focus ring, tab order follows the page, end reached |
| Layout shift | CLS 0.019 at 1440 (one font-swap shift), 0.000 at 390, no shift when lazy sections load |
| First load, transferred (gzip) | 18 to 19 requests, 1,761 to 1,910 KiB: script 1,511 KiB, fonts 235 KiB (9 files), CSS 8 KiB |
| Loaded later on scroll | 15 to 16 requests, 3,234 to 3,383 KiB: Llama 3 tokenizer 1,770 KiB, GPT-2 195 KiB, cloud data 393 KiB, Berghaus plate 313 KiB, LiteLLM price file 281 KiB (the only external request) |
| Throttled phone (1.6 Mbit/s, 150 ms RTT, 4x CPU) | first paint 7.4 s, first token chips 14.9 s, about 7.7 s of blocked main thread |
| Unthrottled, this machine (busy with other jobs, so treat as rough) | first paint 1.7 to 2.4 s, blocked main thread 1.4 to 2.0 s |

## P1: fix before publishing

### P1-1. The favicon is the Vite template's purple lightning bolt

- Where: `public/favicon.svg` (9.5 KB, `fill="#863bff"`, unchanged since the scaffold commit `e148d8e`), referenced at `index.html:5`.
- Evidence: `SHOTS/fav.png` (rendered at 128 px and 16 px).
- Problem: every browser tab, bookmark and HN "favicons" extension shows the stock Vite mark in violet on a sepia atlas. It is the single clearest "generated from a template" signal on the page and matches two entries in the AI-tells digest (template leftovers; "VibeCode purple").
- Fix: replace the file with an own mark in the page palette. The cheapest option that fits: a single token chip, a rounded 3 px rectangle in `#d8c39a` with a `#2d2a24` 1 px border and the letter T or the `␣` glyph in ink, on transparent. Alternatively the rust `✦` fleuron already used under the masthead. Add `<link rel="apple-touch-icon" href="…180px png">` and `<meta name="theme-color" content="#e8dcc6">` (with a dark `media` variant `#211e18`) while there.

### P1-2. Dark mode turns the photographs and colour plates into negatives

- Where: `src/lib/Plate.svelte:63-69` (`filter: invert(0.92) sepia(0.3) hue-rotate(-10deg); mix-blend-mode: screen`), same filter at `src/lib/GlitchTokens.svelte:147-148` and for the compass at `src/app.css:157-161`.
- Evidence: `SHOTS/d1440-dark-00.jpg` (Hunt-Lenox globe as a white-on-grey negative; the seven sea-monster thumbnails with pink backgrounds where the originals are teal), `SHOTS/dark-plates.jpg` (the Berghaus language map as a blue-black negative inside a pale grey frame; the caption below still describes its colours), `SHOTS/tops.jpg` middle panel (compass rose turned blue-grey).
- Problem: inversion suits the black-and-white woodcut, where it reads as white line on dark. On a photograph of a globe, a colour map and colour vignettes it looks like a rendering fault, and a large share of the HN audience browses in dark mode. The historical images are the strongest carrier of the atlas idea; in dark mode they are the weakest part of the page.
- Fix: invert only line art. Add a boolean prop to `Plate` (for example `lineArt`) set only for `amman-buchdrucker.webp`, and apply the invert rule under `.plate--lineart img`. For all other images in dark mode use no blend mode and a mild dim: `filter: brightness(0.82) sepia(0.15); mix-blend-mode: normal;`. Same replacement for `.specimen img` in `GlitchTokens.svelte:147` and for `.masthead .compass` in `app.css:159`. Give the plate frame a dark mat (`background: var(--parchment-light)`) so the frame is not the brightest thing on screen.

### P1-3. On a phone, selecting specimen № 05 breaks the page width

- Where: `src/lib/GlitchTokens.svelte:58` and the rule at `:203` (`.detail h3`, Cinzel, no wrapping rule). The heading "rawdownloadcloneembedreportprint · GPT-2 token 30906" is one unbreakable 32-letter word.
- Evidence: `SHOTS/mobile-taps.jpg` middle panel (390 px): the heading runs out of the card and off the screen. Measured: document 126 px wider than the viewport after the tap; a mobile browser then zooms the whole page out (the layout viewport grew from 844 to 1,117 px tall in the test), so all text shrinks until reload.
- Fix: at `GlitchTokens.svelte:203` add `overflow-wrap: anywhere;` (and `min-width: 0` on `.detail` if it is a grid or flex child). The gallery card already wraps the same word correctly.

## P2: should fix

### P2-1. 8 px of sideways scroll on every phone load (§5 vocabulary table)

- Where: `src/lib/VocabTradeoff.svelte:82` (`<table class="grid">`). Columns need 374 px, the column offers 343.
- Evidence: `SHOTS/overflow-390.png`; `shots.json` key `390-light` → `overflow`: `DOC scrollWidth 398 > 390`. Pass 10 recorded "no 390px overflow", so this is either a regression or a table that pass missed.
- Fix: in the `@media (max-width: 640px)` block of that component set `table.grid { font-size: 0.9em; } th, td { padding-inline: 0.35rem; }` and shorten the unit in the Fertility cells to `/word` on narrow screens, or wrap the table in a `div` with `overflow-x: auto`. Then add `document.documentElement.scrollWidth <= clientWidth` at 390 px to the existing checks.

### P2-2. A long unbroken string in the regex playground pushes the page 3,539 px wide

- Where: `src/lib/RegexPlayground.svelte:100` (`.pchunk { white-space: pre; }`), inside "Side expedition: the pre-tokenizer regex".
- Evidence: `SHOTS/og-and-mobile.jpg` right panel (390 px, chunks leave the screen); `ov.mjs`: `doc ov 3539` at 1440 and `4229` at 390 for a 400-character word. A pasted URL or base64 string of 60 characters does the same at 390. All nine other text fields wrap such input correctly.
- Fix: `white-space: pre-wrap; overflow-wrap: anywhere;` on `.pchunk`, and `min-width: 0` on its row.

### P2-3. On a phone, tapping a token gives feedback you cannot see

- Where: `src/lib/TokenInspector.svelte:14` renders the readout below the whole chip block.
- Evidence: `SHOTS/mobile-taps.jpg` left panel: the tapped chip `ó` gets its rust outline, nothing else changes on screen. Measured in §4 at 390 px: the readout sat at viewport y 1,393 with a viewport 862 px tall. The same holds for the 54-chip passage in §7 and the four-column block in §4, the places where inspecting is most interesting.
- Fix: while a token is pinned or hovered, make the readout stick to the bottom of the viewport on small screens: in `TokenInspector.svelte` add `@media (max-width: 640px) { .inspector.has-token { /* class to add while a token is shown */ position: sticky; bottom: 0.5rem; z-index: 2; background: var(--parchment-light); border: 1px solid var(--line); padding: 0.4rem 0.6rem; } }`. An anchored popover over the chip would also work; sticky is less code.

### P2-4. No navigation below 1,240 px

- Where: `src/lib/AtlasNav.svelte:68-71` (`display: none` until `min-width: 1240px`).
- Evidence: `SHOTS/tops.jpg` (1150 px light, 768 px dark, 390 px light: no contents anywhere). The page is 25,800 px tall at 1150 and 768 and 37,563 px at 390.
- Problem: a tablet or phone reader, or anyone with a browser window narrower than 1,240 px, cannot see what the essay contains or jump to the cost section, which the positioning says is the substance. The bridge paragraph in §1 names §8 and §10 but does not link them.
- Fix: below 1,240 px render the same ten links as a static two-column contents block under the masthead ("Contents", Cinzel small caps, rust numerals, as in the rail). Static is enough; a sticky bar would cost reading space. Also make the "§8" and "§10" in the §1 bridge paragraph real links (`src/App.svelte`, the `data-testid="bridge"` paragraph).

### P2-5. Nothing renders until 1.5 MB of script has arrived and run

- Evidence: `perf.mjs` output above. Initial script transfer 1,511 KiB gzip, of which `o200k_base` is 989 KiB and `cl100k_base` 422 KiB. `index.html` contains only `<div id="app">`, so there is no text before the bundle runs. On the throttled phone profile first paint came at 7.4 s and the first chips at 14.9 s.
- Causes found: (a) no prerendered markup; (b) `src/lib/WhatIsAToken.svelte:18` calls `countTokens(t, 'o200k')` on mount without the `whenSectionNear` gate the later sections use, so the largest vocabulary downloads and is parsed during first paint although §2 starts 1,900 px down the page.
- Fix: (a) put the masthead and the §1 lede as static HTML inside `#app` in `index.html` (Svelte replaces it on mount), or prerender; this alone gives a first paint after the 8 KiB CSS. (b) Gate the o200k load in `WhatIsAToken.svelte` behind `whenSectionNear('what-is-a-token', …)` like the other sections, and reserve the chip row's height so nothing shifts. (c) Add `<link rel="preload" as="font" type="font/woff2" crossorigin>` for the two faces above the fold (Cinzel 700, EB Garamond 400 latin); 9 font files load on first view with `font-display: swap`, which is the source of the 0.019 shift. `src/lib/coldLoad.test.ts` exists; extend it to assert that o200k is not requested before §2 is near.

### P2-6. Two of the three plates are shown larger than their pixels

- Where: `src/App.svelte` Plate calls; `src/lib/Plate.svelte:74` (`max-width: 100%` only).
- Evidence: `inter.log` "images": `lenox-dragons.webp nat 365x253 shown 673x471` (1.84x upscale, 3.7x on a 2x screen), `amman-buchdrucker.webp nat 600x702 shown 673x784`. Visible blur in `SHOTS/sheet-1440-light-03.jpg` (right column, top).
- Problem: the "here be dragons" plate opens the section the page is most likely to be shared for and is the blurriest thing on it. The woodcut at 784 px tall also pushes the BPE player a full screen down.
- Fix: either ship larger sources (at least 1,344 px wide for a 672 px column on 2x screens; NYPL offers the globe photographs at higher resolution, verify licence stays CC0), or display at natural size: set the plate `max-width` to the image's intrinsic width (365 px, centred, as a small inset plate) and cap the woodcut at about 420 px wide. The second option needs no new asset and improves pacing.

### P2-7. Three heading styles at the same level

- Evidence: `inter.log` "headings". `h3` in §3, §4 and §8 is EB Garamond bold 22.2 px ("How numbers are cut", "The caching lever"). `h3` in §5 is Cinzel small caps 20.9 px (`src/lib/TokenizerInternals.svelte:147-149`); card headings in §6 and §9 are Cinzel too. "How to count exactly" in §8 is an `h4` at 19 px that looks like its sibling `h3`s. See `SHOTS/sheet-1440-light-02.jpg` (both styles in one view) and `SHOTS/late-1440-light-01.jpg`.
- Fix: one rule in `src/app.css` for `section h3` (recommend the Garamond bold: Cinzel small caps reads as the `h2` voice and is heavy for long subheads such as "Difference 1: where the vocabulary budget went"), delete the override at `TokenizerInternals.svelte:147`, keep Cinzel for the two card titles only, and make "How to count exactly" an `h3`.

### P2-8. Arial inside the specimen cards

- Evidence: `inter.log` "font families": 91 characters render in Arial, all in §6 ("GPT-2 · 43453" lines; `SHOTS/sheet-1440-light-03.jpg` right column). The cards are `<button>`s and buttons do not inherit the page font; the meta line sets a size but no family (`src/lib/GlitchTokens.svelte`, rule around lines 186-190).
- Fix: in `src/app.css` next to the form-control rule at line 79 add `button { font: inherit; color: inherit; }`. Check the 85 buttons afterwards; the ones that set their own font are unaffected.

### P2-9. The timeline has nine milestones on an eight-column grid

- Where: `src/lib/FrontierTimeline.svelte:133` (`repeat(8, …)`) and `:165` (`repeat(4, …)` under 640 px).
- Evidence: `SHOTS/late-1440-light-02.jpg` (a second row with a lone "2025" under "1994"), `SHOTS/m390-light-05.jpg` (three rows: 4, 4, 1). The rule that should read as one line of time breaks, and two adjacent nodes are both labelled 2025.
- Fix: `grid-template-columns: repeat(9, minmax(0, 1fr))` on desktop (labels are four digits, they fit) and `repeat(3, …)` on phones for three even rows; better, set `style="--n: {milestones.length}"` on the track so the next milestone cannot break it again.

### P2-10. The request-ledger bar has no legend

- Where: `src/lib/RequestLedger.svelte:66-69`, colours at `:104-107`.
- Evidence: `SHOTS/late-1440-light-00.jpg` (right column, bottom): four visible slices in rust, grey-brown, near-black and tan, a thin second bar under it, no labels. Slice names exist only as `title` tooltips, which touch screens never show; slices 1 and 4 share a colour, as do 2 and 5 and 3 and 6; `#b69b66` is hard-coded and does not change in dark mode.
- Fix: put a colour swatch in front of each row label in the table directly below (the table already lists the same parts in the same order), give all seven parts distinct fills from the palette or alternate fill and hatch, label the thin bar ("share of the context window"), and replace `#b69b66` with a palette variable. This is the natural place for the "map legend" device the design calls for.

### P2-11. The coloured left rule is used for six different things

- Evidence: `inter.log` "left rails": glitch detail card (`GlitchTokens.svelte:194`), centroid readout (`EmbeddingCloud.svelte`, `p.reading`), "≈ estimated" note (`CostCalculator.svelte`, `.estimate-note`), "Beyond text" aside (`RequestLedger.svelte:115`), timeline card (`FrontierTimeline.svelte:182`), and the blockquotes in Credits. See `SHOTS/late-1440-light-00.jpg` to `-02.jpg`.
- Problem: this is the "coloured left border" entry in the AI-tells digest (every callout, card and quote with the same accent stripe). Rust is also documented in `app.css` as reserved for warnings and sea monsters; here it marks neutral notes.
- Fix: keep the rule for quotations only (Credits). For the notes use the double-ruled `.cartouche` that `app.css:290` already defines and only `Plate` and `GlitchTokens` use; for the two selected-item cards (glitch detail, timeline) drop the stripe and keep the plain hairline box.

### P2-12. Cost table details (§8)

- "≈" is left alone on a line above "$10.20" in the Total cell for GPT-6 Astra and Claude Fable 5.1 (`SHOTS/late-1440-light-00.jpg`). Fix: wrap the cell content at `src/lib/CostCalculator.svelte:165` in a `white-space: nowrap` span and use a non-breaking space after "≈".
- An estimated row says so four times: the rust "estimated" badge, "≈" after the tokenizer name, "≈" before the count and "≈" before the total, on 11 of 15 rows. Keep the "≈" on the numbers and the one explanatory note; drop the badge, or keep the badge and drop the "≈" in the Tokenizer column.
- The badge text is 4.3:1 at 13.3 px (`.badge--est`, `CostCalculator.svelte:334`); darken to `--rust` on `--parchment-light` without opacity, or raise to 14 px bold.
- Row heights jump because some names take the badge inline and some below ("Gemini 3.5 Flash-" breaks before "Lite"). Fix: `white-space: nowrap` on the model name and put badges on their own line in every row.
- A visible stale line, for the pricing reviewer to confirm: the Gemini 4 Argon row says "rises to $4.00 / $20.00 per 1M tokens on 2026-12-01", a date now in the past (`SHOTS/late-1440-light-00.jpg`, `SHOTS/m390-light-03.jpg`).

### P2-13. The embedding cloud is hard to read and has no key

- Where: `src/lib/EmbeddingCloud.svelte:152-153` (ink at alpha 0.18), markers at `:179-205`.
- Evidence: `SHOTS/sheet-1440-light-04.jpg` (left column) and `SHOTS/desk-play-cloud.jpg`: 50,257 pale grey dots on parchment, seven rust rings a few pixels wide, more than half of the 673 x 515 box empty. At 390 px (`SHOTS/m390-light-02.jpg`) the rings are barely findable. Nothing on the drawing says what a dot, a ring, a filled ring or a line means; the paragraph above carries all of it.
- Fix: raise the dot alpha to about 0.3, fit the drawing to the data's bounding box with a small margin, draw specimen rings at 6 px radius with a 1.5 px stroke and label the selected one on the canvas, and add a three-line `.cartouche` legend in the empty upper-right corner (dot = one GPT-2 token, ring = glitch specimen, line = nearest neighbour in 768 dimensions). This is "terra incognita"; it is where a map legend would do the most for the aesthetic.

### P2-14. Plate credits fail contrast

- `src/lib/Plate.svelte:100-106`: `.credit` with `opacity: 0.85` gives 3.69:1 at 14.3 px (three plates). Fix: remove the opacity and use `color: var(--ink-soft)` (about 5:1 on parchment).

## P3: polish

1. **Compass rose.** At about 40 px beside a 64 px title it reads as a stray emoji or favicon (`SHOTS/top-1440-light.png`). Either make it a real ornament (110 to 130 px, centred above the title or behind it at low opacity) or remove it; `app.css:146-166`.
2. **Drop cap on phones.** At 390 px the cap is 1.3 lines tall but indents two lines, leaving a notch (`SHOTS/top-390-dark.png`). Drop the cap under 480 px (`app.css:257-264`) or size it to exactly two lines (`font-size: 3.05rem; line-height: 0.8`).
3. **Two selected-state styles.** Presets in §4 mark the active button with rust text and outline (`TokenizerComparison.svelte:105`); §5 sample buttons and §7 language and tokenizer buttons use a solid ink fill (`VocabTradeoff.svelte:142`, `MultilingualTax.svelte:185`). Pick one (the ink fill is easier to see).
4. **Stat tiles.** The three boxes in the caching lever and in §9 (`SHOTS/late-1440-light-01.jpg`, `-02.jpg`) are the nearest thing on the page to a SaaS stat-card row, each with different highlight logic (rust outline on the middle one; tan fill on the third). A single sentence with the three figures in bold, or one ruled table row, would fit the essay better. At 390 px "With caching" wraps and the three figures no longer share a baseline.
5. **Caching rules as a table.** The 13-line paragraph of provider rules in §8 (27 lines at 390 px, `SHOTS/m390-light-04.jpg`) is tabular data: provider, minimum prefix, write price, read price, lifetime. A five-column table would be faster to read and shorter. The same section also carries three consecutive small-print paragraphs at 14 to 15 px in faded ink.
6. **Small print as body copy.** §2's explanation of byte fragments (8 lines) and the italic note under the specimen gallery (6 lines, IM Fell at about 15 px with a two-line underlined link) hold content the reader needs; set them at body size. In the Field Guide the explanatory text under each rule is faded ink at 16 px while only the rule title is full ink; the explanation is the content, so use `--ink`.
7. **Vertical rhythm.** About 95 px of empty space sits between the §1 lede and the first widget and again before "So is strawberry one token or several?" (`SHOTS/sheet-1440-light-00.jpg`), against 28 px between paragraphs elsewhere. Bring both to the 1.5 rem used by other widgets.
8. **Long captions.** The 4-line centred italic caption under the Berghaus plate becomes 8 centred lines at 390 px. Left-align captions longer than two lines.
9. **"Plate VI · Specimen catalog"** (`GlitchTokens.svelte:17`) is the only numbered plate; the three real plates have no numbers. Number them all (Plate I to III plus this one) or drop the numeral.
10. **Large input.** 20,000 characters freeze the §4 comparison for 3.7 to 4.3 s and §5 for 2 to 2.9 s (`inter.log`, `[long]` rows) because every token becomes a DOM chip in four columns. Render the first 2,000 chips and a line "… and N more tokens"; counts stay exact.
11. **Unbounded numbers.** `99999999999999` requests prints `$1619999999999.98` without separators and widens the page by 207 to 235 px at 390 px. Add `max` attributes (for example 10,000,000) and format with `toLocaleString`; `CachingSimulator.svelte`.
12. **Language of parts.** No element carries `lang` (checked: none in `main`). The Japanese sample is therefore drawn with whatever Han glyphs the system prefers, and screen readers read 39 languages with English rules. Add `lang` to the §7 passage (`lang={selected.code}`) and `dir="auto"` where Arabic, Hebrew, Persian or Urdu is shown as running text.
13. **Small tap targets.** The section links in the Field Guide ("§4,§8") are 17 x 20 px and touch each other. Give them `padding: 0.3rem 0.35rem` and a thin space between.
14. **Skip link.** None; a keyboard user on desktop passes the ten rail links first (acceptable), but a "Skip to content" link is three lines.
15. **Forty language buttons are forty tab stops** in §7 (44 of the 161 stops). A `role="radiogroup"` with roving tabindex, as the token chips already do, would cut that to one.
16. **Price refresh weight.** Reaching §8 downloads 281 KiB of LiteLLM JSON to refresh 15 rows. Fine on desktop; consider skipping it when `navigator.connection?.saveData` is set.
17. **Head tags.** No `apple-touch-icon`, `theme-color` or `<link rel="canonical">`. The OG card's subtitle has a comma ("tokens, and what each cut costs you") that the page subtitle does not.
18. **Middle dots.** Section titles ("1 · The Strawberry"), card titles, the stats line in §7 and the ledger total all use " · " as the joiner. Together with monospace data labels this is the weak "chrome" entry in the digest. Keep it in the numbered titles, where it is a period convention; use a comma or a rule elsewhere.

## Does it look machine-made?

Checked against the DESIGN section of the AI-tells digest:

- **Present:** the template favicon (P1-1); the coloured left rule on everything (P2-11); a row of three identical stat tiles, twice (P3-4); middle-dot joiners with monospace labels (P3-18).
- **Present but earned:** "cream, serif and terracotta" describes this page exactly, and the digest's own fix applies: use it when the subject asks for it. Here the subject is an atlas, the plates are real 16th to 19th-century sources with credits, and the type is Garamond, Cinzel and IM Fell with old-style numerals, not the default serif-on-cream of a generated landing page. The three plates and the double-rule cartouche are what make it specific; findings P1-2, P2-6 and P2-13 are about protecting exactly that.
- **Absent:** Inter or one sans for everything, purple or indigo gradients, glass and glows, hero pill badge, icon-card grids, bento tiles, scroll-triggered fade-ins (no running animations found; reduced-motion rules exist), "built with" badges, emoji bullets, large radii (radii are 2 to 5 px throughout), drop shadows.
- One eyebrow label exists ("Plate VI · Specimen catalog"); a single use is not a pattern.

## What works well (do not break)

- The token chips: two alternating parchment tones, visible `␣` and `⏎`, hatched byte-fragment chips with a dashed rust edge. One visual language across all ten sections, legible in both schemes, and the best idea on the page.
- Chip keyboard model: one tab stop per chip row, arrow keys move, the readout updates and is announced (`role="listbox"`, `aria-live`). Every one of 161 tab stops shows the 2 px rust focus ring.
- BPE player: Play, Pause and scrubbing work by mouse and keyboard; merged pairs get a rust outline and the status line names the pair and its count (`SHOTS/desk-play-cloud.jpg`, left).
- Robust input handling: emoji ZWJ sequences, CJK, RTL, raw HTML, a lone surrogate and a bidi override produced no error, no injected markup and no `NaN` or `undefined` anywhere, in any of ten text fields. Empty input is handled everywhere.
- Zero console errors, zero failed requests, zero axe violations at four widths and two schemes; dark-mode text contrast passes everywhere.
- The measure: a 720 px column of Garamond gives roughly 80 to 85 characters per line at body size (the upper end of comfortable; do not widen it); line height 1.6; old-style numerals in prose and lining tabular numerals in tables.
- Masthead with the double rule and fleuron, numbered Cinzel section heads, drop caps on desktop, faint `✦ · ✦ · ✦` separators. Restrained and consistent.
- The left rail: small caps, rust numerals, active section tracked while scrolling, `aria-current` set, click lands the heading 103 px from the top.
- Lazy loading by section works and causes no layout shift; the Llama 3 tokenizer (1.77 MB) and the cloud data arrive only when needed.
- The phone version of the cost table (three columns, tokenizer under the model name) is a real redesign, not a squeezed desktop table.
- The OG card (`public/og-card.png`, 1200 x 630): title, subtitle and one row of chips. Clear at thumbnail size and true to the page.
- Dark palette ("lantern light"): warm cream on dark leather, hairlines still visible. Only the images let it down.

## Verdict

1. The page is close to publishable: the type, the chip language and the widget behaviour are solid, and nothing errors under hostile input.
2. Three things would embarrass it on day one: the Vite favicon, the negative-image plates in dark mode, and the phone layout breaking on specimen № 05. All three are small fixes.
3. Phone readers are the weak side: 8 px of sideways scroll on load, no contents below 1,240 px, token inspection that reports off-screen, and 7 s to first paint on a slow connection.
4. The atlas idea is carried by the plates and the type but stops at the charts: the ledger bar and the embedding cloud have no legend, where a cartouche key would be both useful and on theme.
5. Consistency needs one pass: one `h3` style, one selected state, one callout device instead of the rust left rule, the page font inside buttons.
