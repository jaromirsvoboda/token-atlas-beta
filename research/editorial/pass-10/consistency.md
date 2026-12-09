# token-atlas consistency review (read-only), 2026-10-17

Repo: <local> HEAD 067b4df, git status clean.
Coverage: claims-ledger.md read in full (58 entries C-001..C-058, `grep -c '^## C-'` = 58; Archived section is EMPTY, so all 58 treated as active).
Files read in full: src/App.svelte + 25 src/lib/*.svelte (26 .svelte) + src/lib/data/{pricing,glitchTokens,credits,udhr}.ts; livePricing.ts only lines 1-40 (comments, no user prose). README.md, CLAUDE.md, TODO.md, DESIGN.md read in full.
MEASURED = a command I ran (node --experimental-strip-types scripts in the scratchpad against src/lib/tokenize.ts, vitest, grep). INFERRED = read from code.
No qwen used (as instructed).

## 0. Headline findings (most important first)

1. MEASURED. FieldGuide.svelte:38 says the Opus 4.7+ tokenizer "can run up to 35% more tokens than an o200k-based estimate". The ledger (C-053/C-056 quote) records Anthropic's claim as "compared to previous models ... up to 35% more tokens for the same fixed text", i.e. vs older Claude tokenizers, not vs o200k. Same overreach in pricing.ts:103 ("more tokens than this o200k estimate"). CostCalculator.svelte:146-148 is worded correctly (no baseline). C-056 lists FieldGuide as a location of the claim, so the ledger entry no longer matches that prose. TODO.md "pass-9" says the 40% figure was framed identically; the 35% figure is NOT.
2. MEASURED. All 4 docs have stale section/test counts: App.svelte has 10 `<section>`s (grep -c '<section id' = 10); vitest = 33 files / 217 tests (CLAUDE.md says 191 / 28; TODO says "18 sections"; CLAUDE.md "17 interactive sections"; DESIGN.md storyboard has 7).
3. MEASURED. 8 ledger entries point at prose that no longer exists (pricing rows removed in pass-7) and were never archived: C-004, C-005, C-007, C-008, C-009, C-010, C-014, C-051 (see 1.A). Archived section is empty.
4. CLAUDE.md claims PRICING_VERIFIED "last refresh 2026-06-02"; pricing.ts:49 = '2026-06-11'. Today is 2026-10-17: 128 days stale, and three notes in pricing.ts (lines 68, 79 and ledger C-006) name a 2026-10-23 shutdown, 6 days away.
5. README.md:23-27 says the multilingual section "relies on" Maksymenko & Turuta (Frontiers 2025); grep of src/*.svelte|ts for Maksymenko|Frontiers|Ukrain finds only udhr.json (the Ukrainian text), so the essay prose never cites it. Ledger C-054's fix note says the relies-on list "names the papers actually cited" - that is false for this one paper.

## 1. LEDGER DRIFT

### 1.A Entries whose prose is GONE (location vanished / row removed)
pricing.ts now has 18 rows: gpt-5.5, 5.4, 5.4-mini, 5.4-nano, gpt-4o, gpt-4o-mini, gpt-3.5-turbo, claude fable-5/opus-4.8/sonnet-4.6/haiku-4.5, gemini 3.1-pro/3.5-flash/2.5-pro/2.5-flash/2.5-flash-lite, llama-3.3-70b, llama-3.1-8b (pricing.ts:62-201).
- C-004 (gpt-4.1-nano retires 2026-10-23), C-005 (gpt-4.1 not on deprecations list): location "pricing.ts:66 note field on gpt-4.1" - no gpt-4.1 row exists (grep 'gpt-4.1' src = no hits in pricing.ts). Vanished.
- C-007 GPT-5 $1.25/$10, C-008 GPT-5 mini, C-009 GPT-5 nano, C-010 GPT-4.1 $2/$8: rows removed (ledger C-051 history admits "pass-7 reverses that"). Vanished.
- C-014 Opus 4.7 $5/$25 (pricing.ts:88-89): row replaced by claude-opus-4-8 (pricing.ts:94-104), same price but a different model name; C-053 covers 4.8.
- C-051 "GPT-5 is in service": history line says SUPERSEDED, verdict still TRUE, location pricing.ts:63 is now a comment line. Should be archived.
- Recommendation: archive these 8 (the schema's Archived section is empty).

### 1.B Entries whose location line numbers have drifted but the claim IS still in the prose (substance OK)
Pricing (new line in parentheses): C-006 :78 -> :79 (note present, "shutdown scheduled 2026-10-23"); C-011 :67 -> :68, CachingSimulator :87 -> :84-85; C-012 :68 -> :69; C-013 :75-76 -> :76-77; C-015 :99-100 -> :111-112; C-016 :109-110 -> :121-122; C-017 :131-132 -> :154-155; C-018 :142-143 -> :165-166; C-019 :152-153 -> :175-176; C-020 :121-122 -> :144-145; C-021 :164-165 -> :187-188; C-022 :174-175 -> :197-198. All prices re-read against pricing.ts and equal the ledger values (INFERRED from code; the live-page verification is the ledger's, not mine).
Prose components: C-001 SpellItOut :41 -> :50-51 (StrawberryHook :6 and :46 still correct); C-027 NumberTokens :72 -> :75; C-028 NumberTokens :72 -> :75-76, RegexPlayground :52 -> :50, TokenizerInternals :107 -> :115; C-029/C-030 TokenizerInternals :97-100 -> :106-109; C-031 glitchTokens.ts :5,61 -> :4-5,:73; C-032 :32-90 -> :39-103 (all 7 ids re-read and match); C-033 GlitchTokens :69-71 -> :80-82; C-035/36/37 MultilingualTax :110 -> :110-112; C-038 NumberTokens :77 -> :80; C-039 :78 -> :81; C-041/42 SpellItOut :84 -> :81-82; C-043 ByteVsSubword :64 -> :62-63, Frontier :46 -> :45; C-044 Frontier :45 -> :44; C-045 ByteVsSubword :64 -> :63, Frontier :52 (ok); C-046 ByteVsSubword :65 -> :64-65, Frontier :58 (ok); C-047 ByteVsSubword :66 -> :65-67, Frontier :67 -> :65-66; C-048 Frontier :31 -> :30-31; C-049 FourAlgorithms :24-26 -> :24; C-050 TokenizerInternals :9 -> :10, VocabTradeoff :8-12 -> :8-11; C-052 MultilingualTax :109-111 -> :109-112.
Still exactly right: C-003 (FrontierTimeline.svelte:23), C-023 CachingSimulator:21, C-025 :17/:21/:46, C-026 :46, C-034 :24, C-058.

### 1.C Partial drift (claim present, but not where/how the ledger says)
- C-002 (bare "strawberry" = str|aw|berry in 3 cl100k tokens, location SpellItOut:41): MEASURED TRUE (cl100k bare -> str|aw|berry; ids 496/675/15717 per ledger), but the prose no longer states it; SpellItOut.svelte:50-52 says only "wrap it in quotes and the same word splits into the subwords below". The claim exists only as the live demo line `"strawberry"` (quoted, not bare), so the ledger claim is not in the prose.
- C-023 / C-024: ledger cites CachingSimulator footnote (:79 / :80) for 0.5x / 0.1x. The footnote (lines 78-86) no longer states any cache-read multiplier; the numbers live in the lede (:42-44) and code comments (:6-8, :18-20). Claim still in prose, location wrong.
- C-034: claims the paper "title is as cited"; FrontierTimeline:24 gives only "Sennrich et al., ACL 2016 · arXiv:1508.07909", no title text.
- C-040: ledger rated MOSTLY_TRUE because prose says "a 70B model deserves a ~216K vocabulary" whereas the paper says Llama2-70B and "at least 216K". VocabTradeoff.svelte:94-96 is unchanged - the known imprecision was never fixed.
- C-047: ledger quote says H-Net "outperforms ... particularly on Chinese, code, DNA"; ByteVsSubword:65-67 says "beats tokenized pipelines outright on hard cases" - "outright" is stronger than the abstract.
- C-056 / C-053: see headline 1 (35% baseline).
- C-049: ledger describes "§3 FourAlgorithms ... Alice ... 1,000-token"; prose at FourAlgorithms:24 matches; mini-tokenizers.json vocabSize=1000 and source "Alice's Adventures in Wonderland (Project Gutenberg #11)" (MEASURED via python).
- C-058: MEASURED cloud.meta.json: Magikarp 0.2857, petertodd 0.355, Nitrome 0.4171, RandomRedditor 0.001, rawdownload 0.9991, externalToEVA 0.0, davidjl 0.4989 - all match the ledger. Prose (EmbeddingCloud:179-190, GlitchTokens:15-26) consistent.
- Ledger header (claims-ledger.md:9) says "pass #8 on 2026-06-11" but C-056 history records a pass-9 the same day; Status block not updated.

### 1.D Measured re-checks of computational claims (all still TRUE)
Using the shipped tokenizer: ' strawberry' cl100k id 73700 (o200k 101830, gpt2 41236, matches DESIGN.md:85); bare 'strawberry' cl100k str|aw|berry; 1234567 -> gpt2 123|45|67, cl100k/o200k/llama3 123|456|7; Спасибо cl100k 6 / o200k 1; 訂 2 / 1; 🙏 3 / 1.

### 1.E Fact-bearing prose with NO ledger entry (grep of ledger for each; all 16 arXiv ids in src are covered)
Pricing / models (pricing.ts):
- :64 "GPT-5.5 ... released 2026-04 ... per-token rate roughly doubled versus GPT-5.4" and the five GPT-5.5/5.4 family prices ($5/$30, $2.5/$15, $0.75/$4.5, $0.2/$1.25); only mentioned in C-051's history text, no entry.
- :68 gpt-4o-2024-05-13 shutdown 2026-10-23, "OpenAI suggests gpt-5.5" (replaces C-004 in substance, but unledgered); :69 gpt-4o-mini "no announced shutdown date; 2026 retirement was the ChatGPT product"; :136 Gemini 3.1 Pro $2/$12 "Preview", "Gemini 3.5 Pro announced but not shipped"; :157 Gemini 2.5 Pro >200K tier $2.50/$15; :92 "Fable 5 GA since 2026-06-09" (C-057 covers); :13 "Claude's only open tokenizer ... ~68% accurate"; "Gemini reuses the Gemma SentencePiece vocab".
- PRICING_SOURCES/PRICING_DISCLAIMER (pricing.ts:49-55) "verified 2026-06-11".
Prose components:
- StructuredTax:73-77 "minified JSON can be ~40% cheaper", "a tab indent costs fewer tokens than the equivalent run of spaces", "o200k spends two tokens on a run of 20 dashes where cl100k spends one"; FieldGuide:18, :33 repeat the 40% and tab claims.
- FieldGuide:13 "same text varies maybe 2x in token count but over 100x in price per token"; :28 "often 2 to 3 times, far more for some scripts ... skew shrank with newer vocabularies"; :8 "~4-characters-per-token folklore"; :23 "cache reads cost ~10% of fresh input on current OpenAI and Anthropic models".
- FrontierTimeline: 1994 Gage BPE as compression (:16-17); 2016 "Subword tokenization is born"; "Powers T5 and the Llama 1/2 line" (:30); GPT-2 2019 byte-level BPE, "no more [UNK]" (:37); 2021 CANINE/ByT5 year; "Yu et al., NeurIPS 2023" (:52); "o200k ~200k vocab" 2024 (:58); BLT "by entropy"; Hwang/Wang/Gu 2025.
- WhatIsAToken:27-29 marker table (Ġ GPT-2, ▁ SentencePiece T5/Llama 1-2, ## WordPiece BERT), :62-67 "256 possible byte values", "a 🍓 is 4 bytes; rare CJK glyph 3-4"; NumberTokens:76-78 "Llama 1, Mixtral and Gemma are per-digit, not Llama 3".
- FourAlgorithms:25 "every split here is verified against HuggingFace's own output"; :61-62 "never need an [UNK]".
- TokenizerInternals:6-9 (comment) merge-rank tables 100,256 / 199,998 entries; :100-101 "OpenAI hasn't published comparative corpus stats" (self-labelled inference); :134-135 embedding matrix = vocab x d_model; :119-123 regex descriptions.
- GlitchTokens data (glitchTokens.ts): :43 SolidGoldMagikarp = r/counting username; :44 text-davinci-003 replied "distribute"; :54 petertodd "negativity" outputs; :64 TheNitromeFan -> "182"; :74 davidjl123 "~163,000 counting posts" (research/week0/anomalous-tokens.md:306-307 says "100k+ (~163,000 cited)"); :75 "GPT-4 ... outputs 'jdnl'"; :84 rawdownloadcloneembedreportprint = Pastebin UI artifact (DESIGN.md:116 says "Reddit comment-action button" - see 2.F). Verbatim-quote-grade attribution, none ledgered (C-031/C-032 cover only ids).
- EmbeddingCloud:158-162 "50,257 token embeddings", "768 dimensions", "ten nearest neighbors" (MEASURED: each glitch token has 10 neighbors_768d; vocab_size 50257).
- App.svelte captions: :76-77 Amman 1568 woodcut; :126 Berghaus "the first atlas plate attempting a single-sheet survey of every language on Earth" (strong superlative, unledgered); :145 Hunt-Lenox Globe "the only surviving historical map known to bear the literal inscription HC SVNT DRACONES" (strong superlative, unledgered). credits.ts holds license quotes but these superlatives are not license text.
- App.svelte:126 "the languages spoken loudest in 19th-century print are the ones spoken cheapest in 2026 tokens" (editorial claim).
- CachingSimulator:42-44 "caching can save more than switching to a cheaper model tier"; "OpenAI caching automatic, no write fee" (:79).
- ByteVsSubword:62-71 "Tokenization keeps winning at frontier scale, by less every year" (judgement).
- MultilingualTax:107 "128K-token context window" (generic).

## 2. CROSS-SECTION CONSISTENCY

A. 35% Opus figure: three framings (see headline 1): CostCalculator:146-148 correct, FieldGuide:38 and pricing.ts:103 say "vs an o200k estimate". Also FieldGuide says "Opus 4.7+" (Fable 5 uncertain per TODO.md:163-165; CostCalculator says "4.7 and later"). pricing.ts:13 "up to ~35% higher" has no baseline.
B. 40% JSON figure: StructuredTax:73 "~40%" / FieldGuide:18 "roughly 40%". MEASURED default PRETTY payload (StructuredTax.svelte:5-11): 34 -> 20 o200k tokens = 41% (matches). Same payload: cl100k 34 -> 19 (44%), gpt2 61 -> 20 (67%), llama3 34 -> 19. So the figure holds for o200k default only; FieldGuide:18 is not qualified as o200k/this payload.
C. Tab vs spaces ("a tab indent costs fewer tokens", StructuredTax:74-75, FieldGuide:33): MEASURED counter-examples (cl100k and o200k identical): '\tif x:' 3 vs '    if x:' 4 (tab cheaper), but '\t\t\tfoo()' 4 vs 12 spaces 'foo()' 3 (spaces cheaper), '\t\tx' 2 vs 8 spaces 2 (equal). Claim is unqualified and not generally true. UNVERIFIED in ledger.
D. 20 dashes (StructuredTax:76): MEASURED o200k 2, cl100k 1 - TRUE.
E. Multilingual multiplier framing. MultilingualTax computes live (no hard-coded multiplier in prose). FieldGuide:28 "often 2 to 3 times". MEASURED ratio vs English on the shipped UDHR dataset (40 languages): o200k median ~1.5, range 1.1 (Portuguese, Chinese, Swahili) to 6.2 (Amharic); cl100k median ~2.1, range 1.3 to 10.0; gpt2 range 1.5 to 20.1. So "often 2 to 3" is only right for cl100k / for the middle of the pack; with o200k (the current tokenizer) most languages sit at 1.1-1.8x. FieldGuide:29 "skew shrank with newer vocabularies" is consistent with that. DESIGN.md:132-140 table (Ukrainian GPT-2 5.8x, cl100k 3x, o200k 2x) vs MEASURED uk 5.7 / 2.8 / 1.7 - close, but DESIGN's "~2x" for o200k Ukrainian is 1.7 in our UDHR text. MultilingualTax's 3 encoding buttons lack Llama 3 while Sections 4 and 5 present four tokenizers - consistent only because §6 never claims four.
F. DESIGN.md:116 says rawdownloadcloneembedreportprint is a "Reddit comment-action button artifact"; glitchTokens.ts:84 says "Pastebin UI artifact". Different origin stories for the same token.
G. Vocab sizes: TokenizerInternals:10 (100,277 / 200,019), VocabTradeoff:8-11 (50,257 / 100,277 / 128,256 / 200,019), EmbeddingCloud 50,257, cloud.meta vocab_size 50257, FrontierTimeline "~200k". Consistent everywhere (pinned by editorial-invariants.test.ts per C-050). Internals prose says o200k "roughly double" cl100k's - OK.
H. Token counts for the same example text (MEASURED):
- Compare default 'The answer is 1234567.89; 你好, world!': gpt2 17, cl100k 16, o200k 15, llama3 15.
- Cost default (¿Cómo cancelo ... 🙏): o200k 20, cl100k 31, llama3 27, gpt2 44. CostCalculator takeaway (:134-137) says o200k models read the same number, cl100k and Llama 3 land elsewhere - TRUE (all 15 o200k/proxy rows = 20, GPT-3.5 = 31, Llama = 27). FieldGuide:13 "token count varies maybe 2x" - range here 20-31 = 1.55x (o200k vs cl100k); 2x would need gpt2 (44 = 2.2x) which is not in the table. Price spread MEASURED across the 18 rows: input 200x (10 / 0.05), output 625x (50 / 0.08). "over 100x" TRUE.
- Internals default 'Спасибо! 🙏 訂閱を解約': cl100k 19, o200k 10 (the page says "disagree so sharply" - ok).
- WhatIsAToken default 'café 🍓 𠜎': o200k 9 (gpt2 11, cl100k 10, llama3 9).
- ByteVsSubword default: 33 chars, 60 bytes, 11 o200k tokens -> displayed multiplier 5.5x.
- VocabTradeoff Russian sample tokens/word (MEASURED): gpt2 6.73, cl100k 3.27, llama3 2.00, o200k 1.64; English ~1.07-1.14 (gpt2 1.14). Different "Russian" sentence than DESIGN's Ukrainian numbers; not contradictory.
I. §N cross-references vs App.svelte section order (MEASURED 10 headings):
- App.svelte:69 "raw bytes in real GPT tokenizers; see §2" - §2 = What Is a Token? correct.
- VocabTradeoff:99 "glitch tokens of §7" - §7 = Glitch Tokens correct.
- FieldGuide refs: '§2, §8' (rule 1), '§8', '§8', '§8', '§6' (multilingual, correct), '§4, §8' (numbers = §4 correct), '§8'. All consistent with current order.
- Code comments: all "§N companion" comments (CachingSimulator §8, StructuredTax §8, EmbeddingCloud §7, SpellItOut §1, WhatIsAToken §2, taxStats §6, udhr §6, cost §8, pricing §8, credits §7) correct. App.svelte:190 "§5 side-expedition" correct (RegexPlayground is inside §5).
- WRONG/ambiguous: StrawberryHook.svelte:6 "see DESIGN.md §1" - the "Verified nuance" is under DESIGN.md §5 (Storyboard, after row 1); DESIGN.md §1 is "Concept & positioning". NumberTokens.svelte:6 comment is "// §: how tokenizers chop numbers" (blank section number; should be §4).
- DESIGN.md uses a different (old) numbering: its §4 aesthetic list says §4 comparison, §5 multilingual, §6 anomalous (code: §4, §6, §7); DESIGN storyboard §7 = cost.
J. Model-name spelling / labelling of the same tokenizer: cl100k is labelled "GPT-4" (TokenizerComparison:19, MultilingualTax:11, StrawberryHook:37 "Ask GPT-4"), "GPT-4 (cl100k)" (NumberTokens:18, VocabTradeoff:9), "GPT-4 · cl100k" (RegexPlayground:11), "GPT-3.5 / GPT-4" cl100k_base (TokenizerInternals:56), "GPT-3.5" (CostCalculator:136). o200k: "GPT-4o", "GPT-4o (o200k)", "GPT-4o · o200k", "GPT-4o and newer". gpt2: "GPT-2", "GPT-2 · r50k" (RegexPlayground), "GPT-2 (r50k)" (VocabTradeoff). Separator style varies (parentheses vs middle dot); semantic content is consistent. Claude naming: pricing.ts uses "Claude Fable 5", "Claude Opus 4.8", "Sonnet 4.6", "Haiku 4.5"; CostCalculator/FieldGuide say "Opus 4.7 and later" (intentional, Anthropic's wording). No spelling inconsistencies found for Llama ("Llama 3" everywhere; DESIGN.md spells "LLaMA-3"/"LLaMA").
K. Ledger vs prose on "the 3-digit cap": NumberTokens:76 "cl100k, o200k and Llama 3 all cap at three digits"; TokenizerInternals:115 "Both cap digit runs at three" (about the two OpenAI ones) - consistent, MEASURED above.

## 3. DOCS VS CODE (MEASURED unless marked)

Counts: `grep -c '<section id' src/App.svelte` = 10 sections (headings "1 · The Strawberry" ... "10 · The Field Guide", plus an unnumbered `<Credits />`). `npx vitest run`: "Test Files 33 passed (33), Tests 217 passed (217)" (5 jsdom "getContext() not implemented" warnings, no failures). `find src -name '*.test.ts' | wc -l` = 33; 30 are src/lib, plus App.test.ts and 2 data tests.

README.md
- :6 / :12 "NO backend ... 100% locally": true except the sanctioned LiteLLM price fetch (CostCalculator.svelte:38-47, livePricing.ts); README does not mention it (CLAUDE.md:45 does). Minor omission.
- :23-27 "multilingual section relies on" 4 papers: Petrov/Ahia/Lundin ARE cited in MultilingualTax:110-112; Maksymenko & Turuta is NOT cited in the essay (see headline 5).
- :29 Dixit & Dixit "not cited in the essay": TRUE (grep 2602.11174 in src = no hits).
- Commands (:16-19) match package.json scripts (dev/build/check/test): OK.
- README says nothing about deploy status; no base path in vite.config.ts (grep 'base' = nothing), no .github dir, no og: tags in index.html (grep -c "og:" = 0). Matches TODO.md:150-155 "not deployed".

CLAUDE.md ("Current status (2026-06-06)")
- "17 interactive sections wired into App.svelte (StrawberryHook -> ... -> ByteVsSubword)": FALSE. 10 `<section>`s; the 17-name chain predates EmbeddingCloud, FieldGuide, Plate, AtlasNav (App.svelte:2-23 imports 22 components).
- "Test suite green ... 191 tests across 28 files at last refresh": now 217 tests / 33 files.
- "PRICING_VERIFIED (last refresh 2026-06-02, pass #7 - Opus 4.8 / GPT-5.5 / Gemini 3.1 Pro)": code says 2026-06-11 (pricing.ts:49) and PRICING_SOURCES says "Verified 2026-06-11"; Fable 5 row added.
- "next focus: embedding cloud, prose polish, mobile pass; deploy held": embedding cloud is shipped (public/cloud/, EmbeddingCloud.svelte; TODO.md:114-118 says so).
- Tech stack line 51-53: "Visualization: D3 for merge trees + custom Canvas" - package.json has no d3 dependency and grep for d3 in src finds none (MEASURED): BPE animation is plain Svelte chips; only Canvas is used (EmbeddingCloud).
- ":22 Offline precompute: fast_minbpe for BPE training history": src/lib/data/bpe-merges.json is generated by scripts/genBpe.ts (TypeScript, npm run gen:bpe) from "Shakespeare, Sonnet 18", not fast_minbpe; Python is used only for genTokenizers.py and precompute/build_embedding_cloud.py.
- Tokenizers shipped: "gpt-tokenizer (GPT-2 + cl100k + o200k), llama3-tokenizer-js" - matches package.json:26-27 and EncodingName type (tokenize.ts: gpt2|cl100k|o200k|llama3). Claude tokenizer cut - matches (Claude rows are o200k proxies, pricing.ts:82-124).
- ".claude/agents" editor/diff-reviewer/pricing-freshness exist (ls) - matches research/editorial/README.md.
- Weekly pricing routine claim is in TODO.md:147-150 ("next run Mon 2026-06-15") - 4 months old, cannot verify the routine from here (not checked).

TODO.md ("Last updated 2026-06-11")
- :92 "built (18 sections incl. §10 Field Guide + embedding cloud)": code has 10 sections (19 content components if you count each interactive widget: 17 in CLAUDE.md's list + EmbeddingCloud + FieldGuide). "18" matches neither measure.
- :94 "Not deployed yet - intentionally; GitHub Pages": matches (no workflow, no vite base, no OG tags). OK.
- :152-155 Before launch items (Vite base, workflow, OG tags): all still true (MEASURED absent).
- :111 "App.test §1 flake fixed (15s timeouts)": App.test.ts has TEST_OPTS (App.test.ts:15,33,39) - consistent (INFERRED). App.test.ts only tests §1, §3, §4, §6, §8 (5 tests) - the other 5 sections have no App-level test (INFERRED from test titles).
- :128-130 "All 18 model ids mapped (3 aliases)": MEASURED 18 MODEL_PRICES rows, LITELLM_ALIASES has 3 entries (livePricing.ts:26-30). TRUE.
- :134-135 "FieldGuide multilingual rule no longer caps at 2-3x, the 40%-JSON figure framed identically in §8 and §10": the first half is contradicted in spirit by FieldGuide.svelte:28 which still says "often 2 to 3 times" (it adds "far more for some scripts"); 40% is framed alike (OK).
- :147-150 weekly routine: stale date as above (today 2026-10-17).
- :163-165 Fable 5 tokenizer unconfirmed: still consistent with pricing.ts:92 (note makes no tokenizer claim); FieldGuide:38 says "Opus 4.7+".

DESIGN.md (no "status" banner; presented as "the full build spec")
- :71 "Storyboard (7 sections, ~20 min read)" vs 10 sections in code; section order differs (DESIGN: multilingual §5, anomalous §6, cost §7; code: §6, §7, §8; code adds §5 Internals, §9 Frontier, §10 Field Guide).
- :76 "Hover any token -> tooltip: ID, bytes, frequency": inspector shows id, bytes, text (TokenInspector.svelte:17-26); no frequency.
- :79 Multilingual "Korean/Chinese/Arabic/Russian/English ... 'you're paying 2.4x more' callout": code has a 40-language UDHR set (udhr.json, MEASURED 40) and a computed ratio line (MultilingualTax:118-127).
- :39, :41 size estimates marked UNVERIFIED; never updated.
- :166 "fast_minbpe on Tiny Shakespeare": actual corpus = Shakespeare Sonnet 18 via genBpe.ts (bpe-merges.json:3 MEASURED).
- :132-140 multilingual table - see 2.E; :148 consistent with README.
- :174 "§6 D3/Canvas 50K-token cloud": no D3, Canvas only.
- DESIGN.md:85 strawberry ids (cl100k 73700, o200k 101830, gpt2 41236): MEASURED correct.
- DESIGN.md:108-109 glitch ids: 7 GPT-2 ids match glitchTokens.ts; the six o200k unreachable ids are not in the essay (only 3914 appears, GlitchTokens.svelte:81).

## 4. Blockers / not checked
- No external verification (arXiv pages, provider pricing pages, OpenAI deprecation page): all "TRUE" verdicts of the ledger for external facts are the ledger's, not re-verified; I only re-computed the tokenizer outputs and re-read prose/data. Pricing values were compared ledger-vs-code only.
- livePricing.ts lines 41-77 not read (code, no user prose). The weekly pricing routine and the private preview (TODO.md) cannot be checked from this repo.
- Not run: `npm run check` (svelte-check), `npm run build`.
- Scratch scripts used: <scratch> and m2.mts (outside the repo; repo untouched).
