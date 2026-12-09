# Pass 11: editor-in-chief review (argument, structure, pacing, reception)

Reviewed 2026-12-08 at `582328a` (branch `pass-10`). Read-only; this file is the only write.

## Verdict

**Ready after P1s.** The argument now holds from screen one to the last rule: the lede states the
cost thesis, §7 and §8 pay it, §10 turns it into rules. The pass-10 restructure worked. Three
things would embarrass the essay on launch day, and all three are in the cost sections the essay
leads with: a headline multilingual number that is a Unicode-normalization artifact (Vietnamese
3.4×), a price table that announces a past date as a future price rise, and a README with no link
to the essay. None needs a restructure. After those, the main editorial weakness is §8's fine
print and a defensive, over-qualified voice in §6 and §8.

## How I read it

- Rendered text: `document.body.innerText` at 1280×900 after scrolling every section into view,
  then again with every `<details>` opened. Dumps:
  `<scratch>/chief/page.txt` (599 lines) and
  `<scratch>/chief/details.txt`; screen one:
  `<scratch>/chief/screen1-1280.png`.
- **The shared preview on 127.0.0.1:4173 was serving a blank page** from about 13:20 (dist/ was
  rebuilt at 13:19-13:20; the server then answered every asset URL with the 1,436-byte
  index.html). I read from a static copy of `dist/` taken at 13:23, served on 127.0.0.1:4391 (since stopped).
  Reported to `main`. Other reviewers' Playwright evidence gathered from 4173 after 13:20 may be
  of an empty page.
- Source: `src/App.svelte` in full, `README.md`, `index.html`, and the component lines cited below.
- Computed checks: UDHR token counts with the repo's own `src/lib/tokenize.ts`; baked prices in
  `src/lib/data/pricing.ts` against the rendered table.

**Not checked:** citations and tokenizer facts (facts lens), price correctness against provider
pages (pricing lens), line-level AI tells, mobile layout, accessibility, performance, the eight
timeline cards after 1994 and the six glitch cards after SolidGoldMagikarp (read only their
titles), `DESIGN.md`. I did not run `npm test`.

## Measurements

| | |
|---|---|
| Page height at 1280 px | 25,803 px, about 29 screens |
| Prose on the default path (rendered lines of 12+ words) | about 4,000 words, 17-18 min at 230 wpm |
| Collapsed side expeditions and image credits | about 860 words more |
| Realistic time with the widgets | 30-40 min; a skimmer who touches three widgets, about 12 |
| First dollar sign | §8, at 63% of scroll depth (16,198 px) |

Share of page height: §1 7%, §2 4%, §3 9%, §4 7%, §5 11%, §6 14%, §7 9%, §8 24%, §9 5%, §10 6%,
colophon 2%. The glitch-token curiosity (§6) is half again as long as the multilingual tax (§7),
which is the essay's strongest cost evidence.

---

## P1: fix before publishing

### P1-1. Vietnamese "3.4×" is a normalization artifact, and the Field Guide builds a rule on it

- **Where:** `src/lib/data/udhr.json` (`vi` text); rendered §7 ranking "Vietnamese 3.4×";
  `src/lib/FieldGuide.svelte:33`: "and 3 to 6 times for a few languages such as Vietnamese,
  Khmer and Amharic."
- **Problem:** the shipped Vietnamese passage is stored with decomposed diacritics (combining
  marks), not in NFC, the form Vietnamese text normally takes on the web. In NFC the same passage
  costs 1.52× English on o200k, not 3.39×. The essay's third-worst language is a property of this
  file's encoding, not of Vietnamese. This is the number a specialist checks in one minute, and
  it sits in the section the essay cites three papers for.
- **Evidence** (repo tokenizer, `countTokens` from `src/lib/tokenize.ts`, text from `udhr.json`):

  ```
  non-NFC languages: vi,bn
  cl100k vi as shipped 134 4.06x | NFC 84 2.55x | en 33
  o200k  vi as shipped 112 3.39x | NFC 50 1.52x | en 33
  o200k  bn as shipped 56 1.70x  | NFC 56 1.70x | en 33
  ```

  `vi` is 215 code points as shipped and 183 after `normalize('NFC')`. Bengali is also non-NFC
  but its count does not change.
