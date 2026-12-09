# Pass 11, re-grade 4 (independent)

Date: 2026-12-08. Branch `pass-10` at `9637c59`. Graded from the rendered page
(Pages build into `<tmp>/regrade4-dist`, served on port 4191, text
extracted with Playwright with every disclosure open, each specimen card and
timeline year selected in turn). I did not read `regrade-1..3.md`,
`editor-in-chief.md`, `voice-second-read.md` or any pass-10 review.

## Verdict

**Overall: A-.** The essay reads as one writer who measured things. Its best
passages (§3's "57 more pieces to store bought a text 47% shorter", §6's test of
the centroid claim, §7's Vietnamese NFC paragraph, the §6 to §7 handover) are A
work, and there is no committee voice left in the body: no negative
parallelism, no closing wisdom, no stock vocabulary, no restating final
paragraph. Every number I recomputed with the repo's tokenizers matches the
prose.

What keeps it from a clean A is a short list of places where the prose and the
widget in front of the reader disagree or where a sentence is bookkeeping, not
writing. Two are worth fixing before publishing: the §2 readout prints
"1 tokens" on the very preset the prose sends the reader to, and the §3 side
expedition says the three algorithms "still disagree" above a default display in
which two of them produce the identical split. Everything else is P2 or P3.

## Grade table

| Part | Grade | What holds it back (detail below) |
|---|---|---|
| Masthead, subtitle, byline | A | nothing |
| §1 body | A- | spelling paragraph carries an unsourced conjecture; cold pivot to cost |
| §2 body | A- | never says what a token is; nine sentences, none short (CV 0.36) |
| §3 body and plate caption | A | nothing |
| §3 side expedition | A- | "still disagree" contradicts the default display (P1-2) |
| §4 body | A- | "part ways most ... code" overstates what the presets show |
| §4 "How numbers are cut" | B+ | catalogue paragraph; xVal unexplained; "improves accuracy" of what |
| §5 body (regex, merges, two differences) | A- | one overloaded sentence; "The box" has two referents |
| §5 side expedition (regex) | A- | names CamelCase where the widget shows LotOfMoney; silent on the lone ␣ chunk |
| §5 "The limit" | B+ | argument zigzags; 3-figure fertility from one unnamed 11-word sentence |
| §6 body | A- | o200k digression mid-argument; two bookkeeping sentences in the result |
| §6 specimen cards | A | nothing that matters |
| §6 cloud readouts and caption | A- | "0.0% of tokens are closer" on the rank-1 specimen |
| §7 body | A- | the studies sentence; otherwise the strongest section |
| §8 body (table prose, ledger, formatting, caching) | A- | "41% fewer" then "costs less than it looks"; restated multiplier |
| §8 model notes | A- | "Prices are in USD per 1M tokens" under a table of request costs |
| §8 reference panel | A | reference material, does its job |
| §9 body | A- | the timeline hint sentence |
| §9 timeline cards | A- | MEGABYTE card's buried subject; "FLOPs" |
| §10 field guide | A | one sentence reused verbatim from §8 |
| Widget sentences and readouts | B+ | "1 tokens"; "need 0 tokens"; "0.0%" |
| Credits and colophon | A | two verification dates seven months old |
| README | A- | strained minbpe bullet |
| index.html meta | A- | four different taglines across title, og, twitter, README |

## Coverage and method

- Rendered text: 7,128 words extracted; about 4,760 words of running prose in
  276 sentences. All ten sections, all 7 specimen cards, all 9 timeline cards,
  4 disclosures, §8 notes and reference panel, credits, README, `index.html`.
- Numbers recomputed with `src/lib/tokenize.ts` (gpt2, cl100k, o200k, llama3)
  and `src/lib/data/udhr.json`: 60-odd values, all matching. Evidence, command
  `node --experimental-strip-types nums.mts` (script in the session scratchpad):
  - §1: question on cl100k = 10 tokens, `␣strawberry` = ID 73700; `"strawberry"` → `"|str|aw|berry|"`; `,strawberry` → `,str|aw|berry`; spelled out = 10 tokens.
  - §2: `café 🍓 𠜎` = 8 chars, 15 bytes, 9 o200k tokens (🍓 two fragments, 𠜎 four); `the` = 3/3/1; 🙏 = 1 token, `␣🙏` = 2 fragments.
  - §4: default 52 / 29 / 23 / 27; Python 36 / 20 / 20 / 20; `1234567` → `123|456|7` (GPT-2 `123|45|67`); `1,234,567` → `1|,|234|,|567`.
  - §5: default 18 vs 10; Спасибо 6 vs 1; 約 2 fragments vs 1.
  - §6: `\n//` → [198, 393]; after `~` → ID 3914; `␣davidjl` = cl100k ID 99944.
  - §7 on o200k: English 33 tokens; all 39 others higher (lowest Chinese 35); 31 in the 1.2 to 1.9 band; Hindi 54 (1.64), cl100k 182 (5.52), gpt2 296 (8.97); Khmer 116 (3.52); Amharic 206 (6.24); Vietnamese NFC 50.
  - §8: default text 20 o200k / 30 cl100k; JSON 34 → 20 compact, 36 with tabs; ledger 800+1,200+0+20+3,000+20+1,500 = 6,540; 80 = $8 / $0.10 per 1M input; output/input 3 (GPT-3.5) to 8.3 (Flash-Lite).
  - §9: 33 chars, 11 tokens, 60 bytes (5.45). §10: 170/33 = 5.2, 189/54 = 3.5, 103/206 = 0.5 characters per token.
- Mechanical invariants: `npx vitest run src/lib/editorial-invariants.test.ts` → 7 passed.
- Diff since the previous merge (`a2c2039..9637c59`): 29 files, +178 / -92. Every changed prose line is inside the rendered text I read.

### Not checked (silence is not a pass)

- No fact pass against external sources: no citation was fetched, no price was re-verified, and the claims ledger was neither read nor updated (the brief allows one output file). The §8 model names and rates postdate my training data, so I can only say the arithmetic on the page is self-consistent.
- The Vietnamese "112 tokens as stored" figure: the shipped JSON is already NFC, so I confirmed only the 50 (full NFD gives 151, so the source is evidently mixed; `udhr.test.ts:43` asserts 112).
- Fertility figures and centroid ranks were taken from the page, not recomputed.
- Mobile layout, dark mode, screen-reader output and the offline pricing fallback text were not read.
- Rhythm counts come from a regex sentence splitter; treat them as plus or minus one sentence per section.

## P1: fix before publishing

**P1-1. "1 tokens" in the §2 readout.** `src/lib/WhatIsAToken.svelte:90-92`.
The stat lines are `{chars} characters`, `{bytes} UTF-8 bytes`,
`{tokens} tokens`, with no singular. Pressing the **the** preset, which the
paragraph directly above cites as "a single token", shows "1 tokens (GPT-4o's
tokenizer, o200k)"; **価格** does the same, and typing one letter gives
"1 characters". The screen-reader line beside it already says "1 token", so the
plural logic exists. Fix: pluralize all three stats (`1 token`, `1 character`,
`1 UTF-8 byte`).

