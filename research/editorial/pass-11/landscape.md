# Pass 11 / landscape, differentiation and launch copy (2026-12-08)

Method and limits: web searches (standard mode, 6 queries) plus the October scan in `research/editorial/pass-10/inspiration.md` (section 4, fetched live 2026-10-17). I did not re-fetch incumbents today; "unchanged since Oct" below means "no contrary evidence in today's searches". I could not find any HN thread or its comments about tokenizer explainers: the searches returned none, so I make no claim about what HN commenters complained about. Treat HN-reception advice below as inference, not evidence.

## 1. Landscape

Still distinct. Nothing found today combines (a) side-by-side modern tokenizers, (b) a cost/caching model, (c) the multilingual tax, (d) glitch tokens, (e) essay form. Nearest neighbours:

| Tool | What it is | Token-atlas has that it lacks | It does better / borrow or avoid |
|---|---|---|---|
| Tiktokenizer (dqbd), Xenova Tokenizer Playground, OpenAI tokenizer page | Utility playgrounds | Narrative, BPE training, glitch tokens, cost model | They are the tools people already bookmark for "count this prompt". Token-atlas should not pose as a counter; the title already says "atlas", fine. Tiktokenizer's URL-state permalinks exist here already (`?text=`). |
| Simon Willison's Claude Token Counter (new comparison mode, 2026-04-20: Opus 4.7 gave 1.46x the tokens of Opus 4.6 on one system prompt; https://simonwillison.net/2026/Apr/20/claude-token-counts/) | Real Anthropic counting via the API, needs a key | Keyless, offline, essay | It gives real Claude counts, which token-atlas cannot. §8 already says Claude rows are o200k proxies and mentions the 4.7+ tokenizer (`CostCalculator.svelte:46,184`). Good. P2: link to that tool as the way to get a real number. |
| Blake Crosley's tokenization visualizer (https://blakecrosley.com/blog/tokenization-visualizer) | Blog post plus visualizer, built after translating his site into six languages; reports Korean ~2.8x, Chinese ~2.1x English | Four tokenizers, BPE, caching, glitch tokens | Same "language tax" hook with a personal story. The personal-origin framing is what makes it read as human; token-atlas's copy has no author voice (see 2). |
| Flavio Copes visualizer, gekro, Aiven, cody.to, mathewsachin, dev.to counters (many, 2026) | Counter plus price calculators, often stale prices ("Prices as of Q1 2025" on one) | Verified-dated pricing with a `PRICING_VERIFIED` stamp and baked fallback | Crowded "counter + cost" niche. Do not lead with "calculator". Lead with the explanation. Freshness is the edge, so the visible "prices verified on <date>" must be correct at launch. |
| Context Lab demo (Dartmouth), bpe-visualizer.com, dmccreary MicroSim ("concept tokenizer, not real BPE") | BPE teaching demos | Modern vocabularies; real merge history | Context Lab's BPE step-through is the UX to be better than, not copy. |
| Karpathy "Let's build the GPT tokenizer" (video, minbpe) | 2h lecture, code | Interactive, 10 min read | The gold standard for depth. Link it as further reading if not already (grep before adding). minbpe issue #11 remains the README's one hook; wording already corrected in pass 10. |
| LessWrong/Alignment Forum glitch-token posts and catalog | Text research | Interactive specimens | Primary sources; cite them in §6 if not yet. No interactive glitch-token explainer turned up in today's search (absence in one search, not proof). |
| Petrov, Ahia, Lundin papers; DeepLearning.AI "Token Tax" piece | Research and news | Lets you try your own text | Already cited. |

New since October: the Claude tokenizer changes (Opus 4.7, then Sonnet 5 per the search results) made "your bill moved though the price did not" a live topic (OpenRouter, Finout, dev.to, The Register coverage). That is exactly the essay's angle and is a better launch hook than the strawberry. The essay mentions it only in a §8 paragraph.

Verdict: angle is distinct. The real risk is not a competitor; it is being read as "yet another token counter" because the launch copy sells a topic ("tokens") instead of a finding.

## 2. Launch copy

Current state (read from files):

