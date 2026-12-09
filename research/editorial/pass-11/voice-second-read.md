# Pass 11: prose voice, independent second read

Reviewer: Claude Opus 5.5 (editor agent), 2026-12-08, `pass-10` at `582328a`. Read-only; scratch in
`<scratch>/voice2/` (`prose.txt` = every rendered string in page order,
`stats.py` = per-file sentence statistics, `nb.mjs` = embedding-cloud neighbour decode).

Scope read in full, in page order: `src/App.svelte`, every `src/lib/*.svelte` rendered on the page,
the user-facing strings in `src/lib/FieldGuide.svelte`, `FrontierTimeline.svelte`, `FourAlgorithms.svelte`,
`src/lib/data/glitchTokens.ts`, `PRICING_DISCLAIMER` in `src/lib/data/pricing.ts`, and `index.html` meta.
Measured against `~/.config/agent-instructions/writing.md` and the TEXT/CHAT sections of the ai-tells digest.

## The short answer

The page is free of the famous tells (zero hits for the 2023-26 word lists across 4,795 words, zero
em-dashes, two negative parallelisms, no chatbot leftovers, sentence-length CV 0.42-0.85 in every file
long enough to measure). It does not read like one person with a point of view. It reads like a careful
committee: ten review passes have left each section accurate and defensive, with the caveat in the
stress position, the same facts re-explained in three or four places, and the essay's own findings
withheld. The voice is strongest where the writer was allowed to be concrete and a little playful
(§3, the plate captions, the specimen cards) and weakest in §8, the section the essay exists for, which
switches into API-documentation register. The final line of the essay is its single worst tell.

## 1. Per-section grades (voice)

| Section | Grade | Reason |
|---|---|---|
| Masthead | B+ | "How language models cut your text into tokens and what each cut costs you" is plain and a little witty. `index.html:7` says something slightly different ("cut up your text and what each piece costs"), which a sharer will see. |
| §1 Strawberry | B- | The hook works: a concrete prompt, a concrete token id, a clear claim about why. Three things undercut it. The economics is stated twice (lede `App.svelte:48-49`, bridge `App.svelte:57-60`) with the strawberry in between. The lede ends on a gesture ("how they work around this difficulty is part of the same story", `:51-52`) instead of a fact. And the note contradicts itself: "Once each one is a token, counting them is easy" (`SpellItOut.svelte:75-76`) is followed two sentences later by "counting is hard for these models in its own right" (`:78`), then closes on an epigram ("The token is still opaque; the workarounds got better", `:84-85`). |
| §2 What is a token | B+ | Clean and concrete; the byte-floor note (`WhatIsAToken.svelte:58-67`) is the best explanatory paragraph on the page, with real numbers (4 bytes, two fragments, four fragments). The lede (`App.svelte:69-70`) and the first body sentence (`WhatIsAToken.svelte:30-31`) say the same thing ("a chunk of text the tokenizer chose / learned"). Three bolds in one paragraph. |
| §3 Where tokens come from | A- | The best-voiced section. "Nobody writes a vocabulary by hand." (`App.svelte:78`) is a confident human opener; "Think of it as a merge table in lead" (`:87`) is an earned joke because it carries a fact (ligatures). The toy-BPE note is exact without being defensive. Only flaw: the byte-level point is made three times inside the section (`App.svelte:79`, `BpeAnimation.svelte:76-77`, `FourAlgorithms.svelte:66-67`). |
| §4 Four mapmakers | B | Functional. "the token 123 can stand for 123, 123 thousand or 123 million" (`NumberTokens.svelte:58`) is the kind of concrete line the rest of the page needs more of. The heading's mapmaker metaphor is never used in the body; bold on model names (`:88-89`). |
| §5 Under the hood | C+ | Repetitive and hedged. Lede says "from the same lab" (`App.svelte:113`), body repeats it (`TokenizerInternals.svelte:50-51`); the h3 "Both use byte-level BPE in two stages" (`:89`) is followed by "Each tokenizer runs in two steps" (`:91`); the two-stage regex mechanism is then explained again, nearly word for word, in the side expedition (`RegexPlayground.svelte:24-26`). "What matters is" (`:103`) is a 2026-list construction. Two of the four paragraphs end on what the comparison cannot show (`:127-129`; `VocabTradeoff.svelte:105-106`). The vocabulary trade-off paragraph itself is good. |
| §6 Glitch tokens | C | The most interesting material on the page, told the most timidly. The undertraining mechanism is stated three times in a row (`VocabTradeoff.svelte:110-113`, `App.svelte:128-130`, `GlitchTokens.svelte:19-21`). The mechanism paragraph hangs two "though" caveats on consecutive sentence ends (`:25`, `:27`). The embedding cloud says "We measured the centroid claim ourselves below" (`EmbeddingCloud.svelte:225`) and then never states what the measurement found, though the shipped data answers it crisply (see rewrite). The lede opens on an ornament ("Every map has a ragged edge", `App.svelte:128`). The specimen origins (`glitchTokens.ts`) are lively and specific; keep their tone. |
| §7 Multilingual tax | B | The Berghaus caption (`App.svelte:155`) is the best metaphor on the page because it makes an argument. The widget prose is clear. But the section that carries the essay's most quotable claim never states a number in prose; the range lives only in the Field Guide (`FieldGuide.svelte:33`). "dominated by English" (`MultilingualTax.svelte:147-148`) vs "dominated by a few languages" (caption) is drift. |
| §8 What it costs you | D+ | Accurate and close to unreadable as prose. The register switches from essay to API docs: a 14-sentence, ~190-word paragraph of provider rules (`CachingSimulator.svelte:38`), a 10-sentence counting paragraph (`RequestLedger.svelte:87`), and the same caveats pasted into three widgets (Claude 4.7 "approximately 30%": `CostCalculator.svelte:184-185`, `RequestLedger.svelte:87`, `FieldGuide.svelte:43`; the Gemma offline counter: `CostCalculator.svelte:181-183`, `RequestLedger.svelte:87`, `FieldGuide.svelte:8`). The lede contains the essay's most important finding (per-token price spread 100x dwarfs tokenizer differences) and then walks past it. An orphan one-line paragraph (`CostCalculator.svelte:116`). The takeaway hedges ("Output can dominate the bill when a reply is long", `:174`) where the table could let it commit. |
| §9 Frontier | C+ | The heading asks a question the section never answers with a view. The lede leans on "a wave of" (`App.svelte:181`); five of nine timeline cards end on a significance gloss ("One of the strongest signs yet that the tokenizer might dissolve into the model", `FrontierTimeline.svelte:65`; "The tokenizer becomes something a model can be retrained out of", `:72`; "evidence that tokenizer-free models can be competitive", `:51`; "This becomes the template", `:37`; "BPE becomes the most widely used subword method", `:23`), then the closing note deflates them ("so far every model priced in §8 still bills by the token", `ByteVsSubword.svelte:73-74`). Two stances, no writer reconciling them. |
| §10 Field guide | B- | The rules are the only place the essay gives orders, and they are good: short, imperative, opinionated. Their "why" texts re-paste §8. Then the essay ends on "The map is not the territory, but the bill is computed on the map. Read the map." (`FieldGuide.svelte:67-68`): Korzybski cliche, negative parallelism, closing wisdom and a staccato imperative in two sentences. |
| Credits | B | Plain and honest; "Created by Jaromír Svoboda and Claude" is the right disclosure. |

