# Pass 13 regrade (2026-12-22)

Managing editor's verdict on the reworked page at 42be8a0.

## Grades

Overall: **B+**. With packages A to F landed and checked, A- to A is realistic.

| Section | Grade | What holds it back |
|---|---|---|
| §1 Strawberry | A | bare arXiv numbers as link text |
| §2 What is a token | B+ | the key paragraphs are grey fine print; the emoji claim looks contradicted by §4 |
| §3 BPE | B+ | words break across rows; chart and slider do not line up; dark woodcut is a negative |
| §4 Mapmakers | A- | silent on GPT-6 and Gemini; one chip column clipped |
| §5 Why counts differ | B+ | the visible vocabulary-cost sentence reads as false arithmetic |
| §6 Glitch tokens | A- | "mid-cloud" contradicts the map; phone neighbor list off screen |
| §7 Multilingual tax | B | the main chart opens mid-list; muddled encoding paragraph |
| §8 Cost | B+ | history caching and long-prompt tiers missing from view; unexplained older Astra |
| §9 Frontier | B+ | the heading's question gets no visible evidence |
| §10 Field guide | B | two rules cite sections that say nothing of the kind |
| Footer | A- | |

| Lens | Grade |
|---|---|
| Prose | A- |
| Facts and currency | A- |
| Token economics | B+ |
| Atlas design | B+ |
| Phone | A- |
| Accessibility | A- |
| Robustness | A- |
| Newcomer | A- |
| Developer with a bill | A- |

## What I re-checked myself

By script on the snapshot: o200k `🙏` = 1 token, ` 🙏` = 2; r50k `1234567` = `123|45|67`; o200k characters per token on the UDHR passage: English 5.15, Chinese 1.23, Japanese 1.18, Thai 2.08, Amharic 0.50; Amharic 206 tokens, 187 with plain spaces; output/input ratios 4 to 8.33; GPT-6.1 Terra cache read 5%; long-prompt tiers in `pricing.ts`; ledger cache saving $64.89 now and $150.09 with history in the prefix. In a browser: the §7 ledger opens at `scrollTop` 531 (1440 wide) and 598 (390), one §4 chip box is 418 px for 453 px of content, the §3 slider spans x 463 to 997 and its chart 384 to 904. By source: no retry, per-task or four-characters statement exists outside `FieldGuide.svelte`; no effort setting is named. Against arXiv: authors of 2505.14172, 2412.18626, 2402.14903; the H-Net abstract. Other items rest on the reviewers' and verifiers' measurements.

## Rules for all packages

- Line numbers and quoted strings refer to 42be8a0. Other uncommitted work in the checkout touches many of these files; apply on top of it once it lands.
- No package edits default texts or preset strings.
- Each package updates the tests of its own components, including strings they pin, and runs only its own test files plus `npm run check`.
- `App.test.ts`, `editorial-invariants.test.ts`, `research/editorial/claims-ledger.md` and `src/revisions/*` belong to no package. Each package returns its ledger notes and change records; the orchestrator writes them and runs the cross-cutting tests once at the end.
- Cross-package contract (R53): anchor ids `cost-request`, `cost-caching`, `cost-chat` (package E), `cost-rot`, `cost-formats` (package D).

## Package A: frame, ledes, §1, shared chips

Files: `App.svelte`, `Plate.svelte`, `AtlasNav.svelte`, `chunkReload.ts`, `TokenChips.svelte`, `TokenizedText.svelte`, `SpellItOut.svelte` and their tests.

1. **R2 + R51** (`App.svelte`, §4 lede). Replace with: "The four newer tokenizers here (OpenAI’s o200k, used from GPT-4o to GPT-5.5, then Gemma 4, Qwen and DeepSeek) land within two tokens of each other on the default three-language text; the three older ones need more. GPT-6, Claude and Gemini are missing because their tokenizers are not public. The presets show where the newer four part ways: emoji sequences and IDs full of digits." Keep existing links and section refs.
   Why: §8 marks GPT-4o legacy and says GPT-6 has no public tokenizer, while §4 explains only Claude. Check: rendered §4 names all three absentees; counts still 23, 22, 22, 24.
