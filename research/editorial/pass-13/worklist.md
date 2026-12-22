# Pass 13 worklist (2026-12-22)

## Editorial direction

**Make it true, then make it answer on the screen you are on, then fold what is left.** Same ten sections, same order.

| Question | Winner | Why |
|---|---|---|
| Facts, dates, cost arithmetic | **truer** | A retired model shown as a flagship, a benchmark comparison that does not compare, and understated long-prompt bills cost more trust than any length problem. These are P1. |
| What leaves the main path | **shorter** | One idea, one figure; everything else folds into closed side expeditions, a pattern the page already uses. §5 and §8 take most of the cut. §10 becomes a one-screen checklist. |
| New moments | **richer**, one of the two | Build "try a word the toy never saw" (F29, a confirmed teaching gap). Not the conversation triangle: no reviewer finding asks for it, and it is a new figure to design and verify. |
| Section order | **none of the three** | All three move the bill earlier. I do not. A reorder renumbers every § reference in a dozen files, breaks the old-against-new comparison the owner asked for in this pass, and §5 leads into §6. The folds bring §8 closer anyway. Revisit after measuring the folded page (open doubt 1). |
| Bill instrument | **none** | One mega-widget cannot fit a phone screen. Share model, reply length and prefix across the existing figures and add monthly volume and "what would cut it" to the request ledger (F12 verifier's version). |
| Live price refresh | keep | The truer direction would make it opt-in; the owner sanctioned it on 2026-06-11. |

Targets (measure after wave 1; they are targets, not predictions): §8 under 1,500 visible words; no result more than one 844 px screen from the control that drives it; phone page under 42,000 px.

## Running rules

- **Wave 0 (orchestrator):** merge `pass-13-revisions` into the working branch first. It touches `Credits.svelte`, `package.json`, `vite.config.ts`, `.gitignore`, `tsconfig.node.json`, `deploy.yml`, which packages below also need.
- Also in wave 0: stub `CopyTextLink.svelte` and `billState.svelte.ts` (contracts 2 and 3) so parallel worktrees build.
- **Wave 1:** packages A to E, X, G to J and K1 in parallel worktrees. Merge A, I and J together (contract 4). **Wave 2:** K2 and L, then M.
- Each package edits only its files and their tests. Run only your own test files (`npx vitest run <files>`) and `npm run check`; the full suite runs once, in M. Do not commit.
- Prose: `~/.config/agent-instructions/writing.md`; no em-dashes. Replacement text is in `findings.json` under `check.better_fix` (it beats `fix` where both exist). Where this file chooses between variants, this file wins.
- Each package returns (1) fact changes for the claims ledger with how verified, (2) one change record per visible change in the shape of `src/revisions/schema.ts` (section, kind, title, why, before, after, find, departs).
- Priority: P1 ship blocker, P2 should, P3 if cheap. Size: S under an hour of editing, M a figure or component, L several files. **[D]** marks a departure from an owner preference or earlier decision.

## Cross-package contracts

1. `pricing.ts` (H) owns rates, tiers, cache rules and row ids. I reads them and changes no rate, except the GPT-6 Astra image rate it declares itself (F97).
2. H creates `src/lib/billState.svelte.ts` (model id, reply tokens). I's `CostCalculator` reads and writes the reply choice through it.
3. C creates `src/lib/CopyTextLink.svelte` with props `{ param: 'text' | 'cost', section: string, value: string }`. D and I mount it and delete their `syncTextParam` calls.
4. A removes the imports of `StructuredTax` (deleted by I) and `ByteVsSubword` (deleted by J).

---

## A. Page frame and ledes
Files: `src/App.svelte`, `src/app.css`, `src/lib/AtlasNav.svelte`, `src/lib/inView.ts`

| # | Src | Pri/Size | Change | Why for the reader | Check |
|---|---|---|---|---|---|
| A1 | F6 | P2 S | §1 lede opens: "API bills are counted in tokens. So is the context window, the limit on how much text a model can handle at once, your prompt and its reply together. Most developers never see a token." Keep the rest. | Defines the term used in five sections. | Rendered lede has the definition once. |
| A2 | F59, F49, F63 | P2 S | §1 bridge: "How many tokens a text becomes depends on the tokenizer and on the language: the same sentence can need several times as many in one language as in another. If you came only for the bill, §8 has the prices and §10 the rules." (keep `SectionRef`s). | Removes the aphorism, the repeated billing sentence and the table of contents. | No "curiosity", no "§2 to §7". |
| A3 | F63, F32 | P2 S | §2 lede: delete "You are billed for the tokens." Add after "Each token is one entry…": "The entry's ID is a row number. The model looks up that row in a table of learned numbers, the token's embedding, and works with those numbers, never with the letters." | §5 and §6 then use "embedding" after it is defined. | First "embedding" on the page is in §2. |
| A4 | F64, F85, F86 | P2 S | §3: lede ending per F64 better_fix; new alt text per F85; drop "frequent" from the ligature caption. | Alt text describes a different picture today. | Alt names the press and two pressmen. |
| A5 | F58, F28 | P2 S | §4 lede: "Today's four tokenizers (GPT-4o and GPT-5, Gemma 4, Qwen, DeepSeek) land within two tokens of each other on the default three-language text; the three older ones need more. Claude is missing because Anthropic does not publish its tokenizer. The presets show where today's four part ways: emoji sequences and IDs full of digits." | Says why Claude is absent; no figure restated. | Rendered §4 lede matches. |
| A6 | F8, F90, F67 | P1 S | §6 lede: replace "We tested … held up." with "Rumbelow and Watkins found many of them near the center of a model's embedding space. In GPT-2 small, only two of our seven are there." (X1 drops the repeat.) | The answer arrives with the question, and the promise about the map was wrong. | "two of" appears once in §6. |
| A7 | F50, F77, F76 | P2 S | §8 lede: "Amharic, the costliest language in §7 for GPT-4o, takes 6.2 times as many tokens as English. Your choice of model moves the bill much further: the priciest input token below costs {PRICE_SPREAD} times as much as the cheapest." Delete the rest. | States what is compared; DeepSeek was left out. | `pricing.test.ts` phrase check passes (H owns that test; report if it needs an edit). |
| A8 | F13, F17, F9 | P1 S | §8 order: PriceSpread, CostCalculator, RequestLedger, CachingSimulator, ChatMeter, ContextRot, FormatCost, ImageTokens, CostReference. Remove `StructuredTax` and `ByteVsSubword`. No jump list unless §8 is still over target. | The levers that cut a bill come before images and formats. | DOM order; build passes. |
| A9 | F111, F113 | P2 S | `display: flow-root` on `section > .lede`; `section h3` larger with space and a hairline-diamond rule above (no 8a/8b numbering). | Rule 1 stops indenting; §8 gets visible chapters. | Screenshot §8 and §10 at 1440 and 390. |
| A10 | F127 | P2 S | `--control-line` token (about #7d7052 light, #8a7c5f dark) for textarea, input, select borders. | Fields are hard to find. | 3:1 or better in both themes, computed. |
| A11 | F134 | P2 S | `content-visibility:auto` with `contain-intrinsic-size` on sections 2 to 10. Leave the AtlasNav scroll read alone. | Less startup blocking on phones. | Hash load, Contents menu and scroll spy still land on the right section for #cost, #frontier, #multilingual. |
| A12 | F164 | P2 M | `@media print`: hide skip link, Contents button, sliders, buttons; keep figures whole; `beforeprint` runs every `inView` loader, or print "Interactive figure: see the web page." Never "…". | The page can be saved and cited as PDF. | A4 PDF of a fresh load has no "…" and no repeated skip link. |
| A13 | F160 | P3 S | Small "copy link" control on each section `h2`. | Readers can cite a section. | Copies URL with `#id`. |

## B. §1 to §3
Files: `SpellItOut.svelte`, `StrawberryHook.svelte`, `WhatIsAToken.svelte`, `BpeAnimation.svelte`, `BpeChart.svelte`, `bpeTrain.ts`, `FourAlgorithms.svelte`, `scripts/genBpe.ts`, `src/lib/data/bpe-merges.json`

| # | Src | Pri/Size | Change | Why | Check |
|---|---|---|---|---|---|
| B1 | F84 | P1 S | Replace the BERT sentences with the F84 better_fix (word pieces; `[UNK]` only when a word cannot be assembled). | The current sentence is false and specialists will see it. | Ledger quote from `google-research/bert` tokenization.py. |
| B2 | F29 | P1 M | One compact input tied to the merge slider: "Try a word the tokenizer has not trained on", prefilled "summer strawberry", using `applyMerges(word, steps.slice(0, step))`. Lead-in per F29. Do after B3 and recompute the example. | Shows the step every other widget performs: applying merges to new text. | Test: output at step 0 and at the last step; input visible with the slider at 390 px. |
| B3 | F30 | P2 M | Pre-split the toy corpus before each space and newline, `gen:bpe`, replace the e␣ caveat with "Like the real tokenizers, the toy first cuts the text before every space, so no merge crosses from one word into the next." Do not move §5's regex here. | The toy stops teaching a pattern it then retracts. | No merge crosses a boundary; 351/185/57 updated in text, tests, ledger. |
| B4 | F34, F64 | P3 S | Payoff: F34 better_fix with templated numbers (stops because no pair occurs twice; real tokenizers stop at a chosen size; §5 ref). | Says why it stops. | Rendered text. |
| B5 | F60 | P2 S | "Whether strawberry is one token depends on what comes before it. Compare a space, a quotation mark, a comma, and spaces between the letters:" | The box below shows the splits. | No "str, aw and berry" in prose. |
| B6 | F61 | P2 S | F61 better_fix (late spelling; miscounting recognised letters; reasoning models can spell then count). | Removes a circular sentence. | Both arXiv links kept. |
| B7 | F88 | P3 S | Label: "Type a prompt. This is how GPT-4's tokenizer cuts it, one chip per token:" | The API bills more than "what GPT-4 receives". | Rendered label. |

## C. Chips and shared links
Files: `TokenChips.svelte`, `TokenInspector.svelte`, `TokenizedText.svelte`, `urlState.ts`, `sharedLink.ts`, new `CopyTextLink.svelte`

| # | Src | Pri/Size | Change | Why | Check |
|---|---|---|---|---|---|
| C1 | F161 | P1 M | Never write the URL while typing. A "Copy link to this text" button builds a fragment link (never sent to a server or Referer) with the note "The link contains your text." Still read old `?text=` and `?cost=` once, then strip them. Plain anchors keep working. | The footer promises nothing leaves the browser; today typed text reaches server logs. | Type a marker string: it appears in no request URL or Referer (Playwright request log). |
| C2 | F139 | P1 S | A shared link scrolls to the input wrapper (`cost-input`, `compare-input`), with 1rem scroll margin. | The shared result is on screen. | At 390x844 and 1440x900 the input top is inside the viewport. |
| C3 | F38 | P1 M | Group consecutive byte fragments until a character boundary; show the characters once over one bracket of N segments labelled "N tokens". Counts unchanged. | An Amharic reader sees 206 identical circles today. | Amharic, Japanese, Khmer passages show readable characters; token count unchanged. |
| C4 | F142 | P3 S | `dir="rtl"` on the chip container when the first strong character is right-to-left. | Arabic and Hebrew read in order. | Screenshot with mixed Arabic and Hebrew. |
| C5 | F43 | P3 S | ZWJ in the visible layer only for joined Arabic-script letters. | Split words stop looking broken. | Copied text, accessible names and `textContent` tests contain no U+200D. |

## D. §4 comparison
Files: `TokenizerComparison.svelte`, `NumberTokens.svelte`, `PlaceValueFigure.svelte`

| # | Src | Pri/Size | Change | Why | Check |
|---|---|---|---|---|---|
| D1 | F4, F138 | P1 M | Move the seven-bar chart and its caption directly under the textarea; chips follow. Print counts on the bars; on phones fold "Earlier generations" chip columns. | Presets and typing now move something you can see. | Textarea to bars under 300 px at 390 and 1440. |
| D2 | F137 | P1 S | Every chip column: `max-height` about 14rem with inner scroll, whatever the token count. | A 400-token paste makes §4 52,000 px today. | Paste 2,000 characters: §4 grows by less than one screen. |
| D3 | F48, F65 | P2 S | On the path: "Numbers are cut differently too: 1234567 is three tokens on most of these and seven on Gemma 4 and Qwen." Widget and arithmetic inside `<details>` "Side expedition: how numbers are cut, and why sums suffer" (inside `NumberTokens.svelte`). F65 better_fix if the paragraph is tightened. | Keeps the comparison about one thing. | Closed by default; lazy load still fires on open. |
| D4 | F63 | P3 S | Note: "Hatched ◌ chips are pieces of a character (§2), so some letters seem to be missing." | Said once, short. | Rendered. |
| D5 | F124 | P2 S | `Announce` the counts in NumberTokens. | Screen readers hear the result. | Test on the status node. |
| D6 | F161 | P1 S | Mount `CopyTextLink`; remove `syncTextParam`. Update the lede quote in the test comment (A5). | Privacy. | Covered by C1. |

## E. §5 why counts differ
Files: `TokenizerInternals.svelte`, `MissingTokens.svelte`, `WholeVsPieces.svelte`, `PatternFigure.svelte`, `RegexPlayground.svelte`, `VocabTradeoff.svelte`

| # | Src | Pri/Size | Change | Why | Check |
|---|---|---|---|---|---|
| E1 | F1 **[D]** | P1 M | Vocabulary-size block into a closed side expedition. Visible line per F1 better_fix (bigger vocabulary, bigger model, 64% of GPT-2 small against 1.6% of Llama 3.1 405B). | About four phone screens that change nothing a reader does. | §5 reads into §6 cold; charts size correctly when opened. |
| E2 | F68, F57, F87, F150 | P2 M | Inside it: F68 intro ("four tokenizers cut"); F57 better_fix for the research text (no TokSuite, no model count, linked names); delete the "On the Korean sample" sentence; table into a nested `<details>` with its note trimmed; print parameter counts on the share bars. | Readable for the reader who opens it. | `VocabTradeoff.test.ts` and ledger C-177 updated. |
| E3 | F56 | P1 S | Delete the four-row Difference 1 table and caption; replace the paragraph with the F56 text. | Repeats the widget above with the same strings. | No duplicate samples. |
| E4 | F70, F63 | P2 S | Cut the model-name sentence and the hatched-chip sentence; fold Difference 2 into the regex expedition with the F70 summary and first line (digit cap stated once). Skip F70's table caption. | Each fact once. | "at most three" appears once. |
| E5 | F29 | P2 S | Delete §5's one-sentence encoding rule (B2 now states it at the toy). | No restatement. | Rule appears in §3 only. |
| E6 | F115, F126 | P2 S | Muted tints at low opacity for the regex classes (not presented as §7's legend); superscripts in `--ink`; digit alpha .35. | On-atlas and readable. | Superscripts 4.5:1 in both themes. |
| E7 | F137, F124 | P2 S | Cap the regex playground chips and apply `MAX_DRAWN`; announce chunk count and the two §5 token counts. | No 700,000 px page; screen readers hear results. | 100k-character paste stays one screen. |
| E8 | F123 | P3 S | Larger SVG fonts under 360 px only. | Legible at 320. | 11 px or more, no overlap. |

## X. §6 glitch tokens (stays on the main path)
Files: `GlitchTokens.svelte`, `EmbeddingCloud.svelte`, `CentroidChart.svelte`, `EmbeddingProjection.svelte`, `data/glitchTokens.ts`, `public/imagery/cm-*.jpg`

| # | Src | Pri/Size | Change | Why | Check |
|---|---|---|---|---|---|
| X1 | F8, F90, F67 | P1 S | Centroid subsection no longer restates "two of seven". Caption per F67 better_fix (name the center). Keep the map above the histogram, so cards and map stay close (owner's pass-12 complaint). | One statement, clear caption. | `EmbeddingCloud.test.ts` updated. |
| X2 | F8 | P2 S | "How the map was drawn" and the PCA/UMAP diagram into closed `<details>`. | The histogram follows the map. | Closed by default. |
| X3 | F33 | P2 S | Map intro per F33 better_fix; no "rarely trained" speculation. | The current text claims position reflects usage and similar roles. | Rendered. |
| X4 | F89, F91 | P2 S | Separate behaviour and origin sources on the two cards; new rawdownload and petertodd failure texts. Do not call the Catalog an origin source. | A reader who clicks finds the claim. | Each card's quoted behaviour is in the linked page (fetched). |
| X5 | F173 | P2 S | Show `␣SolidGoldMagikarp` and the five other spaced strings everywhere. | Typing the shown name must give the shown ID. | `display` tokenizes to the shown ID (test). |
| X6 | F112, F71 **[D]** | P2 M | Remove the Carta Marina crops and creature captions; cards become type specimens (token large, ID in IM Fell, No. tag). Keep the Lenox globe. Delete "Other glitch tokens…" and tighten the paragraph under the cards (F71 text). | Teal stamps are illegible; captions read as data; catalog halves in height. | Report removed image files to L for credits. |
| X7 | F72 | P2 S | Closing paragraph: "The same habit of keeping what the training text repeated decides what your own text costs, most visibly outside English." | No recap. | Rendered. |
| X8 | F154, F125 | P2 M | Label the left cluster and "the other five"; start the x domain near 1.0; add an sr-only table for the histogram. | The chart shows its own finding. | Both near-center lines clear of the edge at 390. |

## G. §7 multilingual tax
Files: `MultilingualTax.svelte`, `NfcFigure.svelte`, `taxStats.ts`, `data/udhr.ts`, `data/udhr.json`, `scripts/genUdhr.ts`

| # | Src | Pri/Size | Change | Why | Check |
|---|---|---|---|---|---|
| G1 | F3 | P1 S | `as many:{#if …}{' '}the input bill…`. | Missing space in the headline sentence. | Test on textContent. |
| G2 | F145 | P2 S | Gate the ratio sentence on `fresh`; otherwise "Counting with <tokenizer>…". | Old numbers sit under a new tokenizer. | Delayed-load test. |
| G3 | F147, F128 | P1 M | Bars start at the 1x line (cheaper rows point left); darker 1x line labelled "English"; phones label 1x, 4x, 16x; family colour #7a5510. | Bar length currently means nothing. | English bar has zero length; width test updated; 4.5:1. |
| G4 | F116, F117 | P1 M | Chart caption below passage and read-out; short box; drop `overscroll-behavior: contain` on touch; print GPT-2 and GPT-4 values in the read-out so the touch tooltip is not the only way. No "show all" expander. | Tapping a language shows its passage. | At 390x844 after a tap, first chip is in the viewport. |
| G5 | F40 | P2 S | Alphabetical "Find your language" select bound to `selected`; tokenizer buttons become a select on phones so height does not grow. | 39 rows in cost order are unfindable. | Keyboard operable; chart scrolls to the row. |
| G6 | F73, F108, F93 | P2 S | Intro and chart note per F73 better_fix (keep "Gemma 4 has the mildest worst case, under three times English"). Studies paragraph opens "Larger studies find the same pattern." and names Petrov's case: 15x for Shan on ChatGPT's tokenizer. Keep Petrov, Ahia, Lundin links. | "Up to 15 times" sits under a 20x bar. | Ledger C-035 quote added; test at line 168 updated. |
| G7 | F174, F42 | P2 S | NFC advice: "Every passage here is normalized to NFC. On your own text, count both forms before you choose." One clause on Amharic: 187 tokens with ordinary spaces, not 206. | Advice is true in all cases. | Script recount of 187/206. |
| G9 | F38 | P2 S | With C3 in place, add: "GPT-4o gives no letter in this Amharic passage a token of its own." Verify per letter by script. | Explains why every Amharic chip is grouped. | Script output in ledger notes. |
| G8 | F44 | P3 S | Fix the stray full stop in the Hungarian passage in `genUdhr.ts`, update provenance line. | Reads as the page's error. | 62 tokens, still 1.9x. |

## H. §8 cost arithmetic
Files: `data/pricing.ts`, `data/livePricing.ts`, `data/livePrices.svelte.ts`, `cost.ts`, `chatCost.ts`, `RequestLedger.svelte`, `ChatMeter.svelte`, `CachingSimulator.svelte`, `CostReference.svelte`, new `billState.svelte.ts`

| # | Src | Pri/Size | Change | Why | Check |
|---|---|---|---|---|---|
| H1 | F96, F105, F20 | P1 M | Re-verify every row against provider pages; replace the Opus 5.5, Sonnet 5.5 and GPT-6.2 Astra rows with Opus 5.6, Sonnet 5.6, GPT-6.3 Astra (confirm LiteLLM ids); replace "flagship/recommended as of" notes with "on sale on <date>"; DeepSeek comment to 1214; remove GPT-3.5 Turbo now, GPT-4o date-gated to 2027-01-14 (and its "50% on GPT-4o" line); re-date `PRICING_VERIFIED` only after all rows are checked. Keep 5.5 labels on measured benchmarks. | "Current" claims went stale in two weeks. | Fetched URL and date per row in the ledger notes. |
| H2 | F143 | P1 M | Long-context tier fields in `ModelPrice`; one price function switches the whole request (input, output, cache read and write) above the threshold; ledger and meter use it. | Haiku 5.5 prompts over 100K are understated about fivefold. | Unit tests either side of each threshold. |
| H3 | F169, F170, F100 | P1 M | Gemini 4: `cached = max(0, previous - 2050)` when the turn adds under 2,050 tokens, same cap in `cacheEstimate`; separate dated cache-write field (1.25x from 2027-01-12, not via `priceChange`); 5-minute TTL and Google lifetime in the reference list. Re-read Google's caching page first. | Savings are overstated today and the rules change in three weeks. | Test with Google's worked rule; date-mocked test. |
| H4 | F12, F14 | P1 M | `billState` shares model and reply length; ledger gets requests per month and a "what would cut it" line in dollars (cache the prefix, Batch, shorter reply, a named cheaper model). Figures stay separate. | Answers "what is my monthly bill and what lowers it". | Changing the model in one figure changes the ledger; line within one screen of its inputs at 390. |
| H5 | F144 | P2 S | Shared stand-in label helper; reset `userTokens` to null while a tokenizer loads. | Gemini rows are labelled o200k. | Test. |
| H6 | F152 | P2 S | Two labelled bars "Tokens" and "Dollars", same fill means same part; percent on output segments. | Grey currently reads as "history 40%". | Screenshot both themes. |
| H7 | F2, F76, F78, F122 | P1 M | `CostReference` in closed `<details>` "How to count exactly, and each provider's cache rules"; delete its lead and the narration sentences; shorten write-premium text to "A miss pays the write price again"; stacked rows under 600 px; "this page assumes" wording; in `freshnessNote` change only "we verified". | 1,800 px of reference off the path; table readable on phones. | No horizontal cut at 320; `livePricing.test.ts` strings updated. |
| H8 | F76, F13, F155 | P3 S | Fix back-references ("the cache from the figure above", "as the ledger showed") for the new order; label line ends "no cache", "cached", "billed", "in the chat" and drop the Dashed/Solid sentences. | Reads in the new order. | Screenshot. |
| H9 | F146 | P3 S | Move `minCacheTokens` and tool-prompt tokens into the pricing rows while doing H1. Leave the text event alone. | The new ids cannot silently fall back to 1,024. | Test per row. |

## I. §8 price table and figures
Files: `CostCalculator.svelte`, `PriceSpread.svelte`, `ImageTokens.svelte`, `imageTokens.ts`, `FormatCost.svelte`, `StructuredTax.svelte` (delete), `ContextRot.svelte`, `data/longContext.ts`

| # | Src | Pri/Size | Change | Why | Check |
|---|---|---|---|---|---|
| I1 | F140, F22 | P1 S | Live line between controls and table: "On <model> your text costs $X of the $Y. The rest is the reply." Keep the default text. | Typing currently seems to do nothing. | Replacing the text with "hi" visibly changes the line. |
| I2 | F21 | P1 S | Directly above the table: "Claude counts here run low: a September 2026 test measured Claude 4.7 and later at about 1.4 to 1.7 times o200k on the same text," linked. Do not multiply it into figures. | A one-sided error is shown as "≈". | Source re-fetched; ledger entry. |
| I3 | F2, F120 | P1 M | Footnotes and sources in closed `<details>`; keep visible which counts are estimates and the thinking/Batch line. Under 600 px hide per-row encoding lines, fold legacy rows, selects side by side. | The table is 1,535 px on a phone. | Table under 900 px at 390. |
| I4 | F18, F74, F95, F99, F121, F148 **[D]** | P1 M | Both context charts in closed `<details>`, led by the four-model range (98.7% or more at 8,000; 42.5% to 77.7% at 512,000). Keep the newer-models panel (owner asked for current-model numbers): drop Argon, title "Newer models, two lengths", one 0 to 100% axis, no "hold up better", no "Left/Right", caption "not yet tested by Context Arena". First check whether Context Arena now has newer models; if so, one panel replaces both. | Retired model shown as current; two tests read as an improvement; drops drawn twice as steep. | Every number traced to a fetched source; charts render when opened. |
| I5 | F75, F97, F109, F45 **[D]** | P2 M | Images behind `<details>` whose summary states the phone-photo cost; label GPT-6 Astra at its own $10/M; "a thumbnail takes three to four times as many tokens there"; "charge by the square (GPT-6 Astra adds 20%)". | Model named is not in OpenAI's docs; "costs more" is false in money. | Recompute $143.64 and $29.42 per thousand by script. |
| I6 | F17 | P2 S | Delete `StructuredTax.svelte` and its test; open the format block with "Whitespace and markup are billed like any other text." | Two figures for one lesson; this also removes the F141 bug. | No import left. |
| I7 | F149, F130 | P2 S | One colour per provider across the rot and image charts; no rust on the cheap bar; `tabindex=0 role="group" aria-label` on each `<pre>`. | Colour keeps one meaning; samples scroll by keyboard. | Screenshot; tab walk. |
| I8 | F124, F125 | P2 S | `Announce` the calculator summary; sr-only table for the context chart. | Screen readers get the payoff. | Tests. |
| I9 | F161 | P1 S | Mount `CopyTextLink` for the cost text; remove `syncTextParam`; use `billState` reply length. | Privacy; shared state. | Covered by C1 and H4. |

## J. §9 and §10
Files: `FrontierTimeline.svelte`, `ByteVsSubword.svelte` (delete), `byteLevel.ts`, `FieldGuide.svelte`

| # | Src | Pri/Size | Change | Why | Check |
|---|---|---|---|---|---|
| J1 | F7, F14, F27, F81, F156, F99 | P1 M | One-screen checklist: bold rule, one line of action, section link, no repeated figures. Add "ask for shorter answers and lower reasoning effort where quality allows; output costs 3 to 8 times as much as input" and "send what can wait to a batch" (half price). Merge count and recount. Keep that characters divided by four fails outside English, and "a cheap model that needs retries or longer answers can still cost more per finished task". Tell A the final rule count. | Two of the largest levers are missing; the rest restates §7 and §8. | No benchmark or format numbers; under 1,000 px at 390; `FieldGuide.test.ts` updated. |
| J2 | F9 **[D]**, F82 | P2 S | Delete the three-bar figure; keep one sentence on byte models; timeline behind `<details>`. | The figure redraws §2. | §9 under 900 px at 390. |
| J3 | F98 | P2 S | "After further training and tuning in English and German, the converted models beat the original Llama 3.1 on most benchmarks." | The condition was dropped. | Ledger quote. |

Note for A: the §10 lede says "Nine rules"; take the final count from J.

## K. Tokenizer engine (K1 in wave 1, K2 in wave 2)
Wave 2 runs after wave 1 is merged, so K2a may make small call-site edits in components if they load vocabularies directly.

Files: `tokenize.ts`, `hfCore.ts`, `hfWorker.ts`, `main.ts`, `vite.config.ts`, `package.json`, new baked-data file and `scripts/genBaked.ts`

| # | Src | Pri/Size | Change | Why | Check |
|---|---|---|---|---|---|
| K1a | F132 | P1 M | Run gpt-tokenizer and llama3 in the worker with the same protocol. | 0.5 to 2.5 s freezes while scrolling. | No long task from tokenizer load at 4x CPU. |
| K1b | F175 | P3 S | Typed special-token strings encode as plain text on every path (verified recipe in F175). | Same input differs sevenfold. | One test per tokenizer. |
| K2a | F131, F135 | P1 L | After wave 1 fixes the default strings: bake tokens for every default and preset (§1, §4, numbers, cost table), returned by the encode API without loading a vocabulary; load on edit, focus or `?`/`#` text. Test baked against live. | One read is 14 MB, 13 of it vocabularies. | Byte log of a full scroll with no typing: under 2 MB. |
| K2b | F133 | P2 L | Prerender with `svelte/server` and `hydrate()`. Drop it if hydration mismatches (dates, URL params, matchMedia) are not clean. | Blank parchment for 3 to 4 s; nothing without JS. | No hydration warnings; text present with JS off; `/versions` build still works. |

## L. Share, credits, repo (wave 2)
Files: `index.html`, `README.md`, `Credits.svelte`, `data/credits.ts`, new `public/third-party-licenses.txt`, new `CITATION.cff`, `.gitignore`, the tracked `.pyc`

| # | Src | Pri/Size | Change | Why | Check |
|---|---|---|---|---|---|
| L1 | F162 | P2 S | New description (F162 text) for description, og, twitter; README first paragraph. | Preview names four tokenizers of seven. | grep. |
| L2 | F163 | P2 M | Licence file for bundled code, vocabularies and fonts; footer link. Check Llama 3 and GPT-2 terms. | Redistribution without notices. | Every bundled dependency listed. |
| L3 | F160, F167 | P2 S | "Cite this atlas" with BibTeX and copy button; author and date meta, JSON-LD, `CITATION.cff`. | A piece meant to be cited says how. | Validate JSON-LD parses. |
| L4 | F83, F112 | P3 S | "license notes"; remove credit entries for images X deleted. | Consistency. | `credits.test.ts`. |
| L5 | F166 | P2 S | `git rm` the `.pyc`, ignore `__pycache__/`. Do not delete handoffs, TODO.md or `.claude/`: ask the owner. | Public repo hygiene. | `git ls-files`. |

## M. Integration (orchestrator, last)
Files: `App.test.ts`, `App.edge.test.ts`, `editorial-invariants.test.ts`, `loadFailure.test.ts`, `coldLoad.test.ts`, `research/editorial/claims-ledger.md`, `src/revisions/*`, `revisions/*`, `scripts/buildVersions.ts`, `scripts/revisions.ts`

| # | Src | Pri/Size | Change | Check |
|---|---|---|---|---|
| M1 | owner request | P1 M | Merge ledger notes; write the change records into the revision log, mark `departs`, add this pass as a version, seal. | Owner can open old and new side by side; every item above has a record. |
| M2 | F168 | P2 S | "Superseded draft, facts may since have been corrected" banner on each old version. Tell the owner: the password protects the change log, not the old pages or the public repo history. | Banner on every old version. |
| M3 | all | P1 M | `npm run check`, full `npx vitest run`, `VITE_BASE=/token-atlas/` build, once; phone and desktop screenshots in both themes; re-measure the targets; one independent review of the diff. | Outputs reported. No push without the owner's yes. |

---

## Departures from owner preferences or earlier decisions

1. **X6 (F112):** removes the existing creature pictures. The owner said "we have enough of those", which bars more, not these. Fallback if unwanted: keep them, cut the teal matte.
2. **I4, I5:** the context-rot and image figures the owner asked for on 2026-12-11 stay, but closed by default, each with its headline number on the path.
3. **E1:** the vocabulary-size figures (kept and extended in pass 12) fold.
4. **J2:** removes a figure in §9 and folds the timeline.
5. **B1, B3:** B1 edits the §2 byte-floor area the owner asked for (a factual error); the 𠜎 gloss he asked for stays.
6. **C1:** shared links change from automatic URL to a button.

## Rejected or not adopted

| Finding | Why |
|---|---|
| F11, F53 (cut the 𠜎 gloss, BERT history) | The gloss was the owner's request (pass-12 worklist, lane A); taste. BERT sentences are corrected by B1 instead. |
| F49 (rewrite of §1's ending) | Only its one-sentence deletion is taken (A2); the rest overclaims. |
| F71 (keep pictures) | Superseded by F112; its text edits are taken. |
| F79 (rewrite chat and context intros) | Taste; the proposed text is wrong on phones and drops a tracked quote. |
| F93 (wording) | Superseded by F108 verifier's Shan sentence. |
| F129 | Duplicate of F123, taste; no layout rewrite. |
| F136 (stop live price fetch) | Owner-sanctioned. |
| F141 (bug in formatting widget) | Moot: the widget is deleted (I6). If it is kept, fix it. |
| F155 (finding titles on charts) | Restates facts; only line-end labels taken (H8). |
| F157 (draw-the-borders game) | Large, hard to hit on a phone, delays the hook. |
| F158 (carry text across sections) | More buttons in crowded sections. |
| F21 part (multiply Claude ranges through all figures) | One vendor, newest models unmeasured. |
| F156 part (ranked lever chart) | The ratios are not comparable savings. |
| F12 part, shorter's estimator | One widget cannot fit a phone screen. |
| Directions: reorder, merging sections, conversation triangle, opt-in live prices, measured stand-ins | See direction table and open doubts. |

## Open doubts

1. Order: the bill is still §8. If it is still far down after the folds, the smallest reorder is moving §6 after §8.
2. New model rows and LiteLLM ids are not yet checked (H1); prices move fast.
3. The Claude factor (I2) rests on one vendor's 16 fixtures. Measuring stand-ins with the providers' count endpoints would settle it, and needs the owner's keys.
4. Whether Context Arena now covers newer models (I4).
5. Prerender (K2b) may not be worth its hydration risk.
6. The `?text=` links already shared keep working, but their text already reached server logs.
7. Handoffs, TODO.md and agent files are public in the repo (F166): the owner's call.
