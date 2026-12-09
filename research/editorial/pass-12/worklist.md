# Pass 12 — fewer technicalities, more figures (2026-12-08)

## Why (owner, verbatim, on the §6 centroid-percentile paragraph)

> this is too technical and it makes the map and card select control too far apart to be easily
> visible on one screen, in fact we should include such dramatic technicalities only if they are
> useful to illustrate some point or are very interesting, this fits neither IMHO. The map is also
> a bit strange because I dont understand how it was created, some close description (perhaps
> including graphs or figures) might be waranted. This is an atlas after all, dont be shy about
> illustrations and figures like this (not the historical mythical creatures though, we have
> enough of those)

Then: "you can reevaluate other such paragraphs as well, dont be shy to launch several agents".

## Rules for every lane

- A number or technical detail stays only if it illustrates a point the reader needs or is
  genuinely interesting. Otherwise cut it, or show the point as a figure and keep one plain sentence.
- Figures use REAL data already in the repo or computed in the browser by the shipped tokenizers.
  Never invent numbers. Plain Svelte 5 (runes) + inline SVG; no D3, no new dependencies.
- Old-atlas look: use the CSS variables already in use (`--ink`, `--ink-soft`, `--line`,
  `--parchment`, `--parchment-light`, accent reds/ochres you find in existing components). Serif
  text, thin ink lines, a small caption under each figure (`<figure>` + `<figcaption>`). Every
  figure needs a text alternative (role="img" + aria-label, or an sr-only table) and must fit a
  390 px phone without page-level horizontal scroll. No new historical/mythical imagery.
- Keep each control within one screen (≈800 px) of the visual it drives.
- Prose rules: `~/.config/agent-instructions/writing.md`. One statement per fact; end on the
  finding; no hedging tails. Keep citations (Petrov 2023, Ahia 2023, Lundin 2025 must stay cited
  as links in §7).
- Do NOT edit `src/App.svelte`, `research/editorial/claims-ledger.md`, or files owned by another
  lane. If a fact-bearing sentence changes (number, claim, citation), list it in
  `research/editorial/pass-12/ledger-notes-<lane>.md`: file:line, old text, new text, and how you
  verified any new number (command + output). The parent merges these into the ledger.
- Update or add tests for what you change (`src/lib/*.test.ts`, vitest + @testing-library/svelte).
  Checks before handing back: `npm run check` (0 errors, 0 warnings) and `npx vitest run`
  (all pass). Do not commit.

## Lane A — §1–§3 (files: BpeAnimation, FourAlgorithms, SpellItOut, new figure components)

1. Figure: what each BPE merge buys. Line/staircase of tokens remaining vs merge step (0–57) from
   `src/lib/data/bpe-merges.json` (`tokensRemaining`, `count`, `vocabSize` per step), current
   slider step marked; optional small bars of `count` per merge to show diminishing returns. Place
   it next to the merge slider. It replaces the numbers-heavy payoff prose (keep one sentence that
   states the finding with the computed end saving).
2. BpeAnimation "This toy trains on characters and lets merges run across the whole text…":
   cut the e␣ / tie-breaking / stopping-rule detail. Keep the point that the four real tokenizers
   start from bytes (§2) and split text into chunks before merging (§5) — use `<SectionRef n={…} />`.
