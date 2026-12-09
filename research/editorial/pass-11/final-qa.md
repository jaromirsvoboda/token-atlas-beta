# Pass 11: final QA before publication (design, interaction, accessibility)

2026-12-08. Tested the production build served at `http://127.0.0.1:4173/token-atlas/`
(branch `pass-10` at `669025b`, base `/token-atlas/`). Nothing in the repo was changed except this file.

## Verdict

No P1. Three P2 items are worth fixing before the link goes out; each is a one-line or one-command change:

1. Long tokens overflow the chip rows on phones (user-typed text only; the defaults are clean).
2. The two tables in the new §8 reference panel are 17 px wider than their box on desktop, so the last column is cut mid-word.
3. `og-card.png` still carries the previous subtitle.

Everything else found is polish. All three P1 and 22 of the 24 P2 findings from `design.md` and `a11y.md` are fixed; two are partly fixed and none regressed.

## How this was tested

Playwright 1.x with Chromium only (from `ai-tells/node_modules`), axe-core, ImageMagick contact sheets.
Scripts, JSON results and screenshots are in `<scratch>/qa/` (tmpfs; copy what you want to keep).

- Sweep at 1440, 1150, 768, 390 and 320 px, light and dark (10 runs): overflow at load and after scrolling the whole page, layout shift, console errors and warnings, failed requests, HTTP status, axe, one screenshot per section. Results: `shots-1440_1150_768_390_320-light_dark.json`.
- Looked at: the top of the page at all five widths; every section at 1440 light; §4 to §8 at 1440 dark; every section at 390 light; samples of §5 to §9 at 320 light and dark. The 1150 and 768 section captures were compared with 1440 by pixel difference instead of by eye (same 674 px column; RMSE 1 % and 6 %). 390 dark and the rest of 320 were covered by the measurements only.
- Widgets: 11 input strings (ZWJ emoji, CJK, Arabic and Hebrew, a 1,100-character unbroken string, 27,000 characters of prose, empty, `<|endoftext|>`, other special-token strings, whitespace only, a lone surrogate, HTML) in all 10 text fields at 1440, 390 and 320; every preset, toggle, slider, select, number field, disclosure, specimen card, language (40 x 3 tokenizers), timeline tab; the contents menu; chips by mouse, touch and keyboard.
- Also: full Tab walk at 1440 and 768, `prefers-reduced-motion`, LiteLLM fetch blocked and returning broken JSON, tokenizer chunks blocked, `404.html`, favicon, touch icon, OG card, widths 640, 1024, 1239, 1240, 1280, 1920 and 2560.

Not tested: Safari and Firefox, real phones, a real screen reader, throttled-network timing, print.

## Measured baseline (all 10 width and scheme combinations)

| Check | Result |
|---|---|
| Horizontal overflow, default state | 0 px everywhere, also with all four disclosures open and through every widget state listed above |
| axe violations | 0 everywhere, also with all disclosures open (390, 320, 1440) |
| Text contrast, own calculation over every visible text node | no failures in light or dark (lowest 4.94:1) |
| Console errors, failed requests, 4xx | none |
| Layout shift on load | 0.009 (320), 0.035 (390, 1440), 0.045 (1150), 0.087 to 0.097 (768); see P3-2 |
| Tab walk | 132 stops at 1440, 123 at 768; none without a focus ring, none off screen, none out of order; skip link works and lands on the §1 text box |
| Fonts | EB Garamond, Cinzel, IM Fell English, system monospace; no Arial |

## P2: fix before publishing

### P2-1. A long token overflows the chip row on phones

- Viewports: 390 and 320 px. Evidence: `sheets/chipov.jpg` (panels 1 to 3), `shots/chipov-390-compare-input-natural.jpg`.
- Problem: a chip is `inline-block` with `white-space: pre` and cannot break. In the two-column layout of §4 at 390 px a column is about 150 px wide, so ordinary words that are one token (` telecommunications`, ` responsibilities`, ` internationally`) run past the column edge and are cut off. A markdown rule of 32 `=`, a row of dots, or code indented by 20 spaces widens the whole page: +214 px in §4, +23 to +51 px in §1, §2, §5 and §8 at 390; +249 px and +92 px at 320. `<|begin_of_text|>` (one Llama 3 token) gives +30 px, and whitespace-only input gives +9 px at 320. Desktop is not affected.
- Fix: `src/lib/TokenChips.svelte:142`, in `.token`, replace `white-space: pre;` with

  ```css
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  max-width: 100%;
  ```

  Checked by injecting this rule into the served page: no overflow and no clipped chip for all the strings above at 390, 320 and 1440, and no section changes height in the default state. After the fix, `shots/fix-390-compare.jpg`.

