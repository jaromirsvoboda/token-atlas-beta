# token-atlas: language, flow and narrative review (pass 10)

## Verdict
1. The essay is close to shipping. At sentence level it is clean, with almost no stock AI vocabulary, but it repeats itself. The vocabulary trade-off, byte fallback, the pre-tokenizer regex and the tokenizer-free papers are each explained two to four times.
2. The worst flow problem is the cost hook. It is absent from the first screen, and the subtitle does not mention it. Money first appears at §6 and becomes the subject only at §8, about 70% of the way down.
3. There are two self-contradictions a first-time reader will hit. In §2, the default demo has more tokens than characters (8 chars, 9 tokens, measured) right after the prose says tokens are "a shorter sequence". In §7, the footnote "every id above is a single token only in that vocabulary" contradicts the davidjl card's "still one token… The lone survivor".
4. Em-dashes are gone, but colons have taken over their job: about 55 colon punch-beats in roughly 3,500 words of prose. "Not X, Y" is the dominant tell, and it sits in three of the ten section ledes, the most-read lines.
5. Order: swapping §6 and §7 would put glitch tokens straight after their §5 setup and the multilingual tax straight before §8's cost section. The ending's closing line is good, but the page then trails off into license boilerplate.

Coverage: I read App.svelte, all 20 prose components, glitchTokens.ts, pricing.ts strings, credits, AtlasNav, index.html and the README myself, in App order. I did not use qwen: the prose is only about 3,500 words, and qwen was later reported unavailable. To check two numbers I wrote two temporary scripts in the repo root, because node needs the repo's modules, and deleted them; `git status` is clean. The share card and README are covered only briefly.

---

## Whole-piece findings

**W1 · P1 · The first screen makes no cost promise.** The subtitle (`App.svelte:39`) "An interactive map of how language models read text." and the §1 lede are pure curiosity. CLAUDE.md and DESIGN §1 say: "lead with practical token-economic literacy… The strawberry is the 5-second hook." Right now strawberry is the whole first screen. An HN reader in 2026 has seen strawberry a hundred times, and nothing on screen says why to keep going. Fix: put the cost hook in the subtitle and the first lede sentence (proposals in §T below).

**W2 · P2 · The arc order.** The actual order is hook (§1), mechanism (§2–5), §6 multilingual, §7 glitch, §8 cost, §9 frontier, §10 field guide. Two problems:
- §5 ends on a setup: "rarer tokens get less training signal, which is exactly how undertrained 'glitch' tokens are born" (`TokenizerInternals.svelte:135-137`; again at `VocabTradeoff.svelte:97-99`). Its payoff then waits a whole section.
- §6 ends on "costs that much more to send" (`MultilingualTax.svelte:125`), but §7 then turns to curiosities before §8 returns to money.

Swapping §6 and §7 fixes both: §5 → glitch → multilingual → cost. The invariant test guards the §-refs, so `VocabTradeoff.svelte:99` "§7", the FieldGuide refs, "Plate VII" (`GlitchTokens.svelte:14`) and the AtlasNav order all need updating. If you keep the current order, add a one-line bridge at the end of §6 that points forward to §8.

**W3 · P1 · Repetition: the biggest drag on attention.**
- **Vocabulary trade-off, said twice in a row.** The "'Better' is a trade-off" subsection (`TokenizerInternals.svelte:130-138`) and the VocabTradeoff intro and note (`VocabTradeoff.svelte:47-51, 90-99`) both make the same five points: vocab × d_model, softmax, diminishing returns, English barely moves, rare tokens become glitch tokens. Cut the TokenizerInternals subsection.
- **The regex mechanism, stated four times within §5.**
  - `TokenizerInternals.svelte:85-87`: "merges can never cross those chunk boundaries"
  - the expedition lede, `App.svelte:107-108`
  - `RegexPlayground.svelte:24-26`: "never merges across a boundary"
  - `RegexPlayground.svelte:52-54`: "merges never cross these chunks"

  Keep one statement in TokenizerInternals and one recap in the note.