## 2. Systemic habits (each with 3+ examples)

**H1. Saying it again instead of pointing back.** Sections were drafted separately and each re-explains
its premises. The reader meets the same sentence three or four times and starts skimming.
- Tokens are the unit of the bill: `App.svelte:48-49`, `:57-60`, `:69`, `:166`.
- Byte-level BPE needs no unknown token: `WhatIsAToken.svelte:59-61`, `FourAlgorithms.svelte:66-67`, `FrontierTimeline.svelte:37`, plus `App.svelte:79`, `BpeAnimation.svelte:76`.
- Merges never cross regex chunks: `TokenizerInternals.svelte:92-94`, `RegexPlayground.svelte:24-26`, `:56-57`, `BpeAnimation.svelte:78-79`.
- Undertrained embeddings: `VocabTradeoff.svelte:110-113`, `App.svelte:128-130`, `GlitchTokens.svelte:19-21`.
- Claude 4.7 "approximately 30%" and the Gemma offline counter: three copies each (see §8 grade). Pass 10 flagged this family (SYNTHESIS item 4); the fix was partial.

**H2. The caveat takes the stress position.** Hedges were added to answer reviewers and were appended
where they landed, at the end of sentences and paragraphs. Each is individually correct; together they
make the writer sound defensive and leave the reader with the limitation rather than the finding.
- "…though this page cannot measure undertraining for each specimen." `GlitchTokens.svelte:25`
- "…though it is the same generic push every unseen token receives." `GlitchTokens.svelte:27-28`
- "…so the table cannot isolate the effect of size alone." `VocabTradeoff.svelte:105-106`
- "…so it cannot weigh their effects exactly, but…" `TokenizerInternals.svelte:127-128`
- "Other texts can differ; this is one translated passage." `MultilingualTax.svelte:141-142`
- "…so the framing count here is approximate." `RequestLedger.svelte:84`
- "model behavior is not tested here." `GlitchTokens.svelte:70`

