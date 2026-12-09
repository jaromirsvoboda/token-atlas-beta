# Token Atlas: structural and argument review

Reviewer: Fable (structural-editor lens). Date: 2026-10-17.
Scope: `src/App.svelte` section order and ledes; the prose inside every
`src/lib/*.svelte` component in reading order; `DESIGN.md` §1 for stated
positioning. Nothing under `research/editorial/` was read. Where a widget's
default output mattered I ran the shipped tokenizers (gpt-tokenizer r50k /
cl100k / o200k, llama3-tokenizer-js) from a scratch directory; those numbers
are marked "measured".

Line references are to the files as they stand today.

---

## 0. Summary verdict

The essay as built is a well-made **mechanism essay with an economic coda**,
not the "practical token-economic literacy" essay DESIGN.md §1 says it is.
Money is first mentioned in the §6 lede (`App.svelte:119-120`, "a hidden
surcharge ... in both money and context"), five sections and roughly fifteen
minutes in. The cost section is §8 of 10. The ending (Field Guide) is written
for the economic thesis; the opening (masthead + strawberry) is written for the
mechanism thesis; neither states a thesis.

The sharpest single piece of evidence is the essay's own index: the Field
Guide's seven rules cite §2, §4, §6 and §8 only (`FieldGuide.svelte:9,14,19,24,29,34,39`).
By the essay's own account §3, §5, §7 and §9 (BPE training, four algorithms,
internals, vocab trade-off, glitch tokens, embedding cloud, frontier) contribute
no rule a reader takes into the field. That is four of nine content sections,
and they include the three most expensive widgets (BPE animation, specimen
cabinet, 50K-point canvas).

That is not an argument to delete them. It is an argument to (a) put the
stakes on the first screen, (b) move the bill forward so the mechanism sections
answer a question the reader already has, and (c) label the museum pieces as
museum pieces.

---

## 1. Thesis

**As written, there are two, and neither is stated.**

- Masthead: "An interactive map of how language models read text."
  (`App.svelte:39`; `index.html:7` title agrees). Descriptive, not a claim.
- Closing: "The map is not the territory, but the bill is computed on the map.
  Read the map." (`FieldGuide.svelte:58-60`). This is the economic thesis, and
  it is the first time the essay says that the whole point was the bill.

Nothing between them says what the reader is being asked to believe. The
nearest thing to a thesis sentence is buried in two widget takeaways:
"A token count is a property of the *tokenizer*, not the model"
(`TokenizerInternals.svelte:41`; repeated verbatim `CostCalculator.svelte:154`).
That is a true and useful sentence, but it is a lemma, not a thesis.

**The thesis the material actually supports** (my wording; the author should
write their own): *A token is both the unit a model reads in and the unit you
are billed and rate-limited in. Because tokens are learned from a corpus rather
than designed, the unit is uneven: across languages, across numbers and
whitespace, across tokenizer generations, and even within one vocabulary. That
unevenness is what you pay for, and you can measure it before you send.*

Every section can be hung on that sentence. Today none of them is.

**Which sections advance it, which are detours** (detail in §2 below):

| § | Advances the thesis? |
|---|---|
| 1 Strawberry | Hook only; demonstrates "model reads tokens not letters". Then undercuts itself (see §2). |
| 2 What Is a Token | Yes: unit, learned, bytes underneath. The decoder-ring table is a detour. |
| 3 Where Tokens Come From | BPE animation: yes ("learned, not designed"). FourAlgorithms: detour; nothing later uses WordPiece or Unigram. |
| 4 Four Mapmakers | Yes in intent; the default demo fails to show it (measured). NumberTokens: yes. |
| 5 Under the Hood | Yes: explains §4 and pre-explains §6. Regex: side expedition (already). VocabTradeoff: half detour (d_model slider is for ML readers), half setup for §7. |
| 6 Multilingual Tax | Yes; the strongest on-thesis section. |
| 7 Glitch Tokens | Detour. GPT-2-only phenomenon, "the glitch is gone" in cl100k, no cost consequence, and the centerpiece visualization partly refutes its own lede. |
| 8 What It Costs You | The payoff; arrives too late and is input-only. |
| 9 Frontier | Epilogue material placed between the payoff and its summary. |
| 10 Field Guide | Yes; the ending the essay should have been promising from the first screen. |