- **Byte fallback, explained three times.** `WhatIsAToken.svelte:61-67`, `TokenizerInternals.svelte:76-80` and `TokenizerInternals.svelte:103-110`. "Hover any chip for its id and bytes" also appears twice, and the inspector strip already says it.
- **The tokenizer-free papers, listed twice in §9.** The FrontierTimeline cards are followed by `ByteVsSubword.svelte:61-67`, which re-lists ByT5, MEGABYTE, BLT ("up to 50% fewer inference FLOPs", twice) and H-Net ("Chinese, code, DNA", twice).
- **"A token count is a property of the tokenizer, not the model."** It appears verbatim at `TokenizerInternals.svelte:41` and again at `CostCalculator.svelte:134`.
- **"Compression trick/step", three times in §9.** `App.svelte:168`, `FrontierTimeline.svelte:76` and `ByteVsSubword.svelte:29`.
- **"~40% cheaper", twice.** `StructuredTax.svelte:73` and `FieldGuide.svelte:18`. The second is fine because it is the recap.
- **"Reverses for GPT-2 XL", twice.** `GlitchTokens.svelte:23` and `EmbeddingCloud.svelte:188-189`.

**W4 · P1 · Payoffs sit in small grey type.** Several sections put their actual answer in the 0.85rem muted `.note`:
- the strawberry fix that the §1 lede promises ("the fix is part of the same story"), at `SpellItOut.svelte:77-89`;
- the answer to §9's question "So why do we still tokenize?", at `ByteVsSubword.svelte:67-71`;
- the only sentence tying caching back to tokenization, at `CachingSimulator.svelte:82-84`.

Move each of these into body text.

**W5 · P2 · "Not X, Y" in the ledes, and colons doing the em-dash's old job.**
- Ledes: §2 "Not a letter, not a word: a chunk…" (`App.svelte:58`), §3 "Tokens aren't designed; they're learned" (`:67`), §9 "a compression trick, not a law of nature" (`:168`).
- More inside TokenizerInternals:
  - `:41` "…of the tokenizer, not the model"
  - `:97` "the win isn't the raw size, it's where…"
  - `:115` "a tidy-up rather than the main event"
  - `:119` "…not whether a script compresses well"
  - `:130` "…not a free lunch"

  That makes five in one component; by the cluster rule (≥3 hits) the passage needs a rewrite.
- Colons used for punch: `SpellItOut.svelte:79-80` has two in one sentence ("tractable: proof…", "wall: character…"). The four-item list after "where it counts:" in `ByteVsSubword.svelte:62` is fine.

**W6 · P2 · The atlas metaphor.** It mostly lives in headings and ledes, where it belongs, and the closing line pays it off. Three places strain it:
- **"Alphabet" means two things.** In §2 it means the 256 byte values: "Every tokenizer's alphabet bottoms out at the 256 possible byte values" (`WhatIsAToken.svelte:62`). In §7 it means the vocabulary: "cannot read its own alphabet there" (`App.svelte:139`).
- **Map, museum, catalog and cabinet all appear in §7.** The lede uses map ("ragged edge"), then "museum" (class) and "Plate VII · Specimen catalog", then "the cabinet above" (`EmbeddingCloud.svelte:160`). This is defensible as the planned bestiary sub-aesthetic, but "Plate VII" is the only numbered plate in the essay.
- **The Berghaus caption mixes print and speech.** "the languages spoken loudest in 19th-century print are the ones spoken cheapest in 2026 tokens" (`App.svelte:126`). It is a good line with a causal overreach that a skeptic will notice (the path is web-corpus composition, not 19th-century print).