- **Fix:** normalize the UDHR passages to NFC when the data file is generated (and add a test
  that every passage equals its NFC form). Then rewrite the rule from the recomputed ranking.
  With Vietnamese at about 1.5×, draft for `FieldGuide.svelte:33`, to be checked against the
  regenerated numbers: "With current tokenizers, the same passage often uses 1.2 to 2 times as
  many tokens outside English, and 3 to 6 times for a few languages such as Khmer and Amharic."
  The normalization effect is itself worth one sentence in §7, because it is a real cost trap:
  "The same Vietnamese sentence costs 50 tokens with precomposed letters and 112 with combining
  accents, so normalize text to NFC before you send it." (Both numbers are from the run above.)
  That also gives the Field Guide a ninth rule a bill-payer can act on today.
- I have not checked whether the 61% context-window figure or other derived numbers depend on
  `vi`; the Hindi default does not.

### P1-2. The price table announces 1 December as a future price rise

- **Where:** `src/lib/CostCalculator.svelte:138` and `:194-196`; `src/lib/data/pricing.ts:57,60,97`.
- **Current:** the Gemini 4 Argon row reads "rises to $4.00 / $20.00 per 1M tokens on
  2026-12-01". Today is 2026-12-08. The live refresh has already applied the new rate (the row
  shows $0.08 input for 20 tokens × 1,000 requests, which is $4 per 1M), so the row shows the
  new price and promises it as a future change. Offline, the baked snapshot still shows the old
  $2 / $10.
- **Second problem, same block:** two adjacent lines contradict each other for a reader. "Rates
  in this table were refreshed when you reached this section" is followed by "Prices as of
  2026-10-18". A reader cannot tell which date the numbers on screen carry.
- **Fix:** (a) hide a `priceChange` note once its date has passed, and fold the change into the
  snapshot; (b) show one freshness line, not two. Draft when the live fetch succeeds: "Rates
  refreshed just now from the community-maintained LiteLLM cost registry (15 of 15 models
  matched). Verified by hand against provider pages on 2026-10-18." Draft when it fails: "Rates
  are a snapshot verified on 2026-10-18; the live refresh did not load." TODO.md already records
  the owner's decision to refresh the lineup; this finding is about the two presentation bugs
  that survive a refresh.

### P1-3. The README is not a front door

- **Where:** `README.md` (38 lines).
- **Problem:** no link to the published essay, no image, and the first sentence describes a kind
  of artifact ("Distill-style web explainer") instead of what a reader gets. It says "anomalous
  tokens" where the essay says "glitch tokens". It never mentions the cost calculator, the
  essay's stated point. It omits what makes the repo unusual and what the colophon advertises:
  the claims ledger and review record. A reader arriving from the colophon's GitHub link, or
  from a shared repo link, has no route back to the essay.
- **Fix:** draft replacement for lines 1-9 (keep "Running locally", references and license; the
  URL is the publish target named in the brief):

  ```markdown
  # Token Atlas

  **Read it: https://jaromirsvoboda.github.io/token-atlas/**

  An interactive essay on how language models cut text into tokens and what that costs:
  type any text and see how GPT-2, GPT-4, GPT-4o and Llama 3 split it, how many more tokens the
  same passage costs in 39 languages other than English, and what a request costs across current
  OpenAI, Anthropic and Google models with output, tools and caching included.

  ![Token Atlas](public/og-card.png)

  Everything runs in the browser. The tokenizers are open lookup tables shipped as JavaScript
  (`gpt-tokenizer`, `llama3-tokenizer-js`); there is no backend and no API key. The one outside
  request fetches public price data (the LiteLLM cost map) when you reach §8.

  ## How the facts are checked

  Every factual claim is tracked with its source in
  [`research/editorial/claims-ledger.md`](research/editorial/claims-ledger.md); the reviews
  behind each pass are in [`research/editorial/`](research/editorial/). Claude and Gemini rows in
  the cost table are estimates, because neither provider publishes a tokenizer for those models.
  Found an error? Open an issue.
  ```

  Keep the minbpe #11 note as it is (it matches CLAUDE.md's wording rule). Rename "the multilingual
  tokenization tax section" consistently and say "glitch tokens".

---

## P2: should fix

### P2-1. §8 lede overclaims "the two levers that cut the bill most"

- **Where:** `src/App.svelte:169-170`: "Then see what a real request contains and the two levers
  that cut the bill most."
- **Problem:** the sentence before it says per-token price varies 100-fold between models, and
  Field Guide rule 3 says to choose the model by cost per finished task. By the essay's own
  numbers, model choice (100×) and output length outweigh compact JSON (41% on a seven-line toy
  payload) and caching. An API-bill owner will also name discounts the essay never mentions; I
  found no mention of batch pricing anywhere in `src/lib/` (`grep -i batch`: no hits). The
  superlative invites the comment and the essay does not need it.