**P1-2. "they still disagree" above two identical splits.**
`src/lib/FourAlgorithms.svelte:33`. On load the word is *tokenization*; BPE
shows `to|ken|i|z|ation` and WordPiece `to|##ken|##i|##z|##ation`, the same five
cuts, and only Unigram differs (`to|ke|n|i|z|ation`, six tokens). The sentence
promises a three-way disagreement the first screen does not show.
Replacement: "BPE is one of three common recipes. Train all three on the same
text (Alice in Wonderland) to the same vocabulary of 1,000 pieces, and they
still do not always cut a word the same way. On the default, BPE and WordPiece
agree and Unigram splits *ken* in two; try the other words."
(Check the last clause against the other eight words before using it.)

## P2: should fix

**P2-1. §8, 41% and "costs less than it looks" read as a contradiction.**
`src/lib/StructuredTax.svelte:102`. "Compacting cuts this payload from 34 o200k
tokens to 20, 41% fewer. The indentation costs less than it looks." A reader
who has just been told 41% does not expect "less than it looks", and is never
told where the 41% went. I measured it: the same payload with indentation
removed and line breaks kept is 28 tokens, so indentation accounts for 6 of the
14 tokens saved and line breaks plus the spaces after colons and commas for 8.
Replacement (verify the 28 before shipping): "Compacting cuts this payload from
34 o200k tokens to 20, 41% fewer. Indentation is the smaller part of that: 6 of
the 14 tokens. A run of four spaces is a single o200k token, and here the last
space of each indent merges with the quote after it, as the chips show. The
other 8 are line breaks and the spaces after colons and commas. Indenting with
tabs instead raises the count to 36, so tabs save nothing."

