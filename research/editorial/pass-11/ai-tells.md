# Pass 11: AI-writing tells in the prose

Reviewer lane: `p11-aitells`, 2026-12-08, branch `pass-10` at `582328a`. Read-only; this file is the only write.

## Verdict

The page has no catalogue word or phrase tells, no em-dashes and no chat leftovers. What gives the
model voice away is structural and shows mostly in four places: the closing line of the essay, the
end of the strawberry explanation in §1, the §9 timeline entries, and a "getting better, but not
solved" ending that recurs in §1, §7, §9 and §10. Three findings are P1, 14 are P2, 15 are P3.
Fixing the three P1s and the five passages rewritten at the end would remove most of what a reader
of the owner's catalogue would notice.

## Coverage

- Every user-visible string in `src/App.svelte`, all 26 `src/lib/*.svelte` files, the string
  fields of `src/lib/data/{glitchTokens,pricing,credits,udhr,livePricing}.ts`, `index.html`
  (title, description, OG) and `README.md`. Extraction by script
  (`<scratch>/aitells/extract2.py`): about 5,760 words of
  template text and script strings; 4,630 words of running prose went into the statistics
  (`<scratch>/aitells/stats.py`).
- Word and phrase lists (writing.md, editor.md Lens 4 B/D, catalogue `text-vocab-2023`,
  `text-vocab-sticky`, `text-vocab-2026`, `text-lets-unpack`, CHAT ids): grepped across all of
  the above. Four matches, all literal uses ("combining marks", "marks word boundaries",
  "do not represent distances", "makes ... practical"). Zero tells.
- Not covered: the rendered page (I read source, not the live build, so text assembled at
  runtime from several fragments was read as fragments); `public/`; `DESIGN.md`, `TODO.md` and
  `research/` (not user-facing); the design tells (another lane); any fact-checking. No claims
  were verified in this pass, so the claims ledger is untouched. I did not use qwen: the task is
  the close reading itself and the corpus is under 6,000 words.
