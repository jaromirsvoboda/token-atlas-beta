# Pass 11, re-grade 3: independent prose grade

Date 2026-12-08. Branch `pass-10` at `094d5c9`. Graded fresh: I did not read
`regrade-1.md`, `regrade-2.md`, `editor-in-chief.md`, `voice-second-read.md` or
any pass-10 review. Report only; no source file was edited.

## Verdict

Overall **A-**. The essay reads like one writer who measured things: nearly
every paragraph carries a number the reader can check against the widget beside
it, the section hand-offs (§5 to §6, §6 to §7, §7 to §8) are earned, and I found
no word tells, no fake stakes, no closing wisdom and no dashes. It is not yet a
clean A because of two things a first reader will trip on and about twenty
smaller ones. The two: §8's lead says the table "prices one message" while the
table loads at 1,000 requests ($8.16 for a 20-token message), and §10's first
rule asserts that the 4-characters-per-token rule "breaks badly on non-English
text and code", a claim no section states or measures and which the page's own
code examples do not show. §9 is the weakest section (flat rhythm, a closing
whose logic slips); §6 is the strongest.

## Grade table

| Part | Grade | What holds it back |
|---|---|---|
| Masthead, subtitle, byline | A | |
| §1 The strawberry | A- | one comma-chained sentence; "take ... takes" |
| §2 What is a token? | A- | "runs the other way" has lost its antecedent; "Each is 4 bytes long" ambiguous |
| §3 Where tokens come from (body) | A | |
| §3 side expedition | A- | heading asks a question the text does not answer |
| §4 The same text, four mapmakers | A- | lead duplicates the readout; one filler signpost |
| §5 Why the counts differ | A- | fertility table loads on Russian without saying so; one tangled closing clause |
| §6 Glitch tokens (body) | A | best section; one arithmetic stumble (P3) |
| §6 specimen cards | A- | petertodd origin misfiled; card 03 repeats the section lead |
| §7 The multilingual tax | A- | "cost" four times in the lead; no short sentence in the section |
| §8 What it costs you (body) | B+ | lead disagrees with the table on load (P1) |
| §8 reference panel | A- | dense but correct for reference; one opaque row label |
| §9 Is tokenization on its way out? | B+ | flattest rhythm; closing reasoning slips; "Not yet" rests on billing |
| §10 The field guide | B+ | rule 1 unbacked (P1); rule 6 disagrees with §7 and does not parse |
| Widget sentences and readouts | A- | the hover hint prints nine times |
| Credits and colophon | A- | Gerland named as author beside "author unknown"; stray ". ·" |
| README | A- | minbpe issue described against the project's own rule |
| index.html meta | A- | title is 86 characters and will truncate |

## Method and coverage

Built with `VITE_BASE=/token-atlas/ npx vite build --outDir <tmp>/regrade3-dist`,
served on port 4190, extracted `document.body.innerText` with Playwright after
scrolling every section into view and opening all four `<details>`. 44 KB of
rendered text read end to end, then cross-referenced to source. The preview
server is stopped; the repo's `dist/` was not touched.

Numbers I recomputed (all agree with the prose): the hook question is 10
cl100k tokens; `café 🍓 𠜎` is 9 o200k tokens; 351 to 185 tokens is 47%; 52/23 =
2.3; Python preset 36 vs 20 tokens ("almost twice"); `␣🙏` is 2 o200k tokens
and `🙏` 1; `\n//` is [198, 393] alone and ID 3914 after `~`; 1.64 B / 412 M =
4.0; 216K/32K = 6.75; 14,357/50,257 = 28.6%; 39 languages = 3 at 1.1×, 31 at
1.2 to 1.9×, 5 above; $8 / $0.10 per 1M = 80; output/input ratios 3 to 8.3;
34 to 20 tokens = 41%; 60/11 = 5.5; eight rules; nine milestones.

**Not checked (silence is not a pass):**
- No citation was re-fetched and the claims ledger was not walked. This was a
  prose grade, not a fact pass. The only external check: minbpe issue #11.
- Prices, model names, retirement dates and cache rules in §8 were not
  re-verified against provider pages. The page reported "17 of 17 models
  matched" against the live LiteLLM map during my render.
