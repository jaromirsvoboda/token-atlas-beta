# Pass 11, re-grade 5 (independent)

Date: 2026-12-08. Branch `pass-10`. Read from a build of commit 3220dad
(`VITE_BASE=/token-atlas/ npx vite build --outDir <tmp>/regrade5-dist`),
served on port 4192 and extracted with Playwright: all ten sections, both side
expeditions, the "two patterns" disclosure, the credits disclosure, all seven
specimen cards, all nine timeline entries, every preset and select option, and
one-token and empty inputs in each text box. Graded fresh; no earlier re-grade,
`editor-in-chief.md`, `voice-second-read.md` or pass-10 review was opened.

While this review ran, commit e2277d0 landed on the branch and changed one
sentence of the §8 freshness note. Both wordings are assessed under P2-5.

## Verdict

The essay reads as one writer who measured things. The sections that report the
page's own measurements (§6 centroid test, §7 passage counts, §8 formatting
tax, §4 number grouping) are the strongest and would print as they stand. No
P1 remains: nothing is wrong enough to embarrass the page in public. Five P2
items keep four parts at A-. They are all local: a lede in §3 that says BPE
starts "from single characters" one section after §2 said the real tokenizers
start from bytes; one loose definition in §3; the "Difference 2" paragraph in
§5, the only paragraph in the essay a reader is likely to skim; a broken
sentence in the §9 readout when the box is empty; and two cryptic clauses in
the §8 rates note. Every prose number I recomputed matches the widgets.

## Grade table

| Part | Grade | Why not A |
|---|---|---|
| Masthead, subtitle, byline | A | |
| §1 body and both boxes | A | (P3-1 optional) |
| §2 lede and body | A- | "So any text has three sizes" (P3-2); drop cap reads "Atoken" (P3-3) |
| §3 lede, plate caption | A- | "starts from single characters" against §2 (P2-1) |
| §3 body under the animation | A- | "how many of them" (P2-2) |
| §3 side expedition (three recipes, marker table) | A | |
| §4 body, numbers subsection | A | |
| §5 lede, "How both work", Difference 1 | A | (P3-4) |
| §5 Difference 2 | B+ | dense, ambiguous subject, three ideas in one block (P2-3) |
| §5 side expedition (regex) | A | |
| §5 "The limit" and table notes | A- | "one more score per token" (P3-5) |
| §6 body, plate caption, closing | A | (P3-6) |
| §6 specimen cards | A- | petertodd and RandomRedditor sentences, source label (P3-7, P3-8, P3-9) |
| §6 cloud readout and neighbor list | A- | three notations for a token ID (P3-10) |
| §7 body, plate caption, NFC paragraph | A | (P3-11, P3-12) |
| §8 lede, ledger, formatting tax, caching | A | |
| §8 table notes and rates note | A- | cache-ratio clause and dated-rates sentence (P2-5); double colon (P3-13) |
| §8 reference panel | A | |
| §9 body | A- | second paragraph repeats the 2021 card (P3-14) |
| §9 timeline cards | A | |
| §9 bytes readout | B+ | empty box leaves "This text has … as many" (P2-4) |
| §10 field guide | A | (P3-15, P3-16) |
| Other widget sentences and readouts | A | |
| Credits and colophon | A | |
| README | A | |
| index.html meta | A | |

## P1

None.

## P2

**P2-1. §3 lede says BPE starts from characters; §2 said bytes.**
`src/App.svelte:118-121`: "Byte-pair encoding (BPE), the method behind the GPT
and Llama 3 tokenizers on this page, learns one from text. It starts from single
characters and keeps fusing…" The paragraph before it (§2) ends on "all start
from the 256 possible byte values", and §3's own third paragraph corrects the
lede ("This toy trains on characters… The four tokenizers… start from bytes").
A reader who took §2 in doubts the lede for two paragraphs. Replacement:
"It starts from the smallest pieces of the text (single characters in the
demonstration below, bytes in the real tokenizers) and keeps fusing the most
frequent adjacent pair into a new token."

**P2-2. §3 defines the token count as a count of distinct pieces.**
`src/lib/BpeAnimation.svelte:95-96`: "The vocabulary is the set of distinct
pieces, and the token count is how many of them the text is cut into." "Them"
points at the distinct pieces, so the sentence says the token count cannot
exceed the vocabulary; the next sentence gives 351 tokens from 38 pieces.
Replacement: "The vocabulary is the set of distinct pieces; the token count is
the number of pieces the text is cut into."

**P2-3. §5 "Difference 2" is the one paragraph a reader skims.**
`src/lib/TokenizerInternals.svelte:124-137`. Twelve sentences carry three ideas
(letters, context-dependent punctuation, what the box cannot show). "A combining
mark stays in its word's chunk; cl100k splits the word at the mark" does not
say which tokenizer the first clause is about. "o200k also… o200k also…"
repeats. "[198, 393]" is the only bracketed ID pair on the page (house form is
"ID N"). Replacement, facts unchanged, as three paragraphs:

