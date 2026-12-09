# Pass 11, re-grade 6 (independent)

Commit 151769a, branch pass-10. Graded 2026-12-08 from the rendered page
(Pages build into `<tmp>/regrade6-dist`, Playwright/Chromium, all
four disclosures opened; presets, one-token and empty inputs tried in §1, §2,
§4, §5, §7, §8, §9; all seven specimen cards and all nine timeline entries
read). No earlier re-grade, `editor-in-chief.md`, `voice-second-read.md` or
pass-10 review was read.

## Verdict

The essay reads as one writer who measured things and reports them. Ledes
carry a number and a claim, section endings hand off to the next section with
a reason, and no passage reaches the three-tell cluster threshold. Most parts
are A as they stand. Six passages keep their part at A-: each has a specific
sentence where a careful reader stops to recount or re-parse. None is a factual
error; every number I recomputed agrees with the widgets. **No P1. 6 P2, 8 P3.**
Fix the six P2 sentences and the whole essay is A.

## Grade table

| Part | Grade | What holds it below A |
|---|---|---|
| Masthead, subtitle, byline | A | |
| §1 body | A | |
| §1 widget labels and hints | A | |
| §2 body | A- | P2-1: four colon-pivot sentences in a row, list repeated from §1, flat rhythm |
| §2 readouts | A | (P3-5: the flag preset reads "2 characters") |
| §3 body, figure caption | A | |
| §3 side expedition, marker table | A | |
| §4 body and "How numbers are cut" | A | (P3-6: one citation carries "v1") |
| §4 readouts | A | (P3-1: screen-reader line "1 tokens") |
| §5 body: opening, "How both work", Difference 1 | A | |
| §5 body: Difference 2 | A- | P2-2: the `~\n//` paragraph ends on an elliptical sum |
| §5 side expedition (regex) | A | |
| §5 "The limit", table and notes | A | |
| §6 body: lede, mechanism, closing | A | |
| §6 body: measurement paragraph | A- | P2-3: "each have from 28.6% to 49.9%"; "each with a failure" overstates one card |
| §6 specimen cards, captions, readouts | A | (P3-7: "GPT-2 token N" against house "ID N") |
| §7 body, caption, NFC paragraph | A | |
| §7 readouts | A | (P3-3: "only about 94%") |
| §8 lede, table notes, ledger, caching prose | A | |
| §8 formatting-tax note | A- | P2-4: "so 6 of the 14" |
| §8 freshness note | A- | P2-5: "17 of 17 models matched" beside "is not refreshed" |
| §8 reference panel (both tables) | A | |
| §9 body | A- | P2-6: the two "reasons" count as three |
| §9 timeline (9 entries) | A | |
| §10 field guide | A | |
| Credits and colophon | A | |
| README | A | |
| index.html title and meta | A | |

## P1

None.

## P2 (a careful reader stumbles; one passage each)

**P2-1. §2 opening, `src/App.svelte:107` and `src/lib/WhatIsAToken.svelte:62-64`.**
"Each token is one entry in a tokenizer’s vocabulary: a whole word, a piece of
a word, a single character or a fragment of one. Any text has three sizes: its
characters, the UTF-8 bytes a computer stores it as, and its tokens, the count
you are billed for. For common English the token count is the smallest of the
three: the word “the” is … The default text below runs the other way: 8
characters, 9 tokens."
Four consecutive sentences are built "statement: list". The first list repeats
§1's lede ("whole words, pieces of words, single characters") 400 words later.
The section has no sentence under 8 words and a sentence-length CV of 0.34, the
only section under 0.40. A reader skims it. Replacement (facts identical):
> Each token is one entry in a tokenizer’s vocabulary, and an entry can be
> smaller than a character. Any text has three sizes: its characters, the UTF-8
> bytes a computer stores it as, and its tokens. You are billed for the tokens.
>
> In common English the tokens are the fewest of the three. The word “the” is 3
> characters, 3 bytes and a single token. The default text below runs the other
> way: 8 characters, 9 tokens.

**P2-2. §5 Difference 2, `src/lib/TokenizerInternals.svelte:139-141`.**
"In cl100k only the line break joins the tilde. Either way the whole costs two
tokens and the pieces, counted apart, three."
"Either way" has to be read as "in either tokenizer", "the whole" and "the
pieces" are never named, and the o200k total (tilde plus ID 3914) is left for
the reader to add. This is the densest paragraph in the essay and its payoff
sentence is its vaguest. Replacement (recomputed: o200k `[93, 3914]`, cl100k
`[89241, 322]`; apart 1 + 2 in both):
> In cl100k only the line break joins the tilde. In both tokenizers `~\n//`
> costs two tokens, while `~` and `\n//` counted separately cost three.