**P2-2. §6, the result paragraph ends in bookkeeping.**
`src/lib/EmbeddingCloud.svelte:271-280`. Two sentences:
(a) "between 29% and 50% of all tokens are closer than ␣SolidGoldMagikarp,
␣petertodd, ␣TheNitromeFan or ␣davidjl" drops "to the centroid", so on first
reading tokens are closer *than a token*, and "or" makes four separate
measurements sound like one.
(b) "So on GPT-2 small, a search near the centroid would find two of the seven
and miss four whose failures are documented on the cards above. The seventh is
rawdownloadcloneembedreportprint." The last sentence exists to make 2 + 4 + 1
add up, three sentences after the reader was told about that token. It is the
weakest sentence in the essay's best finding.
Replacement for the paragraph from "The other five": "The other five sit
mid-cloud or beyond. ␣SolidGoldMagikarp, ␣petertodd, ␣TheNitromeFan and ␣davidjl
each have between 29% and 50% of all tokens closer to the centroid than they
are, and rawdownloadcloneembedreportprint is farther out than 99.9% of them.
That last one is probably not undertrained at all. It is common in
Pastebin-scraped text, and Lao Mein found it in 4,398 of 20,610 OpenWebText
files (Glitch Token Catalog). So on GPT-2 small, a search near the centroid
finds two of the seven. Of the five it misses, four have failures documented on
the cards above."

**P2-3. §6, the o200k oddity interrupts the argument.**
`src/lib/GlitchTokens.svelte:84`. "o200k has an oddity of a different kind..."
sits between "the problem outlived these seven" and the centroid test. It is
accurate (I reproduced [198, 393] and ID 3914) and interesting, but it is about
a different tokenizer and a different phenomenon, it has no stated consequence,
and the next paragraph resumes GPT-2 as if it were not there. Either move it to
the end of §5's "Difference 1" (it is a vocabulary fact) or give it the one
sentence that says why a reader should care. I cannot supply that sentence
without inventing a claim; flagging for the author.

**P2-4. §5 "The limit": the argument changes direction twice.**
`src/lib/VocabTradeoff.svelte:79-83, 137-140`. The heading promises a limit.
The first paragraph says bigger is cheaper per text but costs parameters. The
closing paragraph then cites a scaling law saying vocabularies should be far
*bigger* than they are, and only after that names the limit. The reader meets
the counter-evidence before the claim. Reorder the last paragraph, same facts:
"Because the four tokenizers also differ in training data and pre-tokenizer,
the table shows the trade-off without isolating vocabulary size. The limit at
the top end is training signal: in a very large vocabulary many tokens are
rare, the model sees few examples of each, and some embeddings end up
undertrained. §6 shows what such a token can do. Shipped vocabularies may still
sit well below that limit: one scaling law (Tao et al., NeurIPS 2024,
arXiv:2407.13623) predicts that Llama 2 70B should have had at least 216K
tokens, almost seven times the 32K it shipped with." If the §6 handover must
stay last, put the Tao sentence first and open the next with "The limit, when
it comes, is training signal".

