# Pass 11, re-grade 1: voice after the wave-1 rewrite

Reviewer: independent editor, 2026-12-08, branch `pass-10` at `d8b7a89`. I did not read the earlier reviews.

Method: scratch build (`VITE_BASE=/token-atlas/`, outside the repo), rendered text dumped with Playwright after scrolling every section and opening both side expeditions; then the strings the default state does not render (the six other glitch cards, the eight other timeline entries), `README.md` and the `index.html` meta. Not read: non-default widget states (other presets, other languages, other models in the ledger and cache simulator, error and fallback messages), alt text beyond the three plates, and tests. Facts were not checked; section 4 lists only what I noticed.

Measured on the 4,479 words of running prose: 228 sentences, mean 19.6 words, coefficient of variation 0.73, 24 sentences under 8 words and 28 over 30. No em dashes. No word-list tells. The rhythm is a person's. What remains is listed below.

## Verdict

The essay no longer reads like a committee. §3, §6, §7 and §9 open with a claim and end on something new. Nothing is at A yet, and one section is well short: §8 still opens with a table of contents and puts its finding third, and its caching and counting blocks are a specification sheet. The second problem is spread across the essay: byte fallback is explained six times, and `X, so Y` carries 24 sentences.

## 1. Grades

| Part | Grade |
|---|---|
| Masthead, title, meta | A- |
| §1 The strawberry | B+ |
| §2 What is a token? | A- |
| §3 Where tokens come from | A- |
| §4 The same text, four mapmakers | B+ |
| §5 Why the counts differ | B+ |
| §6 Glitch tokens | A- |
| §7 The multilingual tax | A- |
| §8 What it costs you | B- |
| §9 Is tokenization on its way out? | A- |
| §10 The field guide | A- |
| Credits and colophon | A- |
| README | B+ |

**Masthead and meta, A-.** The subtitle says what the essay is about in one line. The page title and the subtitle give two versions of the same phrase ("what each piece costs" and "what each cut costs you"), and a cut is not what is billed.

**§1, B+.** The lede is the best paragraph in the essay: bill first, definition second, a promise the widget keeps. The callout is exact. The section sags after the second widget: the note restates the sentence that precedes the widget, then runs six flat declaratives with "usually", "likely" and "often" in a row. The bridge ends on a roadmap sentence.

**§2, A-.** One idea, one counter-example, a dollar figure. "Earns its slot" and "runs the other way: 8 characters, 9 tokens" are a writer's phrases. Only the closing note holds it back: one paragraph carries the byte floor, the hatched chips, two glossed parentheses and three examples.

**§3, A-.** "Nobody writes a vocabulary by hand" and "a merge table in lead" are the voice the owner wants everywhere. The payoff paragraph reports four numbers and leaves the finding unstated, and it says "the toy" one paragraph before the toy is introduced.

**§4, B+.** The number paragraph ("the token 123 can stand for 123, 123 thousand or 123 million") is excellent. The lede's last sentence carries a list, a relative clause and an appositive at once. The paragraph under the number widget is five facts in a row with a dangling "those three tokenizers", and "measurably" stands where a number should.

**§5, B+.** The lede states the finding, and the expedition ends on a real result (no tokenizer can use fewer tokens than the row shows chunks). The section explains byte fallback four times, though, and "simplified (faithful to the shipped tables, lightly abridged)" is three qualifiers on one heading.

**§6, A-.** An anecdote, a definition, a test and its result in three sentences, and the closing paragraph is the best transition in the essay. The paragraph under the gallery is a grab-bag: two sentences in a row begin "Newer … have", the o200k oddity has no consequence, and a credit line is tacked on the end.

**§7, A-.** The lede gives three numbers and the NFC paragraph ends on its strongest one (112 tokens against 50). The cause ("training text is dominated by a few languages") is stated twice in the same words, and the studies paragraph opens with an apology.

**§8, B-.** The lede starts with "Here one message … is priced", continues with an inverted roadmap ("After the table come what …") and reaches the 80-fold finding in sentence three. "A long reply can cost more than a long prompt" understates what the sentence has just established. The legend uses a heading as the subject of a sentence. The three provider paragraphs under the cache simulator are dense enough that "Their minimum prefix" has no clear antecedent. The subsections on the request, on formatting and the first caching paragraph are good.