**H3. The finding is withheld.** The page computes or cites a result and the prose does not say it.
- `EmbeddingCloud.svelte:225`: "We measured the centroid claim ourselves below." No result follows. From `public/cloud/cloud.meta.json`: ␣externalToEVA has `centroid_percentile` 0.0 (no token is closer), ␣RandomRedditor 0.1%, ␣SolidGoldMagikarp 28.6%, ␣petertodd 35.5%, ␣TheNitromeFan 41.7%, ␣davidjl 49.9%, rawdownloadcloneembedreportprint 99.9%. The claim holds for two of seven.
- `App.svelte:181-183` and `ByteVsSubword.svelte:69-74`: §9's question is answered only implicitly.
- `CostCalculator.svelte:174`: "Output can dominate the bill when a reply is long." `FieldGuide.svelte:13` already commits: "Output tokens cost several times more than input on every model in §8."
- `App.svelte:148-149`: the §7 lede has no number; the numbers are in `FieldGuide.svelte:33`.
- `App.svelte:51-52`: "how they work around this difficulty is part of the same story."

**H4. Epigram closers.** Paragraph and section ends written as balanced aphorisms.
- "The token is still opaque; the workarounds got better." `SpellItOut.svelte:84-85`
- "…and a default can be worked around." `SpellItOut.svelte:80`
- "Every map has a ragged edge." `App.svelte:128` (as an opener)
- "The map is not the territory, but the bill is computed on the map. Read the map." `FieldGuide.svelte:67-68`
- Timeline card closers `FrontierTimeline.svelte:65`, `:72`.

**H5. Two registers.** §1-§7 are essay prose; §8's widgets (`RequestLedger`, `CachingSimulator`, the
estimate note) are reference documentation, written on single lines in the source, in a different hand.
`CachingSimulator.svelte:38` (14 sentences, about 190 words, three providers in one paragraph);
`RequestLedger.svelte:87` (10 sentences); `CostCalculator.svelte:180-188` (7 sentences of provider
coverage before the reader has seen a total).

**H6. Metaphor as costume.** The atlas imagery sits in headings, plates and summaries; the body never
uses it, and when the body reaches for a figure it picks a stock one.
- Headings with no body payoff: "Four Mapmakers" (`App.svelte:100`), "Under the Hood" (`:111`), "The Field Guide" (`:190`).
- Stock figures in body: "wearing a different costume" (`FourAlgorithms.svelte:75`), "Every map has a ragged edge" (`App.svelte:128`), "where the map may be redrawn" (`:182-183`).
- The earned ones carry a fact: "a merge table in lead" (`:87`), the Berghaus lopsidedness (`:155`). That is the test for the rest.

**H7. Minor mechanical habits.**
- Widget instructions end paragraphs, four with "watch": `WhatIsAToken.svelte:36-37`, `App.svelte:103`, `TokenizerInternals.svelte:51-52`, `RegexPlayground.svelte:51`; also `SpellItOut.svelte:51-52`, `NumberTokens.svelte:59`, `StructuredTax.svelte:64`, `MultilingualTax.svelte:81-83`.
- Bold sprinkled in running prose: 31 `<strong>` in ~4,800 words; three in one paragraph at `WhatIsAToken.svelte:33-34` and `StrawberryHook.svelte:50-52`; model names bolded at `NumberTokens.svelte:88-89`.
- Narrator drift: "We measured…ourselves" (`EmbeddingCloud.svelte:225`), "our GPT-2 small measurement" (`:250`) vs "this page cannot measure" (`GlitchTokens.svelte:25`) and "This atlas" (`FourAlgorithms.svelte:18`).
- "gap" five times, three with "narrow": `App.svelte:114`, `MultilingualTax.svelte:82-83`, `:146`, `ByteVsSubword.svelte:71`, `:73`; plus "narrowed the skew" `FieldGuide.svelte:33`.
- Contractions: two (`NumberTokens.svelte:56` "don’t", `TokenizerInternals.svelte:107` "hasn’t") against eleven uncontracted negatives.

## 3. Rewrites

Every fact, number, citation, link and widget reference below is taken from the current text or, where
marked [data], computed from shipped data with the command given. Markup (`<strong>`, `<code>`, `{…}`)
is shown only where it changes.

### 3a. Opening (title through the end of §1)