---

## 2. Argument map

Format per section: claim → demo → does the demo show the claim → what the
reader should leave with → failures.

### §1 The Strawberry (`App.svelte:43-53`, `StrawberryHook.svelte`, `SpellItOut.svelte`)

- **Claim (lede):** models stumbled on "how many R's" because they see tokens
  not letters; "Today's models usually get it right, and the fix is part of the
  same story." (`App.svelte:46-49`)
- **Demo:** live cl100k tokenization of the prompt; callout that ` strawberry`
  is token #73700 with 3 R's "invisible" (`StrawberryHook.svelte:46-53`). Then
  SpellItOut shows ` strawberry` / `"strawberry"` / `,strawberry` re-cut three
  ways (`SpellItOut.svelte:47-56`).
- **Does it demonstrate the claim?** The single-token part, yes. The "fix is
  part of the same story" part, no: the fix given (`SpellItOut.svelte:77-89`)
  is reasoning models spelling the word out in working text plus memorized
  spelling facts. That is a story about training and inference, not
  tokenization. The lede promises a tokenization payoff that never arrives.
- **Failures:**
  1. **Self-undercut within two screens.** Lede: "Because a model doesn't see
     letters by default; it sees tokens." SpellItOut note: "So this isn't purely
     a tokenization wall: character understanding also emerges late in training
     and counting is its own difficulty" (`SpellItOut.svelte:77-81`). The
     essay's first claim is hedged by its second widget. Honest, but
     structurally it means the hook is spent before the reader has a reason to
     continue.
  2. **The hook is a solved problem about a 2023 model.** Label reads "Ask
     GPT-4:" (`StrawberryHook.svelte:37`), encoding is cl100k, and the lede
     itself says today's models get it right. A 2026 reader has no stake.
  3. **Unexplained encoder switch.** §1 uses cl100k; §2 switches to o200k
     (`WhatIsAToken.svelte:18,56`) with no sentence saying what either is. The
     reader meets `cl100k_base` / `o200k_base` by name only in §5
     (`TokenizerInternals.svelte:42-43`).
  4. **SpellItOut's second paragraph tries to do three things** (information is
     recoverable; it isn't purely tokenization; why modern models pass). That
     is a bridge paragraph doing the work of a missing section.
- **Should leave with:** "The model's atom is the token, and the atom is
  context-dependent (` strawberry` vs `"strawberry"`)." The second half is
  actually the more useful lesson for prompt design and it is not called out.

### §2 What Is a Token? (`App.svelte:55-62`, `WhatIsAToken.svelte`)

- **Claim:** a token is a learned chunk; the same text is simultaneously
  characters, bytes, tokens; the alphabet bottoms out at 256 bytes so nothing
  is unencodable.
- **Demo:** chars / UTF-8 bytes / o200k tokens counter with examples
  (`WhatIsAToken.svelte:7-9, 53-59`), byte-fallback chips explained
  (`:61-68`).
- **Demonstrates the claim?** Yes, cleanly. Best-constructed section in the
  essay for its size.
- **Failures:**
  1. **Decoder ring is an orphan** (`:70-84`). It teaches `Ġ`, `▁`, `##`
     markers. The essay's own chips never show `Ġ` or `▁` (TokenChips renders
     the space itself); `##` appears once in FourAlgorithms. This is a
     reference table for *other tools'* output. Side-expedition material.
  2. **Missing the one number the audience wants:** chars per token. The widget
     has chars and tokens on screen and never divides them. The "~4 characters
     per token" folklore is only debunked in the Field Guide
     (`FieldGuide.svelte:8`), with no demo behind it.
- **Should leave with:** unit, learned, bytes underneath, no [UNK]. Add: "and
  the ratio chars/token is what you will keep estimating wrong."