**§9, A-.** The lede answers the heading in two words. The closing extends the argument instead of restating it. One timeline citation carries a verification note, one entry says "far better" where §7 has the number, and the closing contradicts the timeline (section 4).

**§10, A-.** Imperative rules with numbers behind them. Rule 3's second sentence is the only claim in the guide that no section supports, and rule 4 buries its number behind a hedge.

**Credits, A-.** Plain and useful. The glitch gallery gets its fourth name here ("bestiary").

**README, B+.** Accurate, but the opening paragraph is a chain of imperatives ("Type … Compare … Meet … Then use"), which is product copy, and "Found an error? Open an issue." is a question-and-answer fragment.

## 2. Sentences that hold each section back, with replacements

### P1

**§8 lede, `src/App.svelte:185-194`.** "Here one message, with a reply, is priced on current models … After the table come what a real request contains and how compact formatting and prompt caching cut the bill without a change of model. Across the table, the price of a token varies {PRICE_SPREAD}-fold …"

> The price of a token varies {PRICE_SPREAD}-fold between the cheapest model in the table below and the dearest, far more than token counts vary. The model sets what each token costs; the tokenizer and your language set how many you send. The table prices one message, with a reply, on current models from OpenAI, Anthropic and Google and on a few older ones kept for comparison. The rest of the section shows what a real request contains, and how compact formatting and prompt caching cut the bill without a change of model.

**§8, `src/lib/CostCalculator.svelte:192`.** "… so a long reply can cost more than a long prompt."

> … so a 1,000-token reply costs as much as 3,000 to 8,000 tokens of prompt.

**§8, `src/lib/CachingSimulator.svelte:40`.** "GPT-5.5 typically keeps entries around 30 minutes, up to 24 hours, and older models 5 to 10 minutes of inactivity in memory, or up to 24 hours with extended retention. Their minimum prefix depends on request settings, so this estimate assumes 1,024 tokens."

> At OpenAI, the GPT-6 rows (GPT-5.6 and later) cache a prefix of 1,024 tokens or more and charge 1.25 times the input price to write it. The entry lasts at least 30 minutes; in the Responses API a 12-hour lifetime costs 2.5 times input to write. Earlier models charge nothing extra for writes. GPT-5.5 typically keeps an entry for about 30 minutes and at most 24 hours. Older models keep it in memory through 5 to 10 minutes of inactivity, or for up to 24 hours with extended retention. The minimum prefix on these earlier models depends on request settings, and this estimate assumes 1,024 tokens. GPT-4o, a legacy row, reads cached input at half price.

**§1, `src/lib/SpellItOut.svelte:74-86`.** "The last line puts the letters in plain view, one token each. Tokenization is one obstacle among several. Knowledge of how words are spelled emerges late in training …" The first sentence repeats the one before the widget ("each letter finally gets a token of its own").

> Tokenization is only one of the obstacles. Models learn how words are spelled late in training (arXiv:2505.14172), and counting is hard for them in its own right (arXiv:2412.18626). Today’s models usually get the count right anyway. Larger ones have likely absorbed more spelling from training text such as dictionaries and code that manipulates strings, and reasoning models, which write out intermediate steps before they answer, often do what the last line of the box does: they spell the word out in that working text and count the letters there.

**§5, byte fallback stated four times in one section** (`App.svelte:126-129`, `TokenizerInternals.svelte:84`, `:109`, `:124`), after §2 and §4 have already explained it. Keep the lede and the chip key. Replace `:109` "Where a vocabulary has no token for a character, the tokenizer falls back to its UTF-8 bytes (§2), and the count climbs. Спасибо is one o200k token and six cl100k tokens, and 約 …":

> The box shows what a missing token costs. Спасибо is one o200k token and six cl100k tokens, and 約 is one o200k token but two byte fragments in cl100k.

and `:124` "The box above changes vocabulary, merges and regex at once, so it cannot weigh each one exactly. For non-Latin scripts, though, the byte fragments are the vocabulary’s doing, since the regex only decides where each chunk ends.":

> The box above changes vocabulary, merges and regex at once and cannot separate them. The byte fragments in non-Latin scripts are still the vocabulary’s doing: the regex only decides where each chunk ends.