**P2-5. §5 fertility: three significant figures from one unnamed sentence.**
`src/lib/VocabTradeoff.svelte:18-21, 83`. "on a Russian sample" is a single
11-word sentence (the Russian of UDHR Article 1, first sentence); the English
one is 14 words. The table prints 6.73, 3.27, 2.00, 1.64. A specialist will ask
what the sample is and the page does not say. Replacement for the last sentence
of the first paragraph: "The table measures compression as fertility, or tokens
per word, on one Russian sentence by default (11 words); lower is cheaper."
Consider one decimal in the table.

**P2-6. §2 never answers its heading.** `src/App.svelte:106`. House style is a
question answered in the first line. "Any text can be measured three ways"
answers "how is text measured?". The definition lives in a parenthesis in §1.
Replacement first sentence, facts already on the page: "A token is one entry in
a tokenizer's vocabulary: a whole word, a piece of a word, a single character or
a fragment of one. Any text can therefore be measured three ways: in
characters, in the UTF-8 bytes a computer stores it as, and in tokens, the
count you are billed for." This also gives the section its one short-to-long
contrast; at present all nine sentences run 14 to 31 words.

**P2-7. §4 "How numbers are cut", second paragraph is a catalogue.**
`src/lib/NumberTokens.svelte:104-113`. Five tokenizers and two papers in five
sentences. "xVal encodes each number as a single value-scaled token" names a
thing the reader has not met with an adjective that explains nothing, and
"improves accuracy" does not say of what. Replacement for the last three
sentences: "Llama 1 and 2 and Gemma give every digit its own token. xVal, a
research scheme, goes the other way: one token for every number, with the
number's value carried in the size of that token's embedding (arXiv:2310.02989).
The grouping matters for arithmetic. Grouped from the left, the pieces of two
numbers in a sum need not line up by place value, and forcing right-to-left
grouping, for example with thousands separators, makes models add more
accurately (arXiv:2402.14903)." Check "carried in the size of that token's
embedding" and "add" against the two papers; I did not fetch them.

**P2-8. §1, an unsourced conjecture in the spelling paragraph.**
`src/lib/SpellItOut.svelte:128-129`. "Larger ones have likely absorbed more
spelling from training text such as dictionaries and code that manipulates
strings." The two sentences before it carry citations; this one carries
"likely" and nothing else, and it is the sentence a specialist would quote.
Either cite it or mark it as the author's guess: "Why is less settled. Our
guess is that larger models have absorbed more spelling from training text such
as dictionaries and code that manipulates strings."

**P2-9. §8 notes: unit sentence does not match the table.**
`src/lib/data/pricing.ts:70`. "Prices are in USD per 1M tokens, standard tier"
sits under a table whose columns are request costs in dollars. Only the notes
($16 / $60) and the readouts use per-1M rates. Replacement: "Rates quoted in
the notes are USD per 1M tokens, input / output, standard tier."

## P3: polish

