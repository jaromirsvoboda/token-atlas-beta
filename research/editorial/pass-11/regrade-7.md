# Pass 11, re-grade 7 (targeted, after 4c09dcc)

Date: 2026-12-08. Branch `pass-10` at `4c09dcc`. Independent grade: no earlier
re-grade or review in `pass-10/` or `pass-11/` was read. Read first:
`writing.md` in full; `ai-tells-digest.md` by its heading list plus the entries
on -ing tails, nominalization, dash suppression, staccato and the 2026 word
list (not the whole 70 KB file).

Method: built with `VITE_BASE=/token-atlas/ npx vite build`, served with
`vite preview` on port 4195, extracted each section's `innerText` with
Playwright after scrolling it into view, and read the six parts in the context
of their whole sections. Numbers were checked against the widgets on load and,
where the repo ships the tokenizer, by running `src/lib/tokenize.ts`.

## Grades

| # | Part | Grade |
|---|------|-------|
| 1 | §2 body (lede and opening paragraph) | A |
| 2 | §5 "Difference 2" | A |
| 3 | §6 measurement paragraph | A |
| 4 | §8 formatting-tax note | A- |
| 5 | §8 freshness note | A- |
| 6 | §9 body and bytes readout | A- |

Other touched sentences (§4 live region, §7 readout, card heading
"GPT-2 ID N", §2 code-point sentence, §9 failure line): no slips.

No P1. One P2 (part 4). The rest is P3.

## Numbers checked (all match)

- §2: `café 🍓 𠜎` is 8 characters, 15 bytes, 9 o200k tokens; "the" is 3, 3, 1;
  the flag preset reads "2 characters, 8 bytes, 4 tokens"; $45 = 9 tokens × 1M
  sends × $5 per 1M.
- §5: o200k `\n//` → [198, 393]; `~\n//` → [93, 3914]; cl100k `\n//` →
  [198, 322]; `~\n//` → [89241, 322]. Two tokens whole and three apart in both.
- §6: the readout under the cloud gives 28.6% (rank 14,357), 35.5% (17,841),
  41.7% (20,964), 49.9% (25,073), 99.9% (50,214), closest of all, and rank 51,
  for the seven cards in order. The rawdownload card's "What it did" line is
  the truncated echo; the four mid-cloud cards each record a failure.
- §7: Hindi 54 tokens against 33; 54/33 = 1.6; 33/54 = 61%.
- §8 formatting: default payload 34 tokens; indentation stripped 28; tabs 36;
  compact 20; the widget shows "−14 tokens (41% fewer)" after Compact JSON.
- §8 freshness (live fetch succeeded in this run): "all 17 of our models";
  `pricing.ts` has 17 rows.
- §9: default text 33 characters, 11 tokens, 60 bytes; 60/11 = 5.5.

## Part 1: §2 body. A

The lede now makes one claim per sentence and ends on the bill. "In common
English the tokens are the fewest of the three" followed by the "the" example
and "runs the other way: 8 characters, 9 tokens" is exactly the short-long
movement the paragraph needs. The code-point sentence is a footnote in the
right place, next to the first character count. Nothing to change.

## Part 2: §5 "Difference 2". A

"In both tokenizers `~\n//` costs two tokens, while `~` and `\n//` counted
separately cost three" removes the old riddle; the paragraph now runs from
rule to example to consequence, and the closing seven-word sentence earns its
place. Optional (P3, not counted against the grade): in "and o200k's takes in
slashes as well", a reader may think for a second that slashes are punctuation
anyway. "and o200k's lets it run on through any slashes after those" says that
the slashes meant are the ones after the line breaks.

## Part 3: §6 measurement paragraph. A

The four per-token figures read cleanly as a list with the verb stated once,
and the last sentence now accounts for all five misses without calling the
rawdownload token a failure. Each number matches the readout. Nothing to
change.

## Part 4: §8 formatting-tax note. A- (P2)

The rewritten sentence ("brings it to 28 and accounts for 6 of the 14 tokens
saved; ... saves the other 8") is fine. The stumble is the sentence after it,
which this commit did not touch:

> A run of four spaces is a single o200k token, and the last space of each
> indent merges with what follows it, a quote or a closing brace, as the chips
> show.

Why: the sentence sends the reader to the chips, and the chips show no
four-space token. Because the last space merges forward, the indents appear as
runs of three spaces (first level) and seven (second level), one token each:
`"   "`, `" \""`, `"       "`, `" \""`, ..., `"   "`, `" }\n"` (output of
`tokenize()` on the default payload). A reader who checks the claim against
the widget finds a mismatch in the one sentence that invites the check. The
sentence also never says what it is for, which is to explain why 32 spaces of
indentation cost only 6 tokens.

Replacement (same payload facts, stated as the chips show them):

> Indentation is cheap here because each indent's run of spaces is a single
> o200k token, three spaces at the first level and seven at the second; the
> last space of each indent merges with what follows it, a quote or a closing
> brace, as the chips show.

Optional (P3): "so tabs save nothing" understates a count that goes up from 34
to 36. "so tabs are no cheaper" matches the number.

## Part 5: §8 freshness note. A-

As rendered: "Rates refreshed just now from the community-maintained LiteLLM
cost map, which lists all 17 of our models. Gemini 3.8 Flash is listed there
but keeps its verified rate: ..." The reconciliation of listed, refreshed and
kept rows now works. One sentence still makes a reader stop:

> The request ledger and the caching estimate below use the refreshed rates
> too; a refreshed row's cache rates are its new input rate multiplied by the
> ratio we verified.

Why: "the ratio" has not been introduced at this point (the write and read
multipliers appear only in the caching table further down), and plural "cache
rates" are derived from a singular "ratio", though each row has a write ratio
and a read ratio. The semicolon also joins two unrelated points.

Replacement:

> The request ledger and the caching estimate below use the refreshed rates
> too. Each refreshed row's cache rates keep the cache-to-input ratios we
> verified, applied to its new input rate.

P3, not counted: the date renders as "2026-12-08" in a prose sentence; and
"which a live rate could undo or bring in early" is compressed, though it
parses on a second look.

## Part 6: §9 body and bytes readout. A-

The readout and the new failure line are fine. The note under it now opens
with a restatement:

> Reading bytes instead of tokens multiplies the positions a model has to
> process. That cost is one reason frontier models still tokenize; the
> byte-level architectures that avoid it are only a few years old.

Why: the paragraph directly above has just said "This text has 5.5 times as
many UTF-8 bytes as o200k tokens. A plain byte-level transformer would pay for
every one of those extra positions." The first sentence of the note says the
same thing a third time, in more abstract words, so the reader skims it. It
was added to give "that cost" an antecedent, and it must stand alone when the
readout is empty or the tokenizer fails; both can be had without the repeat by
leading with the new point.

Replacement:

> Sequence length is one reason frontier models still tokenize: bytes give a
> model many more positions to process, and the byte-level architectures that
> avoid that cost are only a few years old. The other reason is everything
> built around the models. Prices, context limits and prompt caches are all
> counted in tokens.

## Not checked

- The freshness note's other branches (partial match, offline, two or more
  kept models) were read in `livePricing.ts` only, not rendered.
- The §4 live-region string and the §9 failure line were read in source; they
  are not visible on a normal load.
- Prices and model facts were not re-verified against providers (out of scope
  for this targeted grade).
- `claims-ledger.md` was not read or updated (C-153 and C-154 not audited).
- `npm run check` and `npx vitest run` were not run.