**P2-3. §6 measurement paragraph, `src/lib/EmbeddingCloud.svelte:271-274` and `:280-281`.**
(a) "␣SolidGoldMagikarp, ␣petertodd, ␣TheNitromeFan and ␣davidjl each have from
28.6% to 49.9% of all tokens closer to the centroid than they are, and
rawdownloadcloneembedreportprint is farther out than 99.9% of them."
"each have from … to" attaches a range to "each"; "them" can be read as the four
tokens just named. Replacement (card values 28.6, 35.5, 41.7, 49.9):
> For ␣SolidGoldMagikarp, 28.6% of all tokens are closer to the centroid than it
> is; for ␣petertodd, ␣TheNitromeFan and ␣davidjl the share climbs to 49.9%.
> rawdownloadcloneembedreportprint is farther out than 99.9% of all tokens.

(b) "It misses the other five, each with a failure recorded on the cards
above." Two sentences earlier the paragraph says one of the five "is probably
not undertrained at all", and its card (`src/lib/data/glitchTokens.ts:87`) says
"Better known for its appearance than its behavior: GPT-3 mostly repeated it
back". A hostile reader will say the count of misses is padded with a token the
essay itself doubts. Direction (author to confirm the count wanted; I have not
changed a fact): "It misses the other five, four of them with a clear failure
recorded on the cards above."

**P2-4. §8 formatting-tax note, `src/lib/StructuredTax.svelte:102`.**
"Stripping the indentation alone brings it to 28, so 6 of the 14; removing the
line breaks and the spaces after colons and commas then saves the other 8."
"so 6 of the 14" has no verb and "the 14" has not been stated (the reader must
subtract 20 from 34). Replacement (recomputed 34 / 28 / 20 / tabs 36):
> Stripping the indentation alone brings it to 28 and accounts for 6 of the 14
> tokens saved; removing the line breaks and the spaces after colons and commas
> saves the other 8.

**P2-5. §8 freshness note, `src/lib/data/livePricing.ts:96-98`.**
"Rates refreshed just now from the community-maintained LiteLLM cost map (17 of
17 models matched). … Offline, the page falls back to rates verified … on
2026-12-08. Gemini 3.8 Flash is not refreshed."
The table has 17 rows, so the note says all 17 matched and then that one was
not refreshed. The exception also arrives after the offline sentence, three
sentences from the claim it qualifies. Direction: make the count say what was
refreshed, or say that "matched" and "refreshed" differ, and move the exception
up. Shape (the author must set the wording from `livePrices.svelte.ts`; I did
not verify what `matched` counts):
> Rates refreshed just now from the community-maintained LiteLLM cost map, which
> lists all 17 models. Gemini 3.8 Flash keeps its verified rate: its row already
> shows a dated price change, which a live rate could undo or bring in early.
> The request ledger and the caching estimate below use the refreshed rates
> too. …

**P2-6. §9 closing paragraph, `src/lib/ByteVsSubword.svelte:99-102`.**
"That multiplier is one reason frontier models still tokenize, and the
byte-level architectures that avoid its cost are only a few years old. The
other reason is everything built around the models."
The "and" clause reads as a second reason, so "The other reason" arrives as a
third. Replacement:
> That multiplier is one reason frontier models still tokenize; the byte-level
> architectures that avoid its cost are only a few years old. The other reason
> is everything built around the models. Prices, context limits and prompt
> caches are all counted in tokens.

## P3 (polish; none changes a grade)

1. `src/lib/TokenizerComparison.svelte:95`: live-region text for a one-token input reads "GPT-2 1, GPT-4 1, GPT-4o 1, Llama 3 1 tokens". Line 83 already has a pluralizing helper.
2. `src/lib/ByteVsSubword.svelte:86`: with the box empty the readout says "Type some text to compare its bytes with its tokens." and the next paragraph still opens "That multiplier", which now points at nothing.
3. `src/lib/MultilingualTax.svelte:211`: "would hold only about 94% as much Chinese (Simplified) text". "only" is wrong at 94%; drop it above roughly 90%, or drop it everywhere.
4. Same readout, Hindi: the sentence above shows "1.6 times" and this one "61%" (1/1.6 is 62.5%; the page divides by the unrounded 54/33). Correct, but a reader with a calculator will doubt it.
5. `src/lib/WhatIsAToken.svelte:15`: the 🇺🇦 preset reports "2 characters" for one visible flag. The body never says "characters" means Unicode code points. One clause in the §2 note would do.
6. `src/lib/NumberTokens.svelte:110`: "arXiv:2310.02989v1" is the only citation with a version suffix.
7. `src/lib/GlitchTokens.svelte:53`: card headings say "GPT-2 token 43453"; the readout under the cloud and the rest of the essay say "ID 43453".
8. `src/lib/StructuredTax.svelte:93`: with the JSON box emptied the readout says "0 tokens (o200k)" and "−34 tokens (100% fewer)".

## Prose numbers against the widgets on load (recomputed with the repo's tokenizers)