1. **§1 pivot.** `src/App.svelte:93`. "How many tokens a text becomes depends on the tokenizer and on the language" starts cold after a paragraph on spelling. One linking clause: "The strawberry is a curiosity; the count is what you pay for. How many tokens a text becomes depends ..." (this is the essay's stated positioning, and it is a real contrast, not a reveal).
2. **§1.** `SpellItOut.svelte:123-124`. "Models pick up how words are spelled late in training" parses first as "spelled late". "Models learn spelling late in training".
3. **§4 intro.** `src/App.svelte:149`. "The presets show where they part ways most: text outside English, emoji sequences and code." On the Python preset GPT-4, GPT-4o and Llama 3 tie at 20; only GPT-2 differs. "...and, for GPT-2, code."
4. **§4.** The Strawberry preset uses a straight apostrophe (`R's`, `TokenizerComparison.svelte:22`); §1 uses a curly one. Both are 10 tokens on all four, so it is typographic drift only.
5. **§4 empty state.** `TokenizerComparison.svelte:84`. "All four tokenizers need 0 tokens for this text." Show nothing, or the input label.
6. **§5 regex side expedition.** `RegexPlayground.svelte:50`. "Under o200k, CamelCase breaks at the case change" while the chips show `␣Lot|Of|Money`. Name what is on screen: "Under o200k, LotOfMoney breaks at each capital." The same paragraph says "A leading space stays glued to the word after it" directly under a cl100k row with a lone `␣` chunk before `123`; add "but not to a number: cl100k and o200k leave that space as a chunk of its own".
7. **§5 Difference 2.** `TokenizerInternals.svelte:137`. "CamelCase becomes Camel and Case, and a combining mark stays in its word's chunk, where cl100k splits the word at the mark." Two unrelated facts joined by "and", and "where" meaning "whereas". Split: "CamelCase becomes Camel and Case. A combining mark stays in its word's chunk; cl100k splits the word at the mark."
8. **§5.** `TokenizerInternals.svelte:123`. "The box shows what a missing token costs" is two subsections below the box; "The box at the top of this section".
9. **§5.** `TokenizerInternals.svelte:117`. "With the extra ~100,000 slots" is the only tilde in running prose. "With about 100,000 more slots".
10. **§6 cloud readout.** `EmbeddingCloud.svelte:323`. For ␣externalToEVA the template prints "is the closest of all tokens to the centroid. In the original 768-dimensional space, 0.0% of tokens are closer to the centroid than it is: rank 1 of 50,257". Special-case rank 1: "is the closest of all 50,257 tokens to the centroid in the original 768-dimensional space."
11. **§6.** State the distance used for centroid rank (the caption names cosine only for UMAP). One word in the caption closes a specialist's first question.
12. **§7.** `MultilingualTax.svelte:218`. "text in languages that need more tokens per word costs more to process, takes longer and fills a context window sooner" restates its own premise in its first clause. "Larger studies point the same way. Petrov et al. (2023, arXiv:2305.15425) find that such text costs more, takes longer and fills a context window sooner; Ahia et al. (2023) and Lundin et al. (2025) find that speakers of those languages tend to pay more for poorer results."
13. **§8.** `CostCalculator.svelte:238`. Sentence two multiplies sentence one by 1,000. Merge: "Every model here charges 3 to 8.3 times as much for an output token as for an input token, so a 1,000-token reply costs as much as 3,000 to 8,300 tokens of prompt, and a reasoning model's thinking is billed as part of the reply."
14. **§8 caching.** `CachingSimulator.svelte:33`. The subsection opens on the price of a cache read before saying what is cached. Open with one clause the rest already implies: "Providers bill a repeated prompt prefix at a discount. Reading from the cache costs ..."
15. **§8 ledger.** `RequestLedger.svelte:101`. Prose gives 286 for Haiku 5.5 with auto or none and says no figure exists for Opus and Sonnet 5.5 with any or tool; Haiku 5.5 with any or tool (406 in the data, line 52) is left unstated. Either add it or say "up to 589 on Sonnet 4.6" covers the published maxima.
16. **§9 hint.** `FrontierTimeline.svelte:97`. "Select a year; the tokenizer-free entries start with pretrained models in 2021" trips over the body's "since at least 2015". "Nine milestones from 1994 to 2025. Select a year. The 2015 byte model is not among them; the tokenizer-free entries begin with the first pretrained ones, in 2021."
17. **§9 MEGABYTE card.** `FrontierTimeline.svelte:52`. Eleven words before the verb. "MEGABYTE is a multiscale transformer that reads bytes in patches. It handles sequences of over a million bytes and performs competitively with subword models."
18. **§9 BLT card.** `FrontierTimeline.svelte:59`. "FLOPs" is the only undefined unit on the page: "up to 50% less computation (FLOPs) at inference".
19. **§10 rule 5.** `FieldGuide.svelte:38`. "The cache matches the exact token sequence" is §8's sentence verbatim. "A cache hit needs the same tokens in the same order: one changed byte ..."
20. **Tic words.** "every" 22 times in about 4,760 words of prose (§1 opens with two, §8 has seven), "only" 12. None is wrong; five or six could go. Colon-plus-payoff carries roughly one sentence in nine, which is where the banned dashes went; it is most noticeable in §7's lead and §8's notes.
21. **Digit grouping is stated four times** (§4, §5 Difference 2, §5 side expedition, §10 rule 7) and "no merge crosses a chunk" twice within §5. §10 is entitled to its repeat; §5's side expedition could say "as above".
22. **Credits.** `src/lib/data/credits.ts:67`. Two image licences read "verified 2026-05-24" beside three at 2026-12-08. Re-verify or accept the visible age.
23. **Meta.** `index.html:14, 21`. `<title>` says "what tokens are and what they cost"; og and twitter titles say "how language models cut text into tokens, and what tokens cost"; the masthead says "what each token costs you"; README says "what that costs". Pick the og wording for `<title>` too.
24. **README.** The minbpe bullet works hard to justify itself ("because showing people the intermediate steps helps them"). "suggests that minbpe reuse tiktoken's token-visualisation code (`_educational.py`). The §3 animation shows the same intermediate steps for a toy BPE."

## Rhythm (sentence words, regex split)

| Part | Sentences | Mean | CV | under 8 words | over 30 words | Note |
|---|---|---|---|---|---|---|
| §1 | 23 | 15.0 | 0.51 | 3 | 1 | healthy |
| §2 | 9 | 20.8 | 0.36 | 0 | 1 | flat; see P2-6 |
| §3 | 23 | 15.3 | 0.47 | 3 | 1 | healthy |
| §4 | 12 | 21.5 | 0.40 | 1 | 2 | borderline; numbers paragraph |
| §5 | 39 | 18.7 | 0.43 | 2 | 3 | acceptable, dense |
| §6 | 42 | 15.4 | 0.56 | 9 | 3 | best on the page |
| §7 | 20 | 20.2 | 0.43 | 1 | 2 | 55% of sentences in the 15 to 25 band |
| §8 | 58 | 15.4 | 0.54 | 8 | 4 | healthy (notes included) |
| §9 body | 6 | 12.3 | 0.37 | 2 | 0 | too short to judge |
| §9 timeline | 9 | 16.2 | 0.40 | 0 | 0 | flat, reference register |
| §10 | 23 | 17.6 | 0.50 | 4 | 1 | healthy |
| Whole | 284 | 16.8 | 0.50 | | | inside the human range |

§7 is the only long section where more than half the sentences sit in the 15 to
25 band; splitting the studies sentence (P3-12) moves it.

## Contradictions and prose-versus-widget checks

- §3 side expedition: "still disagree" versus identical BPE and WordPiece cuts on load (P1-2).
- §2: prose "a single token" versus readout "1 tokens" (P1-1).
- §8: "41% fewer" versus "costs less than it looks" (P2-1).
- §9: "since at least 2015" versus "entries start ... in 2021" (P3-16); reconciled by the 2021 card, clumsily.
- §4: "part ways most ... code" versus a three-way tie on the Python preset (P3-3).
- No numeric contradiction between sections: 6.2, 3.5, 1.6 / 5.5 / 9.0, 80, 41%, 34 / 36, 10% and 2.5% agree wherever they recur (§7, §8, §9 timeline, §10).

## Transitions

Good: §1 → §2 (roadmap), §4 → §5 ("The counts in §4 differ even between..."),
§5 → §6, §6 → §7 (the best on the page), §7 → §8 (Amharic's 6.2 against the
80). Weak: into §4's "How numbers are cut" (no bridge from languages to
digits; one clause such as "Numbers show the same arbitrariness" would do, if
the author accepts the word), and around §6's o200k paragraph (P2-3). §4 ends
on a citation and has no last line of its own; §5 picks it up, so it reads
acceptably.

## Adversarial reader

- The screenshot sentence is the "1 tokens" readout (P1-1).
- The claim a specialist tests first is §6's centroid result. It survives as written because the prose says GPT-2 small, says seven specimens, and says the original authors saw the reverse in GPT-2 XL. Naming the distance (P3-11) is the remaining gap.
- The fertility table (P2-5) is the number most exposed to "on what corpus?".
- The Claude, Gemini and GPT-6 rows are o200k stand-ins beside Anthropic's own "approximately 30% more tokens" statement. The page discloses this three times (≈ marks, the note under the table, the reference panel), which is enough; do not soften it.

## Counts

P1: 2. P2: 9. P3: 24.