**W7 · P2 · The ending.** The closing line "The map is not the territory, but the bill is computed on the map. Read the map." (`FieldGuide.svelte:54-55`) extends the essay instead of restating it; keep it. The page then ends with "Image Credits" and verbatim license quotes. There is no source link, no "everything runs in your browser", and no further reading (Karpathy's video, minbpe). Add a short colophon before Credits.

**W8 · P2 · Is the "token-economic literacy" promise kept?** Mostly, through §8 and the Field Guide. Three gaps a developer audience will notice:
- §8 prices **input only** (`CostCalculator.svelte:86`), with no sentence saying so or noting that output is several times dearer.
- **Billed reasoning tokens** are never mentioned, even though §1 brings up reasoning models.
- **Context-window** consumption, half of the DESIGN §1 promise, appears only as the §6 percentage.

**W9 · Factual doubts (one line each, for the fact desk).**
- `FieldGuide.svelte:28` "often 2 to 3 times": on the essay's own UDHR data, o200k puts only 7 of 39 non-English languages at 2× or more. The figure holds for cl100k.
- `App.svelte:145` "the only surviving historical map… HC SVNT DRACONES": the Ostrich Egg Globe (c. 1504) also bears it. This is an HN magnet.
- `GlitchTokens.svelte:78` "a GPT-2 (r50k) phenomenon": the cards themselves cite text-davinci-003 and GPT-4.
- `glitchTokens.ts:47` "Pristis (flying fish)": Pristis is Latin for sawfish.
- `App.svelte:126` "the first atlas plate attempting…": I doubt the "first".
- Pricing was verified 2026-06-11, four months ago. GPT-3.5 Turbo's note says shutdown is "2026-10-23", six days from now.

---

## Section-by-section findings with rewrites

### Masthead and share text
1. **P1** `index.html:7`: `<title>Token Atlas — how language models read text</title>`. It has an em-dash, which the invariant test does not scan, and no cost hook. Rewrite: `<title>Token Atlas: how LLMs cut up your text, and what each piece costs</title>`.
2. **P1** `index.html`: there is no `<meta name="description">` and no `og:`/`twitter:` tags, so a Twitter or Slack share card would be blank. DESIGN §11 calls Twitter "the biggest signal lift". Add a description using the subtitle below.
3. **P1** `App.svelte:39`: "An interactive map of how language models read text." See §T.

### §1 The Strawberry
4. **P1** `App.svelte:46-49`: "Why did … famously stump frontier models? Because a model doesn't see letters by default; it sees tokens. Today's models usually get it right, and the fix is part of the same story." Replace with the opening in §T.
5. **P1** `SpellItOut.svelte:83-84`: "Tokenization just makes the model spelling-blind *by default*. That default is also why current models usually pass the strawberry test." Read literally, being spelling-blind is why models pass. Rewrite: "Tokenization makes the model spelling-blind *by default*, and a default can be worked around. That is why current models usually pass the strawberry test."
6. **P1** `SpellItOut.svelte:77-89`: the whole fix paragraph is in `.note muted`. Move it to body text; it is the payoff the lede promises. Also split the double-colon sentence at `:79-80`: "Spelling the word out turns each letter into its own token, and counting becomes tractable, which proves the information is recoverable. Tokenization is not the only obstacle. Character knowledge emerges late in training, and counting is hard in its own right (arXiv:2505.14172, arXiv:2412.18626)."
7. **P2** `StrawberryHook.svelte:37`: "Ask GPT-4:". Nothing answers, so a reader expects a model reply and gets none. Rewrite: "Type a prompt. This is what GPT-4 actually receives:"
8. **P2** `StrawberryHook.svelte:47-52`: the callout says "not" twice and names the token id twice. Rewrite: "Here GPT-4 packs **␣strawberry**, leading space included, into **one token** (#{id}). The model receives that number, and the **{hiddenRs}** R's inside it are invisible. It can count them only if it learned the word's spelling somewhere else in training."
9. **P3** `SpellItOut.svelte:48-55`: "Both. Which one depends on what's around it: the same letters get re-cut…" is wordy; the closing "Each line below shows…" says what the label already says. Rewrite: "So is **strawberry** one token or several? It depends on its neighbours. With a leading space it is the single token #73700; in quotes it splits into subwords; after a comma it splits differently again. Edit any line:"

### §2 What Is a Token?
10. **P1** `WhatIsAToken.svelte:37-39`: "…a longer sequence of **bytes**, and a shorter sequence of **tokens**." The default `café 🍓 𠜎` measures 8 characters, 15 bytes and **9 tokens** (o200k, computed with gpt-tokenizer), so the reader's first experiment contradicts the sentence. Rewrite: "The same text is, at once, a sequence of **characters**, a usually longer sequence of **bytes**, and a sequence of **tokens** that is shorter for common text and longer for rare characters. The default below is one of the longer cases." Or change the default to text that shows compression.
11. **P2** `App.svelte:58-59` lede: "Not a letter, not a word: a chunk the tokenizer learned. Underneath, all of it is just bytes." It is negative parallelism, and the component's first sentence (`WhatIsAToken.svelte:35-36`) repeats it. Rewrite the lede: "The unit you are billed for is a chunk of text the tokenizer chose, and every chunk is built from bytes."
12. **P2** `WhatIsAToken.svelte:35`: "a chunk the tokenizer learned during training". "During training" is ambiguous, and §7 depends on the difference between tokenizer training and model training. Rewrite: "a chunk the tokenizer learned when it was built, before the model ever trained".
13. **P2** `WhatIsAToken.svelte:56`: "tokens (o200k)". This is the first time the reader sees "o200k", and it is not defined until §5. Rewrite: "tokens (GPT-4o's tokenizer, o200k)".
14. **P2** `WhatIsAToken.svelte:70-74` and the `MARKERS` table: the chips in this essay show a leading space as **␣**, which the decoder ring never mentions, while the ring lists Ġ, which the reader never sees here. Add a row: `{ mark: '␣', who: 'This atlas', means: 'a leading space, drawn visibly' }`. Shorten the heading to "Where did the spaces go?"
15. **P3** `WhatIsAToken.svelte:66-67`: cut "Hover any chip for its id and bytes." The inspector strip already says it.

### §3 Where Tokens Come From
16. **P2** `App.svelte:66-70`: "Tokens aren't designed; they're learned. … (characters here, raw bytes in real GPT tokenizers; see §2) … Scrub through it building a vocabulary from scratch." Rewrite: "Nobody designs a vocabulary by hand. Byte-pair encoding starts from single characters (raw bytes, in real GPT tokenizers) and keeps fusing the most frequent adjacent pair. Scrub through it as it builds a vocabulary from scratch."
17. **P2** `App.svelte:76` plate caption: "The compositor builds words letter by letter… much as a tokenizer learns to merge bytes into ever-larger subword units." The analogy runs backwards, since the compositor does not merge anything. Printers' real equivalent of BPE is casting frequent letter pairs as ligatures and frequent words as single logotypes. Rewrite: "A compositor sets words from single letters, but printers also cast the commonest pairs and words (fi, fl, *the*) as one piece of type to save effort: a merge table in lead." The fact desk should verify the logotype detail.
18. **P2** `BpeAnimation.svelte:71`: `{bpe.source}` renders as a bare "William Shakespeare, Sonnet 18 (public domain)". Rewrite: "Training text: Shakespeare, Sonnet 18 (public domain)."
19. **P2** `FourAlgorithms.svelte:22-25`: "Same training corpus, same vocabulary budget: only the *algorithm* differs." It starts with no bridge from the animation and switches corpus (Sonnet 18 to Alice) without saying so. Rewrite: "BPE is one of three common recipes. Train all three on the same text (*Alice in Wonderland*) with the same 1,000-token budget, and each still splits a word its own way:" Move "verified against Hugging Face's output" (spelling: "Hugging Face") into a muted footnote.
20. **P2** `FourAlgorithms.svelte:57-60`: the note repeats the column subtitles almost word for word ("replays a ranked merge list" / "greedy longest-match" / "Viterbi"). Cut it down to the new information: "GPT-style tokenizers add one twist: they run BPE over raw *bytes*, which is why they never need an 'unknown' token." This also removes the undefined `[UNK]`, which §2 calls "unknown".
21. **P3** For API developers, WordPiece and Unigram are a detour. Consider putting FourAlgorithms inside a `<details class="expedition">` like the regex playground.

### §4 Four Mapmakers
22. **P3** `TokenizerComparison.svelte:42`: "watch each model split it differently". §5 and §8 insist "a property of the tokenizer, not the model". Rewrite: "Type anything; watch each tokenizer split it differently:"
23. **P2** `NumberTokens.svelte:45`: "Numbers aren't tokenized digit-by-digit." The note at `:76-78` then says Llama 1, Mixtral and Gemma do exactly that, so the opening is an unhedged universal. Rewrite: "GPT-4, GPT-4o and Llama 3 don't tokenize numbers digit by digit. They chop digit runs into groups of up to three, left to right, so the token `123` can mean 123, 123 thousand or 123 million depending on what follows. Type a number:" This makes "place value" concrete.
24. **P3** `NumberTokens.svelte:76-78`: "Per-digit tokenization is a different lineage: Llama 1, Mixtral and Gemma, not Llama 3." Rewrite: "Llama 1, Mixtral and Gemma take the other route and give every digit its own token."
25. **P3** Label drift: "GPT-4" (Comparison), "GPT-4 (cl100k)" (Numbers, Vocab), "GPT-4 · cl100k" (Regex), "cl100k (GPT-3.5)" (`CostCalculator.svelte:136`). Pick "GPT-4 (cl100k)" everywhere; in §8, "cl100k (GPT-3.5/4)".

### §5 Under the Hood
26. **P1** Contradiction. The `TokenizerInternals.svelte:113` heading "(a minor tweak)" and `:115` "a tidy-up rather than the main event" sit right before the expedition lede (`App.svelte:107-109`): "It is the most consequential regular expression in the industry". The two can be reconciled (the regex matters; the difference between versions is minor), but a reader stops here, and the superlative will draw eye-rolls. Rewrite the expedition lede: "Before any merging, a hand-written regex slices the text into fragments that merges can never cross. Every GPT tokenizer since GPT-2 depends on one. Poke it here."
27. **P2** `App.svelte:98-101` lede against `TokenizerInternals.svelte:41-44`: both ask why two OpenAI tokenizers disagree. Keep the lede and trim the component's opening to: "`cl100k_base` (GPT-3.5/4) and `o200k_base` (GPT-4o and newer) come from the same lab. Edit the box and watch where they disagree."
28. **P2** `TokenizerInternals.svelte:96-97`: "But the win isn't the raw size, it's *where the extra ~100k slots went*." Rewrite: "What matters is *where the extra ~100k slots went*."
29. **P2** `TokenizerInternals.svelte:103-110` repeats the byte-fallback paragraph from §2 and the legend at `:76-80`. Keep only the comparison: "The cost of fallback shows in the counts: `Спасибо` is one o200k token and six cl100k tokens, and a CJK character or emoji is one o200k token but several cl100k fragments (hatched). Plain English barely differs; both cover Latin text densely."
30. **P2** `TokenizerInternals.svelte:115-119`: "The regexes differ too, but this is a tidy-up rather than the main event. … It mostly changes chunk boundaries, not whether a script compresses well." That is three downplays in four lines. Rewrite: "The regexes differ too, but less. Both cap digit runs at three; o200k also splits letter runs by case and Unicode category, which handles CamelCase and combining marks more cleanly. These changes move chunk boundaries; they do little for how well a script compresses."
31. **P1** `TokenizerInternals.svelte:130-138`: delete the "'Better' is a trade-off, not a free lunch" subsection, which VocabTradeoff repeats right below (W3). This also removes a cliché and a negative parallelism.
32. **P2** Order inside §5: the regex `<details>` (`App.svelte:104-112`) sits between the trade-off setup and the VocabTradeoff widget. Move it after `<VocabTradeoff />`, or move the regex discussion directly after "Difference 2".
33. **P2** `VocabTradeoff.svelte:76`: "Fertility (tok/word)" is the first use of the term, in a table header, with no definition. Its last sentence (`:51`) gets the definition added: "…so it also **inflates the model**. The table measures compression as *fertility*: tokens per word, lower is better."
34. **P2** `VocabTradeoff.svelte:94-96`: "predict a 70B model deserves a ~216K vocabulary, far larger than the 32K it shipped with". It is unclear which model "it" is. Rewrite: "predict that Llama 2 70B should have had a ~216K vocabulary instead of the 32K it shipped with."
35. **P3** `VocabTradeoff.svelte:99`: "the very mechanism behind" → "the mechanism behind".

### §6 Multilingual Tax
36. **P1** `MultilingualTax.svelte:63`: the widget opens with buttons, and the reader learns what the passage is only from the source line at the bottom. Add before `.controls`: "Below is Article 1 of the Universal Declaration of Human Rights, one of the most-translated texts on Earth, in N languages, ranked by what it costs in tokens. Pick one."
37. **P1** `MultilingualTax.svelte:105-128`: the citation-heavy window paragraph comes before the headline ratio. Swap the two blocks so "{Korean} costs **2.6×** as many tokens as English" comes first. Then trim the ratio sentence, which repeats the window paragraph's "fills the context window": "…as many tokens as English for the same sentence."
38. **P2 · ADVERSARIAL** `MultilingualTax.svelte:8`: the default is `cl100k` (2023). Measured on this file's data, Korean is 2.58× under cl100k and 1.55× under o200k, the tokenizer of the current GPT models. A hostile reader will say "you picked the old tokenizer to make the number scarier." Either default to o200k and let the reader click back to GPT-4 (Amharic at 6.2× under o200k still makes the point), or label the button "GPT-4 (2023)". Button order `GPT-4, GPT-4o, GPT-2` (`:10-14`) should be chronological, as everywhere else.
39. **P2** `MultilingualTax.svelte:113-114`: "the skew is structural until training corpora and tokenizer budgets are reweighted away from English." Rewrite: "the skew persists for as long as tokenizer training data is dominated by English."
40. **P3** `App.svelte:126`: "the languages spoken loudest in 19th-century print are the ones spoken cheapest in 2026 tokens." Rewrite: "The languages that dominated 19th-century print still dominate the web text tokenizers learn from, and they are the cheapest in 2026 tokens."

### §7 Terra Incognita
41. **P1** `GlitchTokens.svelte:78-79` against `:61-64` and the davidjl data (`glitchTokens.ts:73`): "every id above is a single token only in that vocabulary" contradicts "still one token, id 99944. The lone survivor." The cards also cite text-davinci-003 and GPT-4. Rewrite: "These ids come from GPT-2's r50k vocabulary, which GPT-3 also used. Retrained vocabularies broke up all but one of them. Modern tokenizers have different pathologies: GPT-4o's o200k contains 'unreachable' tokens…"
42. **P2** `App.svelte:136-140` lede against `GlitchTokens.svelte:16`: "Every map has a ragged edge…" is followed by "At the edges of the map: tokens the model can't read." The metaphor is doubled. Also, "never trained into the model" contradicts the body's "nearly absent" / "almost no gradient". Rewrite the lede: "Every map has a ragged edge. A few tokens were learned by the tokenizer but barely seen by the model, and there the model cannot read its own vocabulary." Delete the first sentence of `:16`.
43. **P2** `GlitchTokens.svelte:15-25`: the mechanism paragraph puts the centroid debate before the specimens and refers to "the chart below", which is two widgets away. End it at "…substitutions, and hallucinations." Move the Rumbelow and Watkins sentence and the "We measured it ourselves" sentence into the EmbeddingCloud intro (`EmbeddingCloud.svelte:157`), where the chart is. Then delete the duplicate "reverses for GPT-2 XL" at `EmbeddingCloud.svelte:188-189`.
44. **P2** `GlitchTokens.svelte:73`: the link text "the original research" says nothing. Use the source's name (e.g. "Rumbelow & Watkins, LessWrong 2023").
45. **P2** `EmbeddingCloud.svelte:160-162`: "Select one to see its ten nearest neighbors". They appear only as unlabeled dots and lines on the canvas. Rewrite: "Select one to draw lines to its ten nearest neighbors in the original 768-dimensional space." Or list their strings.
46. **P3** `glitchTokens.ts:105`: "Another 'unspeakable' token from the original list." is the weakest card. Give it its specific failure, or cut the card.

### §8 What It Costs You
47. **P1** `App.svelte:157-158`: "The same text, priced across models. The gap between them is enormous." "Enormous" is unquantified. Rewrite: "Tokens are the unit of the bill. Below, the same text priced across current models: in this table the price per token alone varies 200-fold, from $0.05 to $10 per million input tokens." This is computed from `pricing.ts`; recompute after the pricing refresh.
48. **P2** `CostCalculator.svelte:134-137`: the verbatim repeat of §5. Rewrite: "Every model on OpenAI's `o200k` counts this text identically; the older `cl100k` (GPT-3.5/4) and Llama 3 land elsewhere. The **price per token** moves far more than the count does. This table prices input only; output tokens cost several times more per token."
49. **P2** §8 has three widgets and no subheads, while §5 uses h3s. Add `<h3>` headings before StructuredTax ("The formatting tax") and CachingSimulator ("The caching lever").
50. **P2** `StructuredTax.svelte:50-51`: "you pay for every space". This overclaims, since space runs merge. Rewrite: "Indentation, newlines and pretty-printing are billed like any other text. Edit the payload, minify it, and watch the count."
51. **P2** `StructuredTax.svelte:73-77`: "Whitespace and indentation are pure overhead" repeats the intro. The dash example that follows ("isn't always monotonic") is about dashes, not whitespace, and "monotonic" has no referent. Rewrite: "A tab indent is cheaper than the same run of spaces. Newer is not always cheaper, though: o200k spends two tokens on a run of 20 dashes where cl100k spends one." Cut "Counts are live (o200k)."; the label already says so.
52. **P2** `CachingSimulator.svelte:80-82`: "for comparability across the two columns". There are three result boxes and a toggle, not two columns. Rewrite: "The toggle changes only the caching rules; both use GPT-4o's per-token rate so the results compare directly." Promote `:82-84` ("The cache key *is the token sequence*…") into the intro paragraph. It is the section's only link back to tokenization.
53. **P3** CachingSimulator labels: "system-prompt tokens", "unique tokens / call" and "requests:" are lowercase, while the result labels are capitalized ("No caching"). Pick one case.

### §9 The Way Out?
54. **P2** `App.svelte:168-170`: "Tokenization is a compression trick, not a law of nature." Rewrite: "Tokenization is a compression trick, and a wave of tokenizer-free models reads raw bytes instead. So why does every frontier model still tokenize?"
55. **P2** `FrontierTimeline.svelte:23`: the parenthetical "(they tested 59.5k separate-BPE vs 89.5k joint-BPE merges…; joint won)" derails the card; cut it. **ADVERSARIAL:** "Subword tokenization is born" in 2016 ignores WordPiece (Schuster & Nakajima 2012; Google NMT 2016), which §3 itself demonstrates. Rewrite: "…in neural machine translation, and makes subword vocabularies the default." Or add a WordPiece milestone.
56. **P1** `ByteVsSubword.svelte:61-71`: delete the duplicated paper list. Keep the answer and move it out of `.note`: "So why does every frontier model still tokenize? Byte models still process several times more units for the same text, as the counter shows, and attention cost grows with the square of that length. Pricing, context limits and caches are also all built around tokens. The gap narrows with each of the models above, but so far subword tokenization wins at frontier scale." This also fixes the vague "win where it counts" and "inertia is doing real work", and replaces the unsupported trend line "by less every year".
57. **P3** `ByteVsSubword.svelte:29`: drop "Tokenization is a compression step." because the lede has just said it. Start at "A subword model reads this text as…"

### §10 Field Guide and ending
58. **P2** `App.svelte:179-180`: "seven rules for spending fewer tokens". Rules 2 and 7 are about money and trusting counts, not token volume. Rewrite: "Everything above, folded into the notes you'd take into the field: seven rules for the token bill."
59. **P2** `FieldGuide.svelte:13`: "varies maybe 2× in token count but over 100× in price". The hedge "maybe" weakens the key comparison. Rewrite: "Across the models in §8, the same text varies by about 2× in token count but by up to 200× in price per token."
60. **P2** `FieldGuide.svelte:23`: "one reordered field or timestamp near the top of the prompt re-tokenizes every boundary and pays full price". This is imprecise: a change invalidates everything after it. Rewrite: "…so one changed byte, such as a timestamp near the top, breaks the match from that point on, and everything after it is billed at full price."
61. **P2** `FieldGuide.svelte:28`: "often 2 to 3 times". The essay's own o200k data contradicts it (W9). Rewrite: "often 1.5 to 2 times with current tokenizers, and 3 to 6 times for some scripts".
62. **P2** `Credits.svelte:9`: add a colophon before the license list, for example: "Every tokenizer on this page runs in your browser; nothing you type leaves it. Source and data: [GitHub]. Further reading: Karpathy, *Let's build the GPT Tokenizer*; minbpe."

---

## Title, subtitle and the first screen

Keep "Token Atlas" as the name; it is short and brandable. Alternative subtitles:
- **A.** "How LLMs cut your text into tokens, and what each cut costs you."
- **B.** "A map of the hidden unit on your LLM bill."
- **C.** "Why the same sentence costs six times as many tokens in Amharic as in English." This is measured: 6.24× under o200k on UDHR Article 1. It is the most specific and the most clickable, but it dates if o200k is superseded.

Show HN titles (character counts measured):
- "Show HN: Token Atlas, an interactive map of LLM tokens and what they cost you" (77)
- "Show HN: Token Atlas: how LLMs cut up your text, and what each piece costs" (about 75)

**Rewritten §1 lede** (`App.svelte:45-50`, no em-dashes):

> Every API bill and every context limit is counted in tokens, a unit most developers never see. Here is one. Models famously miscounted the R's in "strawberry" because the word reaches them as a single token with no letters inside it. Today's models usually get it right, and how they work around it is part of the same story.

Optionally, add one muted line under the masthead: "Runs entirely in your browser. Nothing you type leaves the page." An HN reader about to type into text boxes will want to know that.

---

## Top 10 edits
1. **P1** Put the cost hook in the subtitle, the §1 lede, the `<title>` (which also removes its em-dash) and the share meta tags (W1, #1–4).
2. **P1** Fix the §2 "shorter sequence of tokens" claim, which the default demo contradicts at 8 characters and 9 tokens (#10).
3. **P1** Fix the §7 footnote that contradicts the davidjl "lone survivor" card and the GPT-3/GPT-4 failure notes (#41).
4. **P1** Fix the strawberry-fix logic ("That default is also why current models usually pass") and move that paragraph out of the muted note (#5, #6).
5. **P1** Cut the duplicated vocabulary trade-off (`TokenizerInternals.svelte:130-138`) and the duplicated paper list (`ByteVsSubword.svelte:61-71`), and put the §9 answer in body text (#31, #56).
6. **P1** Resolve the regex "minor tweak" versus "most consequential regex in the industry" clash (#26).
7. **P1** §6: add a one-line intro saying what the passage is, and lead with the ratio before the citations (#36, #37).
8. **P1** §8 lede: replace "enormous" with the measured 200× spread (#47); state that the table prices input only (#48).
9. **P2** Swap §6 and §7 so glitch tokens follow their setup and the multilingual tax leads into cost; renumber the guarded refs (W2).
10. **P2** Rewrite the three "Not X, Y" ledes (§2, §3, §9) and the five-instance cluster in TokenizerInternals (#11, #16, #28, #30, #54); default §6 to o200k or label the GPT-4 button with its year (#38).