### P2

**§1, `src/lib/SpellItOut.svelte:49`.** "#73700" appears in two consecutive paragraphs. "With a leading space it is the single token #73700." →

> With a leading space it is the single token shown above.

**§1 bridge, `src/App.svelte:68-70`.** "… and every extra one takes room in the context window and is billed at a price quoted per million." →

> … and every extra token takes room in the context window and adds to the bill.

(The per-million unit arrives with the §2 price readout, so nothing is lost.)

**§3, `src/lib/BpeAnimation.svelte:79-86`.** "The vocabulary is the set of distinct pieces the toy knows. The token count is how many pieces the sonnet is cut into. Each merge adds … {endShare}% of its starting length." →

> The vocabulary is the set of distinct pieces, and the token count is how many of them the sonnet is cut into. Each merge adds one piece to the vocabulary and shortens the text. The sonnet starts as {startTokens} tokens drawn from {data.initialVocab.length} single characters. After all {data.steps.length} merges the vocabulary holds {endVocab} pieces and the sonnet is down to {endTokens} tokens, {endShare}% of its starting length: {data.steps.length} more pieces to store bought a text {100 - endShare}% shorter. §5 returns to that trade at full size.

**§4 lede, `src/App.svelte:112-118`.** →

> GPT-2, GPT-4, GPT-4o and Llama 3 each have their own vocabulary, so each cuts the same text differently. The presets show where they part ways most: text outside English, emoji sequences and code. On the Python preset GPT-2, the oldest of the four, needs almost twice as many tokens as the others.

**§4, `src/lib/NumberTokens.svelte:89`.** "With thousands separators, those three tokenizers cut" → "With thousands separators, GPT-4, GPT-4o and Llama 3 cut". The referent is on the far side of a widget.

**§4, `src/lib/NumberTokens.svelte:94`.** "Grouping from the left misaligns place value between the numbers in a sum, and forcing right-to-left grouping, for example with thousands separators, measurably improves arithmetic accuracy" →

> Grouping from the left matters for arithmetic, because two numbers in a sum can have their place values misaligned. Forcing right-to-left grouping, for example with thousands separators, improves accuracy by [figure from arXiv:2402.14903]

The figure must come from the paper. If none can be quoted, delete "measurably" and leave the plain verb.

**§5, `src/lib/TokenizerInternals.svelte:130`.** "The patterns, simplified (faithful to the shipped tables, lightly abridged)" → "The two patterns, abridged".

**§6, `src/lib/GlitchTokens.svelte:79-87`.** "… Newer models have undertrained tokens of their own: Land & Bartolo find them in a diverse set of models. Newer vocabularies have other oddities too. Some o200k tokens fail … Gallery after Rumbelow & Watkins …" →

> These IDs come from GPT-2’s r50k vocabulary, which GPT-3 shared. GPT-4’s cl100k splits all of them except ␣davidjl (still one cl100k token, ID 99944), and o200k, the tokenizer of GPT-4o and the GPT-5 family, splits all seven. Retiring these seven did not retire the problem: Land & Bartolo find undertrained tokens in a diverse set of newer models. o200k has an oddity of a different kind. Some of its tokens fail a decode-then-encode round trip yet can still be produced in context: \n// encodes as [198, 393] on its own, but as token 3914 after ~.

Move "Gallery after Rumbelow & Watkins, “SolidGoldMagikarp (plus, prompt generation),” LessWrong, 2023." to its own muted credit line. If the paper gives a count of models, put it in place of "a diverse set".

**§7, `src/lib/MultilingualTax.svelte:147` and `:152`.** "One passage is a small sample, and other texts give other ratios. Larger studies point the same way:" →

> One passage is a small sample, but larger studies point the same way:

and "Newer tokenizers narrow the gap, but it is likely to persist while tokenizer training text is dominated by a few languages." (the cause is already in the plate caption, `App.svelte:175`) →

> Newer tokenizers narrow the gap: Hindi fell from 9.0 times the English on GPT-2 to 1.6 on GPT-4o. It is likely to persist for as long as the imbalance in training text does.