3. FourAlgorithms: shorten the per-word agreement tally to one sentence pointing the reader at the
   widget; drop "(Viterbi)"-style jargon in `how` strings unless explained; drop or move to a
   footnote the "matches what Hugging Face's tokenizers library produces" QA claim; cut the
   marker-table intro (Ġ, ▁, ##) to one sentence (keep the table).
4. SpellItOut spell-note: shorten to ~3 sentences, keep both arXiv citations as links, cut the
   "Our guess is…" speculation.
   Leave alone: §2 𠜎 gloss and byte-floor paragraph (owner asked for them today), the §1 bridge.

## Lane B — §4–§5 (files: TokenizerComparison, TokenizerInternals, RegexPlayground, NumberTokens, new figure components; NOT VocabTradeoff)

1. Figure: annotated pre-tokenizer pattern. Show the cl100k (or o200k) split pattern as its
   alternatives (contractions, letters, digits ≤3, punctuation, whitespace) in distinct colours, and
   a sample sentence chunked with the same colours (chunks computed by the real regex in the repo).
   It replaces the abridged regex `<pre>` dump in TokenizerInternals.
2. TokenizerInternals "Both patterns let a run of punctuation carry on…" (token IDs 198/393/3914,
   tilde): replace with one sentence plus a small chip figure computed live (the same text counted
   whole vs in pieces gives different totals). No raw token IDs in prose.
3. TokenizerInternals: fold "OpenAI has not published comparative statistics…" into a clause; where
   prose says "the box above / at the top of this section" (≥1 screen away), show the split inline
   as static chips instead.
4. RegexPlayground note: keep three short sentences (digits capped at three, CamelCase, chunk count
   is a floor); cut the apostrophe and leading-space-before-number trivia.
5. Figure: place-value grouping for NumberTokens — the same 7-digit number grouped left-to-right by
   the tokenizer (e.g. 123|456|7) against place-value grouping (1|234|567), tokens computed live.
   Shorten the xVal sentence to one clause (keep its citation link).
6. Optional if time allows: small bar chart in §4 of tokens per tokenizer for the current text
   (from the counts the section already computes), next to the four columns.

## Lane C — §7 and §9 (files: MultilingualTax, FrontierTimeline, ByteVsSubword, taxStats if needed, new figure components)

1. Figure that is also the selector: ranked horizontal bar chart of tokens relative to English for
   all languages (from the existing `allStats`/`ranked`/`ordered` data), one row per language,
   bar coloured or grouped by script, GPT-4o as the bar and GPT-2 / GPT-4 as small ghost marks
   so the shrink across tokenizers is visible. Clicking a row selects the language (replaces the
   ~40 badge buttons). Keyboard accessible (keep the existing arrow-key behaviour or a listbox
   pattern). Keep the tokenizer toggle and the passage within one screen of the chart.
2. NFC paragraph ("Even the way an accent is stored…"): one or two sentences — same visible
   Vietnamese text, 112 vs 50 GPT-4o tokens depending on how it is stored; normalize to NFC before
   counting. Optional two-bar mini figure.
3. Stats line: drop "script" and raw "characters" or define them; define or drop "tokens/word".
4. 128K-window paragraph: drop the parenthetical restatement; optional small window strip.
5. Studies paragraph: two sentences, keep Petrov 2023, Ahia 2023, Lundin 2025 as links; drop
   "16 African languages"-type detail.
6. Avoid repeating the Hindi 1.6 / 5.5 / 9.0 trio more than once in §7 (lede excepted — App.svelte
   is not yours; note it if it should change).
7. FrontierTimeline: trim the Unigram/SentencePiece entry to one sentence on what Unigram is; in
   the o200k/BLT entry cut "matches Llama 3 at equal training compute".
8. ByteVsSubword: replace the three bare numbers (characters, tokens, bytes) with proportional
   horizontal bars; cut the MEGABYTE/BLT/H-Net sentence that duplicates the timeline.

## Lane D — §8 (files: RequestLedger, CostReference, StructuredTax, CachingSimulator, CostCalculator, new figure components, cost.ts only if needed)

1. Figure: where a request's money goes. Under RequestLedger's token bar, a second bar sized by
   dollars (tokens × rate, input vs output) so reserved output shows its real cost share.
   Replaces the line of prose that explains it and the CostCalculator takeaway's restatement.
2. Figure: caching over a conversation — cumulative cost vs request number, cached vs uncached,
   from `cacheEstimate` in `src/lib/cost.ts`; break-even marked. Replaces the explanatory paragraph
   in CachingSimulator.
3. Figure component `PriceSpread.svelte`: dot/bar chart of input and output $/M per model on a log
   axis, grouped by provider, from `PRICE_SNAPSHOT`/live overlay (`src/lib/data/pricing.ts`,
   `livePrices.svelte.ts`). The parent will place it under the §8 lede in App.svelte.
4. RequestLedger "Some of the tokens come from the provider…" (286/497/406/589): one sentence
   (a few hundred tokens when tools are present, a few per message for role markers); keep exact
   figures in the code and as a row title. "Beyond text" cartouche: one sentence.
5. CostReference: cut both tables to what changes a decision (caching: provider / reads / writes /
   minimum prefix; counting: one sentence per provider). Put the rest in `<details>` or cut.
   RequestLedger.test.ts checks "each fact stated once in §8" — keep that guarantee.
6. StructuredTax: "Compacting cuts this payload from 34 tokens to 20, 41% fewer." Cut the rest.
7. CachingSimulator: plain wording for the model description and the eligibility line.
8. CostCalculator: merge the estimate note and the disclaimer/freshness/sources into one caption;
   cut or shrink the Batch-API aside in the takeaway.

## Parent (§6, EmbeddingCloud + new figures; App.svelte; ledger)

- Specimen picker right above the map; cut the centroid-percentile paragraph.
- "How this map was drawn" figure: the selected token's real 768 numbers → 50 (PCA) → 2 (UMAP)
  → its dot; flat-chart analogy (keeps neighbourhoods, distorts distances).
- Centroid chart: distribution of all 50,257 distances to the centroid with the seven specimens
  marked; one or two sentences.