- Only default widget states were rendered. Other presets, languages, models
  and the six non-default specimen cards and eight non-default timeline
  entries were read from source (`glitchTokens.ts`, `FrontierTimeline.svelte`),
  not from the render.
- Alt text, the mobile nav and the OG card image were not reviewed.
  `npm test` was not run.

## P1: fix before publishing

**P1-1. §8 lead says one message; the table loads at 1,000 requests.**
`src/App.svelte:207` "The table below prices one message, with a reply, on
current models"; `src/lib/CostCalculator.svelte:37` `let requests = $state(1_000)`.
On load the first row reads 20 input tokens, total ≈ $8.16. A reader who takes
the lead at its word sees eight dollars for a twenty-token message, and that is
the screenshot. The next widget compounds it: `RequestLedger.svelte:72` opens
"The table priced your message alone" and its total reads "$0.10 for one
request" (`:96`), so two adjacent widgets use different multipliers without
saying so.
Fix, either (a) change the sentence: "The table below prices a short message
and its reply, sent 1,000 times, on current models from OpenAI, Anthropic and
Google and on a few older ones kept for comparison." or (b) default the table
to 1 request and keep the sentence. With (a), also make the ledger's opener
"The table priced your message and its reply, nothing else."

**P1-2. §10 rule 1 makes a claim no section backs.**
`src/lib/FieldGuide.svelte:15`: "The rule of thumb of roughly 4 characters per
token breaks badly on non-English text and code. §2, §8". The lead
(`src/App.svelte:234`) promises "each with the section that backs it". The
4-character rule appears nowhere else on the page (grep: one hit). §2 and §8
do not mention it. The page's own code examples do not break it: the Python
preset is about 90 characters in 20 o200k tokens, and §7's Hindi passage is
189 characters in 54 tokens (3.5 per token). "Breaks badly on code" is the
sentence a specialist checks in one minute.
Fix with what the page does show: "The rule of thumb of roughly 4 characters
per token is an English average: §2's default text is 8 characters and 9
tokens." If you want the code claim, measure it in a widget first; I am
flagging, not supplying, that fact.

## P2

**P2-1. §10 rule 6 disagrees with §7 and does not parse.**
`FieldGuide.svelte:40`: "For the passage in §7, o200k needs 1.2 to 2 times as
many tokens as English for most languages". §7 (`App.svelte:186-188`) says 31
of 39 cost "1.2 to 1.9 times". "As many tokens as English for most languages"
compares a tokenizer with a language.
Replace: "For the passage in §7, most languages need 1.2 to 1.9 times as many
o200k tokens as English, Khmer 3.5 times and Amharic 6.2."

**P2-2. §2: "runs the other way" has lost what it runs against.**
`WhatIsAToken.svelte:62-66`. The paragraph says tokens are the smallest count
for English, spends two sentences on how strings earn tokens, then says "The
default text below runs the other way: 8 characters, 9 tokens." The reader has
to climb back three sentences.
Reorder: "For common English the token count is the smallest of the three: the
word “the” is 3 characters, 3 bytes and a single token. The default text below
runs the other way: 8 characters, 9 tokens." Move "Which strings get a token
of their own is settled when the tokenizer is built, before the model ever
trains. A string earns its slot by turning up often enough in the tokenizer’s
training text." to open the paragraph after the widget, directly before "A
character that never earned a token of its own", which it sets up.

**P2-3. §5: the fertility table loads on Russian and the prose does not say so.**
`VocabTradeoff.svelte:22` defaults to Russian; the paragraph at `:65` ends
"The table measures compression as fertility, or tokens per word; lower is
cheaper." The reader then meets "GPT-2 6.73 tokens/word" with no language
named until the readout under the table.
Replace: "The table measures compression as fertility, or tokens per word, on
a Russian sample by default; lower is cheaper."