**§8 legend, `src/lib/CostCalculator.svelte:199-204`.** "≈ estimated. How to count exactly, under the request ledger, gives each provider’s route to the real number. Here, counts for …" →

> ≈ estimated. Counts for the GPT-5 family, GPT-4o and GPT-3.5 Turbo come from their published tokenizers and are exact. No published tokenizer covers the Claude, Gemini or GPT-6 models, so their rows count with o200k as a stand-in, with no correction applied. “How to count exactly”, further down, gives each provider’s route to the real number.

**§8, `src/lib/data/livePricing.ts:83`, `src/lib/data/pricing.ts:69` and `:72`.** "Verified 2026-12-08" and "each provider’s pricing page" each appear twice in two adjacent lines, and `pricing.ts:69` has the essay’s only straight apostrophe ("provider's"). →

> Rates verified against each provider’s pricing page on 2026-12-08, in USD per 1M tokens, standard tier. Providers change rates and retire models often, so check again before you budget.

and drop the trailing "Verified 2026-12-08." from the Sources line.

**§8, `src/lib/CachingSimulator.svelte:41`.** "Reads cost 0.1 times input, except 0.05 times on Opus 5.5 and Sonnet 5.5 and 0.025 times on Fable 5.2." The paragraph above says "10%" and §10 says "2.5%". →

> Reads cost 10% of the input price, except 5% on Opus 5.5 and Sonnet 5.5 and 2.5% on Fable 5.2.

**§9, `src/lib/ByteVsSubword.svelte:68-70`.** See section 4, item 1, for the replacement.

**§9, `src/lib/FrontierTimeline.svelte:58`.** "a vocabulary about twice the size of cl100k that handles non-English text far better" →

> a vocabulary about twice the size of cl100k that cuts non-English text into far fewer tokens (in §7, Hindi drops from 5.5 times the English to 1.6)

**§10, `src/lib/FieldGuide.svelte:30`.** "Indentation and newlines are billed like any other text, although runs of spaces often share a token, so the saving depends on the payload. In the §8 example, compact JSON uses 41% fewer tokens than the same data pretty-printed." →

> Indentation and newlines are billed like any other text. Runs of spaces often share a token, so the saving varies with the payload: in the §8 example, compact JSON uses 41% fewer tokens than the same data pretty-printed.

**README, `README.md:5`.** →

> An interactive essay on how language models cut text into tokens, and what that costs. You can type any text and see how GPT-2, GPT-4, GPT-4o and Llama 3 split it, compare the same passage in English and 39 other languages, and look at the glitch tokens, such as ` SolidGoldMagikarp`, that made earlier GPT models misbehave. A cost calculator prices a request across current OpenAI, Anthropic and Google models, with output, tool definitions and caching included.

### P3

- **Masthead, `src/App.svelte:42` and `index.html:7,13,21`.** Pick one phrase. I would change the subtitle to "How language models cut your text into tokens and what each token costs you."
- **§2, `src/lib/WhatIsAToken.svelte:68-77`.** Break the note after "an “unknown” token." so the byte floor and the hatched-chip examples are two short paragraphs.
- **§3, `src/lib/FourAlgorithms.svelte:33` and `:72`, with `src/App.svelte:114`.** "its own way" three times in two sections. The §4 lede replacement above removes one; change `:72` to "Each family also marks word boundaries differently, so the same token is written three ways in three sets of vocabulary files:" only if "three" is right for the table (it lists three families plus this page).
- **§9, `src/lib/FrontierTimeline.svelte:31`.** The citation "T5 Unigram: google-t5/t5-small spiece.model (model_type UNIGRAM)" is a ledger note. Show "Kudo 2018 (arXiv:1804.10959); Kudo & Richardson 2018 (arXiv:1808.06226)" and keep the T5 evidence in the claims ledger.
- **§10, `src/lib/FieldGuide.svelte:25`.** "A cheap model that needs more retries or longer answers can still cost more" has no section behind it, while the lede promises one for each rule. → "The essay does not measure quality: a cheap model that needs retries or longer answers can still cost more, so compare cost per finished task."
- **§10 references** render as "§2,§8" and "§4,§8" with no space after the comma.
- **README, `README.md:13`.** "Found an error? Open an issue." → "If you find an error, please open an issue."
- **§8, `src/lib/CachingSimulator.svelte:40-42`.** Even after the rewrite above, the three provider paragraphs compare the same four attributes (minimum prefix, write price, read price, lifetime) across three providers. That is the one place in the essay where a table would read better than prose.
- **Credits, `src/lib/data/credits.ts:98`.** "glitch-token bestiary" → "glitch-token specimen catalog" (see term drift below).
- "dearest" (§8 lede) sits beside American spellings elsewhere (center, neighbors); "most expensive" is the plain choice, and §7 already uses it.