### P2-2. The reference-panel tables are cut off on the right on desktop

- Viewports: every width from 768 up. Evidence: `sheets/1440-light-sheet3.jpg` (right column): "usage.input_tokens_de", "At least 30 minutes; 12".
- Problem: `src/lib/CostReference.svelte:101` sets `min-width: 34rem` (646 px) on a table whose scroll box is 629 px wide. Both tables scroll sideways by 17 px and the last column loses its final characters, in the default state.
- Fix: apply the minimum only where it is needed, for example move line 101 into `@media (max-width: 640px) { table { min-width: 34rem; } }`. With the minimum removed the tables fit at 1440 with no scroll (checked by injection). On phones they still scroll inside their focusable region, which is fine.

### P2-3. The OG card shows the old subtitle

- Evidence: `sheets/misc1.jpg` (top panel).
- Card: "How language models cut your text into tokens and what each cut costs you." Page (`src/App.svelte:56`): "…and what each **token** costs you." `index.html` titles were updated in `78f144a`; the card was last regenerated in `d15f278`, before that change.
- Fix: rerun `node scripts/og-card.mjs` (it reads the subtitle from the page) and commit `public/og-card.png`. The card's size (1200 x 630), the favicon (parchment chip with a serif T, readable at 16 px on light and dark) and the 180 px touch icon are fine.

## P3: polish

1. **Contents rail keeps the old section highlighted after a jump to the top.** At 1440, go to §9, press Home: "9 Is tokenization on its way out?" stays `aria-current`. The observer band (`src/lib/AtlasNav.svelte:42`, `-30% 0px -60% 0px`) never meets §1 when the page is at scroll 0. Fix: in the same effect add a scroll listener that sets `active = SECTIONS[0].id` when `scrollY < 200`.
2. **Layout shift at load, worst at 768 px (0.087 to 0.097, limit for "good" is 0.1).** The masthead loses 36 px when Cinzel and EB Garamond swap in. `index.html` still has no font preload and no static markup inside `#app` (design P2-5 a and c). Fix: `<link rel="preload" as="font" type="font/woff2" crossorigin>` for Cinzel 700 and EB Garamond 400 latin.
3. **Caching simulator accepts impossible values.** Hit rate 150 gives "Saved 87 %"; requests 0 or empty prints "Prefix is below the 1,024-token minimum" although the prefix is 1,500. Fix: clamp in `src/lib/CachingSimulator.svelte:15` (`Math.min(100, Math.max(0, hitRate))`, `Math.max(1, requests)`).
4. **"1 tokens (o200k)"** in §9 for a one-token text (`src/lib/ByteVsSubword.svelte:74`). Use "token" when the count is 1.
5. **§7 lede against its own buttons.** The text says 29 of the 39 translations cost 1.2 to 2 times the English. That is exact (33 English tokens; German and Spanish are 1.152), but 31 buttons are labelled 1.2x to 1.9x, so a reader who counts gets 31. Either say "about 30" or count from the rounded labels. Rule 6 in §10 ("1.2 to 2 times … for most languages") is fine.
6. **Cost table counts have no thousands separator** ("≈ 6001") while the chip rows say "6,001 tokens" (`src/lib/CostCalculator.svelte`, input-tokens cell).
7. **Long pastes.** Rows cap at 2,000 drawn chips with a visible note, but the row's accessible name then says "2000 tokens" for a 6,001-token text (`src/lib/TokenChips.svelte:113`, `rowName`); the "one version per line" box in §1 has no cap (6,001 chips, section 27,830 px tall); and a capped §4 is 61,000 px tall at 1440 and 107,000 px at 390. Suggest `max-height: 60vh; overflow-y: auto` on the chip container once a row is truncated.
8. **Chip rows in §2, §5, §7 and §8 are named only "N tokens"** (§1, §4 and §6 carry the model). §7 would read better as "Hindi, GPT-4o: 54 tokens".
9. **404 page** (`public/404.html`): no `<link rel="icon">`, and it falls back to a system serif because no font is loaded. Works, noindex is set, no overflow at 390 dark.
10. **The fixed Contents button covers the end of the first line of text on phones** (128 x 43 px, `src/lib/AtlasNav.svelte:122`). Visible in `sheets/menu.jpg`. Consider hiding it while the reader scrolls down.
11. **Embedding cloud:** the cursor stays `auto` over the clickable rings. Clicking a ring does select the specimen.
12. **Shared `?text=` links** restore the §4 text but open at the top of the page.
13. **Contents menu links are 37 px tall** on touch screens (44 px is the usual target).