- `index.html:7` title: "Token Atlas: how LLMs cut up your text and what each piece costs"
- `index.html:8` description (about 215 characters): "An interactive atlas of LLM tokens: what they are, where they come from, why the same text costs different amounts across models and languages, and how to read the bill. Everything runs in your browser."
- `index.html:10-11` og:title "Token Atlas"; og:description "How language models cut your text into tokens and what each cut costs you. An interactive essay; everything runs in your browser."
- Missing: `og:site_name`, `og:image:alt`, `twitter:title/description` (Twitter falls back to OG, so harmless), `theme-color`, `<link rel=canonical>`, `author`.
- `og:type` is `article` with no `article:author`; either use `website` or add author. Minor.
- App H1/subtitle (`src/App.svelte:40-41`): "Token Atlas" / "How language models cut your text into tokens and what each cut costs you."
- README first line: "An interactive, Distill-style web explainer about how large language models tokenize text." No live link, no screenshot, no author voice, "Distill-style" is insider shorthand.
- GitHub description now: "An interactive atlas of how language models tokenize text — what tokens are, where they come from, and what they cost you in API spend and context. Built with Svelte." No homepage URL, no topics (`repositoryTopics` is null).
- `public/og-card.png` (viewed): parchment card, "TOKEN ATLAS", italic subtitle, a row of tokenized "How many R's are in the word strawberry?" chips. It is on brand and the chips are readable at thumbnail size. The bottom ~30% is empty and the composition sits high.

### P1

1. **GitHub description contains an em dash and the filler "Built with Svelte"; no homepage, no topics.** The repo is where HN readers land second. Replace with:
   `Interactive essay on how LLMs tokenize text: BPE, four tokenizers side by side, the multilingual cost multiplier, glitch tokens, API pricing. Runs in your browser, no backend.`
   Set homepage to `https://jaromirsvoboda.github.io/token-atlas/`. Topics: `tokenization`, `bpe`, `llm`, `tiktoken`, `interactive-essay`, `svelte`, `explorable-explanations`. (Owner action; I changed nothing.)
2. **README opens with a category label, not the thing.** Replace the first screen (lines 1-7) with the live link first, then one concrete sentence. Proposed:

   ```
   # token-atlas

   **Live: https://jaromirsvoboda.github.io/token-atlas/**

   An interactive essay on how language models cut text into tokens, and what that costs. Paste your own text and watch GPT-2, GPT-4, GPT-4o and Llama 3 split it differently; see why the same sentence costs more in Hindi than in English; meet the tokens that make models misbehave. Everything runs in your browser: no backend, no API key, no signup.
   ```
   Keep the minbpe note below it. Add a screenshot only if one exists; do not link a file that does not.
3. **og:title is the bare brand "Token Atlas".** In a feed, this is the line that decides the click, and it says nothing. Use the page title's strong half:
   `Token Atlas: how LLMs cut up your text and what each piece costs`
   (Same as `<title>`; consistent, and 66 characters, which fits most card renderers.)

### P2

4. **Meta description is too long and front-loads the generic.** ~215 characters; search snippets cut near 155. The first clause ("An interactive atlas of LLM tokens") says what it is, not why to care. Proposed (about 150 characters):
   `Why the same text costs different amounts across models and languages. An interactive essay on tokens, BPE and API pricing. Runs in your browser.`
   Check: "different amounts across models and languages" is supported by §4/§7/§8; keep that wording tied to what the page shows.
5. **og:description** is a near-duplicate of the subtitle and adds nothing. Proposed:
   `Paste your own text and see how GPT-2, GPT-4, GPT-4o and Llama 3 cut it up, why the same sentence costs more in some languages, and how to read an API bill. No backend, no signup.`
   The "four tokenizers" claim matches CLAUDE.md. Do not add a multiplier number to this line unless §7's visible default (Hindi on o200k, 1.6x per the code comment at `MultilingualTax.svelte:17`) is the number you quote; see title option C below.
6. **Add `og:site_name`, `og:image:alt`, `twitter:title`, `twitter:description`, `theme-color`, canonical.** Exact lines:
   ```html
   <meta property="og:site_name" content="Token Atlas" />
   <meta property="og:image:alt" content="Token Atlas: the sentence 'How many R's are in the word strawberry?' cut into tokens, drawn as chips on parchment" />
   <meta name="twitter:title" content="Token Atlas: how LLMs cut up your text and what each piece costs" />
   <meta name="twitter:description" content="An interactive essay on tokens, BPE, the multilingual multiplier and API pricing. Runs in your browser." />
   <meta name="theme-color" content="#f4efe6" />
   <link rel="canonical" href="https://jaromirsvoboda.github.io/token-atlas/" />
   ```
   Confirm the parchment hex against `src/` CSS before use (the October report lists `#f4efe6`). The og:image alt is accurate to the image I viewed.
