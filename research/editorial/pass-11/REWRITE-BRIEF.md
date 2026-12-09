# Pass 11, wave 1: prose rewrite brief (decisions by the parent, 2026-12-08)

The owner read the reviews and is not satisfied with prose that passes a tell-scanner but reads
like a committee. The goal of wave 1 is **A-grade prose in every section**, judged by a demanding
human editor who knows the owner's AI-tells catalogue. Every section will be re-graded by an
independent reviewer after the merge; anything below A- goes round again.

## Read first (all in `research/editorial/pass-11/`)

- `voice-second-read.md`: grades, the seven systemic habits, full rewrites of the opening, §6 and
  §8, and **the 15-rule style sheet (§4 of that file). The style sheet is binding.**
- `ai-tells.md`: line-level hits with replacements, and five whole-passage rewrites.
- `editor-in-chief.md`: structure, cuts, widget payoffs, P1-P3.
- `fresh-reader.md`: where readers get lost; definitions to add.
- `facts.md` and `pricing.md`: **content authority.** Where a rewrite conflicts with a fact or a
  price, the facts/pricing report wins. Never introduce a fact, number or source not already in
  the page or in those reports.
- Owner's rules: `the owner's writing rules (writing.md)`; catalogue digest
  `<scratch>/ai-tells-digest.md` (TEXT section).

The reviewers' rewrites are strong drafts, not final copy. Where two reviewers rewrote the same
passage, write the version that best meets the style sheet; you may combine them or do better.
Read your sections aloud in your head: one writer, one point of view, varied rhythm, findings
stated, caveats attached to the claim they qualify, no paragraph ending on an aphorism.

## Decisions that bind every lane

1. **One statement per fact.** Canonical homes (other sections point back in a clause, at most):
   - bytes underneath / no unknown token: §2 (`WhatIsAToken`)
   - pre-tokenizer chunks; merges never cross a chunk: §5 (`TokenizerInternals`)
   - Claude 4.7+ tokenizer ~30% more tokens; Google's offline Gemma counter; exact count
     endpoints: §8 (`RequestLedger` "How to count exactly"), once each. Field Guide may name them
     in one clause.
   - "tokens are the unit of the bill": the lede, once.
2. **Endings.** Delete the essay's closing line ("The map is not the territory … Read the map.");
   the last Field Guide rule ends the essay. "narrows the gap, but …" survives only in §7.
3. **Headings in sentence case**, all ten section titles (lane D only; `App.svelte` `<h2>` lines and
   `AtlasNav.svelte`, plus its test). Other lanes must not touch `<h2>` lines.
4. **Vietnamese** is not a high-multiplier language: the data was non-NFC (verified by the parent:
   NFC gives 50 o200k tokens, 1.52x English). Lane C fixes the data; every lane removes Vietnamese
   from any "3 to 6 times" list in its files and uses the facts report's replacement (Khmer,
   Amharic).
5. **§6 states its result** (verified by the parent from `public/cloud/norms.f32.bin`):
   externalToEVA is rank 1 of 50,257 by distance to the centroid; RandomRedditor rank 51 (closest
   0.1%); SolidGoldMagikarp 28.6th percentile, petertodd 35.5th, TheNitromeFan 41.7th, davidjl
   49.9th; rawdownloadcloneembedreportprint 99.9th (farther than almost every token). So the
   "glitch tokens crowd the centroid" claim holds for 2 of 7 specimens on GPT-2 small.
6. **Money earlier:** §2's widget gains a price readout computed from `MODEL_PRICES` for id
   `gpt-5.5` (o200k is its published tokenizer, so the count is exact), per editor-in-chief P2-3.
   Read the rate from the data; never hardcode a price in prose.
7. **Pricing lineup refresh** (owner decision): the 17-row proposal in `pricing.md`, dated price
   changes compared with today's date in code (a past "rises to X" becomes the current price),
   `PRICING_VERIFIED = '2026-12-08'`, LiteLLM aliases for the new Gemini ids, GPT-3.5 note in the
   past tense. Add OpenAI's exact count endpoint (facts F3) and the cache-lifetime correction (F4).
8. **Publication date** in the masthead: "December 2026".
9. **Narrator** per style rule 7: "we" for what the authors measured; "this page" for the UI.
10. **Keep the atlas conceit** in headings, plates, captions, "Side expedition" labels. Body prose
    stays literal unless a figure carries a fact.
11. **No em-dashes** (an invariant test enforces it). Do not let colons or semicolons take over
    the em-dash's job as a pattern.

## Lanes (disjoint files; `src/App.svelte` is shared: edit only your sections' intro paragraphs)

| Lane | Sections | Files it owns |
|---|---|---|
| A | masthead, lede, §1-§3 | `App.svelte` lines before §4 (not `<h2>`), `StrawberryHook`, `SpellItOut`, `WhatIsAToken`, `TokenizedText`, `BpeAnimation`, `FourAlgorithms`, `miniTokenizers.ts` strings |
| B | §4-§6 | `App.svelte` §4-§6 intros, `TokenizerComparison`, `NumberTokens`, `TokenizerInternals`, `RegexPlayground`, `VocabTradeoff`, `GlitchTokens`, `EmbeddingCloud`, `data/glitchTokens.ts` |
| C | §7-§8 + data | `App.svelte` §7-§8 intros, `MultilingualTax`, `scripts/genUdhr.ts`, `data/udhr.*`, `CostCalculator`, `RequestLedger`, `StructuredTax`, `CachingSimulator`, `data/pricing.ts`, `data/livePricing.ts`, `cost.ts`, their tests |
| D | §9-§10, chrome, front door | `App.svelte` `<h2>` lines and §9-§10 intros, `AtlasNav`, `FrontierTimeline`, `ByteVsSubword`, `FieldGuide`, `Credits`, `data/credits.ts`, `index.html` meta, `README.md` |

Shared components (`TokenChips`, `TokenInspector`, `Plate`, `app.css`) are not in wave 1: the
a11y, design and technical fixes land in wave 2 on the merged result.

## How to work

- You are in a git worktree. Before running anything: `ln -s node_modules node_modules`.
- Tests assert some strings; update those tests in your lane when the text changes on purpose
  (never weaken an invariant test). Run `npm run check` and only your components' tests
  (`npx vitest run src/lib/X.test.ts ...`) plus `src/lib/editorial-invariants.test.ts` and
  `src/App.test.ts`. Do not run the full suite (other lanes share the machine).
- Do not commit, stage, or touch files outside your lane.
- Report: a list of every passage changed (file:line, one line on why), every fact-bearing line
  you changed (for the claims ledger, with the source), anything you chose not to apply and why,
  and test/check output (bounded).