**P2-4. §9 closing: the colon explains something other than what precedes it.**
`ByteVsSubword.svelte:94`: "That multiplier is one reason frontier models
still tokenize: the architectures that avoid paying for every byte are only a
few years old. The other reason is everything built around the models: prices,
context limits and prompt caches are all counted in tokens." The multiplier is
the reason; the youth of the alternatives is a second fact, not its gloss. Two
"reason: gloss" sentences in a row also read as a template.
Replace: "That multiplier is one reason frontier models still tokenize, and
the architectures that avoid paying it are only a few years old. The other
reason is everything built around the models. Prices, context limits and
prompt caches are all counted in tokens."

**P2-5. §9 opening answers "is tokenization on its way out?" with billing.**
`App.svelte:222`: "Not yet: every model priced in §8 still bills by the
token." Billing by the token and tokenizing are different facts; a
byte-level model could still bill in some unit called a token. The essay
knows the stronger fact (each provider runs a tokenizer and a count
endpoint, §8 reference).
Suggest: "Not yet. Every model priced in §8 still reads tokens and bills by
them." Author to confirm "reads tokens" for all 17 rows; it is implied by §8
but I am not asserting it.

**P2-6. §3 side expedition: the heading asks a question the text never answers.**
`FourAlgorithms.svelte:70` "Where did the spaces go?" is followed by "The
families also mark word boundaries differently", which changes the subject to
markers. Either answer it or drop the question. The table caption already
says "How each tokenizer family marks a word boundary", so the plain fix is
to delete the `<h3>` and let the paragraph lead into the table.

**P2-7. README misdescribes minbpe issue #11.**
`README.md:35`: "suggests showing BPE's intermediate steps visually; the
animation is one answer to that suggestion." The issue (fetched today) is
titled "Steal token visualisation code"; it suggests "consider stealing the
token visualisation code from here in some form", pointing at tiktoken's
`_educational.py`, and gives as its reason "I've found it can be quite useful
to show people the intermediate steps". CLAUDE.md's own checkpoint says to
describe it as a suggestion to reuse tiktoken's code.
Replace: "[minbpe issue #11], “Steal token visualisation code” (open since
February 2024), suggests reusing tiktoken's token-visualisation code because
showing the intermediate steps helps people. The §3 animation shows those
steps for a toy BPE."

## P3

1. §1, `SpellItOut.svelte:63`: "In quotes it falls into three pieces, str, aw
   and berry, and with a comma in front, the comma fuses onto str." Five
   commas doing three jobs; this is where the no-dash rule shows. "In quotes
   it falls into three pieces: str, aw and berry. With a comma in front, the
   comma fuses onto str."
2. §1, `App.svelte:78`: "can take several times as many tokens ... and every
   extra token takes room". "...and every extra token uses up context window
   and adds to the bill."
3. §2, `WhatIsAToken.svelte:112`: "Each is 4 bytes long." Each character or
   each fragment? "Both characters are 4 bytes long."
4. §4, `App.svelte:134`: the lead's "2.3 times as many tokens as GPT-4o"
   reappears one screen down in the readout "GPT-2 needs 52 tokens for this
   text, 2.3 times as many as GPT-4o (23)." Let the readout carry the figure:
   "GPT-2, the oldest of the four, needs more than twice as many tokens as
   GPT-4o for the default text in three languages, and almost twice as many
   as the others for the Python preset."
5. §4, `NumberTokens.svelte:92`: "Other schemes go their own way." A signpost
   that says nothing; cut it and start with "GPT-2 has no three-digit cap".
6. §5, `RegexPlayground.svelte:57`: "which is why no tokenizer can cut this
   text into fewer tokens than its row shows chunks." Replace the tail: "No
   merge crosses a chunk boundary and each chunk becomes at least one token,
   so each row's chunk count is a floor on that tokenizer's token count."
7. §5, `TokenizerInternals.svelte:106`: "comparative statistics on the two
   training corpora, but the new vocabulary points to a more multilingual
   one." "One" reaches back to a plural. "...but the new vocabulary points to
   a more multilingual corpus."
8. §5: "Why not make the vocabulary enormous?" (`VocabTradeoff.svelte:65`)
   arrives straight after the regex side expedition with no heading. The
   question works as a pivot, but §5's other three blocks have `h3`s; give
   this one "Difference aside: why not a bigger vocabulary?" or similar, or
   accept the drift.