### §3 Where Tokens Come From (`App.svelte:64-83`, `BpeAnimation.svelte`, `FourAlgorithms.svelte`)

- **Claim:** tokens are learned not designed; BPE fuses the most frequent pair
  repeatedly.
- **Demo:** scrubbable merge history on a small corpus; vocab and token count
  readouts (`BpeAnimation.svelte:32-72`). Demonstrates the claim exactly.
- **FourAlgorithms:** claim "same corpus, same budget, only the algorithm
  differs" (`FourAlgorithms.svelte:21-26`). Demonstrated. But the essay never
  uses WordPiece or Unigram again: all four shipped tokenizers are byte-level
  BPE, the frontier section's timeline mentions Unigram once. For an API
  developer this is a taxonomy lesson with no downstream use. **Detour.** The
  one sentence that matters is the last one: "GPT-style tokenizers ... run BPE
  over raw bytes, not characters, which is why they never need an [UNK]"
  (`:60-62`), and §2 already said it.
- **Logical gap:** the hero plate caption says the compositor "builds words
  letter by letter ... much as a tokenizer learns to merge bytes into
  ever-larger subword units" (`App.svelte:76`). Composing from a fixed type
  case is the opposite of learning a vocabulary. Decorative, but it is the
  first image the reader sees on this section and it mis-models the mechanism.
- **Should leave with:** the vocabulary is a frequency artifact of one corpus.
  (This is the premise of §6 and §7 and is never stated as a premise.)

### §4 The Same Text, Four Mapmakers (`App.svelte:85-94`, `TokenizerComparison.svelte`, `NumberTokens.svelte`)

- **Claim (lede):** "Watch the token counts diverge, especially on numbers and
  non-English text." (`App.svelte:88-90`)
- **Demo:** four columns, default `The answer is 1234567.89; 你好, world!`
  (`TokenizerComparison.svelte:9`).
- **Does the demo show the claim? No.** Measured counts for the default:
  GPT-2 17, cl100k 16, o200k 15, Llama 3 15. Three of four columns agree. The
  lede promises divergence and the first thing the reader sees is near-identity.
  The divergence exists (the §8 default string measures 44 / 31 / 20 / 27) but
  the reader has to type it in. **Failure: demo does not support the lede.**