2. **R5** (§2 lede). "Each token is one entry in a tokenizer’s vocabulary, and an entry can be smaller than a character. Its ID picks out one row in a table of learned numbers. That row is the token’s embedding, and it is what the model works with. The model never sees the letters. Any text has three sizes: its characters, the UTF-8 bytes a computer stores it as, and its tokens."
   Why: three sentences restate "row". Check: rendered text.
3. **R6** (§3 plate caption). "A compositor (at the back) sets words from single pieces of metal type. Type founders cast some letter pairs, such as fi and fl, as one piece (a ligature): a merge cast in lead."
   Why: casting type was the founder's trade, not the printer's. Check: caption.
4. **R13** (§6 lede). Replace "In GPT-2 small, only two of our seven are there." with "Of the seven specimens collected below, only two lie near that center in GPT-2 small."
   Why: "our seven" precedes any seven. Check: rendered text.
5. **R39a** (`SpellItOut.svelte`). Link texts "arXiv:2505.14172" to "Cosma et al. 2025" and "arXiv:2412.18626" to "Fu et al. 2024"; URLs unchanged.
   Why: matches the author-year style of §6 and §7. Check: §1 shows no bare arXiv number.
6. **R58** (`Plate.svelte`, dark mode). Replace both `.plate--lineart` dark rules with `.plate--lineart img { filter: brightness(0.72) sepia(0.45); mix-blend-mode: normal; }` and drop the `#f3ead9` frame override.
   Why: the inverted woodcut reads as a rendering fault. Check: dark screenshot of §3; faces positive, mat like other plates.
7. **R69** (`AtlasNav.svelte`). On `nav.atlas-nav`: `onfocusout={(e) => { if (open && e.relatedTarget && !nav?.contains(e.relatedTarget as Node)) open = false }}`.
   Why: focus moves behind the open menu. Check: at 390x844, tab past the last menu link; `aria-expanded` is false.
8. **R71** (`TokenChips.svelte`). Chip border `1px solid var(--control-line)`.
   Why: token boundaries are 1.73:1 today. Check: 3:1 or better on parchment; look at alternate fill in dark.
9. **R76** (`chunkReload.ts`). Set a dirty flag on the first document `input` event; skip the automatic reload when set.
   Why: a failed lazy chunk discards typed text. Check: unit test, input then chunk error, no reload.
10. **R77** (`TokenizedText.svelte`). `aria-hidden={status !== 'ready'}` on the chip box.
    Why: unavailable tokenizers announce "0 tokens". Check: unit test for loading and failed states.

## Package B: §2 to §5 widgets

Files: `WhatIsAToken.svelte`, `NumberTokens.svelte`, `BpeAnimation.svelte`, `BpeChart.svelte`, `TokenizerComparison.svelte`, `RegexPlayground.svelte`, `VocabTradeoff.svelte` and their tests.

1. **R3 + R59** (`WhatIsAToken.svelte`). Remove `muted` from both `.byte-floor` paragraphs and drop that class's font-size and line-height overrides; keep the margin.
   Why: the section's substance reads as a disclaimer. Check: computed size and colour equal other body prose.
2. **R1** (same file). Replace "A common emoji such as 🙏 got a single token." with "A common emoji such as 🙏 got a token of its own, though with a space in front of it GPT-4o’s tokenizer still needs two (§4)." Use `SectionRef n={4}`.
   Why: §4 shows ␣🙏 as two tokens. Check: rendered text; editorial-invariants cross-reference test.
3. **R4** (`NumberTokens.svelte`, first expedition paragraph, append). "GPT-2 sets no limit on the length of a digit run; its merges joined whatever runs were common in its training text, so it cuts the same number 123|45|67."
   Why: seven table rows, six explained. Check: a test pins the split against `r50k`.
4. **R39b** (same file). Link text "arXiv:2402.14903" to "Singh & Strouse 2024". Check: `NumberTokens.test.ts` updated.
5. **R7** (`BpeAnimation.svelte`, `bpe-try-explain`). "The sonnet says “summer’s” twice, often enough for the toy to build ␣summer, so by the last merge that word in the box is one token. Strawberry, which the sonnet never uses, is still in ten pieces."
   Why: cause and result are joined by "and". Check: at step 54 the default box still shows these pieces.