## 3. Cross-section problems

### Facts stated more than once

| Fact | Count | Where | Verdict |
|---|---|---|---|
| A character with no token falls back to byte fragments (◌) | 6 | §2 note; §4 note under the columns; §5 lede; §5 chip key; §5 Difference 1; §5 Difference 2 | Too many. Cut to §2, §4, §5 lede and key (P1 above) |
| Thinking is billed as output | 4 | §8 dropdown, §8 under the table, §8 ledger row, §10 | Labels are fine; nothing to cut |
| Digit runs are capped at three | 4 | §4, §5 Difference 2, §5 expedition, §10 | Acceptable: two are back-references |
| Claude, Gemini and GPT-6 rows are o200k estimates | 5 | row badges, §8 legend, ledger row label, §8 Claude paragraph, §10 rule 1 | Acceptable for a caveat this important |
| GPT-4o and the GPT-5 family use o200k | 5 | §5 label, §6, §8 legend, §8 counting, §10 | Trim the §6 gloss if space is wanted |
| A string earns a token by frequency, before the model trains | 3 | §2, §6 catalog intro, §6 closing | Keep: the §6 closing is a deliberate callback |
| "Training text is dominated by a few languages" | 2 | §7 caption, §7 studies paragraph | Cut one (P2 above) |
| Token #73700 | 2 | §1 callout, next paragraph | Cut one (P2) |
| Letters spelled out get one token each | 2 | §1, either side of the widget | Cut one (P1) |
| 🙏 is one token; 🍓 is two fragments | 2 each | §2, §5 | Tolerable; §5 uses them for a new point |
| "Verified 2026-12-08" | 2 | adjacent lines under the price table | Cut one (P2) |
| 80-fold spread, "far more than token counts vary" | 2 | §8 lede, §10 rule 3 | Fine in a summary; vary the tail phrase |
| o200k is about twice cl100k | 2 | §5, §9 timeline | Fine |

### Repeated rhetorical moves

- **`X, so Y`: 24 times in 4,479 words**, about one in ten sentences. It is the essay's default way to state a cause, and with no dashes in the text it stands out. Six of my replacements above remove one. I would bring the total under 15 by turning some into two sentences or a "because".
- **Colon before the payoff: 33 colons** in running prose. Most are earned (lists, examples). §5 and §6 use it as the standard reveal; no action beyond not adding more.
- **Hedges: 19** (likely, probably, usually, often, typically, roughly, about, tend to). Reasonable for the length. The only cluster is the §1 note (three in three sentences), fixed above.
- **"its own way": 3** (§3 expedition twice, §4 lede).
- **Sentence-final caveat**, the pattern the earlier grade complained of: I count 5 left. "(in GPT-2 XL the pattern was reversed)" §6; ", with no correction applied" §8; ", so their real total can be higher" §8; ", none of those priced here" §8; ", so tabs save nothing" §8 (this one is a finding, keep). None needs moving.
- **"Hover over or tap a token to inspect its ID and bytes."** renders 11 times. After §2 the hint could shrink to nothing until a chip is hovered.

### Voice between sections