- **NumberTokens:** claim "groups of up to three digits, place value shifts"
  demonstrated live; the arithmetic-accuracy consequence is cited
  (arXiv:2402.14903) not shown, which is fine. The lineage sentence ("Llama 1,
  Mixtral and Gemma, not Llama 3", `NumberTokens.svelte:76-78`) is trivia.
- **Should leave with:** "Different models, different maps; the count you
  budget for depends on which." Today the reader leaves with "they mostly
  agree".

### §5 Under the Hood (`App.svelte:96-114`, `TokenizerInternals.svelte`, `RegexPlayground.svelte`, `VocabTradeoff.svelte`)

- **Claim:** two OpenAI tokenizers disagree mostly because of vocabulary
  coverage and byte fallback; the regex is a minor factor. Demonstrated well:
  the default `Спасибо! 🙏 訂閱を解約` makes the fallback visible
  (`TokenizerInternals.svelte:15, 103-111`).
- **Position problem:** this section is the *explanation* of §4 and the
  *mechanism* of §6. It is correctly placed between them, but §4 did not pose
  the question (its default shows no divergence), so §5 answers a question the
  reader was not asked.
- **RegexPlayground:** already a side expedition. Correct call.
- **VocabTradeoff:** the claim ("bigger vocab compresses but inflates the
  model") is demonstrated. The `d_model` slider and "embedding params" column
  (`VocabTradeoff.svelte:22, 63-73`) address people who train models, not
  people who call APIs; the Tao et al. scaling-law paragraph (`:95-101`) is an
  overreach for this audience, which the prose itself hedges ("one paper's
  prediction"). Its one load-bearing sentence is the last: undertrained rare
  tokens "is the very mechanism behind the glitch tokens of §7" (`:102-105`).
  Keep that sentence; cut the slider.
- **Should leave with:** counts differ because vocabularies differ; o200k spent
  its extra budget on non-Latin scripts. Then: "which is why the next section
  is a bill."

### §6 The Multilingual Tax (`App.svelte:116-132`, `MultilingualTax.svelte`)

- **Claim:** same sentence costs far more tokens in some languages; money and
  context. Demonstrated: UDHR Article 1 in many languages, ranked by ratio to
  English, with "128K window holds only N% as much" (`MultilingualTax.svelte:105-116`).
- **Strongest section on the stated thesis.** It is also where the word
  "money" first appears (`App.svelte:120`).
- **Failures:**
  1. "A 128K-token context window" is used as a given (`:107`); the context
     window has never been introduced. The reader who needs this essay does not
     know what 128K is relative to.
  2. The Berghaus caption carries an argument the body never makes: "the
     languages spoken loudest in 19th-century print are the ones spoken
     cheapest in 2026 tokens" (`App.svelte:126`). The cause is web-corpus share,
     not 19th-century print; a caption should not be the only place a causal
     claim lives.
  3. Latency is never mentioned, though it is the second practical cost of
     fertility and DESIGN.md §8 has a source for it.
- **Should leave with:** budget tokens per language, not per character; the
  gap narrowed with o200k but did not close.

### §7 Terra Incognita: Glitch Tokens (`App.svelte:134-152`, `GlitchTokens.svelte`, `EmbeddingCloud.svelte`)

- **Claim (lede):** tokens learned by the tokenizer but never trained into the
  model; "the model cannot read its own alphabet there."
- **Demo:** specimen cabinet of GPT-2 tokens with quoted historical failures
  (`GlitchTokens.svelte:12-24, 56-60`); cl100k split showing "the glitch is
  gone" (`:66-74`); 50K-point UMAP of GPT-2 small embeddings with the specimens
  circled (`EmbeddingCloud.svelte`).
- **Does the demo show the claim?** It cannot: the page has no model, so the
  failures are quoted (`glitchTokens.ts:7-9` says so). The embedding cloud
  shows positions, and the prose then reports that the "crowd the centroid"
  legend "is only partly true" (`GlitchTokens.svelte:23-24`), that two
  specimens are central, one is mid-cloud, one is "nearly the farthest point on
  the whole map" (`EmbeddingCloud.svelte:181-189`). The honest reading is
  "what the specimens share is the missing gradient, not one hiding place",
  which a UMAP cannot show. **The centerpiece visualization demonstrates
  nothing the reader can verify and partly contradicts the lede.** I respect
  the honesty; structurally it is a plate, not an argument step.
- **Practical consequence for a 2026 developer:** none stated beyond a
  footnote about o200k unreachable tokens (`GlitchTokens.svelte:85-91`). The
  section's own text says these are "a GPT-2 (r50k) phenomenon".
- **Verdict:** the best-loved section and the least on-thesis. It belongs in
  the essay as the "here be dragons" museum, labelled as such, after the
  argument has closed.

### §8 What It Costs You (`App.svelte:154-163`, `CostCalculator.svelte`, `StructuredTax.svelte`, `CachingSimulator.svelte`)

- **Claim:** tokens are the unit of the bill; the gap across models is
  enormous. Demonstrated: measured 44 / 31 / 20 / 27 tokens for the default,
  prices from $0.05 to $10 per 1M input (`pricing.ts`, a 200× spread).
- **Takeaway as written:** "The price per token swings far more than the count
  does" (`CostCalculator.svelte:133-138`). True, and it quietly demolishes the
  preceding seven sections: if price dwarfs count, why learn about counts? The
  essay never answers. The answer exists and is scattered: counts bind where
  price cannot help (context window is a hard limit, `MultilingualTax.svelte:107`;
  the cache key is the token sequence, `CachingSimulator.svelte:82-84`;
  multilingual multiplies any price, §6). **Failure: a true conclusion that
  undercuts the essay without reconciliation.** One paragraph fixes it.
- **Input only.** The table prices input tokens (`CostCalculator.svelte:86,
  125`). `outputPerM` exists in the data for every model (`pricing.ts:37`) and
  is never shown. In 2026, output and reasoning tokens dominate most bills
  (output is 5–6× the input rate in the shipped data). The section that is the
  essay's stated payoff omits the larger half of the bill.
- **StructuredTax:** demonstrated (measured 34 → 20 tokens, 41%, matching the
  "~40%" claim at `:73-74`). Good.
- **CachingSimulator:** a cost-engineering widget whose tokenization content is
  one sentence (`:82-84`). The provider toggle changes mechanics but holds the
  GPT-4o rate "for comparability" (`:80-82`), which a reader will misread as
  Anthropic pricing. Keep the widget, simplify to one provider, and lead with
  the token-sequence sentence since that is the only reason it is in this
  essay.
- **Should leave with:** pick the model, then count; count where it binds.

### §9 Is Tokenization on Its Way Out? (`App.svelte:165-174`, `FrontierTimeline.svelte`, `ByteVsSubword.svelte`)

- **Claim:** tokenization is a compression trick; byte models exist; we still
  tokenize because sequence length is expensive. Demonstrated: bytes/tokens
  multiplier (`ByteVsSubword.svelte:60-64`; measured 60 bytes / 11 o200k
  tokens = 5.5× for the Hindi default).
- **Internal tension:** the note says tokenizer-free models "increasingly win
  where it counts" and three sentences later "Tokenization keeps winning at
  frontier scale" (`:62-71`). Pick one framing.
- **Placement failure:** sits between the payoff (§8) and the payoff's summary
  (§10). The Field Guide "folds up everything above" (`App.svelte:179`) and
  cites nothing from §9. It is an epilogue, placed as a chapter.
- **Should leave with:** "the unit may dissolve; until it does, you are billed
  in it."

### §10 The Field Guide (`App.svelte:176-183`, `FieldGuide.svelte`)

- **Claim:** seven rules for spending fewer tokens. Good, concrete, each
  back-referenced.
- **Failures:**
  1. Rule 1 ("count tokens before you send ... with gpt-tokenizer or tiktoken",
     `:8`) is the first time the essay names a tool. The essay never showed
     *how* to count; a developer reading an essay about counting tokens expects
     one code box.
  2. Rule 7 ("Trust only the provider's own count for Claude and Gemini",
     `:38-40`) rests on a note in §8 the reader may have skipped
     (`CostCalculator.svelte:141-153`). It is a real rule; it needs a real
     paragraph.
  3. Rule 2 ("the per-token price dwarfs the count") is the §8 takeaway that
     undercuts the essay, now promoted to a rule. Add the clause "count where
     price can't help you: window, cache, non-English".
  4. The strawberry never returns. The opening image and the closing line are
     from different essays.
- **Should leave with:** exactly what it gives. This is the right ending; the
  opening needs to promise it.

---

## 3. Order and flow

### What goes wrong in the current sequence

- **Concepts used before introduction:** `cl100k`/`o200k` (used §1–§4, named
  §5); "context window" and "128K" (used §6, never introduced); "price per
  token" (used §8, never introduced; the reader is assumed to know the billing
  model); the glitch-token mechanism is pre-explained in §5
  (`TokenizerInternals.svelte:136-137`, `VocabTradeoff.svelte:102-105`) which is
  fine, but the reader is told about §7 twice before reaching it.
- **Payoff too late:** money at §6, bill at §8, out of 10.
- **Setup never paid off:** "the fix is part of the same story" (§1 lede);
  FourAlgorithms (nothing uses WordPiece/Unigram later); decoder ring markers
  (`▁` never appears again); `outputPerM` in the data, never shown.
- **Flow break:** §8 (bill) → §9 (future of tokenization) → §10 (summary of the
  bill).
- **Question not posed:** §5 explains a divergence §4's default does not show.

### Proposed order

The principle: *stakes → mechanism → consequences → levers → notes → museum →
epilogue*. Put the bill where it motivates the mechanism, not where it rewards
patience.

| New § | Title (working) | Built from | Why here |
|---|---|---|---|
| 0 | Masthead with thesis line | new subtitle + one new paragraph | The reader must know on screen one that this is about their bill and their context window. |
| 1 | The Strawberry | StrawberryHook + SpellItOut (trimmed) | Keep the 5-second hook. Cut the "fix" promise from the lede; keep the context-dependence lesson (` strawberry` vs `"strawberry"`) because it pays off in prompt design later. |
| 2 | What Is a Token? | WhatIsAToken (add chars/token ratio; decoder ring to side expedition) | Unit, learned, bytes. Needed for everything after. |
| 3 | **What It Costs You** | CostCalculator (add output column, "where counts bind" paragraph, how-to-count box) | The stakes. Only §2 is prerequisite. The Tokens column visibly differs by model, which poses the question §4–§5 answer. The reader now has a reason to care about mechanism. |
| 4 | Same Text, Four Maps, and Why | TokenizerComparison (default fixed) + NumberTokens + TokenizerInternals; Regex stays a side expedition; VocabTradeoff reduced to one paragraph | Merge §4 and §5: the demo and its explanation belong together. "Why do the counts in §3 differ?" is answered in one place. |
| 5 | Where Tokens Come From | BpeAnimation (FourAlgorithms to side expedition) | BPE is the *reason* the vocabulary is a corpus artifact, which §4 asserted and §6 needs. Placing it after the comparison means the reader watches the animation knowing what it explains. |
| 6 | The Multilingual Tax | MultilingualTax (introduce the context window properly) | The biggest line item; now follows directly from "vocabulary = corpus frequency". |
| 7 | The Levers | StructuredTax + CachingSimulator (simplified) + chat-template/tool-schema overhead (new, short) | Everything a developer can actually change. Separate from §3 because §3 is diagnosis and §7 is treatment. |
| 8 | The Field Guide | FieldGuide (+ the strawberry callback) | The ending. Directly after the levers it summarizes. |
| 9 | Side expedition / Epilogue: Terra Incognita | GlitchTokens + EmbeddingCloud | The museum. After the argument closes, labelled as curiosity. Keep the sea monsters; they are the essay's best art. |
| 10 | Epilogue: Is Tokenization on Its Way Out? | FrontierTimeline + ByteVsSubword | Last word, where an epilogue goes. |

Alternative if the author will not move cost forward: at minimum insert a
"what this is about" paragraph after §1 that names the bill, the window and
the Field Guide, and swap §8 and §9 so bill → field guide is unbroken. That
fixes the two worst flow problems for the price of one paragraph and one move.

A mechanical note: prose cross-references are by section number ("§7",
"§2", "§8", `FieldGuide.svelte` refs) and are guarded by
`editorial-invariants.test.ts`. Any reorder must update those; the test will
catch the ones it knows about, not the ones in captions and widget notes.

---

## 4. What is missing, and what to cut

For an API developer reading a 2026 essay on tokens and cost:

| Topic | Belongs? | Where | Size |
|---|---|---|---|
| **Output and reasoning tokens** | Yes, essential. The bill is mostly output; reasoning tokens are billed as output and invisible in the prompt. `outputPerM` is already in `pricing.ts:37`. | Cost section: add an Output column and an output/input ratio control (default 1:1 or a "chatty" preset). One paragraph: "reasoning models spend thousands of tokens you never see; the strawberry fix in §1 is paid for here." That sentence also finally pays off the §1 lede. | Medium (a column, a control, a paragraph). |
| **Context-window budgeting** | Yes. Used in §6 as "128K" without introduction. | Cost section, one small widget or stat row: "a 200K window holds about N pages of English prose, M of Korean, K of pretty-printed JSON" computed live from the shipped tokenizers. | Small-medium. |
| **How to count tokens in practice, per provider** | Yes. Rule 1 names tools with no demo. | Cost section, a collapsible code box: `gpt-tokenizer`/`tiktoken` (exact, local), Anthropic `count_tokens` endpoint and Gemini `countTokens` (network, exact), and "read `usage` in every response". | Small (a details block). |
| **Chat-template and tool-schema overhead** | Yes. Every message carries template tokens; tool/function definitions are injected as tokens and can run to hundreds per tool; the system prompt is re-sent every turn. | Levers section, one paragraph plus one measured example (tokenize a sample tool JSON schema with o200k). | Small-medium. |
| **Special tokens** | Briefly. The vocab-size comment in `TokenizerInternals.svelte:6-9` already knows cl100k has 100,277 ids vs 100,256 merges; the prose never says what the extra 21 are. | One sentence in §2 or in the internals paragraph. | Tiny. |
| **Image / audio tokens** | A footnote. "A token is not always text: images are billed in tiles, audio per second converted to tokens." | Cost section footnote. | Tiny. |
| **Tokens per word across models / the 4-chars folklore** | Yes, early. | §2: divide the two numbers already on screen; show it break on CJK and code. | Tiny. |
| **Prompt-design consequences** | Yes. Trailing whitespace, leading-space convention, context-dependent splits (SpellItOut already shows the latter), ending a prompt mid-token. DESIGN §6 lists "Hello" vs "Hello " as a demo and it is not shipped. | Levers section, one paragraph with two live examples. | Small. |
| **Latency / throughput** | One sentence. Fertility also multiplies time-to-first-token and decode time; DESIGN §8 cites a 16.5× slowdown figure. | Multilingual section. | Tiny. |
| **Code tokenization** | Partly covered by StructuredTax (indentation). DESIGN §6's Python snippet demo is not shipped. | One extra preset in StructuredTax. | Tiny. |

**What to cut or demote to keep length in check** (the above adds roughly one
section's worth of material; this removes about the same):

- FourAlgorithms → side expedition (`<details>`, like the regex). Saves a
  widget-length of main path.
- Decoder-ring table → side expedition or footnote.
- VocabTradeoff → delete the `d_model` slider and the embedding-params column
  and the Tao et al. paragraph; keep two sentences (compression vs model size;
  undertrained tokens → glitch).
- EmbeddingCloud prose → half. Keep the plate and the honest reading; cut the
  per-specimen inventory.
- CachingSimulator → one provider, three numbers, the token-sequence sentence
  first.
- NumberTokens note → drop the lineage sentence.
- ByteVsSubword note → resolve the "increasingly win" / "keeps winning"
  tension into one sentence.
- Berghaus caption → remove the causal clause or move it into the body with
  the real cause (web-corpus share).

---

## 5. Opening and ending

**First screen:** masthead ("An interactive map of how language models read
text") plus the §1 lede. The lede poses a question, answers it in sentence two,
and defuses it in sentence three ("Today's models usually get it right",
`App.svelte:46-49`). The reader is shown a solved puzzle about a superseded
model and given no stake. Nothing on the first screen mentions cost, context,
or the reader's own work. DESIGN §1's "pivot quickly to the practical-cost
substance" (`DESIGN.md:83`) does not happen; the pivot is at §6.

Concrete fix (two edits):

- Subtitle: "How language models read text, and why it shows up on your bill."
  (Or: "The hidden unit of every LLM bill, context window and rate limit, and
  how to read it.")
- One paragraph after the hook callout, before §2: *"The model's inability to
  see the R's is the same fact that decides what you pay per request, how much
  fits in a context window, and why the same prompt costs three times more in
  Korean. Tokens are the unit of all of it. This atlas shows you what the unit
  is, why it is uneven, and ends with seven rules for spending fewer of them."*
  That sentence makes every later section a promise kept.

**Ending:** the Field Guide is the right ending and "the bill is computed on
the map" (`FieldGuide.svelte:58-60`) is the right last line. It resolves a
promise the opening never made. Two gaps: the strawberry does not return (one
sentence: "The model still can't see the R's in token 73700; it learned to spell
around them, at a price in output tokens. You can't see your tokens either,
unless you look"), and the Frontier section sits between the bill and its
rules. Move Frontier after the Field Guide as an epilogue and the ending
closes.

---

## 6. Top 5 structural changes, ranked

1. **Put the thesis on the first screen.** New subtitle (above) and one
   bridge paragraph after the strawberry callout naming the bill, the window,
   the multilingual multiplier and the Field Guide. Cut "and the fix is part
   of the same story" from the §1 lede (`App.svelte:48-49`) unless the output-
   token paragraph (change 2) is added to pay it off. Cost: ~120 words. Effect:
   every subsequent section has a stated purpose.

2. **Move the bill forward and complete it.** CostCalculator becomes §3,
   directly after What Is a Token. Add an Output column (data already present,
   `pricing.ts:37`), a short output/reasoning paragraph, a "where counts bind"
   paragraph (window, cache, non-English) that reconciles "price dwarfs count"
   with the rest of the essay, a context-window stat row, and a collapsible
   how-to-count box. StructuredTax and CachingSimulator stay later as "The
   Levers" immediately before the Field Guide. Bridge out of the new §3: *"Four
   models, four token counts for one message. The next two sections are why."*

3. **Merge Four Mapmakers with Under the Hood and fix the demo.** One section:
   the four-column comparison, NumberTokens, then the cl100k/o200k explanation.
   Change `TokenizerComparison.svelte:9` default to a string that actually
   diverges (the §8 default measures 44/31/20/27; the current default measures
   17/16/15/15). Keep the regex as a side expedition; reduce VocabTradeoff to
   two sentences inside the internals prose. Then run the BPE animation as the
   section after, framed as "why the vocabulary is a corpus artifact", which is
   the premise §6 needs.

4. **Demote the museum and the epilogue.** Glitch Tokens + Embedding Cloud
   move after the Field Guide under an explicit "Side expedition: Terra
   Incognita" heading; Frontier follows as "Epilogue". FourAlgorithms and the
   decoder ring become `<details>` expeditions inside §5 and §2. Justification
   is the essay's own: the Field Guide cites none of them. Nothing is deleted;
   the main path shortens by roughly a third, and the pieces that are art are
   presented as art.

5. **Repair the §1 self-undercut and the encoder confusion.** Keep the hook's
   claim strictly to what the widget shows ("the model's atom here is one
   token; the letters are inside it"). Move the "why modern models pass"
   material out of SpellItOut's note into the output-token paragraph of the new
   §3 (where it is actually a cost story: reasoning tokens pay for the
   spelling). Use one encoder in §1–§2 (o200k, the current one) or add one
   clause naming cl100k as "GPT-4's 2023 tokenizer" when it first appears.
   Introduce "context window" with a number and a comparison the first time it
   is used.

---

## Appendix: measured values used above

Shipped tokenizers, scratch run 2026-10-17 (`gpt-tokenizer` r50k/cl100k/o200k,
`llama3-tokenizer-js`):

| String | GPT-2 | cl100k | o200k | Llama 3 | bytes |
|---|---|---|---|---|---|
| §4 default `The answer is 1234567.89; 你好, world!` | 17 | 16 | 15 | 15 | 40 |
| §8 default `¿Cómo cancelo mi suscripción? 訂閱を解約したい。Спасибо! 🙏` | 44 | 31 | 20 | 27 | 80 |
| English fox sentence (VocabTradeoff) | 16 | 15 | 15 | 15 | 72 |
| §1 strawberry prompt | 12 | 10 | 10 | 10 | 42 |
| §8 pretty JSON → minified (o200k) | | | 34 → 20 | | |
| §9 Hindi default | 30 | 20 | 11 | 15 | 60 |

Price spread in `pricing.ts`: $0.05 (Llama 3.1 8B) to $10 (Claude Fable 5) per
1M input, 200×; output rates 5–6× input across the table and never displayed.