6. **R55** (`BpeAnimation.svelte`). Put the range input on its own row, Play and counter above or below; size and offset it so the thumb centre matches the chart's `xs(0)` and `xs(n)` (with `left=34` and an 8 px thumb radius: `margin-left: 26px`, width reduced by the same).
   Why: the dashed marker sits about 85 px from the thumb. Check: at 1440 and 390, thumb centre within 4 px of the marker at steps 0, 27 and 54.
7. **R56** (same file). In the `groups` derivation, append a token to the previous group unless it starts with a space or the previous token is a newline; apply `.keep` to every group longer than one.
   Why: "te/mperate", "heav/en" split across rows. Check: no word spans two rows at step 0, 1440 and 390; no horizontal overflow at 320.
8. **R63** (same file). "Drag the slider or press Play to merge the most frequent pair."
   Check: rendered text.
9. **R51, label** (`TokenizerComparison.svelte`). Group heading "In use today" to "Newer".
   Why: matches the new lede. Check: rendered §4.
10. **R54** (same file). Chip column `max-height: 26rem`; correct the comment.
    Why: the GPT-2 column's last row is sliced. Check: at 1440, 1280 and 1024 no default chip box has `scrollHeight > clientHeight`.
11. **R25 (with R14)** (`RegexPlayground.svelte`). "differs from GPT-4’s on letters" to "differs from GPT-4’s mostly on letters". Update `RegexPlayground.test.ts:58`.
    Why: punctuation and line-break rules differ too. Check: test.
12. **R49 + R11** (`VocabTradeoff.svelte`). Replace the sentence after "for every token." with: "Give GPT-2 small o200k’s vocabulary, and those rows would be {tinyShare} of all the numbers in the resulting model; in Llama 3.1 405B they would be only {hugeShare}, so a large model can afford them."
    Why: 200,019 × 768 exceeds GPT-2 small's 124M parameters; 64% holds only for the rebuilt model. Check: `VocabTradeoff.test.ts:46` updated; values still 64% and 1.6%.
13. **R68** (same file). Under 360 px: `.table-scroll table { font-size: .75rem }`, cell `padding-inline: .15rem`, short headers "Tokens / word", "Params", "Share".
    Why: a whole column is off screen. Check: at 320, table `scrollWidth <= clientWidth`.

## Package C: §6 and §7

Files: `MultilingualTax.svelte`, `EmbeddingCloud.svelte`, `GlitchTokens.svelte` and their tests.