> The regexes differ less. Both cap digit runs at three, which is where §4's
> `123|456|7` comes from. They part ways on letters. o200k splits a run of
> letters where the case or the Unicode letter category changes, so CamelCase
> becomes Camel and Case, and it keeps a combining mark in its word's chunk,
> where cl100k splits the word at the mark.
>
> o200k also lets a punctuation chunk run on into line breaks and slashes, so
> the count for a string can depend on what comes before it. On its own,
> `\n//` is two chunks and two tokens (IDs 198 and 393). After `~` it joins the
> tilde's chunk and becomes the single token ID 3914, which encoding `\n//`
> alone never produces. Counting a prompt piece by piece can get the total
> wrong.
>
> The box above changes vocabulary, merges and regex at once and cannot
> separate them. The byte fragments in non-Latin scripts are still the
> vocabulary's doing, because the regex only decides where each chunk ends.

**P2-4. §9 readout breaks on an empty box.**
`src/lib/ByteVsSubword.svelte:84-90`. With the text cleared, the page shows
"This text has … as many UTF-8 bytes as o200k tokens. A plain byte-level
transformer would pay for every one of those extra positions." The "…" is the
loading placeholder, and it never resolves for empty input. Every other box
handles this state (§4: "Type some text to compare how the four tokenizers
split it."). Direction: when the box is empty, replace the first two sentences
with "Type some text to compare its bytes with its tokens." and keep the
MEGABYTE sentence.

**P2-5. §8 rates note has two clauses a reader cannot parse.**
`src/lib/data/livePricing.ts:95-97`.
(a) "…and cache rates keep their verified ratio to the input rate." Replacement:
"The request ledger and the caching estimate below use them too. Each cache
rate is the refreshed input rate multiplied by the ratio we verified."
(b) At 3220dad: "Gemini 3.8 Flash keeps its published rates, which change on a
set date." At e2277d0: "Gemini 3.8 Flash keeps its published dated rates." The
newer wording is harder: "published dated rates" is not a phrase a reader has
met. Neither says that this row is exempt from the refresh. Replacement:
"Gemini 3.8 Flash is not refreshed. Its row keeps the published rates, because
a dated change is already listed there." (Confirm the reason against
`livePrices.svelte.ts`; I took it from the comment at `livePricing.ts:86`.)

## P3

1. §1, `src/lib/SpellItOut.svelte:128`: "Why is less settled." A reader can
   start it as a question. Optional: "Why they do is less settled."
2. §2, `src/App.svelte:108`: "So any text has three sizes." The definition of a
   token does not imply the three sizes. Replacement for the two sentences:
   "Any text has three sizes: its characters, the UTF-8 bytes a computer stores
   it as, and its tokens, the count you are billed for."
3. §2, presentation: the drop cap on "A token" renders as "Atoken" (the cap has
   4 px of right padding, less than a word space). Widen the gap, or let the
   paragraph start on a longer word.
4. §5, `src/lib/TokenizerInternals.svelte:118`: "the default's ␣🙏" → "the ␣🙏
   in the default text".
5. §5, `src/lib/VocabTradeoff.svelte:79`: "and needs one more score per token in
   its output layer" → "and its output layer must compute a score for every
   token".
6. §6, `src/lib/EmbeddingCloud.svelte:272`: "between 29% and 50%"; the
   SolidGoldMagikarp readout below says 28.6%. Write "from 28.6% to 49.9%" or
   "roughly 29% to 50%".
7. §6 petertodd card, `src/lib/data/glitchTokens.ts:56`: "Its poems about it
   included some cryptocurrency-themed verse." Two "it"s with different
   referents. Replacement: "Some of the poems that model wrote about the token
   were cryptocurrency-themed." (Confirm "that model" is davinci-instruct-beta.)
8. §6 RandomRedditor card, `glitchTokens.ts:109`: "…that made ChatGPT stall or
   hallucinate or drew bizarre completions from GPT-3" → "…strings that made
   ChatGPT stall or hallucinate, or that drew bizarre completions from GPT-3".
9. §6 davidjl card, `src/lib/GlitchTokens.svelte:72`: "Documented in Hacker
   News discussion" → "Documented in a Hacker News discussion".
10. §6 widget, `src/lib/EmbeddingCloud.svelte:321,335` and the card title: one
    token is "GPT-2 token 43453", "(ID 43453)" and "#36174" within one screen.
    Use "ID N" in the neighbor list.
