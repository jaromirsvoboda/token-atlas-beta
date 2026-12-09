# token-atlas: final QA 2 (production build)

2026-12-08. Branch `pass-10` at `151769a`. Built with `VITE_BASE=/token-atlas/ npx vite build --outDir <tmp>/qa2-dist`, served with `vite preview` on `127.0.0.1:4194/token-atlas/` (the server is now stopped). Chromium through Playwright from `ai-tells/node_modules`, with axe-core from the same place. Nothing in the repo was changed, and `git status` is clean.

Note on serving: `vite preview` needs `VITE_BASE=/token-atlas/` in its environment too. Without it, `/token-atlas/assets/*` returns 404. My first run hit this; the results below come from the corrected run.

## Verdict

**Ready to launch.** No P1 and no P2. Every fix the brief listed checks out. What remains is three small P3 items.

## Measured baseline (1440, 768, 390 and 320 px, light and dark: 8 runs)

Raw results: `<tmp>/qa2/sweep.json`.

| Check | Result |
|---|---|
| Horizontal overflow at load | 0 px in all 8 runs (`documentElement` and `body`) |
| Overflow while scrolling the whole page | 0 px in all 8 runs |
| Overflow with all 4 disclosures open, scrolled again | 0 px in all 8 runs. No element outside a scroll container reaches past the viewport |
| axe violations | 0 at load and 0 with the disclosures open, in all 8 runs |
| Console errors and warnings | none |
| Failed requests and 4xx responses | none. The LiteLLM fetch succeeded online: "Rates refreshed just now … (17 of 17 models matched)" |
| Layout shift on load (CLS) | 1440: 0.029. 768: 0.078. 390: 0.025. 320: 0.004. The pass-11 figures were 0.035, 0.087 to 0.097, 0.035 and 0.009. The remaining shift comes from `ARTICLE` and `P.byline`. All values are under 0.1 |
| Fonts | 11 woff2 files, each downloaded once, and no `.woff` downloads. The Cinzel 700 and EB Garamond 400 preloads are used: no "preloaded but not used" warning and no second download |
| Lazy chunks | cl100k loads first; o200k, r50k, Llama 3 and FourAlgorithms load as their sections approach |

## The fixes

Raw results: `<tmp>/qa2/fixes.json`.

| Fix | Result |
|---|---|
| Long tokens in chip rows (§1, §4 and §8 boxes, at 390 and 320; inputs: " telecommunications responsibilities internationally", 32 "=", 20 leading spaces) | 18 combinations. Page overflow is 0 px in each, and no chip's right edge passes its box or the viewport. Long chips wrap inside the chip ("␣telecom / municati / ons"). Screenshots: `shots/chips-{390,320}-*.png` and `sheets/chips-blocked.jpg` (left four panels) |
| §8 reference tables | No sideways scroll at 1440, 1024 and 768 (scrollWidth 629 = clientWidth 629 for both tables). At 640 and 390 the tables keep `min-width` and scroll inside their focusable region (646 px in 549 and 299), which is intended. Screenshots: `shots/ref-1440.png`, `shots/ref-768.png` |
| Contents button tucks and returns (1239, 768, 390) | Scrolling down 2,000 px sets `tucked`: the button moves to top −37 px (−47 px at 390) and is off screen. Scrolling up 450 px brings it back at top 11 px. At load it is visible |
| Rail after Home (1440) | At §9 the `aria-current` item is "9 Is tokenization on its way out?". After pressing Home (scrollY 0) it is "1 The strawberry" |
| `?text=hello%20world` | At 1440 and 390 the page opens with §4 at the top of the viewport (`#comparison` top = 0; scrollY 5843 and 8172). The text box holds "hello world" and all four counts are 2 |
| Caching simulator clamps | Hit rate 150 is clamped while typing (result equals the 100 % case: $0.33, "Saved 87%") and the field shows 100 after blur. Requests 0 or empty show 1 after blur, with "$0.01 / $0.02, Costs more 23%". The eligibility line correctly says "Prefix meets the 1,024-token minimum" |
| "1 token" | §9 shows "5 characters · 1 token (o200k) · 5 UTF-8 bytes". No visible "1 tokens" in any of the 9 visible text inputs; the remaining case is P3-1 |
| Empty §9 box | 0 / 0 / 0 and "Type some text to compare its bytes with its tokens." Screenshot: `shots/bvs-empty-1440.png` |
| Chip pin in §4 | Pin GPT-2 "␣quick", hover GPT-4o "␣fox": the inspector shows fox. Move the pointer off: the inspector returns to "ID 2068 … ␣quick" and exactly one chip is `aria-selected` (GPT-2 ␣quick). During the hover two chips are `aria-selected`, one in each listbox (see P3-3) |
| 404.html | `<link rel="icon" href="/token-atlas/favicon.svg">` is present, favicon.svg returns 200, there is no overflow at 390 light or dark, and there are no console errors. Body font is "EB Garamond", Georgia, serif with no webfont loaded, as in pass 11. Screenshots: `shots/404-390-{light,dark}.png` |
| Tokenizer chunks blocked (cl100k, o200k, r50k, Llama 3 and GptEncoding aborted; 1440 and 390) | 12 widgets show "The tokenizer could not be loaded. Reload the page to try again.": §1 (×2), §2, §4 (×4), §5 (×2), §6, §7 and §8. Counts show "?" and none is stuck on "…" after 5 s. The only "0" is the ledger's provider-prompt row, which is input data. Overflow is 0 px and there are no page errors. The console has only the expected `net::ERR_FAILED` lines. Exception: §9 (P3-2). Screenshots: `shots/blocked-*.png` |
| §3 prose against the widget | The slider ends at 57 merges, "vocabulary 95 pieces, sonnet 185 tokens", which matches the prose (95, 185, 47 % shorter) |