| Claim | Recomputed | OK |
|---|---|---|
| §1: question is ten GPT-4 tokens; ␣strawberry is ID 73700 | cl100k 10 tokens, `[…, 73700, 30]` (curly and straight apostrophe both 10) | yes |
| §1: quoted → str, aw, berry; comma fuses onto str; spelled out, one per letter | `"`,str,aw,berry,`"`; `,str`,aw,berry; 10 letter tokens | yes |
| §2: default is 8 characters, 9 tokens, $45 per million sends | o200k 9 tokens; 🍓 two fragments, 𠜎 four | yes |
| §3: 351 → 185 tokens, 38 → 95 pieces, 57 merges, 47% shorter | widget 351/38 at step 0, 185/95 at step 57; 1 − 185/351 = 47.3% | yes |
| §4: GPT-2 2.3 times GPT-4o on default; "almost twice" on Python | 52 vs 23; 36 vs 20 (1.8) | yes |
| §4: 1234567 → 123\|456\|7 | cl100k `123`, `456`, `7` | yes |
| §5: Спасибо 1 / 6; 約 1 / 2; 🙏 1, ␣🙏 2 fragments; IDs 198, 393, 3914 | all as stated; ␣davidjl is cl100k ID 99944 | yes |
| §5: 1.64 and 6.73 tokens/word, "about 4 times" parameters | table 1.64 / 6.73; 1.64 B / 412 M = 3.98 | yes |
| §6: 28.6% to 49.9%; rank 51; 99.9% | cards 28.6, 35.5, 41.7, 49.9; rank 51; rank 50,214 | yes |
| §7: 31 of 39 at 1.2 to 1.9; Khmer 3.5; Amharic 6.2; Hindi 1.6 / 5.5 / 9.0 | buttons: 3 at 1.1, 31 at 1.2 to 1.9, 3 at 2.2 to 2.3, then 3.5 and 6.2; readouts 1.6 / 5.5 / 9.0 | yes |
| §8: 80 times input spread; output 3 to 8.3 times input | $8 vs $0.10 per 1M; ratios 3.0 to 8.33 from the table | yes (as displayed; rates not re-verified) |
| §8: JSON 34 → 20 (41%), 28 without indentation, 36 with tabs | 34 / 20 / 28 / 36 | yes |
| §10: about 5, 3.5 and half a character per token | 170/33 = 5.2; 189/54 = 3.5; 103/206 = 0.5 | yes |

## Contradictions, repetition, transitions

- Contradictions: only P2-5 (17 of 17 matched, one not refreshed) and the soft one in P2-3(b).
- Repetition across sections: the kinds-of-token list in §1 and §2 (P2-1). "Khmer 3.5 times and Amharic 6.2" appears in §7's lede and rule 6, and Amharic 6.2 again in §8's lede; "80 times" in §8's lede and rule 3; the hatched-chip gloss in §2, §4 and §5. These sit next to a widget or in the summary section and read as deliberate. No change asked.
- Transitions: §1 to the rest ("If you came only for the bill…"), §3→§5 ("returns to that trade at full size"), §5→§6 ("§6 shows what such a token can do"), §6→§7 ("The same rule decides how many tokens your own text costs") and §7→§8 ("Between models, the price of a token varies far more") each carry a reason, not a signpost. §9→§10 has no bridge; the field guide's one-line intro is enough.

## Rhythm per section (script over rendered body paragraphs of 90+ characters)

| Section | Sentences | Mean words | CV | Under 8 words | Over 30 words | In 15 to 25 band |
|---|---|---|---|---|---|---|
| §1 | 26 | 13.4 | 0.59 | 6 | 1 | 15% |
| §2 | 10 | 20.9 | **0.34** | **0** | 1 | **60%** |
| §3 | 25 | 15.8 | 0.48 | 3 | 2 | 36% |
| §4 | 14 | 19.6 | 0.47 | 2 | 3 | 36% |
| §5 | 46 | 19.3 | 0.49 | 3 | 6 | 39% |
| §6 | 43 | 14.2 | 0.62 | 12 | 2 | 30% |
| §7 | 22 | 19.5 | 0.40 | 2 | 2 | 50% |
| §8 | 63 | 15.4 | 0.52 | 8 | 5 | 32% |
| §9 body | 4 | 14.0 | (too few) | 1 | 0 | |
| §9 default timeline entry and readouts | 9 | 16.2 | 0.40 | 0 | 0 | 44% |
| §10 | 28 | 14.8 | 0.70 | 9 | 1 | 43% |
| Credits | 31 | 19.5 | 0.62 | 5 | 6 | 45% |

Only §2 is flat (P2-1). §7 sits on the 0.40 line but its body paragraph opens
with two short sentences and reads fine.

## Tell scan (checklist only)

No em or en dashes, no word-list tells, no -ing tails, no closing-wisdom
paragraph, no bold-label lists in body prose (the specimen cards' "Where it
came from." / "What it did." are a catalog format). One real contrast per
section at most ("The strawberry is a curiosity; the count is what you pay
for."). No section reaches two cluster hits.

## Not checked this pass

- Citations were not fetched and the claims ledger was not read or updated: this was a prose grade with write access to this file only.
- Prices, model names and retirement dates in §8 were read as displayed (the page had just refreshed from LiteLLM, "17 of 17"); none was re-verified against a provider page.
- Vietnamese 112 / 50 (§7) and the fertility figures were taken from the widgets, not recomputed independently.
- Dark mode, mobile layout, hover tooltips and image alt text were not graded. `npx vitest run`: 458 passed.