## Checked and found working

- Inputs: no crash, no `NaN`/`undefined`, no dialog from HTML input, no overflow at 1440 for any of the 110 input and field combinations. `<|endoftext|>` is tokenized as plain text (7 tokens). Empty input shows "0 tokens" and "All four tokenizers need 0 tokens for this text."
- Chips: hover and click show ID, bytes and text; a pin is cleared when the text changes; after shrinking a 12-token text to 1 token the row keeps one tab stop; names speak the leading space ("Token 1690, leading space: many"); focus ring is 2 px rust.
- Phones: a tapped chip shows the readout in a sticky strip inside the viewport in §1, §4, §7 and §8 at 390 and 320; specimen № 05 no longer widens the page.
- Contents menu (below 1,240 px): `aria-expanded` and `aria-controls` set, all 10 links fit the viewport at 390 and 320, Escape closes and returns focus to the button, a link closes the menu and scrolls, an outside tap closes it. The rail takes over at exactly 1,240 px with 51 px clearance from the column.
- §7: all 40 passages carry `lang`; Arabic, Persian, Urdu and Hebrew carry `dir="rtl"`; the picker is a radio group.
- §8: table has a caption, 17 row headers, row-group headers and visible footnotes; ledger total 6,540 equals the sum of its rows; negative, empty and decimal entries are handled; exceeding the window raises a `role="alert"` line; invalid JSON gives a `role="status"` message; Compact JSON gives 20 tokens.
- Timeline: nine tabs in one row on desktop and 3 x 3 on phones, named with year and title, Home and End work.
- Dark mode: photographs and colour plates are no longer inverted; `color-scheme` is set so native selects are dark.
- Reduced motion: no CSS animation or transition longer than 50 ms; `scroll-behavior: auto`.
- LiteLLM blocked or returning broken JSON: the table keeps the baked prices and the note reads "Rates verified against each provider's pricing page on 2026-12-08"; one console error for the failed request, nothing else. Live fetch: "17 of 17 models matched".
- Tokenizer chunks blocked: every affected widget shows "The tokenizer could not be loaded. Reload the page to try again." in a `role="status"` region, counts show "…", never 0; no overflow. There is no retry button, only the reload instruction.
- First load requests only the cl100k chunk; o200k, r50k and Llama 3 load as their sections approach. Entry script 72 kB gzip, CSS 9 kB.

## Numbers in prose against the default widgets

All of these match what the page displays on load:

| Section | Prose | Widget |
|---|---|---|
| §1 | ten tokens; ␣strawberry is #73700 | 10 chips; inspector ID 73700 |
| §2 | 8 characters, 9 tokens; $45 per million sends at $5 per 1M | 8 / 15 bytes / 9; 9 x $5 = $45 |
| §3 | 351 tokens from 39 characters; after 57 merges 96 pieces, 186 tokens, 53 % | slider 0/57 shows 39 and 351; at 57 shows 96 and 186 |
| §4 | GPT-2 2.3 times GPT-4o; almost twice on Python | 52 vs 23; 36 vs 20 |
| §5 | Спасибо is one o200k token and six cl100k; about 4 times the parameters | 6 chips vs 1; 18 vs 10 tokens; 1.64 B vs 412 M |
| §6 | rank 14,357 of 50,257, 28.6 % | reading line shows the same |
| §7 | Hindi 1.6 / 5.5 / 9.0; Khmer 3.5; Amharic 6.2; 61 %; Vietnamese 50 tokens | buttons show the same on each tokenizer; 54 Hindi vs 33 English tokens |
| §8 | 80 times between dearest and cheapest input; output 3 to 8.3 times input; 34 to 20 tokens, 41 % fewer; 286 and 589 tool-prompt tokens | $8.00 vs $0.10 per 1M; ratios 3.0 to 8.33; 34 and 20; ledger adds 286 and 589 |
| §9 | nine milestones; 5.5x bytes per token | 9 tabs; 60 bytes / 11 tokens |
| §10 | eight rules | 8 |

