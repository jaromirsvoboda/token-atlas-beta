# Pass 11, re-grade 2: prose before publication

Date: 2026-12-08. Branch `pass-10` at `669025b`. Graded from the rendered page
(Playwright text dump of `http://127.0.0.1:4173/token-atlas/`, all disclosures
open) and from the sources for strings the default view does not show. Earlier
reviews in this folder were not read.

## Verdict

The essay reads like one writer who measured things and says what was found.
Every lede states a finding, caveats sit next to their claims, there is no
closing homily, and the catalogue's word, phrase and structure tells are absent.
Five parts are at A now. Nine are at A-, each held back by a short, named list of
sentences. Two items should be fixed before publication: the §7 lede counts 29
languages where the buttons under it show 31, and §9 says tokenizer-free models
date from 2015 one line above a timeline that says they begin in 2021. The
largest page-wide habit is rhythmic: 53 of 281 body sentences join two clauses
with ", and", and §2 and §4 have no short sentence at all.

| Part | Grade |
|---|---|
| Masthead, subtitle, byline | A |
| §1 The strawberry | A |
| §2 What is a token? | A- |
| §3 Where tokens come from | A- |
| §4 The same text, four mapmakers | A- |
| §5 Why the counts differ | A |
| §6 Glitch tokens | A- |
| §7 The multilingual tax | A- |
| §8 What it costs you | A- |
| §8 reference panel | A |
| §9 Is tokenization on its way out? | A- |
| §10 The field guide | A- |
| Credits and colophon | A |
| README, index.html meta | A- |

## Coverage and gaps

Read: every string on the rendered default page in order (7,057 words), then
the non-default strings in `glitchTokens.ts` (all seven cards),
`FrontierTimeline.svelte` (all nine entries), load and error states, hover
titles in `CostCalculator.svelte`, `README.md`, and the `index.html` meta tags.

Checked by running the shipped tokenizers (`src/lib/tokenize.ts`): the four
strawberry splits, the §2 default (9 tokens), `🙏` / `␣🙏` / `🍓` on o200k,
`Спасибо` and `約` on both vocabularies, the o200k `\n//` round trip, `1234567`
on GPT-2, `1,234,567` on o200k, the §8 JSON counts (34, 20, 36), all 40 UDHR
ratios on o200k, Hindi on cl100k and GPT-2. All match the page except the §7
count below.