9. §6, `EmbeddingCloud.svelte:272`: "find two of these glitch tokens and miss
   four". The section lead says seven; the reader has to work out that the
   Pastebin string is the uncounted one. "...would find two of the seven and
   miss four whose failures are documented on the cards above. The seventh is
   the Pastebin string."
10. §6, `GlitchTokens.svelte:84`: the o200k round-trip oddity is a third
    topic in a paragraph about what happened to the seven specimens, and "can
    still be produced in context" hides the actor. Give it its own paragraph:
    "o200k has an oddity of a different kind. Some of its tokens cannot be
    reached by encoding their own text, yet the tokenizer still produces them
    in context: \n// encodes as [198, 393] on its own, but as the single
    token ID 3914 after ~."
11. §6: Rumbelow & Watkins is credited three times within one screen
    ("Documented in", `GlitchTokens.svelte:74`; "Specimen catalog after",
    `:90`; the linked name in the centroid paragraph). Keep the per-card
    source and the in-text link; drop the "Specimen catalog after" line or
    move it to the credits.
12. Card 02, `glitchTokens.ts:55`: the origin field ends "completions
    involving it drift toward crypto, Bitcoin and online controversy", which
    is behavior, and "crypto, Bitcoin" overlap. Origin: "The handle of Bitcoin
    developer Peter Todd (his GitHub and Reddit name)." Move "Completions
    involving it drift toward Bitcoin and online controversy." to the front
    of the failure field.
13. Card 03, `glitchTokens.ts:66`, repeats the section's opening sentence
    (`App.svelte` §6 lead) almost word for word. Fine for a reader who jumps
    to the card; a linear reader gets the "182" punchline twice. Accept or
    vary the lead.
14. §7 lead, `App.svelte:184-188`: "costs" or "cost" four times in three
    sentences. "On GPT-4o's tokenizer, every one of the 39 translations below
    needs more tokens than the English: 31 of them 1.2 to 1.9 times as many,
    Khmer 3.5 times and Amharic 6.2."
15. §7, `MultilingualTax.svelte` (studies paragraph): "languages that need
    more tokens per word cost more to process, take longer and fit less into
    a context window". Languages do not take longer; text does. "text in
    languages that need more tokens per word costs more to process, takes
    longer and fills a context window sooner".
16. §7 readout: "about 61% as much Hindi text" follows "1.6 times"; a reader
    dividing 1 by 1.6 gets 62.5%. The 61% is right from the unrounded ratio
    (54 tokens against 33). No change needed if you accept the rounding;
    otherwise show "1.64 times" in the readout.
17. §8, `livePricing.ts:84`: "with cache rates scaled in proportion". In
    proportion to what? "...use them too; cache rates keep their verified
    ratio to the input rate." Author to confirm that is what the code does.
18. §8, `RequestLedger.svelte:98`: the tool-use prompt figures name Opus 5.5,
    Sonnet 5.5, Haiku 5.5 and Sonnet 4.6 but not Fable 5.2, the top row of
    the table. If no figure is published, the next sentence covers it; say so
    by name ("no figure is published for Fable 5.2") or the omission looks
    like an oversight. Flag only; I have no figure.
19. §8, `pricing.ts:96`: "GPT-3.5 Turbo: Older GPT generation: its cl100k
    tokenizer" renders with two colons. "Older GPT generation. Its cl100k
    tokenizer splits..."
20. §8 reference: "OpenAI GPT-5.6 and later (the GPT-6 rows)" introduces a
    model number that appears nowhere else on the page. "OpenAI GPT-6 rows
    (rules apply from GPT-5.6)" or just "OpenAI GPT-6 models" if that is
    accurate.