11. §7 rhythm: sentence-length CV 0.36, 52% of sentences 15 to 25 words (script
    below). It reads evenly but not mechanically; the two short sentences ("One
    passage is a small sample. Larger studies point the same way.") do the
    work. No change required.
12. §7 data, `src/lib/data/udhr.json:131`: the Hungarian passage begins
    "Minden. emberi lény", with a stray full stop a Hungarian reader will see.
    Check whether the Unicode UDHR source has it; if so, decide whether to keep
    source fidelity. Also, the Hindi readout shows "1.6 times" beside "about
    61%" (1/1.6 is 62.5%; 33/54 is 61.1%). Correct, but the pair looks off by
    one. Optional: show 1.64.
13. §8 note, `src/lib/data/pricing.ts:104`: "Claude Sonnet 4.6: Kept for
    comparison: the last Claude generation…" Two colons. → "Kept for comparison
    as the last Claude generation on the previous tokenizer."
14. §9, `src/lib/FrontierTimeline.svelte:97-99`: "The tokenizer-free entries
    start in 2021 with the first pretrained models, six years after the 2015
    byte model named above." The 2021 card opens "Six years after Gillick et
    al." The body sentence answers a reviewer, not a reader. Cut it; keep "Nine
    milestones from 1994 to 2025; select a year to read one."
15. §10, `src/lib/FieldGuide.svelte:28`: "The essay does not measure quality."
    Everywhere else it is "this page". → "This page does not measure quality".
16. §10, `src/lib/FieldGuide.svelte:18`: "o200k, an open lookup table that
    gpt-tokenizer or tiktoken can run in CI". A library does not run a table.
    → "o200k, an open lookup table; gpt-tokenizer or tiktoken can count with
    it in CI."
17. §4 preset, `src/lib/TokenizerComparison.svelte:22`: the Strawberry preset
    uses a straight apostrophe (R's); §1's default uses a curly one (R’s). Both
    are 10 tokens on GPT-4. Align them.

## Prose numbers against widgets and tokenizers

All match. Recomputed with `src/lib/tokenize.ts`:

- §1: the question is 10 cl100k tokens; ` strawberry` is ID 73700;
  `"strawberry"` → `"|str|aw|berry|"`; `,strawberry` → `,str|aw|berry`; the
  spaced spelling is 10 tokens.
- §2: `café 🍓 𠜎` is 8 characters, 15 bytes, 9 o200k tokens; 🍓 is two
  fragments, 𠜎 four; 🙏 is one token.
- §4: 52 / 29 / 23 / 27 on load; 52/23 = 2.3; Python preset 36 against 20
  (1.8); `1234567` → GPT-2 `123|45|67`; with commas 5 tokens on the other three.
- §5: Спасибо 1 o200k, 6 cl100k; 約 1 and 2; ` 🙏` two o200k fragments; `\n//`
  = [198, 393]; after `~` the token is 3914; 2 × 200,019 × 4,096 = 1.64 B.
- §6: readout ranks 14,357 / 17,841 / 20,964 / 25,073 (28.6% to 49.9%), 51 and
  50,214, as the body says.
- §7: 31 languages fall in 1.2 to 1.9; Khmer 3.5, Amharic 6.2; Hindi 54 tokens,
  1.6 / 5.5 / 9.0; 33/54 = 61%.
- §8: $8.00 against $0.10 per 1M input = 80; output/input ratios run 3 (GPT-3.5
  Turbo) to 8.3 (Gemini 3.5 Flash-Lite); JSON 34 → 20 (41%), 28 with newlines
  kept and indent removed (so 6 of 14), 36 with tabs.
- §10: 170/33 = 5.2, 189/54 = 3.5, 103/206 = 0.5 characters per token.
- §3 expedition: lowering and wonderland agree across all three; unbelievable
  is 4 / 7 / 7 tokens with three different splits.

## Contradictions, repetition, transitions

- Contradiction: only P2-1.
- Repetition across sections: Amharic 6.2 appears in §7, §8 and §10; the 80
  times spread in §8 and §10; the 30% Claude figure in the §8 panel and §10.
  All sit in the field guide by design and none reads as padding. "Six years
  after" in §9 body and card is the one accidental repeat (P3-14).
- Transitions: every section opens on the previous one's result (§5 "The
  counts in §4 differ even between…", §7 from §6's closing paragraph, §8 from
  Amharic). The §6 closing paragraph is the best in the essay. §8 into §9 has
  no bridge because §8 ends on reference tables; the question heading carries
  it.

## Rhythm (sentences of body prose, words per sentence)

| Section | Sentences | Mean | CV | Under 8 words | Over 30 |
|---|---|---|---|---|---|
| §1 | 26 | 13.8 | 0.55 | 4 | 1 |
| §2 | 11 | 19.5 | 0.41 | 1 | 1 |
| §3 | 25 | 15.2 | 0.45 | 3 | 1 |
| §4 | 15 | 19.2 | 0.47 | 2 | 3 |
| §5 | 44 | 19.1 | 0.48 | 4 | 5 |
| §6 | 30 | 14.5 | 0.55 | 7 | 1 |
| §7 | 21 | 19.0 | 0.36 | 2 | 1 |
| §8 | 64 | 15.3 | 0.50 | 7 | 4 |
| §9 | 15 | 15.6 | 0.37 | 1 | 0 |

§7 and §9 are the flattest; neither reads as generated. The §10 rule bodies
were not measured (the script drops lines that end in a section tag).

## Not checked

Citations were not fetched and pricing was not re-verified (out of scope for a
prose grade). The claims ledger was not read or updated. `npm test` was not
run. Dark mode, narrow viewports and failure states (tokenizer load failure,
offline pricing) were not read.
