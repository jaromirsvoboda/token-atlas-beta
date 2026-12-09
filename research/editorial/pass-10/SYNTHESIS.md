# Pass 10: synthesis of ten reviews (2026-10-17/18)

Ten independent reviews of `067b4df`, all read-only. Reports in this directory:

| Report | Lens | Model |
|---|---|---|
| `language-flow.md` | language, flow, narrative; 62 rewrites P1-P3 | Claude (editor) |
| `facts-citations.md` | citations, studies, history; ledger delta C-059..C-080 | Claude (editor) |
| `pricing.md` | pricing freshness vs provider pages | Claude |
| `consistency.md` | ledger drift, cross-section numbers, docs vs code | Claude |
| `technical.md` | tokenizer mechanics, demo math, code bugs, test gaps | Codex (gpt-6-sol, high) |
| `structure-argument.md` | thesis, argument map, order, gaps | Claude Fable |
| `structure-skeptic.md` | ML researcher + API-bill owner personas, predicted HN comments | Codex (gpt-6-sol, high) |
| `structure-pedagogy.md` | reader journey, reading time, devices from exemplars | Gemini 4 Argon |
| `ux-a11y-perf.md` | screenshots, axe, contrast, bundle and load measurements | Gemini 4 Argon |
| `inspiration.md` | techniques from interactive essays; competitor update | Gemini 4 Argon |

Baseline at review time: `npm run check` 0 errors; 217/217 tests; leak scan clean.

## Where the reviewers converge (independent agreement)

1. **The cost promise arrives too late.** Money first appears in §6, the bill in §8 of 10, while DESIGN §1 says to lead with it. (language W1, argument 2, skeptic B, pedagogy 6.1)
2. **§8 prices bare-text input only.** No output or reasoning tokens (although `outputPerM` exists for every model), no chat-template, tool-schema or multimodal overhead, no "how to count for Claude/Gemini" (count_tokens endpoints). Predicted top HN comment. (argument 5, skeptic B1-B2, pedagogy gap 1-4, language W8)
3. **Glitch tokens interrupt the cost arc.** §5 sets them up, §6 multilingual intervenes, §7 glitch, §8 cost. Fix by swapping §6/§7 (language W2, pedagogy) or demoting §7 to an optional expedition (argument, skeptic).
4. **Repetition.** Vocabulary trade-off (TokenizerInternals:130-138 vs VocabTradeoff), byte fallback (3-4x), regex mechanism (3-4x), tokenizer-free papers (FrontierTimeline vs ByteVsSubword), a verbatim sentence in §5 and §8. (language W3, pedagogy, ux F-13)
5. **Payoffs in muted notes**; side material on the main path (FourAlgorithms, decoder ring); §9 is an epilogue placed as a chapter; ending trails into license text.

## Factual and technical corrections (verified with evidence; apply regardless of structure)

- §2 "shorter sequence of tokens": default `café 🍓 𠜎` is 8 chars, 15 bytes, 9 tokens.
- §2 "every tokenizer's alphabet bottoms out at 256 bytes": only byte-level BPE.
- §5 emoji claims: 🍓 is two o200k tokens, 🙏 one.
- §5 VocabTradeoff `2 x vocab x d_model`: GPT-2 ties embeddings; vocabulary-size causality is confounded (four different systems).
- §5 "minor tweak" vs "most consequential regex in the industry"; GPT-2 regex has no 3-digit cap; curly `isn’t` does not exercise the contraction rule.
- §6 ratio is one UDHR passage, not a language constant; default cl100k inflates Korean (2.58x vs 1.55x on o200k); "often 2 to 3 times" holds only for cl100k; Berghaus died 1884 (plate signed Gerland); "first atlas plate" unsourced; 19th-century print causal line.
- §7: footnote contradicts davidjl "lone survivor" (cl100k id 99944); `\n//` unreachable claim is context-dependent (`~\n//` gives 3914); "distribute" came from davinci-instruct-beta; "jdnl" not at the linked source; petertodd origin unsourced; externalToEVA is from Kerbal Space Program; rawdownload... is common in OpenWebText (undercuts "missing gradient"); cloud distances are 768-D while the drawing is PCA->UMAP 2-D; "never trained into the model"; "the glitch is gone".
- §8: Anthropic now says "approximately 30%" more tokens for Claude 4.7+ vs earlier Claude (not "up to 35% vs an o200k estimate"); Google's SDK counts Gemini tokens offline (Gemma tokenizers), contradicting "Anthropic and Google publish no tokenizer"; caching rules changed (OpenAI GPT-5.6+ write 1.25x, 30-min; Anthropic top models read 0.05x/0.025x); simulator compares legacy GPT-4o 0.5x against Anthropic 0.1x; assumes every request hits; tab-vs-spaces claim wrong in general (measured both ways); "you pay for every space".
- §9: WordPiece predates 2016 "birth of subword"; Llama 1/2 use SentencePiece BPE, not Unigram; byte/token ratio is a unit-count ratio, not compute (BLT/H-Net patch); Bolmo (Ai2, Dec 2025) missing.
- Misc: "Pristis (flying fish)" is the sawfish; Ostrich Egg Globe also bears HC SVNT DRACONES; README overstates minbpe #11 (a suggestion to reuse tiktoken's viz code, not a request for a companion); credits list images only.
- Pricing snapshot 2026-06-11 (128 days): lineup superseded (Claude 5.x, GPT-6, Gemini 4 Argon / 3.8 Flash), gpt-3.5-turbo shuts down 2026-10-23, Groq publishes no Llama prices.

## Code, UX, performance (being fixed in parallel)

- Performance: all four tokenizers (6.9 MB JS, 3.6 MB gzip) + cloud binary + 2.9 MB LiteLLM JSON load at page open.
- Bugs: split multibyte chips show the whole glyph on the last fragment; tokenize.ts caches a failed import forever; cloud fetch paths break under `/token-atlas/`; StructuredTax fallback corrupts non-JSON; NumberTokens silently strips `-1.5` to `15`; URL state unbounded; live-pricing fetch has no timeout.
- UX/a11y: AtlasNav clipped at 1150-1233 px; unstyled form controls; contrast failures; 345 tab stops (chips are role=button); RTL passages render LTR; mobile cost table shows "$0."; mobile timeline overlap; no focus-visible or reduced-motion.
- Missing: OG/share meta tags, index.html title has an em-dash.

## Rejected or deferred proposals

- Showing a quadratic `(bytes/tokens)^2` "attention cost" stat in §9 (pedagogy): rejected; the technical review shows the cited byte models (BLT, H-Net) patch bytes, so neither ratio is a compute cost.
- Live in-browser provider token counting: out of scope (no API calls; CLAUDE.md hard constraint).

## Owner decisions

Recorded in TODO.md once made: structure option, §8 scope, pricing presentation.