7. **OG card has a blank bottom third and no cost hook.** The strawberry chips are the 5-second hook, but the positioning is cost literacy. Smallest fix: add a second line under the chips, in the existing italic, such as `The same text, counted four ways, and what it costs.` and centre the group vertically. If a regenerated card shows a price or multiplier, it must come from the shipped data (not invented). Owner/designer decision; I did not render a mock-up.
8. **Subtitle and `<title>` use two different verbs** ("cut up your text" vs "cut your text into tokens, ... each cut costs you"). Not wrong, but the page then says "cut" five times in three lines (title, subtitle, OG). Acceptable as a motif; if trimming, change only the OG description (item 5 already does).

### P3

9. `og:type` `article` without `article:author`/`published_time`; either switch to `website` or add `<meta property="article:author" ...>` with the byline you want public. Not my call to put a name in.
10. AI-tells check against the TEXT digest on all launch copy: no em dashes (the GitHub description is the only one), no "delve/unlock/journey", no tricolon padding, no "not just X but Y". "Everything runs in your browser" is repeated in three places (description, OG, README); keep it in at most two of the card-facing strings.
11. README "Distill-style" and the Overview paragraph repeat the subtitle's content; after the item-2 replacement, delete the Overview paragraph or fold it into a short "What's inside" list of the ten sections, which is more useful to someone deciding whether to read.

## 3. Titles

Current: "Token Atlas: how LLMs cut up your text and what each piece costs". I would keep it. It names the product, states the mechanism, and carries the cost angle; it is specific and not clickbait. The only weakness is the soft "cut up", which is fine in an atlas/cartography voice.

Alternatives, only if a Show HN/HN title is needed (HN titles are plain, no hype, usually "Show HN: ..."):

- A. `Show HN: Token Atlas, an interactive essay on how LLMs tokenize text and what it costs`. Plain, says "essay" so nobody expects a counter. Best for HN.
- B. `The same sentence, four tokenizers: an interactive atlas of what LLMs charge you for`. Leads with the concrete demo (§4). Reason: sets expectation of a comparison, differentiates from single-pane tools. Verify "charge you for" fits the tone; slightly punchy.
- C. `Why Hindi costs more per sentence: an interactive atlas of tokens`. A specific finding sells better than a topic, and the multilingual tax is the unchallenged angle. Caveat: on o200k the page's own default shows 1.6x, so the title must not imply a large gap, and the essay deliberately avoids cherry-picking (`MultilingualTax.svelte:15-17`). If used, keep it a question or soften: "Why some languages cost more per sentence".

Recommendation: keep the current page title, submit with A, and keep C in reserve as a tweet/post lead.

## Checked and fine

- `<title>` accurate to content; no stale model claims in launch strings (no model names or prices appear in index.html).
- Claude rows labelled as o200k proxy estimates in the UI (`CostCalculator.svelte:46`), so the essay does not overclaim against Simon Willison-style real counters.
- OG image dimensions declared 1200x630 and match the file as displayed.
- The "keyless, no backend" claim in OG text agrees with CLAUDE.md, except the sanctioned LiteLLM price-map fetch in §8; "everything runs in your browser" is still true (the fetch happens from the browser), but "no network requests" must never be claimed in copy.

## Verdict

1. Angle is still distinct; no competitor found that combines multi-tokenizer comparison, cost/caching, multilingual and glitch tokens in an essay.
2. Biggest risk is being mistaken for another token counter; launch copy should say "essay" and lead with a finding.
3. Fix first: GitHub description (em dash, no homepage/topics), README first screen (no live link), og:title (bare brand).
4. Then shorten the meta description and add the missing OG/Twitter tags; give the OG card a cost hook.
5. Keep the current title; use "Show HN: Token Atlas, an interactive essay on how LLMs tokenize text and what it costs" for submission. HN reception evidence was not found, so that advice is inference.

Sources: https://simonwillison.net/2026/Apr/20/claude-token-counts/ ; https://blakecrosley.com/blog/tokenization-visualizer ; https://openrouter.ai/blog/opus-47-tokenizer-analysis ; https://flaviocopes.com/tools/tokenizer-visualizer/ ; https://dmccreary.github.io/token-efficiency/sims/interactive-tokenizer-explorer/ ; https://lesswrong.com/posts/f4vmcJo226LP7ggmr/glitch-token-catalog-almost-a-full-clear ; pass-10 `inspiration.md` section 4.