1. **R47** (`MultilingualTax.svelte`). Keep the short box and no expander. Sort the rows costliest first (`b.ratio - a.ratio`), change the caption's "cheapest first" to "costliest first", and do not auto-scroll the box until the reader has changed the language or tokenizer. Update the order test (`MultilingualTax.test.ts:35`).
   Why: the headline figure opens part-way down, with cut rows at both ends and English, Khmer and Amharic (the lede's figures) out of view. Check: on load at 1440 and 390 `scrollTop` is 0 and Amharic is the first row; Hindi is visible at 1440; choosing a language from the select still brings its row into view.
2. **R10** (same file). Move the reading key ("Tokens for the passage relative to English, costliest first. Each bar starts at English, and each gridline doubles the count.") to just above the chart, under the legend. Leave the comparison sentences where they are.
   Why: the key sits about 440 px below the chart. Moving the whole caption would push the passage off the rows' screen, which the worklist (G4) ruled out. Check: at 390x844, after tapping a visible row, the passage's first line is on screen.
3. **R8** (same file, encoding paragraph). "Part of a language’s cost can come from how its text is encoded. The passages here come from the Unicode UDHR project, which stores each Vietnamese tone mark as a character of its own. Unicode normalization (NFC) merges each mark into its letter: the text looks the same on screen, and the Vietnamese passage drops from 112 GPT-4o tokens to 50. Every passage here is normalized this way. Amharic allows a separate saving that NFC does not make: typed with ordinary spaces instead of the traditional word mark ፡, its passage takes 187 GPT-4o tokens instead of 206. Count your own text before and after changes like these."
   Why: the NFC statement follows the Amharic sentence and "count both forms before you choose" names neither. Check: pinned strings updated; `NfcFigure.test.ts` still passes unchanged.
4. **R52** (same file, readout, costlier-than-English branch). "For this passage, Hindi needs 54 tokens to English’s 33, 1.6 times as many. Text that ran at this ratio throughout would cost 1.6 times as much to send, and a context window would hold about 61% as much of it as of English. One short passage is a small sample, so count your own text." Keep the templating, the cheaper-than-English and GPT-2 variants, and the characters-per-token sentence.
   Why: "any context window" generalises from two sentences. Check: `MultilingualTax.test.ts:487-502` updated.
5. **R48b** (same file, a fixed paragraph before "Larger studies"). "A common rule of thumb says four characters to a token. This English passage does better, at 5.2, but on GPT-4o’s tokenizer the same passage in Chinese or Japanese gets only about 1.2 characters per token, in Thai 2.1 and in Amharic 0.5."
   Why: §10 cites §7 for this. Check: a test recomputes the five figures from `udhr.json` with o200k.
6. **R72** (same file). `--fam-greek-cyrillic: #4b6432`. Check: 4.5:1 or better in light.
7. **R73** (same file). `@media (max-width: 360px) { .name { white-space: normal; overflow: visible; line-height: 1.2; } }`. Check: no truncated name at 320.
8. **R9** (`EmbeddingCloud.svelte`, `band()`). "sits mid-cloud" to "is at a middling distance from the centroid".
   Why: the labelled ring is visibly outside the main cloud. Check: default readout.
9. **R12** (same file). "␣SolidGoldMagikarp’s neighbors are mostly other usernames, control characters and byte fragments." Update `EmbeddingCloud.test.ts:98`.
   Why: "a different crowd" differs from nothing. Check: test.
10. **R64** (same file, under 640 px). `.picker` becomes one sideways-scrolling row (`flex-wrap: nowrap; overflow-x: auto`, buttons `flex: 0 0 auto`); `.cloud` a flex column with `order` so `.neighbors` follows the plot, with legend and reading after it (move the legend out of `.plot`).
    Why: the list a button changes is 700 px below it. Check: at 390x750 and 320x568, button to "Nearest neighbors" heading under 400 px; page width unchanged; every button reachable by keyboard.
11. **R62** (`GlitchTokens.svelte`). `@media (min-width: 640px) { .specimen-name { font-size: 0.85rem; } }`.
    Why: the first specimen breaks over two lines as if two tokens. Check: one line at 700, 1024, 1440.

## Package D: §8 prices, reference, images, long context

Files: `CostCalculator.svelte`, `CostReference.svelte`, `PriceSpread.svelte`, `ImageTokens.svelte`, `ContextRot.svelte`, `FormatCost.svelte` and their tests.

1. **R78** (`CostCalculator.svelte`, visible line under the table after the Batch sentence). "Long prompts can cost more per token: above 100,000 input tokens Claude Haiku 5.5 charges five times the rate shown, and above 272,000 the GPT-6 models and GPT-5.5 charge twice as much for input and half as much again for output." Take thresholds from the rows' `longContext` fields.
   Why: the largest budgeting trap is only in a closed footnote. Check: a test ties the line to `pricing.ts`.
2. **R16 + R48a** (same file, `cost-takeaway`). "A price per token is not a price per task. A cheaper model that needs a second try, or writes a longer answer, can cost more for the same finished job, so compare models on your own requests."
   Why: §10's first rule cites §8 for this. Check: the text is visible without opening anything.
3. **R53** (same file, one line at the top of the section body). "In this section: a whole request · caching · long chats · long contexts · data formats", linked to `#cost-request`, `#cost-caching`, `#cost-chat`, `#cost-rot`, `#cost-formats`. Add the last two ids in `ContextRot.svelte` and `FormatCost.svelte`; give targets a `scroll-margin-top`.
   Why: §8 runs 8.7 desktop screens and 11.8 phone screens. Check: each link lands its heading on screen after lazy content settles, at 1440 and 390.
4. **R17 + R26** (`CostReference.svelte`). OpenAI cell: "5% of input on GPT-6.3 Astra, GPT-6.2 Sol and GPT-6.1 Terra, 10% on GPT-6 Luna". Google cell starts "5% of input on Gemini Helium and the Gemini 4 models, 10% on 3.8 Flash and 3.5 Flash-Lite."
   Why: two priced models are missing. Check: `CostReference.test.ts` covers Terra and Helium.
5. **R44** (same file, `cache-usage`). "OpenAI responses report cache hits in <code>usage.input_tokens_details.cached_tokens</code>, and Anthropic’s in <code>usage.cache_read_input_tokens</code> (writes in <code>usage.cache_creation_input_tokens</code>). If the read count stays at zero over repeated calls, check that caching is switched on, that the prompt is long enough to cache and that nothing near its start changes."
   Why: Anthropic users cannot tell whether caching works. Check: rendered box.
6. **R18 + R28 + R45** (`ImageTokens.svelte`, `image-phone`, opening). "The phone photo is the trap. OpenAI’s image guide gives sizes for GPT-6 Astra, not for the newer 6.3 in the price table. At that older model’s default setting and ${ASTRA_IMAGE_RATE} per million input tokens, a thousand such photos cost {…};" then the rest unchanged.
   Why: an unexplained $10 Astra beside an $8 one looks like an error. Check: component test.
7. **R60 (covers R80's concern)** (same file). Visible line under the h3, computed from the figure's data: "Images are billed as input tokens too. At default settings one 12-megapixel phone photo is 4,740 tokens on Claude Opus 5.6 and 14,364 on GPT-6 Astra, an older model than the Astra in the price table." Summary becomes "Side expedition: how a picture is counted in tokens".
   Why: the subsection shows a heading and nothing else. Check: numbers equal the figure's.
8. **R19** (`ContextRot.svelte`, visible paragraph from "In one test"). "In one test, run by Context Arena, an independent benchmark site, identical requests are buried in a long conversation, each answered differently, and the model has to reproduce the answer to one of them, named by its position. The score is how closely its reply matches. Claude Opus 5, GPT-5.6 Sol, GPT-5.5 and Gemini 3.7 Flash all score {SHORT_MIN}% or more at 8,000 tokens; at 512,000 they score between {LONG_MIN}% and {LONG_MAX}%. These are slightly older models: the site had not run the newest ones by December 2026. Send the part of a document the question needs, not the archive." Take the names from the data.
   Why: Context Arena appears before it is introduced and the models are unnamed. Check: names equal `longContext.ts` series labels.
9. **R27 + R46** (`PriceSpread.svelte` caption). "output costs about 4 to 8 times as much as input on every model". Update `PriceSpread.test.ts:63`.
   Why: Gemini 3.5 Flash-Lite is 8.33. Check: test.

## Package E: §8 ledger, caching, chat meter

Files: `RequestLedger.svelte`, `CachingSimulator.svelte`, `ChatMeter.svelte` and their tests.

1. **R41** (`RequestLedger.svelte`). `prefix = system + tools + toolPrompt + history`; label "Cache everything before the new message (80% hits)". Update the test at lines 221-223.
   Why: the ranking omits the largest saving (about $150 against $64.89 shown). Check: at defaults the cache line is $150.09 and listed first.
2. **R42a** (same file, append to the reasoning paragraph). "To spend less on thinking, lower the effort or thinking-level setting your provider offers, and check that the answers hold up."
   Why: the page says to trim thinking and never says how. Check: rendered text.
3. **R22** (same file). Delete "Rust is the reply."
   Why: reads as the language; the swatch and bar labels already say it. Check: rendered text.
4. **R70** (same file). Announce total tokens, per-request and monthly cost with `Announce` (`baseline={liveOverlay.prices}`), empty while pending.
   Why: a screen reader hears nothing. Check: unit test that changing the system tokens updates the live region.
5. **R67** (same file). Move the tool-use note below the table; under 360 px set `th[scope=row] { font-size: .8rem; padding-inline: .15rem }` and number inputs `width: 5rem`.
   Why: input to total is 872 px at 320x568. Check: under 568 px at 320 wide.
6. **R75** (same file). System, tools, framing, history and monthly inputs get `max={MAX_COUNT}` and write back the clamped value on change.
   Why: fields show values that are not billed. Check: unit test with `1e15` and `-500000`.
7. **R23** (`CachingSimulator.svelte`). "A miss pays the cache-write price again. Each provider’s write price is under “How to count exactly, and each provider’s cache rules” below."
   Why: "it" and "each" have no referent. Check: pinned test string updated.
8. **R30** (same file, append to `cache-note`). "The estimate bills each call’s unique tokens as plain input. On GPT-6 that takes explicit cache mode, with the breakpoint at the end of the shared prefix; by default OpenAI writes them to the cache too, at 1.25× input."
   Why: the unstated assumption understates the default mode. Check: rendered for the GPT-6 rows.
9. **R74** (same file). `const top = Math.max(last.naiveUsd, last.cachedUsd, first.cachedUsd) || 0.01`.
   Why: axis label clipped with zero tokens. Check: unit test.

Also add the ids `cost-request`, `cost-caching` and `cost-chat` to the three h3 headings (R53).

## Package F: §9 and §10

Files: `FrontierTimeline.svelte`, `FieldGuide.svelte` and their tests.

1. **R24** (`FrontierTimeline.svelte`, append to the second visible paragraph). "In 2025 one such design, H-Net, beat a transformer reading BPE tokens when both had the same data and compute (<a href="https://arxiv.org/abs/2507.07955">Hwang et al.</a>)."
   Why: the visible answer has no evidence. Check: matches the abstract's matched compute-and-data claim.
2. **R79** (same paragraph, after R24). "If providers ever move to such models, the unit you pay in may change with them: bills, context windows and prompt caches are all counted in tokens today."
   Why: the section lost what a switch would mean for the reader. Check: §9 under 900 px at 390.
3. **R20** (`FieldGuide.svelte`, caching rule). "One changed byte near the top, such as a timestamp, loses the discount on everything after it."
   Why: a miss on Claude and GPT-6 is billed at the write price, not full price. Check: test.
4. **R21** (non-English rule). "The rule of thumb of four characters to a token is meant for English; for Chinese, Japanese, Thai or Amharic it predicts far too few tokens."
   Why: the rule being refuted was never stated and the sentence parses badly. Check: `FieldGuide.test.ts` updated.
5. **R27b** (output rule). "Thinking is billed as output, and output costs about {outputRange} times as much as input." Update `FieldGuide.test.ts:47`.
6. **R42b** (same rule's title). "Trim answers, and turn reasoning effort down, if quality holds."
   Why: names the control. Check: test.
7. **R81** (last rule). "For GPT-4o and GPT-5, gpt-tokenizer or tiktoken counts locally; OpenAI, Anthropic and Google also have token-count endpoints. A new tokenizer changes the counts."
   Why: the free local count survives only in a closed box. Check: test; final line of the essay still reads well on a phone.

## Declined

| Id | Reason |
|---|---|
| R15 (cut characters per token in §7) | A correct figure, already hidden where it would mislead, and §10 relies on it. |
| R32 (truncate the sonnet on phones) | Chart, counts and try box fit the slider's screen; truncating hides the payoff. |
| R38 (define regex in §5) | The audience is developers and the sentence says what it does. |
| R43 (ledger reply default 1,500) | 200 is a fair example and the value is shared with the price table. |
| R50 (Claude rows as ranges) | One third-party test on older models cannot support per-row ranges; the warning sits at the table. |
| R61 (remove the second row of specimen buttons) | The buttons keep the control next to the map; removing them breaks the one-screen rule. |
| R65 (expander for the §7 ledger on phones) | Would cost the 40-language view; R47 fixes the real problem. |
| R80 (longer image summary) | Solved by R60's visible line. |

Parts declined inside accepted items: R16's Anthropic attribution (the advice stands without it); R48's extra note under the ledger cuts (the label already says "at the same token counts"); R10's move of the whole caption; R61's shorter instruction sentence.

## For the owner

- R47 reverses the §7 ranking to costliest first. That is my editorial call; say if cheapest first mattered to you.
- Prices are volatile: re-verify `PRICING_VERIFIED` rows before deploying, including the new long-prompt line.
- The image figures rest on GPT-6 Astra because OpenAI publishes no sizes for 6.3. The alternative is to drop OpenAI from that figure; I kept it and said so on the page.