- **"We" appears only in §6 and §7** ("We tested", "We measured", "we chose", "We normalized", "Our source"): the two sections where the authors did something and say so, and the two that read most like a person. §8 makes just as many choices (o200k as stand-in, 1,024-token assumption, 1.25 times write rate) and reports them in the passive or with "this estimate assumes". Using "we" for those choices would bring §8 into the same voice.
- **§8 changes register twice**, from essay (the request, the formatting tax) to reference sheet (how to count, the three provider paragraphs). The reference blocks are useful. They would sit better visibly set apart, as the side expeditions are in §3 and §5.
- **Multipliers are written three ways**: "1.6 times" (ledes, §7 prose), "1.6×" (widget read-outs, §10 "80×"), "80-fold" (§8 lede). Cache prices add a fourth and fifth: "10%" and "0.1 times". Suggested rule: "times" in prose, "×" in widget read-outs and tables, percentages for cache reads.
- **The glitch gallery has four names**: "specimen catalog" (plate heading), "specimens" and "cards" (prose), "Gallery" (credit line), "bestiary" (credits). Keep "specimens" and "cards".
- **cl100k first appears unexplained** in the §4 number table ("GPT-4 (cl100k)"), one section before §5 introduces the name. §2 does introduce o200k. Either drop the parentheses in §4 or add "(its tokenizer is called cl100k)" at the §1 label.

### Transitions

- §1→§2, §4→§5, §5→§6, §6→§7 and §8→§9 connect. §6→§7 is the model for the rest.
- **§7→§8 does not connect.** §7 ends on Vietnamese normalization; §8 began with "Here one message". The replacement lede links back through "your language".
- **§3→§4** has no hand-off: §3 ends on the toy caveat (or, with the expedition open, on a marker table). One sentence at the end of the toy note would do it, for example: "§4 puts four real ones side by side."
- **§2→§3** works without a bridge because the §3 lede's first sentence answers the question §2 raised.

## 4. Factual and logical slips noticed (not a fact check)

1. **P2, §9 contradicts its own timeline.** `src/lib/ByteVsSubword.svelte:68-70`: "the architectures that avoid paying for every byte date only from 2024 and 2025". The timeline's 2023 entry says MEGABYTE "reads bytes in patches". The read-out above it ("BLT and H-Net (2024 and 2025 in the timeline) group bytes into patches") leaves MEGABYTE out as well. Replacement for the closing: "That multiplier is one reason frontier models still tokenize: the architectures that avoid paying for every byte (MEGABYTE, BLT and H-Net, 2023 to 2025 in the timeline) are only a few years old. The other reason is everything built around the models: prices, context limits and prompt caches are all counted in tokens."
2. **P2, §8 and §10 disagree about cached reads.** `src/lib/CachingSimulator.svelte:22`: "10% of the input price or less on every current model in the table" (this includes Gemini). `src/lib/FieldGuide.svelte:35`: "10% or less of fresh input on current OpenAI and Anthropic models". One of the two scopes is wrong or needlessly narrow.
3. **P2, §6: the test is not quite the claim.** The lede and `src/lib/EmbeddingCloud.svelte:234-239` say Rumbelow & Watkins found glitch tokens crowding the centroid in GPT-2 small, and then that on GPT-2 small five of seven specimens are not near it. A reader will ask how both are true of the same model. As I understand the post, they searched near the centroid and found glitch tokens there, which does not imply that every glitch token is there. The closing sentence ("a search near the centroid would find two … and miss four") already frames it that way; the lede ("a published observation, that glitch tokens sit near the center") does not. Low confidence; for the facts reviewer.
4. **P3, §6 plate caption, `src/App.svelte:153`.** "the only historical map generally accepted to bear the literal inscription". The Hunt-Lenox Globe is a globe, and the ostrich-egg globe published in 2013 is usually cited as a second bearer of the phrase. Unverified by me this pass; for the facts reviewer.
5. **P3, §4.** The lede gives a figure only for the Python preset ("almost twice"), while the default preset shown first reads "2.3 times as many". Not wrong, but the first number the reader meets in the widget is larger than the one the lede singled out.
6. **P3, §10 rule 6** says "6 times for Amharic"; §7 says 6.2. "About" covers it, but 6.2 costs nothing.

## Fix order

P1: §8 lede; §8 "long reply" sentence; §8 OpenAI cache paragraph; §1 note; §5 byte-fallback repeats.
P2: the remaining sentence replacements in section 2; the two contradictions in section 4 (items 1 and 2); the `X, so Y` count; multiplier notation; "we" in §8.
P3: the rest.

With P1 and P2 applied I would expect §1 to §7, §9 and §10 at A or A-, and §8 at B+ to A-. §8 reaches A only if its two reference blocks are set apart from the essay text or tabulated.