21. §9 timeline, `FrontierTimeline.svelte:30`: "which also makes subword
    regularization possible" uses an undefined term in a 40-word card. Cut
    the clause or gloss it ("sampling a different split of the same word on
    each pass").
22. Widgets, `TokenInspector.svelte:33`: "Hover, tap or use the arrow keys on
    a token to see its ID and bytes." prints nine times in the rendered page.
    Show the full sentence on the first chip box and nothing, or a two-word
    cue, after it.
23. Credits, `credits.ts:61`: "mirrored to Wikimedia Commons. · PD-anon"
    (period then middot), and the entry is headed "Georg Gerland" while the
    license line reads "gives the atlas's author as unknown". The caveat is
    honest but a reader sees a named author on an anonymous-works license.
    Flag: confirm the licence basis; if it stands, say "Commons tags the
    atlas as anonymous; the plate itself is Gerland's".
24. Credits: two entry titles end with a period (Gerland, Carta Marina),
    three do not.
25. `index.html:9` and title: the `<title>` is 86 characters; browsers and
    search results cut near 60. "Token Atlas: how language models cut text
    into tokens, and what tokens cost" is 73; "Token Atlas: tokens and what
    they cost" fits.
26. Cross-section repetition, acceptable but worth knowing: the JSON example
    feeds two of eight field-guide rules (rule 4 at 41%, rule 7 at 36 vs 34);
    "80 times" appears in §8 lead and rule 3; Anthropic's 30% in the §8
    reference and rule 8; "fixed before the model trains" in §2 and §6 (the
    §6 use is a deliberate call-back and works).

## Rhythm (script: words per sentence from the rendered prose, citations collapsed)

| Section | n | mean | CV | min | max | share 15-25 | under 8 | over 30 |
|---|---|---|---|---|---|---|---|---|
| §1 | 22 | 15.3 | 0.52 | 5 | 34 | 23% | 3 | 2 |
| §2 | 10 | 18.9 | 0.43 | 5 | 34 | 50% | 1 | 1 |
| §3 | 23 | 14.8 | 0.50 | 2 | 31 | 35% | 3 | 1 |
| §4 | 13 | 20.2 | 0.45 | 5 | 35 | 38% | 2 | 2 |
| §5 | 40 | 18.4 | 0.45 | 4 | 41 | 40% | 3 | 4 |
| §6 | 42 | 15.2 | 0.60 | 3 | 42 | 31% | 10 | 3 |
| §7 | 19 | 20.6 | 0.44 | 9 | 52 | 53% | 0 | 1 |
| §8 body | 55 | 14.1 | 0.61 | 2 | 40 | 35% | 14 | 3 |
| §9 (default timeline card onward) | 8 | 18.2 | 0.32 | 8 | 25 | 62% | 0 | 0 |
| §10 | 22 | 17.6 | 0.51 | 2 | 32 | 45% | 4 | 1 |
| Credits | 21 | 12.4 | 0.72 | 2 | 40 | 24% | 8 | 1 |

The splitter also breaks at colons, so short counts include labels; treat the
figures as comparative. Every section but §9 sits in the human range (0.43 to
0.72). §9 is flat: its eight closing sentences run 8 to 25 words with none
short and none long, and its three opening sentences are 12, 14 and 16 words.
§7 has no sentence under nine words and more than half in the 15 to 25 band;
one short sentence in the studies paragraph would help ("One passage is a
small sample." as its own sentence, then "Larger studies point the same
way:").

## Transitions

Strong: §3 to §5 ("§5 returns to that trade at full size"), §5 to §6 ("§6
shows what such a token can do"), §6 to §7 (the closing paragraph that turns
glitch tokens into the cost rule is the best paragraph in the essay), §7 to §8
(Amharic's 6.2 against the 80-fold price spread). Weak: §2 ends on "A common
emoji such as 🙏 is a single token" with no hand-off to §3, and §3 opens cold
(it works because "Nobody writes a vocabulary by hand" is a good first
sentence); §8 to §9 has none, and §9's "Not yet" leans on the heading. §9 to
§10 has none and needs none.

## Tell audit (digest used as checklist)

No hits for the word list, copula dodges, "not just", "more than just",
fake stakes, closing wisdom, meta-commentary, vague authority, -ing gloss
tails or bold-label lists in body prose. Zero em or en dashes in the render
(the invariant holds). One corrective "do not ... They ..." in §4 ("do not
read a number digit by digit") corrects a real misconception and stays under
the one-per-document ceiling. Dash suppression shows in one place only (P3-1).
Colon-then-gloss is the essay's house tic: it is fine singly, and reads as a
pattern only where two sit together (§9 closing, P2-4; §6 survivors
paragraph, P3-10). No passage reaches three cluster hits.