- Out of lens, passed to `p11-pricing` by message: `src/lib/data/pricing.ts:97` ("rises to
  $4 / $20 on 2026-12-01") and `:86` ("shutdown date is 2026-10-23") carry dates that are now in
  the past. Not verified by me.

## Measurements

Per section, running prose only (ledes, paragraphs, captions, data strings shown to the reader).
"Hits" are my findings below, counted by category, not by word.

| Section | Words | Sentences | Mean len | CV | <8 w | >30 w | `;` | `?` | Hits | Hits / 200 w | Categories |
|---|---|---|---|---|---|---|---|---|---|---|---|
| §1 Strawberry | 354 | 24 | 14.8 | 0.50 | 5 | 1 | 4 | 1 | 6 | 3.4 | aphoristic ending, question setup, semicolon chain, vague link, restated lede, roadmap |
| §2 What is a token | 211 | 11 | 19.2 | 0.41 | 1 | 2 | 0 | 0 | 2 | 1.9 | negative parallelism (kept), bold triple |
| §3 Where tokens come from | 242 | 15 | 16.1 | 0.53 | 3 | 1 | 0 | 0 | 3 | 2.5 | announcement, forced metaphor, question heading |
| §4 Four mapmakers | 153 | 10 | 15.3 | 0.46 | 1 | 1 | 0 | 0 | 1 | 1.3 | "and watch" |
| §5 Under the hood | 701 | 41 | 17.1 | 0.55 | 6 | 4 | 5 | 1 | 6 | 1.7 | colon reveal x2, question setup, -ing tail, semicolon, stock heading |
| §6 Glitch tokens | 723 | 45 | 16.1 | 0.50 | 10 | 2 | 7 | 0 | 4 | 1.1 | "though" x2, not-X-it-is-Y, semicolons, "famous" |
| §7 Multilingual tax | 276 | 15 | 18.4 | 0.51 | 2 | 2 | 2 | 0 | 3 | 2.2 | double colon, balanced ending, semicolon |
| §8 What it costs | 881 | 70 | 12.6 | 0.50 | 16 | 0 | 5 | 0 | 4 | 0.9 | staccato notes x2, restated lede, "really" |
| §9 On its way out | 436 | 29 | 15.0 | 0.43 | 1 | 1 | 2 | 1 | 8 | 3.7 | significance gloss x3, colon reveal, -ing tail, question setup, balanced ending, "arc" |
| §10 Field guide | 469 | 31 | 15.1 | 0.57 | 6 | 3 | 1 | 0 | 4 | 1.7 | closing wisdom, negative parallelism, colon reveal, balanced ending |
| Credits | 184 | 13 | 14.2 | 0.36 | 3 | 0 | 1 | 0 | 0 | 0 | none |

Worst voice: §9 and §1, then §3 and §7. Cleanest: §8 by tells, though its rhythm is the flattest
(70 sentences, none over 30 words). No section falls under the CV 0.40 threshold except Credits,
which is a list of attributions and is not flagged.

Document totals: 0 em-dashes, 27 semicolons (one per 170 words), 61 parentheses (31 hold a
citation, number or § reference; the other 30 are glosses of a symbol or term and read as
normal), 3 rhetorical-question setups plus one question heading, 3 clear negative parallelisms
plus 2 soft ones against the owner's limit of one.

## P1: a reader who knows the catalogue would notice

### P1-1. The closing line of the essay
`src/lib/FieldGuide.svelte:67-68`

> The map is not the territory, but the bill is computed on the map. Read the map.

Four tells in two sentences: closing wisdom (`text-recap`, editor D "closing-wisdom drop"),
negative parallelism (`text-negative-parallelism`), a stock aphorism, and a three-word staccato
kicker (`text-staccato`). It is also the last thing on the page, so it is the line most likely to
be quoted. Rule 8 already ends on a concrete point ("A prompt that fit one model’s window or
budget may not fit the next").

Replacement (keeps the instruction, drops the aphorism):

> The ratios on this page come from the sample texts on it. Paste your own prompt into the
> calculator in §8 and read your own.

Or delete the paragraph and let rule 8 close the section.

### P1-2. The ending of the strawberry explanation
`src/lib/SpellItOut.svelte:79-80` and `:84-85`

> Tokenization makes a model spelling-blind *by default*, and a default can be worked around.
> [...] The token is still opaque; the workarounds got better.

Two aphorisms in one paragraph, the second as the paragraph's last line with a semicolon doing an
em-dash's work (`text-dash-suppression`, editor C "two-clause beat"). The final sentence restates
the paragraph instead of adding to it. Full rewrite under "Five passages", no. 2.

### P1-3. The same balanced ending in four sections
- `src/lib/SpellItOut.svelte:84-85`: "The token is still opaque; the workarounds got better."
- `src/lib/MultilingualTax.svelte:146-148`: "Newer tokenizers narrow the gap, but the skew persists for as long as tokenizer training data is dominated by English."
- `src/lib/ByteVsSubword.svelte:72-74`: "Each milestone above narrows the gap, but so far every model priced in §8 still bills by the token."
- `src/lib/FieldGuide.svelte:33`: "Newer vocabularies narrowed the skew but did not close it."

Each is defensible alone. Four sections ending on "improving, but not solved", three of them with
the words "narrow ... the gap/skew, but", is the repeated-move tell (`text-narrow-vocabulary`,
`text-nuanced-hedge`). Keep the §7 sentence: it belongs there and names a cause. Change the others:

- SpellItOut: see passage 2.
- ByteVsSubword: see passage 4.
- FieldGuide:33: delete the sentence. The rule already says "With current tokenizers" and gives
  today's ranges, so nothing is lost.

## P2: a careful editor would change

### P2-1. §1 lede says the billing point twice, then §2 and §8 say it again
`src/App.svelte:48-62`, `:69`, `:166`

> Every API bill and every context limit is counted in tokens [...] / That opaque unit is also
> what you pay for. / The unit you are billed for is a chunk of text [...] / Tokens are the unit
> of the bill.

Four statements of one fact, each as a short declarative opener. Rewrite of §1 under "Five
passages", no. 3. For §8 (`App.svelte:166`) delete "Tokens are the unit of the bill." and start at
"Below, the same text is priced across current models, output included." Keep §2's lede as is.

### P2-2. "part of the same story"
`src/App.svelte:51-52`: "Today’s models usually get it right, and how they work around this difficulty is part of the same story."
Vague link in place of a stated relation (`text-vague-association`). Fixed in passage 3.

### P2-3. Question-then-answer setups
- `src/lib/SpellItOut.svelte:48`: "So is strawberry one token or several? It depends on its neighbors."
- `src/lib/VocabTradeoff.svelte:53`: "Why not make the vocabulary enormous?"
- `src/lib/ByteVsSubword.svelte:69`: "So why does every frontier model still tokenize?"

Three in the document, two opening with "So" (`text-lets-unpack`: a setup for a point that needs
none). Keep one at most; the VocabTradeoff one is the most natural because the paragraph answers
it at length. Replacements:

- SpellItOut:48-52, with the semicolon chain (three semicolons in two sentences) removed:
  > Whether strawberry is one token or several depends on its neighbors. With a leading space it
  > is the single token #73700. In quotes it splits into subwords, and after a comma it splits
  > differently again. Spelled out with spaces, every letter gets a token of its own. Each line
  > below is tokenized separately, and you can edit any of them.
- ByteVsSubword: see passage 4.

### P2-4. Colon reveals of the form "The X is Y: ..."
- `src/lib/TokenizerInternals.svelte:102-108`: "cl100k_base has N tokens; o200k_base has M, roughly double. What matters is where the extra ~100,000 slots went: o200k learned whole tokens for [...]. The presumed cause is a more multilingual training corpus (OpenAI hasn’t published comparative corpus statistics; this is inferred from the resulting vocabulary)."
  "What matters is" is on the catalogue's 2026 list (`text-vocab-2026`), and the passage has two
  semicolons. Replacement:
  > cl100k_base has N tokens and o200k_base has M, roughly double. With the extra ~100,000 slots,
  > o200k learned whole tokens for Cyrillic words, more CJK characters and common emoji that
  > cl100k never formed. A more multilingual training corpus is the presumed cause. OpenAI hasn’t
  > published comparative corpus statistics, so this is inferred from the resulting vocabulary.
- `src/lib/VocabTradeoff.svelte:110-112`: "The catch at the top end is training signal: the rarer a token, the fewer examples the model sees, and some embeddings end up undertrained."
  Replacement:
  > In a very large vocabulary many tokens are rare, and the rarer a token, the fewer examples
  > the model sees, so some embeddings end up undertrained.
- `src/lib/FrontierTimeline.svelte:51`: see passage 4.
- `src/App.svelte:192-193`: "Everything above, folded into the notes you would take into the field: rules for the token bill."
  The conceit replaces a plain statement here. Replacement (the list has eight rules):
  > Eight rules for the token bill, drawn from the sections above.

### P2-5. Announcing a point before making it
`src/lib/FourAlgorithms.svelte:66-67`: "GPT-style tokenizers add one twist. They run BPE over raw bytes rather than characters, which is why they never need an “unknown” token."
Replacement:
> GPT-style tokenizers run BPE over raw bytes rather than characters, which is why they never
> need an “unknown” token.

### P2-6. Significance glosses closing the timeline entries
`src/lib/FrontierTimeline.svelte:23`, `:51`, `:65`, `:72`, and the intro at `:94`. Four of nine
entries end by telling the reader what the milestone means (`text-significance`,
`text-participles`). Rewrites in passage 4.

### P2-7. "It is not X. It is Y."
`src/lib/EmbeddingCloud.svelte:252-254`: "It is probably not undertrained at all. It is common in Pastebin-scraped text, and Lao Mein found it in 4,398 of 20,610 OpenWebText files."
Replacement:
> Undertraining is an unlikely explanation for it, because it is common in Pastebin-scraped
> text: Lao Mein found it in 4,398 of 20,610 OpenWebText files.

Leave the next sentence ("Distance from the centroid is a weak proxy for undertraining."). It is
a finding, not a flourish.

### P2-8. Two "though" clauses in one paragraph
`src/lib/GlitchTokens.svelte:19-28`: "[...] (Land & Bartolo, EMNLP 2024), though this page cannot measure undertraining for each specimen. GPT-2 also ties its input and output embeddings, so even a token that never appears as input still gets a training signal from the output layer, though it is the same generic push every unseen token receives."
Editor D "mechanical contrast pivots". Replacement for the two tails:
> [...] (Land & Bartolo, EMNLP 2024). This page cannot measure undertraining for each specimen.
> GPT-2 also ties its input and output embeddings, so even a token that never appears as input
> still gets a training signal from the output layer, but only the generic push every unseen
> token receives.

### P2-9. §8 reference paragraphs in note-taking staccato
`src/lib/RequestLedger.svelte:87` (114 words, 10 sentences of 15, 10, 12, 6, 25, 7, 14, 14, 5, 6
words) and `src/lib/CachingSimulator.svelte:37-38` (line 38 is one paragraph of 193 words in 14
sentences, longest 22). Across §8, 16 of 70 sentences are under 8 words and none is over 30. This
is the catalogue's 2026 profile (`text-vocab-2026`: "sentences are short, often 8-20 words, with
full stops where earlier models used dashes"; `text-staccato`). The content is dense and correct;
the rhythm is what reads as generated.

- RequestLedger:87: rewrite in passage 5.
- CachingSimulator:38: I give no rewording, because several sentences have antecedents I cannot
  resolve without checking the provider docs ("Their minimum prefix varies" could mean all earlier
  OpenAI models or only the "other earlier" ones). Structural fix that changes no words: split
  the paragraph in three at "Anthropic’s default cache lasts" and at "Explicit Gemini caches
  also bill", one paragraph per provider. Then let `p11-pricing` or the parent merge the short
  pairs once the antecedents are confirmed.
- CachingSimulator:37 can be merged without risk:
  > This estimate covers eligible repeated prefixes. The first request writes the prefix, and
  > each later miss, caused by an expired entry or a changed prefix, writes it again. Hits pay
  > the selected model’s cached-read price, while unique input always pays the full input price.

### P2-10. Negative parallelism count
Clear instances: `WhatIsAToken.svelte:31-32` ("It is not necessarily a letter or a word, but
whatever the tokenizer’s training text repeated often enough to earn a slot"),
`FieldGuide.svelte:67` (P1-1), `EmbeddingCloud.svelte:252-253` (P2-7). Soft:
`FieldGuide.svelte:7` ("Count tokens before you send, not after the invoice."),
`NumberTokens.svelte:56` ("don’t tokenize numbers digit by digit. They chop [...]").

Keep WhatIsAToken:31-32 as the document's one: it corrects the misconception the section exists
to correct. NumberTokens:56 also corrects a real misconception and is stated as a fact, so I
would leave it. After P1-1 and P2-7 the count is one clear and two soft. If the owner wants the
strict limit, change the rule title to "Count tokens before you send."

### P2-11. Heading case
Section headings are Title Case (`src/App.svelte:46-190`, mirrored in `src/lib/AtlasNav.svelte:11-17`):
"What Is a Token?", "Where Tokens Come From", "The Same Text, Four Mapmakers", "Under the Hood:
Why the Counts Differ", "Is Tokenization on Its Way Out?". Every heading inside a widget is
sentence case ("How numbers are cut", "The caching lever", "What a request really contains",
"Side expedition: the pre-tokenizer regex", "About this atlas"). The catalogue lists Title Case
headings as a tell (`text-title-case`), and the page mixes both. Change the ten section titles
to sentence case in `App.svelte` and `AtlasNav.svelte` together (the nav test guards that they
match): "The strawberry", "What is a token?", "Where tokens come from", "The same text, four
mapmakers", "Under the hood: why the counts differ", "Terra incognita: glitch tokens", "The
multilingual tax", "What it costs you", "Is tokenization on its way out?", "The field guide".
If Title Case is a deliberate atlas-plate choice, keep it and say so; then the finding reduces
to README (P3-12).

### P2-12. §9 lede
`src/App.svelte:181-183`: "Tokenization is a compression trick, and a wave of “tokenizer-free” models reads raw bytes instead. An epilogue on where the map may be redrawn."
A verbless second sentence carrying the conceit, and "compression trick" returns at
`FrontierTimeline.svelte:94`. Rewrite in passage 4.

### P2-13. `-ing` tail with a gloss
`src/lib/FrontierTimeline.svelte:23`: "[...] for neural machine translation, solving its rare-word problem." See passage 4. ("Solving" also overstates.)

### P2-14. Forced metaphor outside the conceit
`src/lib/FourAlgorithms.svelte:74-75`: "so the same token shows up in different vocabulary files wearing a different costume:"
Replacement:
> Each family also marks word boundaries its own way, so the same token is spelled differently
> in different vocabulary files:

## P3: polish

1. `src/App.svelte:49` "Here is one." Fragment setup; fixed in passage 3.
2. `src/App.svelte:49` "famously" and `src/lib/data/glitchTokens.ts:56` "a famous petertodd/Leilan “good-vs-evil” duality". Unsupported fame. Drop both words; the first is handled in passage 3.
3. `src/App.svelte:151` caption: "Note the lopsidedness: dense detail [...]. Today’s tokenizers show a similar unevenness, for a different reason: their training text is dominated by a few languages." Two colon reveals in adjacent sentences. Replacement: "The map is lopsided, with dense detail across Europe and sweeping unsegmented blocks for Africa and inner Asia. Today’s tokenizers are similarly uneven, in their case because their training text is dominated by a few languages."
4. `src/App.svelte:60-62` roadmap sentence ("The sections below show [...] then put prices on tokens (§8) and end with a field guide"). Signposting, but useful on a ten-section page. Kept, shortened in passage 3.
5. "and watch": `WhatIsAToken.svelte:36-37` ("Type something and watch all three"), `App.svelte:103` ("Try the presets and watch the counts diverge"), `TokenizerInternals.svelte:51-52` ("Edit the box and watch where they disagree"), `RegexPlayground.svelte:51` ("Watch the long number split"). Four uses of one invitation. Vary two: "Type something to see all three change." and "Edit the box to see where they disagree."
6. `src/lib/VocabTradeoff.svelte:53-55`: "[...] compresses text into fewer tokens, making it cheaper to send and leaving more room in the context window." Double `-ing` tail. Replacement: "A bigger vocabulary compresses text into fewer tokens, so the text is cheaper to send and takes less of the context window." (If P2-3 keeps the question here, it stays in front.)
7. `src/lib/WhatIsAToken.svelte:33-34`: three bolded words in one sentence ("characters", "bytes", "tokens"), plus "256 possible byte values" at `:60`. They match the three counters under the box, so this is defensible; unbold if the owner applies `text-bold-prose` strictly.
8. `src/lib/RequestLedger.svelte:59` "What a request really contains" → "What a request contains".
9. Bold run-in labels: `RequestLedger.svelte:89` ("**Beyond text.**"), `GlitchTokens.svelte:59-60` ("**Where it came from.**", "**What it did.**"). The specimen card is reference material and fine. "Beyond text." can go: start the aside at "Images, PDFs and audio are billed as tokens too."
10. Semicolons standing in for a dash or a full stop: `MultilingualTax.svelte:141` ("Other texts can differ; this is one translated passage." → "This is one translated passage, and other texts can differ."); `GlitchTokens.svelte:70` (→ "In cl100k this splits into ordinary subwords. Model behavior is not tested here."); `GlitchTokens.svelte:84-85` ("These particular strings belong to GPT-2; Land & Bartolo find [...]" → "These particular strings belong to GPT-2, but Land & Bartolo find other undertrained tokens in a diverse set of newer models."); `src/lib/data/glitchTokens.ts:46` (→ "[...] replied “distribute”. Other glitch tokens drew evasions, hallucinated substitutes and even insults."). The semicolons in `RegexPlayground.svelte:52,55`, `FrontierTimeline.svelte:30-31`, `CostCalculator.svelte:196` and the pricing notes join parallel facts and are fine.
11. `src/App.svelte:111` "Under the Hood" is a stock phrase. With P2-11: "Why the counts differ".
12. `README.md`: Title Case headings ("Running Locally", "Academic References") against sentence case elsewhere; curly quotes on line 9 and straight quotes on lines 7 and 27-34 (`text-curly-quotes`, editor F); "run 100% locally" on line 13 → "run in your browser". The README also never links the published page, which a reader arriving from GitHub will look for.
13. `src/lib/FourAlgorithms.svelte:72` heading "Where did the spaces go?" A question heading is fine once; it becomes the only one if P2-3 is applied.
14. `src/App.svelte:57-60`: three-clause list ("API prices are quoted [...], context windows are measured [...], and the same sentence can cost [...]"). Three different facts, so not a false tricolon; tightened in passage 3.
15. `src/lib/GlitchTokens.svelte:67` "the lone survivor". A flourish that matches the bestiary; keep or cut to "Still one token (ID N)."

## Checked and fine

- Word and phrase tells: none (see Coverage). Copula dodges: none. Vague authority: none; every
  "studies" claim carries a citation. Hedge stacks: none; the hedges present ("probably", "likely",
  "one paper’s prediction, not yet consensus") each attach to a specific claim, which is what the
  catalogue asks of `text-corrective-framing`.
- Chat leftovers (CHAT section of the digest): none. No "hope this helps", knowledge-cutoff
  language, markdown leakage, `utm_source`, `oaicite` or `turn0search`. The strawberry hook is
  itself the catalogue's `chat-strawberry` entry (status obsolete), and the page agrees with the
  catalogue: it says models "miscounted" and "today’s models usually get it right".
- Tricolons: the lists of three are real enumerations ("refusals, substitutions and
  hallucinations", "higher cost, longer latency and less content per context window", "Chinese,
  code, DNA", "words, digit groups, punctuation runs"). No adjective triples.
- Em-dash over-correction: semicolons are concentrated in a few places (P1-2, P2-3, P2-4, P3-10)
  and are not a page-wide pattern. Parentheses are mostly citations and symbol glosses.
- The cartography conceit: restrained in body prose. It lives in headings ("Four Mapmakers",
  "Terra Incognita", "Side expedition", "Field Guide"), plate captions and one lede ("Every map
  has a ragged edge", `App.svelte:128`, which earns its place next to the Hunt-Lenox plate). It
  is forced in three spots only: `App.svelte:182-183`, `App.svelte:192-193` and
  `FieldGuide.svelte:67-68`, all flagged above.
- The plate caption "Think of it as a merge table in lead." (`App.svelte:83`): a kicker, but a
  concrete image that explains ligatures as merges. Keep.
- "Nobody writes a vocabulary by hand." (`App.svelte:78`): a short opener that states a fact the
  section then demonstrates. Keep; with P2-1 and P2-12 applied it is no longer one of four.
- "You" address: present where the reader acts ("your text", "you pay", "you choose") and not
  overused. Imperatives introducing widgets are the genre.
- One-sentence paragraphs: the stats show 15 of 23 in §6 and 9 of 18 in §10, but those are
  specimen cards and rule titles, not prose runs.
- `index.html` title, description and OG text: plain, no tells. Credits: plain.
- FieldGuide rules (`FieldGuide.svelte:7-43`): imperative titles with a reason each. A genuine
  checklist, not `**Term**: sentence` scaffolding.

## Five passages most in need of a whole rewrite

Every fact below is taken from the current text. Inline markup (`<code>`, `<em>`, links,
`{expressions}`) must be carried over from the source.

### 1. The closing line: `src/lib/FieldGuide.svelte:67-68`

Current:
> The map is not the territory, but the bill is computed on the map. Read the map.

Rewrite:
> The ratios on this page come from the sample texts on it. Paste your own prompt into the
> calculator in §8 and read your own.

### 2. The spelling paragraph: `src/lib/SpellItOut.svelte:75-85`

Current:
> The last line shows that the letters are recoverable. Once each one is a token, counting them
> is easy. Tokenization is not the only obstacle, though. Knowledge of how words are spelled
> emerges late in training, and counting is hard for these models in its own right
> (arXiv:2505.14172, arXiv:2412.18626). Tokenization makes a model spelling-blind *by default*,
> and a default can be worked around. Reasoning models often do what the last line does, spelling
> the word out in their working text before they count. Larger models have also likely absorbed
> more spelling from training text such as dictionaries and code that manipulates strings. The
> token is still opaque; the workarounds got better.

Rewrite:
> The last line shows that the letters are recoverable: once each one is a token, counting them
> is easy. Tokenization is one obstacle among several. Knowledge of how words are spelled emerges
> late in training, and counting is hard for these models in its own right (arXiv:2505.14172,
> arXiv:2412.18626). So tokenization leaves a model blind to spelling only until it finds another
> route to the letters, and newer models have two. Reasoning models often do what the last line
> does and spell the word out in their working text before they count. Larger models have also
> likely absorbed more spelling from training text such as dictionaries and code that manipulates
> strings.

### 3. The opening: `src/App.svelte:48-62`

Current:
> Every API bill and every context limit is counted in tokens, a unit most developers never see.
> Here is one. Models famously miscounted the R’s in “strawberry,” partly because the word
> reaches them as a single token with no letters visible inside it. Today’s models usually get it
> right, and how they work around this difficulty is part of the same story.
>
> That opaque unit is also what you pay for. API prices are quoted per million tokens, context
> windows are measured in tokens, and the same sentence can cost several times as many tokens in
> one language as in another. The sections below show where tokens come from and why counts
> differ between tokenizers, then put prices on tokens (§8) and end with a field guide for the
> token bill (§10).

Rewrite:
> Every API bill and every context limit is counted in tokens, a unit most developers never see.
> The box below shows one. Models used to miscount the R’s in “strawberry,” partly because the
> word reaches them as a single token with no letters visible inside it. Today’s models usually
> get it right, and the second box in this section shows how they get around it.
>
> API prices are quoted per million tokens and context windows are measured in them, and the
> same sentence can take several times as many tokens in one language as in another. This page
> shows where tokens come from and why tokenizers disagree on the count, prices them across
> current models (§8), and ends with a field guide to the token bill (§10).

("The second box" is `SpellItOut`, which follows `StrawberryHook` at `App.svelte:54-55`.)

### 4. §9: lede, timeline glosses and the closing paragraph

`src/App.svelte:181-183`, current:
> Tokenization is a compression trick, and a wave of “tokenizer-free” models reads raw bytes
> instead. An epilogue on where the map may be redrawn.

Rewrite:
> Tokenization began as a way to compress text, and a series of “tokenizer-free” models now
> reads raw bytes instead. The timeline below follows both.

`src/lib/FrontierTimeline.svelte:94`, current: "The arc runs from compression trick to learned, tokenizer-free chunking:"
Rewrite: "Milestones from BPE’s origin in data compression to models that learn their own chunking:"

`FrontierTimeline.svelte:23`, current: "[...] use BPE to build subword vocabularies for neural machine translation, solving its rare-word problem. BPE becomes [...]"
Rewrite: "Sennrich, Haddow & Birch use BPE to build subword vocabularies that let neural machine translation handle rare words. BPE becomes [...]" (rest unchanged)

`FrontierTimeline.svelte:51`, current: "A multiscale, patchified transformer makes byte-level modeling of very long sequences practical: evidence that tokenizer-free models can be competitive."
Rewrite: "A multiscale, patchified transformer makes byte-level modeling of very long sequences practical and gives evidence that tokenizer-free models can be competitive."

`FrontierTimeline.svelte:65`, current: "Dynamic chunking learns where to split raw bytes end-to-end, beating tokenized pipelines most on hard cases (Chinese, code, DNA). One of the strongest signs yet that the tokenizer might dissolve into the model."
Rewrite: "Dynamic chunking learns where to split raw bytes end-to-end. It beats tokenized pipelines by the widest margin on hard cases (Chinese, code, DNA)."

`FrontierTimeline.svelte:72`, current: "[...] with little extra training, and they approach the capabilities of the subword originals. The tokenizer becomes something a model can be retrained out of."
Rewrite: "Ai2 converts existing subword models into fully open byte-level models with little extra training, and the converted models approach the capabilities of the subword originals."

`src/lib/ByteVsSubword.svelte:69-74`, current:
> So why does every frontier model still tokenize? Byte-level models handle several times more
> positions for the same text, and the architectures that close the gap are recent. Pricing,
> context limits and prompt caches are all built around tokens too. Each milestone above narrows
> the gap, but so far every model priced in §8 still bills by the token.

Rewrite:
> Frontier models still tokenize because byte-level models handle several times more positions
> for the same text, and the architectures that close that gap are recent. Pricing, context
> limits and prompt caches are built around tokens too, and every model priced in §8 bills by
> the token.

### 5. "How to count exactly": `src/lib/RequestLedger.svelte:87`

Current:
> For the GPT-5 family and GPT-4o, count text locally with tiktoken or gpt-tokenizer and
> o200k_base. Allow a few more tokens per message for request framing. Anthropic’s free,
> rate-limited POST /v1/messages/count_tokens accepts system prompts, tools, images and PDFs.
> Anthropic calls its result an estimate. Claude 4.7 and later use a newer tokenizer that
> produces approximately 30% more tokens for the same text than earlier models, so recount when
> switching. Google offers the Gemini API count_tokens call. Its Python SDK also has an
> experimental local tokenizer built on open Gemma tokenizers. It covers some earlier Gemini
> models and none of the Gemini rows priced here. API responses report actual usage. OpenAI
> includes cached reads in usage.input_tokens_details.cached_tokens.

Rewrite:
> For the GPT-5 family and GPT-4o, count text locally with tiktoken or gpt-tokenizer and
> o200k_base, and allow a few more tokens per message for request framing. For Claude,
> Anthropic’s free, rate-limited POST /v1/messages/count_tokens accepts system prompts, tools,
> images and PDFs, though Anthropic calls its result an estimate. Recount when you switch Claude
> models, because Claude 4.7 and later use a newer tokenizer that produces approximately 30%
> more tokens for the same text than earlier models. For Gemini, use the API’s count_tokens
> call; the Python SDK’s experimental local tokenizer, built on open Gemma tokenizers, covers
> some earlier Gemini models and none of the Gemini rows priced here. After the call, the API
> response reports actual usage, and OpenAI lists cached reads in
> usage.input_tokens_details.cached_tokens.

## Patterns I kept on purpose in the rewrites

- One "though" in passage 5 and one colon in passage 2: each joins a claim to its direct
  qualification, and neither repeats within its paragraph.
- "So" in passage 2 marks an inference from the two cited findings; it is not a question setup.
- The roadmap sentence in passage 3 stays because a ten-section page needs one.

## Verdict in five lines

1. No word, phrase, em-dash or chat tells; the vocabulary is clean.
2. Three P1s: the closing aphorism, the strawberry paragraph's two aphorisms, and the same "narrowing, but not closed" ending in four sections.
3. §9 and §1 carry the most model voice (3.7 and 3.4 hits per 200 words); §4, §6 and §8 the least.
4. §8 reads as notes: 70 sentences, none over 30 words; merge sentences, and split the caching paragraph by provider.
5. Decide heading case once (Title Case section titles against sentence-case widget headings) and apply it to App, AtlasNav and README together.