## Visual review

I looked at every section at 1440 light (`sheets/1440-light-sheet-00…06`) and at 390 light (`sheets/390-light-sheet-00…06`), and spot-checked dark at 1440 for §7 and §8 (`1440-dark-sheet-04`) and at 390 for §5 and §6 (`390-dark-sheet-02`). Viewport shots: `sheets/viewport-390.jpg`.

I found no overlapping text, clipped labels, misaligned tables or broken images. Chip rows, the 4-column comparison (2×2 on phones), specimen cards, the embedding cloud with its legend, the cost table, the ledger, the caching panel, the reference panel, the timeline (one row on desktop, 3×3 on phones) and the field guide all render cleanly. In dark mode the plates are not inverted, and selects and inputs are dark.

Not a page bug: the "Skip to content" and "Contents" boxes visible mid-section in the 390 element screenshots are an artifact of Playwright's tall-element capture. Measured at scroll 0, 1500, 4000 and 9000, the skip link sits at top −68 px (hidden), and normal viewport screenshots do not show it.

## P1

None.

## P2

None.

## P3

1. **Screen-reader "1 tokens" in §4.** For a one-token text the polite announcement reads "GPT-2 1, GPT-4 1, GPT-4o 1, Llama 3 1 tokens" (`src/lib/TokenizerComparison.svelte:95`). It is visually hidden. A fix is to say "token" when every count is 1, or to rephrase as "tokens: GPT-2 1, …".
2. **§9 has no failure line when the tokenizer is blocked.** The token lane shows "?" and the sentence reads "This text has **?** as many UTF-8 bytes as o200k tokens", but unlike every other widget §9 never prints "The tokenizer could not be loaded…" (`src/lib/ByteVsSubword.svelte`, where `failed` only switches `pending` to "?"). Evidence: `sheets/chips-blocked.jpg` (right panel) and `shots/blocked-1440-frontier.png`.
3. **Hover also sets `aria-selected`.** While a chip is pinned in one §4 column and the pointer hovers a chip in another, both chips are `aria-selected="true"`, one per listbox. It settles back to one when the pointer leaves. This is not wrong per listbox, but hover is not selection.

The following P3s from pass 11 are unchanged and were not re-tested in detail: P3-5 (§7 count), P3-6 (thousands separator in the cost table), P3-7 (long pastes), P3-8 (row names), P3-11 (cloud cursor) and P3-13 (37 px menu links).

## Not tested

Safari, Firefox, real phones, a screen reader, throttled network, print. The LiteLLM-offline fallback was not re-run, because the online fetch succeeded and pass 11 had already tested it. The OG card was not re-checked.

## Files

- Scripts: `<tmp>/qa2/scripts/` (`common.js`, `sweep.js`, `fixes.js`, `blocked.js`, `blocked2.js`, `nf.js`, `bpe.js`)
- JSON results: `<tmp>/qa2/sweep.json`, `fixes.json`, `blocked.json`
- Screenshots: `<tmp>/qa2/shots/`
- Contact sheets: `<tmp>/qa2/sheets/`