- **Fix:** "Then see what a real request contains, and two ways to cut the bill without changing
  models: compact formatting and prompt caching." If the pricing reviewer confirms current batch
  or flex discounts, one sentence naming them in §8 and one clause in rule 3 would close the
  flank; I did not verify any such rate and propose no number.

### P2-2. Claude rows state a 30% undercount and then do not apply it

- **Where:** `src/lib/CostCalculator.svelte:180-186`; rendered rows "Claude Opus 5.5 estimated
  proprietary ≈ 20".
- **Problem:** the note says Claude 4.7 and later produce "approximately 30% more tokens for the
  same text than earlier models", but that is a comparison with earlier Claude, and the rows use
  o200k as the stand-in. The reader is left to guess whether "≈ 20" is before or after the 30%,
  and whether o200k is close to "earlier Claude" at all. A hostile screenshot is the ≈ 20 next
  to the 30% sentence.
- **Fix (prose only, no new facts):** append to the note: "That figure compares Claude with
  earlier Claude, not with o200k, so it is not applied here; treat the Claude rows as a rough
  floor and count with the endpoint below before budgeting." If "floor" is more than the
  evidence supports, drop that clause and keep "it is not applied here".

### P2-3. No dollar figure before §8

- Pass 10 put the cost promise in the subtitle, lede and §1 bridge, and swapped §6/§7. That
  fixed the framing. What still falls short: a reader who came for "what each cut costs you"
  scrolls 63% of the page before seeing a price. §2's lede already says "The unit you are billed
  for".
- **Fix:** add a fourth counter to the §2 widget (`src/lib/WhatIsAToken.svelte`), computed from
  `MODEL_PRICES` so it cannot go stale: next to "8 characters · 15 UTF-8 bytes · 9 tokens", show
  "$45 per million sends as GPT-5.5 input". (9 tokens × 1,000,000 × the $5 per 1M input rate the
  §8 table implies for GPT-5.5: $0.10 for 20 tokens × 1,000 requests.) o200k is that model's
  published tokenizer, so the figure is exact, and it changes as the reader types. One line of
  UI makes §2 through §5 read as a cost essay.

### P2-4. §8's fine print is where attention dies

§8 is a quarter of the page and has three widgets, each with its own model picker. The widgets
earn their place. The prose under them does not, in three spots:

1. `src/lib/CachingSimulator.svelte:38`: one 193-word paragraph of provider cache rules (16
   sentences, 31 numbers). Nobody reads it; everybody who needs it wants to look one thing
   up. **Fix:** turn it into a small table (rows: OpenAI GPT-5.6 and later, earlier OpenAI,
   Anthropic, Gemini; columns: minimum prefix, write price, read price, lifetime) inside a
   `<details>` titled "The cache rules behind this estimate". No fact changes.
2. `src/lib/RequestLedger.svelte:87` ("How to count exactly"): two of its sentences are the third
   telling of the same fact. Cut "Claude 4.7 and later use a newer tokenizer that produces
   approximately 30% more tokens for the same text than earlier models, so recount when
   switching." (already at `CostCalculator.svelte:183-185` and `FieldGuide.svelte:43`) and cut
   "Its Python SDK also has an experimental local tokenizer built on open Gemma tokenizers. It
   covers some earlier Gemini models and none of the Gemini rows priced here." (already at
   `CostCalculator.svelte:180-183` and `FieldGuide.svelte:8`). What remains is a clean
   three-provider recipe.