The one soft spot is the §7 count in P3-5.

## Earlier findings: status

### `design.md`

| Finding | Status | Evidence |
|---|---|---|
| P1-1 Vite favicon | fixed | own chip-with-T SVG, touch icon, two `theme-color` tags |
| P1-2 dark mode inverts photographs | fixed | `sheets/1440-dark-sheet1.jpg`, `-sheet2.jpg` |
| P1-3 specimen № 05 breaks width at 390 | fixed | 0 px overflow for all seven cards at 390 and 320 |
| P2-1 8 px overflow at 390 (§5 table) | fixed | 0 px at load |
| P2-2 regex playground long string | fixed | 0 px with a 1,100-character string at 390 and 320 |
| P2-3 tap feedback not visible on phones | fixed | sticky readout in view in four sections |
| P2-4 no navigation below 1,240 px | fixed | Contents menu; §8 and §10 in the §1 bridge are links |
| P2-5 nothing renders until 1.5 MB arrives | partly | o200k is lazy and the entry is 72 kB gzip; still no static markup in `#app` and no font preload (P3-2) |
| P2-6 plates upscaled | fixed | dragons 365 px source shown as a 382 px framed inset; woodcut 600 px shown at 437 |
| P2-7 three `h3` styles | fixed | all section `h3` are EB Garamond 700 22 px; Cinzel only on the two card titles; no `h4` |
| P2-8 Arial in specimen cards | fixed | no Arial in the computed fonts |
| P2-9 nine milestones on eight columns | fixed | one row of nine; 3 x 3 on phones |
| P2-10 ledger bar has no legend | fixed | swatch and hatch per row, bar labelled |
| P2-11 coloured left rule used six ways | fixed | only the five blockquotes in Credits have one |
| P2-12 cost table details | fixed | "≈ $8.16" stays on one line, single "legacy" badge at 4.94:1 or better, stale 2026-12-01 line gone |
| P2-13 embedding cloud hard to read, no key | fixed | legend on the canvas, labelled selection, visible rings; about a third of the box is still empty |
| P2-14 plate credits contrast | fixed | 4.94:1 |

### `a11y.md`

| Finding | Status | Evidence |
|---|---|---|
| P1-1 chip row unreachable after text shrinks | fixed | one `tabindex="0"` after 12 → 1 tokens |
| P1-2 UDHR passages without `lang` | fixed | 40 of 40 passages tagged, four with `dir="rtl"` |
| P2-1 chip names drop whitespace | fixed | "Token 1690, leading space: many" |
| P2-2 chip rows all named "Tokens" | partly | count everywhere, `aria-orientation="horizontal"`; model only in §1, §4, §6 (P3-8) |
| P2-3 pinned chip survives a text change | fixed | selection and readout cleared |
| P2-4 changing results not announced | fixed where checked | §1 polite status: "10 tokens. Strawberry, with its leading space, is one token, number 73700."; `.sr-only` regions exist in §2, §3, §4, §7, §8, §9 but their text was not read one by one |
| P2-5 fleurons read aloud | fixed | `content: "✦ · ✦ · ✦" / ""` |
| P2-6 cost table semantics and hidden notes | fixed | caption, 17 `th scope="row"`, `rowgroup`, numbered footnotes; 13 `title` attributes remain as duplicates |
| P2-7 reflow at 320 px | fixed | 0 px, also with both side expeditions open |
| P2-8 timeline tab names | fixed | "2025 : H-Net: learned chunking", "2025 : Bolmo: …"; Home and End work |
| P2-9 BPE slider bare number | fixed | "Merge 3 of 57: space plus s becomes space s" |
| P2-10 ledger bar colour-only | fixed | hatching plus swatches in the table |

## Ready to publish?

Yes, after P2-1 to P2-3. They are a three-line CSS change, a one-line CSS change and one script run, and none touches content. The P3 list can follow the launch. Chromium was the only engine tested, so a five-minute look in Safari on a phone and in Firefox is still worth doing before posting.