`index.html:7` (match the masthead, P3):
> Token Atlas: how language models cut your text into tokens, and what each cut costs you

`App.svelte:40-41`: keep `Token Atlas` and the subtitle as they are.

`App.svelte:47-53`, lede:
> Every API bill and every context limit is counted in tokens, a unit most developers never see. Here
> is one. In the middle of a sentence, GPT-4 receives the word strawberry, with the space before it, as
> a single token with no letters visible inside it. That is partly why models famously miscounted its
> R’s. Today’s models usually get the count right, and the note under the second demo shows how.

(Why: "the word reaches them as a single token" is true only mid-sentence; the quoted “strawberry” in
the current lede is itself three cl100k tokens, as `SpellItOut` shows two paragraphs later. Verified:
`" strawberry"` → `73700`; `"\"strawberry\""` → `1 | 496 | 675 | 15717 | 1`.)

`StrawberryHook.svelte:40`:
> Type a prompt. This is what GPT-4 receives:

`StrawberryHook.svelte:50-54` (one bold instead of three):
> Here GPT-4 packs ␣strawberry, leading space included, into `<strong>`one token`</strong>`
> (#{strawberryToken.id}). The model receives that number, and the {hiddenRs} R’s inside the token are
> invisible to it. It can count them only if it learned the word’s spelling somewhere else in training.

`StrawberryHook.svelte:58-59`: keep.

`SpellItOut.svelte:48-52`:
> Whether strawberry is one token depends on its neighbors. With a leading space it is the single token
> #73700. In quotes it splits into subwords, and after a comma it splits differently again. Spelled out
> with spaces, each letter finally gets a token of its own. Each line below is tokenized separately;
> edit any of them.

`SpellItOut.svelte:75-85` (removes the easy/hard contradiction and the epigram):
> The last line makes the letters visible: once each letter is its own token, the R’s are there to be
> counted. Tokenization is not the only obstacle. Knowledge of how words are spelled emerges late in
> training, and counting is hard for these models in its own right (arXiv:2505.14172, arXiv:2412.18626).
> Tokenization makes a model spelling-blind by default, and reasoning models often work around it by
> doing what the last line does: they spell the word out in their working text before they count.
> Larger models have also likely absorbed more spelling from training text such as dictionaries and code
> that manipulates strings.

`App.svelte:57-63`, bridge (no longer restates the lede's first sentence):
> That opaque unit is also what you pay for. Prices are quoted per million tokens, so every extra token
> the tokenizer produces costs money and context space, and the same sentence can take several times as
> many tokens in one language as in another. The sections below show where tokens come from and why
> tokenizers disagree, then put prices on them (§8) and end with a field guide for the token bill (§10).

### 3b. §8 What it costs you (weakest section)

`App.svelte:166-170`, lede (states the essay's finding instead of walking past it):
> Below, the same text is priced across current models, output included. The price per token varies
> 100-fold between the cheapest and the most expensive models, far more than the token counts do: the
> model you choose sets the price of each token, while the tokenizer and your language set how many you
> send. After the table come what a real request contains and the two levers that cut the bill most,
> compact payloads and caching.

`CostCalculator.svelte:116`: delete the orphan line (its fact moves into the takeaway).

`CostCalculator.svelte:174-175`, takeaway:
> Every model here charges several times more for an output token than for an input token, and
> reasoning models bill their thinking as output, so a long reply can cost more than a long prompt. The
> input column covers only your text; the request ledger below adds the rest.

`CostCalculator.svelte:180-188`, estimate note (exact rows first, one copy of each caveat):
> `<strong>`≈ estimated.`</strong>` Counts for the GPT-5 family, GPT-4o and GPT-3.5 Turbo come from their
> published tokenizers and are exact. The Claude, Gemini and GPT-6 rows use o200k as a stand-in:
> Anthropic publishes no tokenizer for current Claude models, GPT-6’s tokenizer is unpublished, and
> Google’s experimental offline counter, built on open Gemma tokenizers, covers only earlier Gemini
> models, none of those priced here. Anthropic also says Claude 4.7 and later use a newer tokenizer that
> produces approximately 30% more tokens for the same text than earlier models.

`RequestLedger.svelte:59`: `What a request contains`

`RequestLedger.svelte:60`:
> Your message is one slice of a request. The counts below are illustrative; edit them to see how tool
> schemas, history and reserved output fill the context window and change the price.

`RequestLedger.svelte:84`:
> When you pass tools, Anthropic adds its own tool-use system prompt: 286 tokens on Opus 5.5, Sonnet 5.5
> and Haiku 5.5 with tool choice auto or none, and up to 589 on Sonnet 4.6 with any or tool. Models
> without a published figure show zero here, so their real total can be higher. The tool definitions
> themselves, and every call and result in the conversation, add tokens too. Message framing (role
> markers and special tokens) costs a few tokens per message; the framing row is an approximation.

`RequestLedger.svelte:87` (points back to the estimate note instead of repeating it):
> For the GPT-5 family and GPT-4o, count text locally with tiktoken or gpt-tokenizer and o200k_base, and
> allow a few more tokens per message for request framing. For Claude, Anthropic’s free, rate-limited
> `<code>`POST /v1/messages/count_tokens`</code>` accepts system prompts, tools, images and PDFs; Anthropic
> calls its result an estimate. Recount when you move to Claude 4.7 or later (see the note under the
> table). For Gemini, use the Gemini API count_tokens call; the Python SDK’s experimental local
> tokenizer covers some earlier Gemini models and none of the Gemini rows priced here. Whatever you
> estimate, API responses report actual usage, and OpenAI includes cached reads in
> `<code>`usage.input_tokens_details.cached_tokens`</code>`.

`RequestLedger.svelte:89`, aside:
> `<strong>`Beyond text.`</strong>` Images, PDFs and audio are billed as tokens too; each provider sets the
> counts, often by resolution or page count. This page counts text only.

`StructuredTax.svelte:59-65` (finding first, subtlety second):
> Compacting the JSON below cuts it from 34 o200k tokens to 20, 41% fewer. Indentation is cheaper than
> it looks, though: a run of four spaces alone is one o200k token, and in this JSON the last space of
> each indent joins the following quote, as the chips show. Replacing the four-space indents with tabs
> changes the count from 34 to 36, so tabs save nothing here.

`StructuredTax.svelte:88-91`, note:
> Press Compact JSON and compare the chips to see which whitespace was costing tokens.

`CachingSimulator.svelte:20`:
> Cache reads cost 10% or less of fresh input on current OpenAI and Anthropic models, but the cache
> matches the exact token sequence of a prefix. A timestamp or reordered field near the top breaks the
> match from that point on. Keep stable instructions and tool schemas first so more of each request can
> reuse cached tokens.

`CachingSimulator.svelte:37`, note:
> The estimate counts eligible repeated prefixes only. The first request writes the prefix, and each
> later miss (an expired entry or a changed prefix) writes it again. Hits pay the selected model’s
> cached-read price; unique input always pays the full input price.

`CachingSimulator.svelte:38`, split into three paragraphs, one per provider, same facts:
> At OpenAI, GPT-5.6 and later, including the GPT-6 rows here, require 1,024 tokens, charge 1.25 times
> the input price for cache writes and keep eligible prefixes for 30 minutes. Earlier OpenAI models have
> no separate write charge. GPT-5.5 typically keeps entries around 30 minutes, up to 24 hours; other
> earlier models keep them around 5 to 10 minutes of inactivity in memory, or up to 24 hours with
> extended retention. Their minimum prefix varies with request settings, so this estimate assumes 1,024
> tokens. GPT-4o, a legacy row, reads cached input at half price.
>
> At Anthropic, the default cache lasts 5 minutes and refreshes on use; the optional one-hour cache costs
> twice the input price to write. This estimate uses the five-minute write price of 1.25 times input.
> Reads cost 0.1 times input, except Opus 5.5 and Sonnet 5.5 at 0.05 times and Fable 5.1 at 0.025 times.
> Fable 5.1, Opus 5.5, Sonnet 5.5 and Haiku 5.5 have a 512-token minimum.
>
> At Google, Gemini 4 Argon supports implicit caching only; it and Gemini 3.8 Flash have a 4,096-token
> minimum. Explicit Gemini caches also bill hourly storage, listed for Gemini 3.8 Flash and 3.5
> Flash-Lite; this input-only estimate excludes storage.

(Sources line `:39` unchanged. The editorial-invariants test may pin some of these strings; re-run it.)

### 3c. §6 Glitch tokens (second-weakest section)

`App.svelte:128-130`, lede (concrete case first, no ornament; the plate supplies the map image):
> Until a February 2023 patch, ChatGPT asked to repeat “TheNitromeFan” answered “182”. A few tokens like
> that one were learned by the tokenizer but barely seen by the model, and the model stumbles over those
> entries in its own vocabulary.

(Fact from `glitchTokens.ts:66`.)

`GlitchTokens.svelte:18-29`, mechanism (the §5 closer already introduced it, so this paragraph goes one
step further instead of restating; the GPT-2 caveat becomes one parenthesis):
> The cause is a mismatch between two training sets. A string can appear often enough in the
> `<em>`tokenizer’s`</em>` training text to earn its own token, yet be rare or absent in the
> `<em>`model’s`</em>` training data, so its embedding stays poorly trained. That is the best-supported
> explanation for the refusals, substitutions and hallucinations these tokens are known for (Land &amp;
> Bartolo, EMNLP 2024); this page cannot measure undertraining for each specimen. (GPT-2 ties its input
> and output embeddings, so even a token that never appears as input gets a training signal from the
> output layer, but only the generic push every unseen token receives.)

`GlitchTokens.svelte:81-90`, footnote:
> These IDs come from GPT-2’s r50k vocabulary, which GPT-3 shared. GPT-4’s cl100k splits all of them
> except `<code>`␣davidjl`</code>` (still one cl100k token, ID 99944), and GPT-4o’s o200k splits all seven.
> Newer models have their own: Land &amp; Bartolo find undertrained tokens in a diverse set of them. Newer
> vocabularies have other oddities too. Some o200k tokens fail a decode-then-encode round trip yet can
> still be produced in context: `<code>`\n//`</code>` encodes as [198, 393] on its own, but as token 3914
> after `<code>`~`</code>`. Gallery after {GLITCH_SOURCE link}.

`EmbeddingCloud.svelte:223-230`, intro (states what the measurement found) [data]:
> {Rumbelow & Watkins link} found glitch tokens crowding the centroid of the whole embedding cloud in
> GPT-J and GPT-2 small (with the opposite pattern in GPT-2 XL). We checked on GPT-2 small, and the claim
> holds for two of our seven specimens: no token sits closer to the centroid than ␣externalToEVA, and only
> 0.1% sit closer than ␣RandomRedditor. For ␣SolidGoldMagikarp, ␣petertodd, ␣TheNitromeFan and ␣davidjl,
> between 29% and 50% of all tokens are closer, and rawdownloadcloneembedreportprint is farther out than
> 99.9% of them. Their nearest neighbors say more: ␣SolidGoldMagikarp’s include two other r/counting
> usernames, ␣RandomRedditorWithNo and ␣davidjl.
>
> Every dot below is one of GPT-2 small’s 50,257 token embeddings. The layout uses PCA from 768 to 50
> dimensions, then UMAP (cosine) to two dimensions. Neighbor links and centroid percentiles use the
> original 768-dimensional vectors, so distances on the drawing do not represent distances in that
> space. Select a card above or a circled specimen to draw lines to its ten nearest neighbors.

[data] Command and output:
```
node nb.mjs   # reads public/cloud/cloud.meta.json, decodes neighbors_768d with gpt-tokenizer r50k
" SolidGoldMagikarp" 28.6 " RandomRedditorWithNo" " Smartstocks" " Adinida" "�" "�" " davidjl" "\u000e" "rawdownload" "\u0001" "\u0014"
" petertodd" 35.5 …   " TheNitromeFan" 41.7 …   " RandomRedditor" 0.1 …
"rawdownloadcloneembedreportprint" 99.9 …   " externalToEVA" 0.0 …   " davidjl" 49.9 …
```
r/counting origins of RandomRedditorWithNo and davidjl: `glitchTokens.ts:76`, `:106`. These are new
claims: the facts lens should confirm them and add ledger rows before they ship.

`EmbeddingCloud.svelte:249-257`, caveat (no longer repeats the result):
> rawdownloadcloneembedreportprint is probably not undertrained at all: it is common in Pastebin-scraped
> text, and Lao Mein found it in 4,398 of 20,610 OpenWebText files. Distance from the centroid is a weak
> proxy for undertraining. {Glitch Token Catalog, Lao Mein link}

`glitchTokens.ts:56`: drop "famous" (unexplained insider reference):
> Prompts around it produced an outpouring of negativity (“antagonist,” “tyrant,” “despot”) and a
> petertodd/Leilan “good-vs-evil” duality.

`glitchTokens.ts:107` (the one empty card; facts lens to confirm "could not repeat" matches the source):
> One of the “unspeakable” tokens on Rumbelow & Watkins’s original list: GPT-3 could not repeat it back.

## 4. Style sheet for the rest of the essay

1. **One statement per fact.** If an earlier section said it, point back ("see §2") instead of
   re-explaining. Applies at once to: byte-level/no unknown token, merges never cross chunks, Claude 4.7
   +30%, the Gemma offline counter, "tokens are the unit of the bill".
2. **The lede adds; the body continues.** The first body sentence must not paraphrase the lede; an h3
   must not be repeated by the sentence under it.
3. **End on the finding.** A paragraph's last sentence carries the result, not the caveat and not the
   widget instruction. Put scope limits up front ("For this one passage, …") or in a mid-paragraph
   parenthesis.
4. **One hedge per claim, attached to it.** No "though … though" in consecutive sentences.
5. **Say the number.** If the widget or a cited source gives a figure, state it in prose (centroid
   percentiles, the 1.2-2x and 3-6x multilingual range, output-vs-input price ratio).
6. **No epigrams.** No paragraph or section ends on a balanced aphorism, and the page does not end on
   a moral. The last rule of the Field Guide is the ending.
7. **Narrator.** "We" for what the authors measured or chose; "this page" only for what the UI shows or
   leaves out; never "this atlas" in running prose.
8. **Metaphor test.** A figure stays only if it carries a fact (the merge table in lead, the Berghaus
   lopsidedness). Atlas imagery belongs in headings, plates, captions and "Side expedition" labels; body
   prose stays literal.
9. **Bold.** At most one `<strong>` per paragraph, for the single number or term to carry away; never on
   model names.
10. **Widget instructions** go in the control label, or one short clause per widget. Retire "watch".
11. **Reference material** (provider rules, endpoints) goes in one short paragraph per provider or a
    table, never one paragraph of ten-plus sentences.
12. **Cards state what happened.** Timeline and specimen cards end on the event or the number, not on
    a significance gloss ("one of the strongest signs yet", "becomes the template").
13. **One rhetorical question per section at most**, and only where the answer is not "it depends".
14. **Same thing, same word.** "gap" only for the multilingual difference; "dominated by English" or
    "by a few languages", not both.
15. **Uncontracted negatives** ("do not", "has not"), as in 11 of 13 current cases.

## 5. Findings ranked

### P1 (fix before publishing)

**P1-1 · `FieldGuide.svelte:66-69` · closing epigram.** Current: "The map is not the territory, but the
bill is computed on the map. Read the map." Cliche plus negative parallelism plus closing-wisdom drop plus
staccato imperative: four tells in 21 words, in the essay's last line, the one a reader screenshots.
Fix: delete the `<p class="closing">` element. The eighth rule ("A prompt that fit one model’s window or
budget may not fit the next.") is a concrete last line.

**P1-2 · `SpellItOut.svelte:75-79` · self-contradiction.** "Once each one is a token, counting them is
easy." then "counting is hard for these models in its own right". A careful reader stops here in the
first two minutes. Fix: the replacement in 3a.

### P2 (should fix)

**P2-1 · §1 lede and bridge (`App.svelte:47-63`).** Economics stated twice; lede ends on "part of the
same story"; "the word reaches them as a single token" is true only mid-sentence. Fix: 3a.

**P2-2 · §8 prose (all of 3b).** Register collapse, triplicated caveats, 14-sentence paragraph, orphan
line, the lede walking past its own finding. Fix: 3b.

**P2-3 · §6 prose (all of 3c).** Triple mechanism, stacked hedges, unreported measurement. Fix: 3c.

**P2-4 · `TokenizerInternals.svelte:50-52` · lede echo.** Replace with: "Here are two of OpenAI’s:
`cl100k_base` (GPT-3.5 and GPT-4) and `o200k_base` (GPT-4o and the GPT-5 family). Edit the box to see
where they disagree."

**P2-5 · `TokenizerInternals.svelte:91` · h3 echo.** Delete "Each tokenizer runs in two steps." and
start the paragraph at "First, a handwritten…".

**P2-6 · `TokenizerInternals.svelte:103-104` · "What matters is".** Replace with: "Look at where the
extra ~100,000 slots went: o200k learned whole tokens for Cyrillic words, more CJK characters and common
emoji that cl100k never formed."

**P2-7 · `RegexPlayground.svelte:24-29` · re-explains the stage the reader just read.** Replace with:
"Here is that first stage on its own. Every GPT tokenizer since GPT-2 depends on such a regex, and the
three patterns differ, so the chunks do too:"

**P2-8 · `FourAlgorithms.svelte:66-67` · third byte-level restatement in §3.** Delete "GPT-style
tokenizers add one twist. They run BPE over raw bytes rather than characters, which is why they never
need an “unknown” token." Keep the Hugging Face sentence.

**P2-9 · `App.svelte:148-149` · §7 lede without a number.** Replace with: "The same sentence costs more
tokens in some languages than in others: with current tokenizers, often 1.2 to 2 times as many as in
English, and 3 to 6 times for a few languages such as Vietnamese, Khmer and Amharic. That is a hidden
surcharge in both money and context." (Numbers from `FieldGuide.svelte:33`; if the facts lens changes
them there, change them here.)

**P2-10 · §9 stance (`App.svelte:181-183`, `FrontierTimeline.svelte:94`, card closers).** Lede: "Tokenization
is a compression trick, and since 2021 a line of research models has read raw bytes instead. None of
them has reached the price lists: every model priced in §8 still bills by the token. An epilogue on what
it would take to redraw the map." Timeline intro `:94`: "Milestones, from compression trick to learned
chunking:". Cut the closing sentence of `:65` ("One of the strongest signs yet…") and of `:72` ("The
tokenizer becomes something…"); end `:51` at "practical."

**P2-11 · Narrator (`EmbeddingCloud.svelte:225`, `:250`; `GlitchTokens.svelte:25`).** Apply style rule
7; 3c already does it for §6.

### P3 (polish)

- `App.svelte:69-70` §2 lede echoes `WhatIsAToken.svelte:30`. Replace lede with: "Characters, bytes and
  tokens give three different counts for the same text, and the bill uses the third."
- `App.svelte:191-193` Field Guide lede: "Eight rules for the token bill, each linked to the section
  that backs it."
- `NumberTokens.svelte:56` "don’t" → "do not"; `TokenizerInternals.svelte:107` "hasn’t" → "has not".
- `NumberTokens.svelte:88-89`: unbold "Llama 1 and 2" and "Gemma". `WhatIsAToken.svelte:33-34`: keep
  bold on "tokens" only.
- `FourAlgorithms.svelte:74-75` "wearing a different costume" → "so the same token looks different in
  each family’s vocabulary file:".
- `MultilingualTax.svelte:147-148` "dominated by English" vs caption `App.svelte:155` "dominated by a few
  languages": pick one (the caption's is the more defensible).
- `MultilingualTax.svelte:146-148` "the skew persists for as long as…" is an unhedged forecast:
  "the skew is likely to persist while tokenizer training data is dominated by English."
- `FrontierTimeline.svelte:16` "decades before" → "two decades before" (1994 to 2016).
- `WhatIsAToken.svelte:36-37`, `TokenizerInternals.svelte:51-52`, `RegexPlayground.svelte:51`,
  `App.svelte:103`: drop "watch" (e.g. "Type something to compare all three."; "Under cl100k and o200k
  the long number splits into groups of at most three digits; GPT-2 keeps the whole run.").

## 6. Checked and found fine

- Word-list tells (2023, 2024-26 and 2026 lists, 40 words, `stats.py`): none in rendered prose except
  "famously" (`App.svelte:49`, fine) and "matters" (`TokenizerInternals.svelte:103`, P2-6).
- Em-dashes: zero, consistent with the invariant test. No sign of forced dash removal (no comma splices
  found); semicolons 6.3 per 1,000 words, parentheses 11 per 1,000, both normal for technical prose.
- Negative parallelism: two (`WhatIsAToken.svelte:31`, `FieldGuide.svelte:67`); P1-1 removes the second.
- Sentence-length CV per file: 0.42-0.85 where a file has 8+ sentences; three short files (BpeAnimation,
  StructuredTax, ByteVsSubword) dip to 0.34-0.38 over 4-9 sentences, too few to mean anything.
- No chatbot leftovers, no "-ing" pseudo-analysis tails (two trailing participles, `VocabTradeoff.svelte:54-55`
  and `GlitchTokens.svelte:21`, both state consequences and can stay).
- Headings: h2 Title Case, h3 sentence case, consistently within each level; acceptable as a house style.
- Plate captions (`App.svelte:87`, `:136`, `:155`), specimen origins (`glitchTokens.ts`), the Field Guide
  rules, the vocabulary trade-off paragraph and the byte-floor note are the voice the rest should match.

Not covered: `README.md`, `public/`, the pricing tooltips (`note:` fields in `pricing.ts`, skimmed
only), image-credit license quotes (verbatim by design), and the rendered page (no screenshots; this
lens is the text).

## Verdict

1. No famous tells: zero word-list hits, zero em-dashes, normal rhythm; a tell-scanner will pass this page.
2. A human editor will not: it reads as a careful committee, with caveats in the stress position and facts restated three or four times.
3. Two must-fixes: delete the closing "Read the map." epigram, and repair §1's "counting is easy / counting is hard" contradiction.
4. The cost section (§8) has the weakest voice: rewrite it as prose with one thesis, one copy of each caveat and one paragraph per provider.
5. §6 should report its own result (the centroid claim holds for two of seven specimens); 3c does that with numbers from the shipped data.