3. `src/lib/StructuredTax.svelte:60` and `:89`: the paragraph above the widget gives away the
   result ("from 34 to 20 tokens, 41% fewer") before the reader presses "Compact JSON", and the
   note below ("Whitespace can join nearby characters in a token. The live chips show what
   compacting removes.") restates the paragraph. **Fix:** open with the question and let the
   button answer it: "How much of this payload is indentation? Press Compact JSON." Move the
   34 → 20 and the tabs result (34 → 36) below the widget as the payoff, and delete line 89.

### P2-5. §6 ends by retracting its own instrument and never returns to the argument

- **Where:** `src/lib/EmbeddingCloud.svelte:252` ("It is probably not undertrained at all ...
  Distance from the centroid is a weak proxy for undertraining."), then §7 starts cold.
- **Problem:** the section opens with "A few tokens were learned by the tokenizer but barely seen
  by the model", shows a 50,257-point cloud, and closes by saying the cloud's measure is a weak
  proxy. That is honest, and it is also the last thing the reader hears before a section on a
  different subject. The longest section in the first two thirds of the essay has no stated
  takeaway and no bridge.
- **Fix:** add a closing paragraph after `EmbeddingCloud` (in `App.svelte` after line 142 or at
  the end of the cloud note). Draft: "Glitch tokens change nobody's bill. They are on this map
  because they show that a tokenizer is trained once, on its own text, before the model exists,
  and whatever that text contained or lacked stays in the vocabulary. The next section is about
  what it lacked: most of the world's languages." (The first claim is §2's "learned when it was
  built, before the model ever trained"; the last is §7's "their training text is dominated by a
  few languages".)
- **Cut in the same section:** the last sentence of the intro paragraph in
  `src/lib/GlitchTokens.svelte` ("GPT-2 also ties its input and output embeddings, so even a
  token that never appears as input still gets a training signal from the output layer, though
  it is the same generic push every unseen token receives."). It qualifies a qualification and
  a first reader cannot use it. In `GlitchTokens.svelte:82`, cut "Gallery after Rumbelow &
  Watkins, ..." (each card already says "Documented in Rumbelow & Watkins, LessWrong 2023").

### P2-6. The essay has no date

- **Where:** masthead (`src/App.svelte:40-41`) and `src/lib/Credits.svelte:18`.
- **Problem:** a piece whose central table is volatile carries no publication or revision date
  outside the pricing footnote. Distill and Ciechanowski date every piece; an undated page with
  model names in it reads as stale within months, and a reader cannot tell how stale.
- **Fix:** in the colophon, after "Created by ... and Claude.": "Published December 2026. Prices
  last checked by hand on {PRICING_VERIFIED}." Use the real publication date.

### P2-7. Three widgets are offered without a thing to look for, or without a payoff

- **§3 merge animation** (`src/App.svelte:78-81`, `src/lib/BpeAnimation.svelte:72`). The reader
  is told to scrub; the note afterwards lists the toy's caveats, not what the scrub showed.
  Draft payoff, numbers from `bpe-merges.json`: "After 57 merges the sonnet is 186 tokens instead
  of 351, and the vocabulary has grown from 39 entries to 96. Every merge trades a longer
  vocabulary for a shorter text, the trade §5 prices." Put it before the caveat note.
- **§4 comparison** (`src/lib/TokenizerComparison.svelte`). The counts sit in four column
  headers (52, 29, 23, 27 for the default) and no sentence says what they mean. Add one computed
  line under the columns: "GPT-2 needs 52 tokens for this text; GPT-4o needs 23." generated from
  the live max and min.
- **§9 timeline** (`src/lib/FrontierTimeline.svelte:94`). Nine tabs, year labels only (two both
  read "2025"), and a lead-in that summarizes the arc so the reader has no reason to open any.
  Either print the milestone titles under the years, or replace line 94 with a prompt that makes
  one click worthwhile: "Nine milestones, from a 1994 compression routine to models that learn
  their own chunks. Start at 2021, where tokenizer-free models begin."

### P2-8. Systemic voice: the caveats outnumber the claims in §6 and §8

Not a line-level note. After ten passes the prose carries its review history: many sentences end
by disarming themselves. In §6 alone: "though this page cannot measure undertraining for each
specimen", "model behavior is not tested here", "(with the opposite pattern in GPT-2 XL)", "so
distances on the drawing do not represent distances in that space", "Distance from the centroid
is a weak proxy". In §5: "(one paper's prediction, not yet consensus)", "so the table cannot
isolate the effect of size alone", "so it cannot weigh their effects exactly". Each is true and
each was added to answer a reviewer. Together they make the author sound cornered, and they bury
what the essay does know. **Direction:** one caveat per widget, stated once and placed in the
widget's note; the body paragraph states the finding. The essay earns its hedges best where it
turns one into a result, as in §1 ("The token is still opaque; the workarounds got better") and
the rawdownload finding. Related: the essay is impersonal throughout and then says "We measured
the centroid claim ourselves" (`EmbeddingCloud.svelte:225`), its only "we". Keep it; it is the
one place the author shows up, and §7 could use the same move.

---

## P3: polish

1. **Lede** (`src/App.svelte:48-52`). "Here is one." points at nothing: the widget is below and
   shows ten tokens. "part of the same story" is filler. Draft: "Every API bill and every context
   limit is counted in tokens, a unit most developers never see. The box below shows ten of
   them. One is ␣strawberry: language models famously miscounted its R's, partly because the
   word reaches them as a single token with no letters visible inside it. Today's models usually
   get it right, and the end of this section shows how."
2. **The hint line** "Hover over or tap a token to inspect its ID and bytes." renders nine times
   on the default path (`src/lib/TokenInspector.svelte:29`). Show it under the first widget of
   the page, or once per section.
3. **§7 instruction** (`src/lib/MultilingualTax.svelte:82-83`): the default is the newest
   tokenizer (o200k), so "switch to the 2023 GPT-4 tokenizer to see how much the gap has
   narrowed" sends the reader backwards. Draft: "Pick a language, then switch back to the 2023
   and 2019 tokenizers to see how much wider the gap used to be."
4. **Closing line** (`src/lib/FieldGuide.svelte:67-68`): "The map is not the territory, but the
   bill is computed on the map. Read the map." The first sentence lands: it joins the atlas
   conceit to the cost thesis and is the best line in the essay. "Read the map." is a slogan
   tacked onto it. Cut the last three words.
5. **§10 lede** (`src/App.svelte:192-193`): "Everything above, folded into the notes you would
   take into the field: rules for the token bill." Shorter: "Eight rules for the token bill, each
   with the section that backs it."
6. **Title drift.** `index.html:7` says "how LLMs cut up your text and what each piece costs";
   the subtitle and OG description say "cut your text into tokens and what each cut costs you".
   Use one wording. The browser title is what HN and a tab show.
7. **§1 bridge** (`src/App.svelte:60-62`): "The sections below show where tokens come from and
   why counts differ between tokenizers, then put prices on tokens (§8) and end with a field
   guide for the token bill (§10)." A table of contents sits beside it in the nav. Keep the
   first two sentences of the paragraph; shorten the roadmap to "If you came for the bill, §8
   has the prices and §10 the rules." That also tells the bill-payer where to jump.
8. **§5 heading run.** "Both use byte-level BPE in two stages", "Difference 1: where the
   vocabulary budget went", "Difference 2: the pre-tokenization regex": the first is a sentence,
   the other two labels. "How both work: regex, then merges" would match.
9. **Credits** (`src/lib/Credits.svelte`): the Gerland plate is credited to a named author while
   the quoted license text says "anonymous or pseudonymous due to unknown authorship". It is the
   source page's wording, but the two statements sit four lines apart. Worth a facts-lens look.
10. **No reference list.** Citations are inline arXiv ids. A short "Sources" list in the
    colophon (the papers the body cites, with titles) is what readers of this genre expect and
    costs no new claims; the ledger already holds the titles.
11. **§8 calculator default.** With a 20-token input and a 200-token reply, input cost is a
    rounding error in every row, so the table teaches "output dominates" by construction. The
    request ledger corrects this (6,540 context tokens). Consider making the ledger's totals
    feed the table, or say in `CostCalculator.svelte:174` that the example is deliberately tiny.

---

## Does each section serve the thesis?

Thesis as the essay states it: the token is the hidden unit of the bill and the context window,
and you can learn to read it.

| § | Job | Serves it? |
|---|---|---|
| 1 | Hook, shows the unit, states the cost thesis | Yes. Screen one earns the scroll: thesis in sentence one, a live widget above the fold. |
| 2 | Defines the unit; three ways to count | Yes. Short and right-sized. Best place for the first price (P2-3). |
| 3 | Where vocabularies come from | Yes, as groundwork. Needs a stated payoff (P2-7). |
| 4 | Same text, four counts | Yes. The first evidence that counts differ; needs one sentence saying so. |
| 5 | Why counts differ | Yes, but densest section. The vocabulary trade-off is the part that bears on cost. |
| 6 | Glitch tokens | No, and the essay half-admits it. It is the famous curiosity and the visual showpiece, so keep it, but give it a bridge (P2-5). |
| 7 | Multilingual tax | Yes. The strongest section: one control, one clear number, an immediate consequence. Fix P1-1. |
| 8 | The bill | Yes. Complete at last (output, request parts, counting, formatting, caching). Overlong in its notes (P2-4). |
| 9 | Tokenizer-free future | An epilogue, labelled as one. Fine at 5% of the page. |
| 10 | Field guide | Yes. The rules are specific, sourced to sections, and the ending lands. |

**Order and transitions.** The order is right and I would not move a section. Transitions exist
at §1→2, §3→5 (forward reference), §5→6 (explicit), §7→8 (implicit, works), §9→10. Missing:
§6→7 (P2-5) and §4→5, where §5's lede restarts instead of picking up §4's counts.

**Explained twice** (after pass 10's cuts): the Claude 30% sentence, three times; the Gemma
offline counter, three times; "Hover over or tap", nine times; the cache-prefix rule, at
`CachingSimulator` and Field Guide rule 5 (acceptable: a rule may restate); byte fragments, §2
and §5 (acceptable: §5 points back with "see §2"). Pass 10's repetition list is otherwise fixed.

## Reception: the five likeliest top comments

1. **ML researcher:** "Strawberry isn't a tokenization failure, models can't count; and glitch
   tokens are a GPT-2 story from 2023." **Pre-empted.** §1 says tokenization is "not the only
   obstacle" and cites two papers; §6 says the strings "belong to GPT-2", cites Land & Bartolo
   for newer models, and publishes a measurement that cuts against the simple story.
2. **Same researcher, second paragraph:** "Vietnamese 3.4× on o200k? That text is in decomposed
   Unicode. NFC gives 1.5×. And you are ranking 40 languages on one 30-word sentence." **Half
   pre-empted** ("this is one translated passage") and **wrong on the artifact** (P1-1). This is
   the comment that would hurt.
3. **Large API bill:** "Tokenizer differences are noise next to output tokens, reasoning, cache
   hit rate and which model you call. Also no batch pricing." **Mostly pre-empted**: the §8 lede
   says price varies 100-fold, "far more than the token counts do", and output, request parts
   and caching are all there. **Not pre-empted:** "the two levers that cut the bill most"
   (P2-1), the absence of batch or tiered discounts, and long-context surcharges if any apply.
4. **Claude or Gemini user:** "The Claude numbers are o200k guesses, and the page itself says
   Claude counts 30% more." **Pre-empted by disclosure** (every row says "estimated", the note
   explains why, the counting recipe is given) but the unapplied 30% is a screenshot (P2-2).
5. **Staleness and provenance:** "Says a price 'rises on 2026-12-01'; it's the 8th. And it was
   written with Claude." **Not pre-empted** on the date (P1-2, P2-6). **Pre-empted** on
   provenance: the colophon says "Created by ... and Claude" and links the full review record,
   which is the right answer and an unusual one. The README should say the same (P1-3).

A likely friendly top comment: the §7 language ranking and the request ledger are the parts
people will link to. Both deserve to be right to the decimal.

## Checked and found fine

- Subtitle, masthead and screen one: the thesis and a working widget are above the fold at
  1280×900.
- Pass-10 structure fixes held: cost in the lede, glitch tokens no longer between the
  multilingual tax and the bill, side material in collapsed expeditions, §9 labelled an
  epilogue, the ending no longer trails into license text (licenses are behind a disclosure).
- Section headings: Title Case for the ten sections, sentence case for sub-heads, consistent
  within each level. The cartographic names ("Four Mapmakers", "Terra Incognita") are used
  sparingly and each is followed by a plain description.
- The Field Guide: eight rules, each actionable, each with a section reference; rule 3 ("cost
  per finished task") answers the commonest bill-payer objection before it is made.
- Colophon: privacy statement, the single outside request disclosed, further reading limited to
  two well-chosen items, licenses verifiable in place.
- The three plates are introduced with captions that tie them to the argument; the Gerland
  caption states that its unevenness has "a different reason".
- README command list matches `package.json` scripts (`dev`, `build`, `check`, `test`);
  `LICENSE` exists.

## Five-line verdict

1. Publishable after three fixes: NFC-normalize the UDHR data and rewrite the rule built on
   Vietnamese; remove the past-dated price-rise note and the double freshness line; give the
   README a link and a real opening.
2. Structure and order are sound; no section needs to move, and the cost promise is kept from
   §7 on, though the first price still arrives at 63% of the page.
3. Attention sags in §8's fine print (a 193-word cache-rules paragraph, thrice-told caveats) and
   at the end of §6, which has no takeaway and no bridge.
4. The voice is plain and mostly free of ornament; its systemic fault is defensive
   over-qualification in §5, §6 and §8.
5. Of five predicted top comments the essay pre-empts three; the two it does not are the two
   P1 data and date errors.