Not checked this pass: prices, model names, cache rules and retirement dates
(the pricing reviewer's lane); citations (only the H-Net abstract was fetched);
the embedding-cloud ranks; the claims ledger was neither read nor updated
(this pass was read-only apart from this file); `npm test` was not run; no
diff-first pass was made. The Vietnamese "112 tokens as stored" figure was
only checked indirectly (the raw XML line with its tags gives 116).

## Grades by part

### Masthead: A

"How language models cut your text into tokens and what each token costs you"
says what the page does in one line. Nothing to change.

### §1 The strawberry: A

The lede puts the bill first and the strawberry second, as the positioning
asks. The hook paragraph states the mechanism in three plain sentences, the
four-line box earns the claim that context decides the split, and the
"only one of the obstacles" paragraph attaches its hedge ("likely") to the one
claim that needs it. The bridge ends on a useful instruction. One note, P3:
none of the 17 sentences is under 8 words and 7 are joined with ", and". If
one gets split, take `src/lib/StrawberryHook.svelte:71-73`:

> The model receives that number, and the 3 R’s inside the token are invisible to it.

Replacement: "The model receives that number. It cannot see the 3 R’s inside."

### §2 What is a token?: A-

The content is right and the "$45 to send it a million times" line is the best
single figure on the page. The grade is held back by rhythm: seven sentences
averaging 27 words, none short (length variation 0.31, the lowest on the page
with §4), and two of them carry two claims each.

- P2 `src/lib/WhatIsAToken.svelte:63-66`: "Which strings get a token of their
  own is settled when the tokenizer is built, before the model ever trains,
  and a string earns its slot by turning up often enough in the tokenizer’s
  training text."
  Replacement: "Which strings get a token of their own is settled when the
  tokenizer is built, before the model ever trains. A string earns its slot by
  turning up often enough in the tokenizer’s training text."
- P2 `src/lib/WhatIsAToken.svelte:110-113`: "In the default text, 🍓 (4 bytes)
  becomes two such fragments and the rare CJK (Chinese, Japanese and Korean)
  character 𠜎 (4 bytes) becomes four, while a common emoji such as 🙏 is a
  single token." Three parentheses and three facts in one sentence.
  Replacement: "In the default text, 🍓 becomes two such fragments and 𠜎, a
  rare CJK (Chinese, Japanese and Korean) character, becomes four. Each is 4
  bytes long. A common emoji such as 🙏 is a single token."

### §3 Where tokens come from: A-

"Nobody writes a vocabulary by hand" is a good opening, and the paragraph that
explains how the toy differs from the real tokenizers is the kind of honesty
most explainers skip. Three things hold it back.

- P2 `src/lib/BpeAnimation.svelte:98-102`: "After all 57 merges the vocabulary
  holds 96 pieces and the sonnet is down to 186 tokens, 53% of its starting
  length: 57 more pieces to store bought a text 47% shorter." The same fact is
  given as 53% and as 47% in one sentence.
  Replacement: "After all 57 merges the vocabulary holds 96 pieces and the
  sonnet is down to 186 tokens: 57 more pieces to store bought a text 47%
  shorter."
- P2 `scripts/genBpe.ts:16` (shown in the widget): "By chance, or nature’s
  changing course, untrimmed." has a curly apostrophe; lines 9 and 12
  ("summer's") have straight ones. The mismatch is visible in the training
  text, and the stray character is one of the "39 single characters". Fixing
  it means regenerating `bpe-merges.json`; the 39 and 96, and possibly the 57
  and 186, will change with it.
- P3 `src/App.svelte:101-102` and `scripts/genBpe.ts:24`: the widget trains on
  the first eight lines, and the page calls it "Shakespeare’s Sonnet 18" and
  "the sonnet". Replacement for the lede: "Below, it does that to the first
  eight lines of Shakespeare’s Sonnet 18, one merge at a time." Source label:
  "William Shakespeare, Sonnet 18, lines 1 to 8 (public domain)".
- P3 `src/App.svelte:108`: "Think of it as a merge table in lead." "It" has no
  clear referent. Replacement: "A ligature is a merge cast in lead."

The side expedition is at A.

### §4 The same text, four mapmakers: A-

The lede states two measured findings. The numbers paragraph before the widget
is clear. The paragraph after it does five jobs in six long sentences and ends
on an aside (xVal) instead of its result.

- P2 `src/lib/NumberTokens.svelte:90-99`, whole paragraph. Replacement:
  "With thousands separators, GPT-4, GPT-4o and Llama 3 cut `1|,|234|,|567`,
  in step with place value, at the price of two extra tokens for the commas.
  Other schemes go their own way. GPT-2 has no three-digit cap and splits a
  digit run wherever its merges happen to fall (`123|45|67` without
  separators); Llama 1 and 2 and Gemma give every digit its own token; xVal
  encodes each number as a single value-scaled token (arXiv:2310.02989). The
  grouping matters for arithmetic. Grouped from the left, the pieces of two
  numbers in a sum need not line up by place value, and forcing right-to-left
  grouping, for example with thousands separators, improves accuracy
  (arXiv:2402.14903)."
  This also removes "take the other route" (line 94), which follows two
  routes, not one.
- P3 `src/App.svelte:132-133` and `src/lib/TokenizerComparison.svelte:72`: on
  first load the reader meets "2.3 times as many tokens as GPT-4o" in the lede
  and again, 60 words later, in the live summary. The live line is the widget's
  output and should stay. I would keep both; noted so the choice is deliberate.

### §5 Why the counts differ: A

The longest explanation on the page, and it holds: mechanism first, then the
two differences in order of weight, then the admission that the box cannot
separate them. The vocabulary trade-off paragraph and its "one scaling law"
framing are exactly right for a single-paper result. Two P3 marks:

- `src/lib/TokenizerInternals.svelte:122-123`: "and so handles CamelCase and
  combining marks more cleanly" gives a verdict where a description would do.
  Direction: "so CamelCase breaks at each capital, and a combining mark stays
  in its word’s chunk, where cl100k starts a new chunk at every mark." The
  second half follows from the two patterns printed below it (`\p{M}` is in
  o200k's letter classes and not in cl100k's `\p{L}+`), but confirm it in the
  regex expedition before using it.
- `src/lib/TokenizerInternals.svelte:112-114`: "...splits into two byte
  fragments, and 🍓 splits into two even alone." 🍓 is not in this box's
  default text and §2 already said it. Cut the last clause.

### §6 Glitch tokens: A-

The lede, the measurement paragraph ("We measured it on GPT-2 small...") and
the closing paragraph that turns the specimens into the rule behind §7 are the
best writing on the page. The cards and the note under them are a notch below.

- P2 `src/lib/data/glitchTokens.ts:56`: "...and a petertodd/Leilan
  “good-vs-evil” duality." Leilan is never introduced, so the clause means
  nothing to a first reader. Replacement (check the wording against the cited
  post): "Prompts around it produced an outpouring of negativity
  (“antagonist”, “tyrant”, “despot”), and the model often cast it as the evil
  counterpart of another glitch token, ␣Leilan."
- P2 `src/lib/data/glitchTokens.ts:109`, under the label "What it did.": "One
  of the “unspeakable” tokens on Rumbelow & Watkins’s original list." This
  does not say what it did. Replacement (check against the post): "Rumbelow &
  Watkins list it among the “unspeakable” tokens, the ones the model could not
  repeat back."
- P3 `src/lib/GlitchTokens.svelte:61-67`: "How GPT-4’s tokenizer (cl100k)
  reads the same string: No longer one token: it splits into ordinary
  subwords." Two colons and a capital mid-sentence. Replacement: "In GPT-4’s
  tokenizer (cl100k) the same string is no longer one token. It splits into
  ordinary subwords:" and, for the survivor, "In GPT-4’s tokenizer (cl100k)
  the same string is still one token (ID 99944), the only one of the seven."
- P3 `src/lib/GlitchTokens.svelte:81-84`: "The problem outlived these seven.
  Land & Bartolo find undertrained tokens in a diverse set of newer models.
  o200k has an oddity of a different kind. Some of its tokens fail..." Four
  short declaratives in a row, and "a diverse set of newer models" is vaguer
  than the paper. Replacement: "The problem outlived these seven: Land &
  Bartolo find undertrained tokens in [name two or three models from the
  paper]. o200k has an oddity of a different kind: some of its tokens fail a
  decode-then-encode round trip yet can still be produced in context. `\n//`
  encodes as [198, 393] on its own, but as token 3914 after `~`."
- P3 `src/lib/data/glitchTokens.ts:45`: "the tokenizer corpus"; everywhere else
  it is "the tokenizer’s training text".
- P3 `src/lib/EmbeddingCloud.svelte:277-279`: the failure message tells
  readers where "the precomputed artifacts live" and names a build script.
  Replacement: "The embedding map could not be loaded."

### §7 The multilingual tax: A-

Prose at A: the method paragraph, the "one passage is a small sample" caveat
with its three citations, and the Vietnamese paragraph, which ends on its
number. One checkable mismatch keeps the grade down.

- P1 `src/App.svelte:183-186`: "On GPT-4o’s tokenizer, 29 of the 39
  translations below cost 1.2 to 2 times as many tokens as the English." The
  buttons directly below show 31 languages from 1.2× to 1.9×. Both counts are
  "right": German and Spanish are 38/33 = 1.152, which is under 1.2 exactly and
  shows as 1.2× rounded. A reader who counts buttons gets 31 and concludes the
  prose is wrong.
  Evidence: `node --experimental-strip-types udhr.mjs` over `udhr.json` with
  o200k prints `German 38 1.152 | Spanish 38 1.152 | French 41 1.242 ...` and
  `exact 1.2..2: 29 rounded 1.2..2.0: 31`.
  Replacement: "On GPT-4o’s tokenizer, every one of the 39 translations below
  costs more tokens than the English, and 31 of them cost 1.2 to 1.9 times as
  many. Khmer costs 3.5 times as many, and Amharic 6.2." (All 39 exceed
  English's 33 tokens; the lowest is Chinese at 35.) The field guide's "1.2 to
  2 times ... for most languages" can stay.
- P3 `src/lib/MultilingualTax.svelte:124`: "Hindi, selected first" reads as
  "first in the list". Replacement: "Hindi, selected by default".

### §8 What it costs you: A-

The lede's turn from Amharic's 6.2 to the 80-fold price spread is the best
transition in the essay. The output-ratio, request-ledger, formatting and
caching paragraphs are all at A: each gives a number, says what the estimate
leaves out, and stops. What holds the section back is the note list under the
table.

- P2 `src/lib/data/pricing.ts:81-83`: notes 1, 2 and 3 each repeat "OpenAI has
  not published GPT-6’s tokenizer; we count with o200k as a stand-in." The
  legend two paragraphs later (`src/lib/CostCalculator.svelte:230-234`) says
  it for all estimated rows, the tokenizer column says "o200k stand-in" on
  each row, and the hover title says it again. The word "stand-in" appears 17
  times on the default page. Cut the sentence from the three notes; note 1
  becomes "OpenAI’s flagship as of 2026-12-08. Short-context (≤272K) rate;
  longer prompts cost $16 / $60."
- P3 `src/lib/CachingSimulator.svelte:27`: "The caching lever" is the one
  heading in business idiom. Replacement: "Prompt caching".
- P3 `src/lib/data/livePricing.ts:84`: "LiteLLM cost registry"; the sources
  line, the credits and the README say "cost map".

### §8 reference panel: A

Reference register, used correctly: two tables, each cell a rule, each
assumption ("we assume 1,024 tokens", "the rate we use", "we leave storage out
of the estimate") marked in the cell it affects. The Anthropic note that the
30% figure "compares Claude with Claude, not with o200k" is a real limit on a
real number. Nothing to change.

### §9 Is tokenization on its way out?: A-

"Not yet" answers the heading in two words, and the closing paragraph ends on
the strongest reason. Four marks.

- P1 `src/App.svelte:220-222` against `src/lib/FrontierTimeline.svelte:97-98`
  and `:44-45`: the lede says "Research models have read raw bytes with no
  tokenizer since 2015"; the next line says "the tokenizer-free entries begin
  in 2021", and the 2021 entry is titled "Tokenizer-free models". A linear
  reader sees two start dates 30 words apart. Replacement for the 2021 entry:
  title "Pretrained tokenizer-free models", text "Six years after Gillick et
  al., CANINE reads characters and ByT5 reads bytes, with no vocabulary at
  all. That makes them language-agnostic, at the cost of much longer
  sequences."
- P3 `src/App.svelte:221`: "since 2015" invites the reply that byte- and
  character-level RNNs are older (Graves 2013 is the paper I would expect a
  specialist to name; I could not confirm from its abstract that it models
  bytes, so this is low confidence). "since at least 2015" costs two words and
  closes the flank.
- P3 `src/lib/FrontierTimeline.svelte:38`: "the byte floor of §2". §2 never
  uses "floor". Replacement: "GPT-2 runs BPE over the 256 possible byte values
  instead of characters (§2)."
- P3 `src/lib/FrontierTimeline.svelte:66`: "widest on the hard cases: Chinese,
  code and DNA". The abstract's own wording is narrower: "such as Chinese and
  code, or DNA sequences (nearly 4x improvement in data efficiency over
  baselines)" (arXiv:2507.07955). Direction: "widest where tokenization
  heuristics are weak: Chinese, code and DNA."
- P3 `src/lib/ByteVsSubword.svelte:94-96`: "That multiplier is one reason
  frontier models still tokenize, and the architectures that avoid paying for
  every byte are only a few years old. The other reason is..." gives three
  reasons and counts two. Replacement: "That multiplier is one reason frontier
  models still tokenize: the architectures that avoid paying for every byte
  are only a few years old. The other reason is everything built around the
  models: prices, context limits and prompt caches are all counted in tokens."

### §10 The field guide: A-

Seven of the eight rules are an imperative, a number and a pointer, and the
guide stops on its last rule without a send-off. Rule 3's "The essay does not
measure quality" is the right admission in the right place. Rule 7 is the weak
one.

- P2 `src/lib/FieldGuide.svelte:44-45`: "Treat numbers and code as their own
  dialects." is a metaphor where the other seven are instructions, the body
  says nothing about code, and "whitespace changes counts in ways that are
  hard to predict" is the only unquantified claim in the guide. Replacement:
  rule "Measure numbers and whitespace; do not estimate them." Body: "GPT-4,
  GPT-4o and Llama 3 cut digit runs into groups of up to three with no regard
  for place value. Whitespace is no easier to guess: in the §8 example,
  indenting with tabs takes 36 tokens against 34 for four spaces. Run your own
  payloads through the tokenizer. §4, §8"

### Credits and colophon: A

Plain, specific, and the privacy claim is stated with its one exception. Two
P3 marks:

- `src/lib/Credits.svelte:43`: "...marked “…”, and you can check the licensing
  without leaving the essay." The second clause is a consequence.
  Replacement: "so you can check".
- `src/lib/data/credits.ts:59-64`: the entry names the author (Georg Gerland)
  and then quotes a licence that applies because the work "is anonymous or
  pseudonymous due to unknown authorship". The quote is the source page's own
  text, so the page is faithful, but a reader will notice. Either add "(as
  tagged on Commons)" or cite the plate's age instead.

### README and index.html: A-

The first paragraph says what the page is and what you can do with it. The
meta descriptions are concrete. One section is muddled.

- P2 `README.md:13-15`: "How the facts are checked" ends with a sentence about
  estimated rows and is followed by an italic "Related:" line about minbpe;
  neither is about checking facts. Move "The Claude, Gemini and GPT-6 rows in
  the cost table are estimates counted with o200k, because no tokenizer for
  those models can be run locally." to the end of the first paragraph (line 5),
  and move the minbpe line under "References" as a plain list item.

## Cross-section issues

### Rhythm (P2)

| Section | Sentences | Mean words | Variation (stdev/mean) | Under 8 words | Over 30 |
|---|---|---|---|---|---|
| §1 | 17 | 17.6 | 0.43 | 0 | 2 |
| §2 | 7 | 27.1 | 0.31 | 0 | 3 |
| §3 | 21 | 15.3 | 0.50 | 3 | 2 |
| §4 | 12 | 21.8 | 0.31 | 0 | 2 |
| §5 | 36 | 19.2 | 0.47 | 2 | 5 |
| §6 | 33 | 17.5 | 0.52 | 6 | 3 |
| §7 | 17 | 19.8 | 0.48 | 0 | 1 |
| §8 | 55 | 19.7 | 0.64 | 7 | 8 |
| §9 | 8 | 18.2 | 0.34 | 0 | 0 |
| §10 | 47 | 18.8 | 0.60 | 9 | 7 |

(Counted on paragraphs of 25 words or more in the rendered text.) §2, §4 and §9
sit below 0.40, and §1, §2, §4, §7 and §9 have no sentence under 8 words. The
replacements above add a short sentence to §1, §2, §4 and §9. §7 needs none
urgently, though "Newer tokenizers narrow the gap." would stand alone well
(`src/lib/MultilingualTax.svelte`, the studies paragraph).

### Repeated moves, with counts

- Two clauses joined by ", and": 53 of 281 body sentences (19%). With no dashes
  on the page, this construction carries most of the joins. It is not a fault
  sentence by sentence; in §1 (7 of 17) it starts to show. Splitting one per
  paragraph where the second clause is the result would be enough.
- Zero em dashes and zero en dashes across 7,000 words, 121 parentheses, 34
  semicolons. The catalogue lists total dash absence as a current tell. I
  found only two places where the avoidance costs clarity: the triple
  parenthesis in §2 (fixed above) and `src/lib/EmbeddingCloud.svelte:259`'s
  "...in GPT-2 small and GPT-J (in GPT-2 XL the pattern was reversed)", where
  the exception is the interesting part and deserves its own sentence: "In
  GPT-2 XL the pattern was reversed."
- A section reference as the subject of a paragraph's last sentence: 4 times
  ("§5 returns to that trade at full size." "§4 sets those four side by side."
  "§6 shows what such a token can do." and the bridge's "§2 to §7 explain...").
  Functional, and two of them sit 80 words apart in §3. Fold one of the §3
  pair into its sentence.
- Rhetorical questions in body prose: 1 ("Why not make the vocabulary
  enormous?"). Fine.
- Negative parallelism used as a reveal: 0. The "not" sentences (13) are plain
  negations or limits.
- Three-item lists: all checked are three different things (refusals,
  substitutions, hallucinations; usernames, a button bar, field names; prices,
  context limits, prompt caches).

### Facts stated more than once

Worth fixing: the o200k stand-in sentence (three notes, the legend, hover
titles; see §8), and 🍓 as two fragments (§2 and §5).

Acceptable, noted for the record: the hatched-chip legend (§2, §4, §5, each
next to a widget); 🙏 as one token (§2, §5, the second for a new point); "no
merge crosses a chunk" (§5 and its optional expedition); TheNitromeFan and
"182" (§6 lede and its card); Hindi 5.5 to 1.6 (§7 and the 2024 timeline
entry, cross-referenced); Amharic 6.2 (§7, then §8's lede as a deliberate
pivot); the vocabulary being fixed before training (§2, then §6 with a
pointer back). The field guide repeats eight findings by design; two of its
sentences repeat §8 word for word ("The cache matches the exact token
sequence", "billed like any other text"), which is harmless in a summary.

### Voice and consistency (P3)

- Multipliers: prose says "2.3 times", but three sentences inside widgets
  switch to the sign: "Hindi needs 1.6× as many tokens"
  (`MultilingualTax.svelte:186-188`), "5.5× as many UTF-8 bytes"
  (`ByteVsSubword.svelte:86`). Keep × for buttons and table cells, "times" in
  sentences.
- Token ids are written four ways: "(#73700)", "ID 99944", "token 3914",
  "token #43453". Pick one for prose.
- Quotation punctuation: “182”. and “distribute”. put the stop outside;
  “antagonist,” and the two titles in the credits put the comma inside.
- The page calls itself "this page" (5 times), "the essay" (2) and "this
  atlas" (1). Not a problem at this count.
- Voice is steady from §1 to §10. The only register breaks are the two
  glitch cards above and the developer-facing error message.

### Transitions

§1 to §2 (bridge), §5 to §6 ("§6 shows what such a token can do"), §6 to §7
(the rule behind both) and §7 to §8 (6.2 against 80) are all earned. §2 to
§3, §3 to §4, §8 to §9 and §9 to §10 rely on the next lede alone, which works
because each lede opens on its own claim.

## Factual and logical slips, ranked

P1
1. §7 lede: 29 against the 31 the buttons show (`src/App.svelte:184`). High
   confidence, computed.
2. §9: 2015 in the lede, 2021 in the timeline's framing
   (`src/App.svelte:221`, `src/lib/FrontierTimeline.svelte:44,97`). High
   confidence that a reader sees a conflict; the facts themselves are
   compatible.

P2
3. Sonnet text mixes straight and curly apostrophes (`scripts/genBpe.ts:16`).
   High confidence.
4. `petertodd` card: "Leilan" unexplained (`glitchTokens.ts:56`).
5. `RandomRedditor` card: "What it did" is not answered (`glitchTokens.ts:109`).
6. Field guide rule 7 promises "code" and delivers digits and whitespace
   (`FieldGuide.svelte:44-45`).

P3
7. "Sonnet 18" is its first eight lines (`App.svelte:101`, `genBpe.ts:24`).
8. "the other route" after two routes (`NumberTokens.svelte:94`).
9. Three reasons counted as two (`ByteVsSubword.svelte:94`).
10. "since 2015" for byte-level models, low confidence (`App.svelte:221`).
11. Gerland credited by name under an "anonymous" licence quote
    (`credits.ts:59-64`).

No other factual slip found in what was run. The §5 claim that the regex
change "handles ... combining marks more cleanly" is consistent with the
printed patterns but is not demonstrated anywhere on the page.

## Claims ledger

Not read and not updated this pass (read-only brief). Candidates for the next
ledger update, all computed today with the shipped tokenizers: o200k UDHR
ratios (29 exact, 31 rounded in the 1.2 to 2 band; all 39 above English);
`"strawberry"` on cl100k = `"|str|aw|berry|"`; `,strawberry` = `,str|aw|berry`;
`\n//` = [198, 393] and `~\n//` = [93, 3914] on o200k; §8 JSON 34 / 20 / 36.
