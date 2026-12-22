# Persistent claims ledger

Schema, conventions, and rationale: see `README.md` in this directory.

Append claims as `## C-NNN · short title` blocks. Verbatim quotes are
mandatory in the `quote:` field. Append-only history. Archived entries move
to the `## Archived` section at the bottom; never delete.

**Status:** pass #13 regrade fixes on 2026-12-22: history lines on changed claims and new entries C-204 to C-213; section 8 statements not yet verified read "being re-checked 2026-12-22".
Prior: pass #13 on 2026-12-22: new entries C-184 to C-203 and history lines on changed or removed claims (from the package records;
facts marked UNVERIFIED there stay so).
Prior: pass #11 prose round 3 on 2026-12-08 (regrade-2 worklist): new entries C-133 to C-140; C-103 gets a history line.
Prior: pass #11 wave 3 on 2026-12-08: fact pass on 5e2d45b..669025b (prose round 2 and the §8 reference panel). C-124, C-125, C-126, C-129
and C-071 are fixed; new entries C-131 and C-132; two P3s open (`pass-11/facts-delta.md`, "Round 2").
Prior: pass #11 wave 1 on 2026-12-08: fact pass on 083ee73..d8b7a89 (the pass-11 rewrite). New entries C-102 to C-130;
C-102 to C-115 were proposed by the pass-11 facts review (`pass-11/facts.md`) and are entered here as re-verified after the rewrite.
Three entries carry open findings (C-124, C-125, C-126; `pass-11/facts-delta.md`). Eight price rows for models no longer in the
table are archived (C-012, C-016 to C-022). Locations in entries older than C-102 are as of their own pass unless a
2026-12-08 history line gives a new one.
Prior: pass #10b on 2026-10-20: final fact pass on 7fab96c..2fe1b16 (C-085 to
C-101, all findings applied before launch; C-033 archived). Pass #10 on 2026-10-17/18: ten independent reviews
(`pass-10/SYNTHESIS.md`). Citations all re-verified (18 arXiv ids); 24 of 82
verifiable claims needed correction, applied in 07a5fa5 (data, pricing) and
a139ffe (prose); new entries C-059 to C-084; pricing rows superseded by the
2026-10-18 refresh are archived. Locations in pass-10 entries are as of
067b4df unless a history line says otherwise.
Prior: pass #8 on 2026-06-11 (full proofread + diff re-ballot). Prior: pass #7 on 2026-06-02 (model/pricing refresh + fact-check). Editor
re-balloted all in-scope prose claims (35 checked, 34/34 verifiable supported);
one MAJOR over-grouped citation found and fixed (see C-052). Pricing table
refreshed to the live provider pages: OpenAI GPT-5 trio → GPT-5.5/5.4 family,
Anthropic Opus 4.7 → 4.8 flagship, Google + Gemini 3.1 Pro (see C-051, C-053).
Prior populate: 2026-05-23 (pass #6), `[CHANGED]` hunks from commit 7637476.

---

## C-001 · " strawberry" (leading space) is single cl100k token #73700
- claim: The string `" strawberry"` (with a leading space) encodes to the single cl100k_base token with id 73700.
- locations:
  - src/lib/StrawberryHook.svelte:6
  - src/lib/StrawberryHook.svelte:46 (callout)
  - src/lib/SpellItOut.svelte:41
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: computed locally (gpt-tokenizer cl100k)
- quote: |
    $ node --experimental-strip-types -e 'import("./src/lib/tokenize.ts").then(async ({tokenize})=>{ console.log(JSON.stringify(await tokenize(" strawberry","cl100k"))) })'
    [{"id":73700,"text":" strawberry","bytes":[32,115,116,114,97,119,98,101,114,114,121]}]
- history:
  - 2026-05-23 pass-6 · TRUE · re-computed; one token #73700, 3 R's in text
  - 2026-12-08 pass-11 wave 1 · TRUE · recomputed on d8b7a89: cl100k " strawberry" -> 1: 73700. Locations now StrawberryHook.svelte:56-57 and SpellItOut.svelte:49

## C-002 · Bare "strawberry" cl100k splits into three subwords
- claim: The bare string `"strawberry"` (no leading space) splits into three cl100k tokens: `str|aw|berry`.
- locations:
  - src/lib/SpellItOut.svelte:41
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: computed locally (gpt-tokenizer cl100k)
- quote: |
    $ node --experimental-strip-types -e '...tokenize("strawberry","cl100k")...'
    [{"id":496,"text":"str"},{"id":675,"text":"aw"},{"id":15717,"text":"berry"}]
- history:
  - 2026-05-23 pass-6 · TRUE · re-computed
  - 2026-12-08 pass-11 wave 1 · TRUE · recomputed: 496:"str" | 675:"aw" | 15717:"berry". Prose now shows it in quotes (5 tokens with the two quote marks, three pieces of the word) at SpellItOut.svelte:49-51; see C-113

## C-003 · Sennrich 2016 tested 59.5k separate vs 89.5k joint BPE on EN-DE and EN-RU; joint won
- claim: Sennrich, Haddow & Birch (arXiv:1508.07909) tested 59,500-merge separate BPE against 89,500-merge joint BPE on both English-German and English-Russian, and reported joint BPE as more effective.
- locations:
  - src/lib/FrontierTimeline.svelte:23
- type: attribution
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: https://arxiv.org/abs/1508.07909 (full paper PDF)
- quote: |
    "Table 1 shows BPE with 59 500 merge operations, and joint BPE with 89 500 operations."
    + "Unigram F1 scores indicate that learning the BPE symbols on the vocabulary union (BPE-J90k) is more effective than learning them separately (BPE-60k)."
    + EN-DE results in Table 2, EN-RU results in Table 3 (both compare BPE-60k vs BPE-J90k).
- history:
  - 2026-05-23 pass-6 · TRUE · CHANGED in 7637476; verified against paper body. Joint won on EN-DE (22.8 vs 21.5 BLEU) and was within noise on EN-RU BLEU (20.4 vs 20.5) but won on CHRF3 (53.0 vs 52.7) and on author's stated verdict.
  - 2026-10-17 pass-10 · TRUE · re-fetched PDF v5: "Table 1 shows BPE with 59 500 merge operations, and joint BPE with 89 500 operations." (2026-10-18: the merge counts were cut from the §9 card in a139ffe; claim kept for the record.)

## C-006 · GPT-3.5 Turbo API shutdown scheduled 2026-10-23
- claim: The OpenAI deprecations page lists `gpt-3.5-turbo-0125 | gpt-3.5-turbo, gpt-3.5-turbo-completions` with shutdown date 2026-10-23.
- locations:
  - src/lib/data/pricing.ts:78 (note field on gpt-3.5-turbo)
- type: temporal
- verdict: TRUE
- confidence: HIGH
- volatility: volatile
- source: https://platform.openai.com/docs/deprecations
- quote: |
    <tr><td>2026-10-23</td><td><code>gpt-3.5-turbo-0125</code> | <code>gpt-3.5-turbo</code>, <code>gpt-3.5-turbo-completions</code></td><td><code>gpt-5.4-mini</code></td></tr>
- history:
  - 2026-05-23 pass-6 · TRUE · verified
  - 2026-12-08 pass-11 wave 1 · superseded by C-109: the shutdown happened on 2026-10-23 and the row note now says so (pricing.ts:95)

## C-011 · GPT-4o input $2.50 / output $10.00 per 1M
- claim: OpenAI's API price for GPT-4o is $2.50 input / $10.00 output per 1M tokens.
- locations:
  - src/lib/data/pricing.ts:67
  - src/lib/CachingSimulator.svelte:10 (RATE constant)
  - src/lib/CachingSimulator.svelte:87 (footnote "Example rate")
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: volatile
- source: https://pricepertoken.com/pricing-page/model/openai-gpt-4o (corroborated by artificialanalysis.ai, openrouter.ai)
- quote: |
    "Pricing starts at $2.50 per million input tokens and $10.00 per million output tokens."
- history:
  - 2026-05-23 pass-6 · TRUE · verified across 3 sources
  - 2026-12-08 pass-11 wave 1 · TRUE · re-fetched OpenAI pricing: "gpt-4o | $2.50 | $1.25 | $10.00". Row now at pricing.ts:85, legacy, shutdown note per C-109

## C-013 · GPT-3.5 Turbo input $0.50 / output $1.50 per 1M
- claim: OpenAI's API price for GPT-3.5 Turbo is $0.50 input / $1.50 output per 1M tokens.
- locations:
  - src/lib/data/pricing.ts:75-76
- type: factual
- verdict: TRUE
- confidence: MEDIUM
- volatility: volatile
- source: https://artificialanalysis.ai/models/gpt-35-turbo + https://openrouter.ai/openai/gpt-3.5-turbo
- quote: |
    artificialanalysis: "Pricing for GPT-3.5 Turbo is $0.50 per 1M input tokens (expensive, average: $0.23) and $1.50 per 1M output tokens (somewhat expensive, average: $0.70)."
    openrouter: "Input Price: $0.50 per 1M" "Output Price: $1.50 per 1M"
    (Note: pricepertoken.com dissents with $0.25/$0.75 — appears to be a scrape error on that one site; primary OpenAI page now requires login.)
- history:
  - 2026-05-23 pass-6 · TRUE · two corroborating secondaries; one outlier flagged
  - 2026-12-08 pass-11 wave 1 · TRUE as "last listed rate" · the model is shut down (C-109) and no longer on the pricing page, so the $0.50 / $1.50 figure could not be re-read; the row note says "the last listed rate is shown" (pricing.ts:87-96)

## C-015 · Claude Sonnet 4.6 input $3 / output $15 per 1M
- claim: Anthropic's API price for Claude Sonnet 4.6 is $3 input / $15 output per 1M tokens.
- locations:
  - src/lib/data/pricing.ts:99-100
- type: factual
- verdict: TRUE
- confidence: MEDIUM
- volatility: volatile
- source: https://pricepertoken.com/pricing-page/model/anthropic-claude-sonnet-4.6
- quote: |
    "$3.00 per million input tokens" / "$15.00 per million output tokens"
- history:
  - 2026-05-23 pass-6 · TRUE · verified
  - 2026-12-08 pass-11 wave 1 · TRUE · re-fetched: "| Claude Sonnet 4.6 | $3 / MTok | $3.75 / MTok | $6 / MTok | $0.30 / MTok | $15 / MTok |". Row now at pricing.ts:103, legacy

## C-023 · GPT-4o cache read = 0.5× input (50% off)
- claim: OpenAI's prompt-cache read price for GPT-4o is $1.25 / 1M, i.e. 0.5× the input rate (50% off).
- locations:
  - src/lib/CachingSimulator.svelte:21 (cacheRead constant for OpenAI branch)
  - src/lib/CachingSimulator.svelte:44 (lede prose)
  - src/lib/CachingSimulator.svelte:79 (footnote)
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: volatile
- source: WebSearch corroboration (openai.com pricing page lists $1.25/1M cached for GPT-4o; multiple aggregators agree)
- quote: |
    "GPT-4o costs $2.50 per million input tokens and $10.00 per million output tokens" + "cached input pricing at $1.25 per million tokens (50% off)" (web-aggregator summary from artificialanalysis-class secondary).
- history:
  - 2026-05-23 pass-6 · TRUE · CHANGED in 7637476; verified
  - 2026-12-08 pass-11 wave 1 · TRUE · re-fetched: "gpt-4o | $2.50 | $1.25 | $10.00"; prose at CachingSimulator.svelte:40 ("GPT-4o, a legacy row, reads cached input at half price")

## C-024 · GPT-5 family cache read ≈ 0.1× input (90% off)
- claim: For GPT-5 (the model the simulator's GPT-5-family claim points at), cached input is approximately 0.1× the standard input rate (90% off).
- locations:
  - src/lib/CachingSimulator.svelte:43-46 (lede)
  - src/lib/CachingSimulator.svelte:80 (footnote)
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: volatile
- source: https://pricepertoken.com/pricing-page/model/openai-gpt-5
- quote: |
    "Cached$0.125" per 1M (against $1.25 standard input = 0.10×, i.e. 90% off). The newer GPT-5.5 row on openai.com confirms the same pattern: "Input: $5.00 / 1M tokens. Cached input: $0.50 / 1M tokens." (0.10×).
- history:
  - 2026-05-23 pass-6 · TRUE · CHANGED in 7637476; verified for both GPT-5 and GPT-5.5
  - 2026-06-11 pass-8 · TRUE · GPT-5.5/5.4 cached 0.10× re-confirmed; CachingSimulator script comment "GPT-5 family" updated to "GPT-5.4/5.5 era"
  - 2026-12-08 pass-11 wave 1 · TRUE for the rows now shown · GPT-5.5 $0.50 / $5.00 and GPT-5.4 mini $0.075 / $0.75 are 0.1x; GPT-6.2 Astra and Sol are 0.05x (C-107, C-117)

## C-025 · Anthropic cache write = 1.25×, cache read = 0.1× at 5-min TTL
- claim: Anthropic's 5-minute-TTL prompt-cache write tokens cost 1.25× the base input price, cache read tokens cost 0.1× the base input price.
- locations:
  - src/lib/CachingSimulator.svelte:17 (writeMult constant)
  - src/lib/CachingSimulator.svelte:21 (cacheRead constant for Anthropic branch)
  - src/lib/CachingSimulator.svelte:46 (lede: "5 min on Anthropic")
  - src/lib/CachingSimulator.svelte:81-82 (footnote)
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: volatile
- source: https://platform.claude.com/docs/en/docs/build-with-claude/prompt-caching
- quote: |
    "5-minute cache write tokens are 1.25 times the base input tokens price" / "Cache read tokens are 0.1 times the base input tokens price" / "By default, the cache has a 5-minute lifetime."
- history:
  - 2026-05-23 pass-6 · TRUE · verified against Anthropic docs
  - 2026-12-08 pass-11 wave 1 · TRUE · re-fetched; folded into C-118 with the 0.05x and 0.025x exceptions
  - 2026-12-08 pass-12 round 3 (final editor) · reworded · see C-076

## C-026 · OpenAI prompt cache idle TTL is 5–10 minutes
- claim: OpenAI's prompt-cache prefixes evict after 5–10 minutes of inactivity in the default policy.
- locations:
  - src/lib/CachingSimulator.svelte:46 (lede: "5–10 min idle on OpenAI")
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: volatile
- source: https://developers.openai.com/api/docs/guides/prompt-caching
- quote: |
    "Cached prefixes generally remain active for 5 to 10 minutes of inactivity, up to a maximum of one hour."
- history:
  - 2026-05-23 pass-6 · TRUE · CHANGED in 7637476; verified
  - 2026-12-08 pass-11 wave 1 · TRUE · "`in_memory`: Entries typically remain active for around 5 to 10 minutes of inactivity, up to one hour." Applies to pre-GPT-5.5 models only; see C-110

## C-027 · GPT-2 splits 1234567 into 123|45|67 (no 3-digit cap)
- claim: The GPT-2 (r50k) tokenizer splits the number 1234567 into three tokens with text values "123", "45", "67"; it has no ≤3-digit cap.
- locations:
  - src/lib/NumberTokens.svelte:72 (note shows "123|45|67")
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: computed locally (gpt-tokenizer gpt2)
- quote: |
    [{"id":10163,"text":"123"},{"id":2231,"text":"45"},{"id":3134,"text":"67"}]
- history:
  - 2026-05-23 pass-6 · TRUE · re-computed
  - 2026-12-08 pass-11 wave 1 · TRUE · recomputed: gpt2 "1234567" -> 3: 10163:"123" | 2231:"45" | 3134:"67". Prose at NumberTokens.svelte:89-93
  - 2026-12-08 pass-12 round 2 · REMOVED from the page · NumberTokens.svelte no longer states that GPT-2 splits 1234567 into 123|45|67 (no 3-digit cap); the fact is still true (see C-028 for the cap)
  - 2026-12-22 pass 13 regrade · TRUE · §4 now says "GPT-2 sets no limit on the length of a digit run" and gives 123|45|67 (NumberTokens.test.ts); the general no-limit wording was not re-fetched from a primary source

## C-028 · cl100k, o200k, Llama 3 all cap digit runs at 3
- claim: cl100k, o200k, and Llama 3 split 1234567 into 123|456|7, evidencing a ≤3-digit cap in their pre-tokenization regex.
- locations:
  - src/lib/NumberTokens.svelte:72 (note)
  - src/lib/RegexPlayground.svelte:52 (note "watch the long number split into ≤3-digit groups under cl100k/o200k")
  - src/lib/TokenizerInternals.svelte:107 ("Both cap digit runs at three")
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: computed locally
- quote: |
    cl100k: 123 | 456 | 7
    o200k:  123 | 456 | 7
    llama3: 123 | 456 | 7
- history:
  - 2026-05-23 pass-6 · TRUE · re-computed
  - 2026-12-08 pass-11 wave 1 · TRUE · recomputed: cl100k, o200k and llama3 all give "123" | "456" | "7"; with separators 1|,|234|,|567 (5 tokens, two more than without)
  - 2026-12-08 pass-12 round 2 · TRUE · PatternFigure caption now "Digits go in threes from the left: 2024 becomes 202|4 and 12345 becomes 123|45." Re-run 2026-12-08 through pretokenize(cl100k): "2024" -> 202|4, "12345" -> 123|45. NumberTokens.svelte now says "the token 123 is worth 123 in 123 but 1,230,000 in 1234567" (place value; see C-159)
  - 2026-12-09 pass-12 editor round · moved · the regex playground note no longer restates the cap (now "GPT-2 keeps a run of digits whole"); the cap is stated in PatternFigure's caption and once in TokenizerInternals Difference 2 with the §4 link. TRUE

## C-029 · Спасибо is 1 o200k token / 6 cl100k tokens
- claim: The Russian word "Спасибо" encodes to 1 o200k token and 6 cl100k tokens.
- locations:
  - src/lib/TokenizerInternals.svelte:97-98
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: computed locally
- quote: |
    o200k: [{"id":175687,"text":"Спасибо"}]  → 1 token
    cl100k: [{"id":19871,"text":"С"},{"id":8164,"text":"п"},{"id":18437,"text":"ас"},{"id":1840,"text":"и"},{"id":10124,"text":"б"},{"id":1482,"text":"о"}]  → 6 tokens
- history:
  - 2026-05-23 pass-6 · TRUE · re-computed
  - 2026-12-08 pass-11 wave 1 · TRUE · recomputed: o200k "Спасибо" -> 1: 175687 ; cl100k -> 6. Prose at TokenizerInternals.svelte:110-111
  - 2026-12-08 pass-12 · REMOVED from the page as prose · now live chips (MissingTokens.svelte): Спасибо 1 o200k vs 6 cl100k, asserted in TokenizerInternals.test.ts "shows the missing-token samples as chips"; only the 🙏 vs ␣🙏 sentence stays in prose
  - 2026-12-08 pass-12 round 2 · reworded · TokenizerInternals.svelte:119 now "Спасибо takes six pieces" (cl100k); still 1 o200k token vs 6 cl100k, shown as chips
  - 2026-12-08 pass-12 round 3 (final editor) · reworded · §5 prose no longer lists the counts; MissingTokens caption carries them: "cl100k needs six pieces for Спасибо and two byte fragments for 約; a leading space breaks o200k's 🙏 apart again" (recomputed)
  - 2026-12-22 pass 13 · removed: the §5 four-sample table (MissingTokens) is gone

## C-030 · CJK 3-byte char and 4-byte emoji are 1 o200k token / several cl100k fragments
- claim: A typical CJK character (3 UTF-8 bytes) and a typical emoji (4 UTF-8 bytes) each encode to a single o200k token, but to multiple cl100k byte-fragment tokens.
- locations:
  - src/lib/TokenizerInternals.svelte:98-100
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: computed locally
- quote: |
    訂 cl100k: 2 tokens (byte fragments); o200k: 1 token
    🙏 cl100k: 3 tokens (byte fragments); o200k: 1 token
    default 'Спасибо! 🙏 購読を解約': o200k ␣🙏 → [113592,237] (2 fragments), ␣購 → [117111,120]; 読/を/解 whole in both; 約 cl100k [27869,226], o200k [34212]
- history:
  - 2026-05-23 pass-6 · TRUE · re-computed
  - 2026-10-23 proofread merge · PARTLY FALSE in context · prose said the default's CJK characters are whole in o200k but fragments in cl100k; true only for 約 (読/を/解 whole in both; ␣🙏 and ␣購 split in o200k). Prose now names 約 and the leading-space split of ␣🙏
  - 2026-12-08 pass-11 wave 1 · TRUE · recomputed: o200k "約" -> 1: 34212, cl100k -> 2 fragments; o200k "🙏" -> 1, cl100k -> 3
  - 2026-12-08 pass-12 · REMOVED from the page as prose · 約 (1 o200k vs 2 cl100k byte fragments), 🙏 (1) and ␣🙏 (2 byte fragments, o200k) now live chips in MissingTokens.svelte, asserted in TokenizerInternals.test.ts; prose keeps the 🙏 vs ␣🙏 sentence
  - 2026-12-22 pass 13 · removed with the §5 four-sample table (MissingTokens); the byte-fragment behaviour it showed remains in the live widget

## C-031 · " davidjl" is a single cl100k token at id 99944 (lone survivor)
- claim: The string " davidjl" remains a single cl100k_base token with id 99944, the only one of the listed GPT-2 glitch strings to survive as a single token in cl100k.
- locations:
  - src/lib/data/glitchTokens.ts:5,61
  - src/lib/GlitchTokens.svelte (renders the modern split)
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: computed locally
- quote: |
    cl100k " davidjl": [{"id":99944,"text":" davidjl","bytes":[32,100,97,118,105,100,106,108]}]
    r50k " davidjl123" → [23282 " davidjl", 10163 "123"] (GPT-2 regex: ` ?\p{L}+| ?\p{N}+` keeps letters and digits in separate pre-tokens)
- history:
  - 2026-05-23 pass-6 · TRUE · re-computed
  - 2026-10-20 pass-10b · TRUE · re-computed [99944]
  - 2026-10-23 proofread merge · origin text said the tokenizer "truncated the handle"; reworded to the pre-tokenizer letter/digit split (glitchTokens.ts davidjl origin)
  - 2026-12-08 pass-11 wave 1 · TRUE · recomputed: cl100k " davidjl" 1 99944 ; o200k 2 tokens. Prose at GlitchTokens.svelte:80-82

## C-032 · Seven GPT-2 glitch token IDs verify (SolidGoldMagikarp 43453, petertodd 37444, etc.)
- claim: The seven GPT-2 (r50k_base) ids in `glitchTokens.ts` — 43453, 37444, 42090, 23282, 30906, 30212, 36173 — are all confirmed single tokens for the listed strings (with leading space where shown).
- locations:
  - src/lib/data/glitchTokens.ts:32-90
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: computed locally (gpt-tokenizer gpt2)
- quote: |
    " SolidGoldMagikarp"  → id 43453
    " petertodd"          → id 37444
    " TheNitromeFan"      → id 42090
    " davidjl"            → id 23282
    "rawdownloadcloneembedreportprint" → id 30906
    " externalToEVA"      → id 30212
    " RandomRedditor"     → id 36173
- history:
  - 2026-05-23 pass-6 · TRUE · re-computed all 7
  - 2026-12-08 pass-11 wave 1 · TRUE · recomputed all seven GPT-2 ids: 43453, 37444, 42090, 23282, 36173 (RandomRedditor), 30212, 30906; each is 1 gpt2 token

## C-034 · Sennrich et al. "Neural Machine Translation of Rare Words with Subword Units" cite
- claim: Sennrich, Haddow & Birch (2016, ACL; arXiv:1508.07909) introduced subword segmentation for NMT and the paper title is as cited.
- locations:
  - src/lib/FrontierTimeline.svelte:24
- type: attribution
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: https://arxiv.org/abs/1508.07909
- quote: |
    title: "Neural Machine Translation of Rare Words with Subword Units"
    authors: Sennrich, Rico; Haddow, Barry; Birch, Alexandra
- history:
  - 2026-05-23 pass-6 · TRUE · verified
  - 2026-10-17 pass-10 · TRUE · arXiv API metadata re-fetched; title/authors match

## C-035 · Petrov 2023 (arXiv:2305.15425) "Language Model Tokenizers Introduce Unfairness Between Languages"
- claim: arXiv:2305.15425 is Petrov et al. on multilingual tokenizer unfairness, supporting that fertility differences predict cost across languages.
- locations:
  - src/lib/MultilingualTax.svelte:110
- type: attribution
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: https://arxiv.org/abs/2305.15425
- quote: |
    "Language Model Tokenizers Introduce Unfairness Between Languages" — abstract: "The same text translated into different languages can have drastically different tokenization lengths, with differences up to 15 times in some cases."
- history:
  - 2026-05-23 pass-6 · TRUE · verified
  - 2026-10-17 pass-10 · TRUE · arXiv API metadata re-fetched; title/authors match
  - 2026-12-08 pass-11 wave 1 · TRUE · re-fetched abstract for the reworded sentence at MultilingualTax.svelte:148-150 ("cost more to process, take longer and fit less into a context window"): "the cost of accessing commercial language services" ; "the processing time and latency, as well as the amount of content that can be provided as context to the models."
  - 2026-12-08 pass-12 · reworded · MultilingualTax.svelte studies paragraph rewritten as "Larger studies agree: ... (Petrov et al. 2023)"; arXiv link https://arxiv.org/abs/2305.15425 now a hyperlink, plain-text ID gone; "takes longer" dropped
  - 2026-12-09 pass-12 editor round · reworded · §7 studies paragraph: "Studies over whole corpora agree. Text in a language that needs more tokens costs more to process and fills a context window sooner (Petrov et al. 2023)". Abstract (fetched by the editor 2026-12-09): "the cost of accessing commercial language services", "the processing time and latency", "the amount of content that can be provided as context". TRUE
  - 2026-12-09 pass-12 re-grade 3 · reworded · §7 studies sentence: "The same text can need up to 15 times as many tokens in one language as in another (Petrov)". Abstract re-fetched 2026-12-09 via arXiv API: "The same text translated into different languages can have drastically different tokenization lengths, with differences up to 15 times in some cases." TRUE
  - 2026-12-22 pass 13 · §7 now names the case: with the tokenizer GPT-4 and ChatGPT shared in 2023, Shan "can need" 15 times as many tokens as English. Re-fetched arxiv.org/pdf/2305.15425: "that difference can be as high as 15 times" · TRUE

## C-036 · Ahia 2023 (arXiv:2305.13707) "Do All Languages Cost the Same?"
- claim: arXiv:2305.13707 is Ahia et al. on tokenizer-driven multilingual pricing inequity.
- locations:
  - src/lib/MultilingualTax.svelte:110
- type: attribution
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: https://arxiv.org/abs/2305.13707
- quote: |
    "Do All Languages Cost the Same? Tokenization in the Era of Commercial Language Models" — abstract names 22 typologically diverse languages and OpenAI API pricing.
- history:
  - 2026-05-23 pass-6 · TRUE · verified
  - 2026-10-17 pass-10 · TRUE · arXiv API metadata re-fetched; title/authors match
  - 2026-12-08 pass-12 · reworded · studies paragraph: "their speakers tend to pay more for poorer results (Ahia et al. 2023)"; link https://arxiv.org/abs/2305.13707; claim unchanged
  - 2026-12-09 pass-12 editor round · reworded · "speakers of many such languages pay more for poorer results (Ahia et al. 2023)"; abstract: "speakers of a large number of the supported languages are overcharged while obtaining poorer results". "Larger studies" dropped: Ahia covers 22 languages, fewer than our 40. TRUE
  - 2026-12-09 pass-12 re-grade round · reworded with C-035/C-037 · "Studies over whole corpora agree" dropped (Lundin used AfriMMLU, a benchmark); the intro now says "larger studies, cited below the chart, find the same pattern". Citations and wording otherwise unchanged. TRUE
  - 2026-12-09 pass-12 re-grade 3 · reworded · "speakers of many of the costlier languages pay more for poorer results (Ahia)"; same abstract support as the pass-12 editor round line. TRUE
  - 2026-12-22 pass 13 · wording unchanged apart from sentence breaks; not re-fetched

## C-037 · Lundin 2025 (arXiv:2509.05486) — fertility predicts accuracy across languages
- claim: arXiv:2509.05486 is "The Token Tax: Systematic Bias in Multilingual Tokenization" (Lundin et al.) and supports that fertility (tokens/word) predicts both cost and accuracy.
- locations:
  - src/lib/MultilingualTax.svelte:110
- type: attribution
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: https://arxiv.org/abs/2509.05486
- quote: |
    "fertility (tokens/word) reliably predicts accuracy" + "doubling token count results in quadrupled training expenses"
- history:
  - 2026-05-23 pass-6 · TRUE · verified
  - 2026-10-17 pass-10 · TRUE · arXiv API metadata re-fetched; title/authors match
  - 2026-10-17 pass-10 · TRUE · prior quote half was not verbatim; abstract reads "fertility (tokens/word) reliably predicts accuracy". Now published at AfricaNLP 2026.
  - 2026-12-08 pass-12 · reworded · studies paragraph: "across African languages, models score lower on them (Lundin et al. 2025)"; link https://arxiv.org/abs/2509.05486; the number "16" in "16 African languages" dropped, scope kept as "across African languages"
  - 2026-12-09 pass-12 editor round · reworded · "across 16 African languages, models score lower where text needs more tokens per word (Lundin et al. 2025)"; abstract: "16 African languages", "higher token fertility is associated with lower accuracy". TRUE
  - 2026-12-22 pass 13 · wording unchanged apart from sentence breaks; not re-fetched

## C-038 · arXiv:2402.14903 — right-to-left grouping (commas) improves arithmetic
- claim: arXiv:2402.14903 supports the claim that right-to-left tokenization (e.g. by inserting commas) measurably improves arithmetic accuracy in GPT-3.5/4.
- locations:
  - src/lib/NumberTokens.svelte:77
- type: attribution
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: https://arxiv.org/abs/2402.14903
- quote: |
    "right-to-left tokenization (enforced by comma separating numbers at inference time) leads to largely improved performance."
- history:
  - 2026-05-23 pass-6 · TRUE · verified
  - 2026-10-17 pass-10 · TRUE · arXiv API metadata re-fetched; title/authors match
  - 2026-12-08 pass-11 prose round 5 (regrade-4) · TRUE · regrade-4 P2-7: now "When commas forced right-to-left grouping, GPT-3.5 and GPT-4 did much better at arithmetic". arXiv API abstract re-fetched: "We consider left-to-right and right-to-left tokenization for GPT-3.5 and -4, finding that right-to-left tokenization (enforced by comma separating numbers at inference time) leads to largely improved performance." NumberTokens.svelte, second paragraph after the table
  - 2026-12-08 pass-12 round 2 · reworded · NumberTokens.svelte: arXiv:2402.14903 is now a hyperlink; claim unchanged
  - 2026-12-22 pass 13 regrade · reworded · §4 number expedition cites "Singh & Strouse 2024" instead of the arXiv id; authors from the arXiv export API (Aaditya K. Singh, DJ Strouse)

## C-039 · xVal (arXiv:2310.02989) encodes numbers as a single value-scaled token
- claim: arXiv:2310.02989 is the xVal paper and proposes continuous numerical tokenization (value-scaled single-token encoding).
- locations:
  - src/lib/NumberTokens.svelte:78
- type: attribution
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: https://arxiv.org/abs/2310.02989
- quote: |
    "xVal: A Continuous Numerical Tokenization for Scientific Language Models" — "a strategy for continuously tokenizing numbers within language models"
- history:
  - 2026-05-23 pass-6 · TRUE · verified
  - 2026-10-17 pass-10 · TRUE · arXiv API metadata re-fetched; title/authors match
  - 2026-12-08 pass-11 prose round 5 (regrade-4) · TRUE · regrade-4 P2-7: now "xVal, a research scheme, uses one token for every number and scales that token’s embedding by the number’s value". v1 abstract (export.arxiv.org, id 2310.02989v1, fetched 2026-12-08): "We propose xVal, a numerical encoding scheme that represents any real number using just a single token. xVal represents a given real number by scaling a dedicated embedding vector by the number value."
  - 2026-12-08 pass-11 prose round 6 (regrade-5, facts r3) · TRUE · facts r3: the page now cites arXiv:2310.02989v1, the version whose abstract has the single-token and scaling sentences (the current abstract dropped them). NumberTokens.svelte:110
  - 2026-12-08 pass-12 · reworded · NumberTokens.svelte note now "...and xVal gives a whole number one (arXiv:2310.02989v1)"; citation kept, the "scales that token's embedding by the number's value" detail dropped (the entry title/claim still holds as the paper's content)
  - 2026-12-08 pass-12 round 2 · REMOVED from the page · NumberTokens.svelte no longer carries the Llama/Gemma/xVal sentence, so the xVal citation (arXiv:2310.02989v1) has no page location now; entry kept

## C-040 · Tao et al. NeurIPS 2024 (arXiv:2407.13623) — Llama2-70B "deserves" ≥216K vocab
- claim: arXiv:2407.13623 (Tao et al., "Scaling Laws with Vocabulary") predicts Llama2-70B should have a vocabulary of at least 216K (7× larger than its shipped 32K).
- locations:
  - src/lib/VocabTradeoff.svelte:94-96
- type: attribution
- verdict: MOSTLY_TRUE
- confidence: HIGH
- volatility: stable
- source: https://arxiv.org/abs/2407.13623
- quote: |
    "we predict that the optimal vocabulary size of Llama2-70B should have been at least 216K, 7 times larger than its vocabulary of 32K."
- history:
  - 2026-05-23 pass-6 · MOSTLY_TRUE · prose says "a 70B model deserves a ~216K vocabulary" — paper specifies *Llama2*-70B and uses "at least 216K" as a lower bound, not "~216K". Minor under-specification; the prose softens the claim with its own caveat ("This is one paper's prediction, not yet cross-validated consensus.").
  - 2026-10-17 pass-10 · TRUE · arXiv API metadata re-fetched; title/authors match
  - 2026-10-17 pass-10 · MOSTLY_TRUE → fixed 2026-10-18 (a139ffe): prose now says "Llama 2 70B should have had a vocabulary of at least 216K, seven times the 32K it shipped with".
  - 2026-12-08 pass-11 wave 1 · unchanged claim, reworded sentence at VocabTradeoff.svelte:122-124 ("at least 216K tokens, seven times the 32K it shipped with"); matches the stored quote, not re-fetched
  - 2026-12-08 pass-11 wave 3 · reworded at VocabTradeoff.svelte:127-128: "almost seven times the 32K it shipped with". 216/32 = 6.75; the paper says "7 times larger". TRUE
  - 2026-12-09 pass-12 editor round · reworded · VocabTradeoff closing: "In a large model the extra parameters hardly matter, and vocabularies may even be too small: one scaling law ... predicts that Llama 2 70B should have had at least 216K tokens, almost seven times the 32K it shipped with. What limits a very large vocabulary is training data." Tao figures and quote unchanged. TRUE
  - 2026-12-09 pass-12 re-grade round · reworded · "Large models may even have too small a vocabulary: one scaling law ... The harder limit there is training data: in a very large vocabulary many tokens are rare ...". Tao figures unchanged. TRUE
  - 2026-12-22 pass 13 · reworded: "A big vocabulary is expensive mainly in a small model, and one scaling law predicts that Llama 2 70B should have had at least 216K tokens, not 32K" (Tao et al. 2024). Only the title of arxiv.org/abs/2407.13623 re-fetched

## C-041 · arXiv:2505.14172 — "Strawberry Problem" paper supports late-emergence character understanding
- claim: arXiv:2505.14172 is "The Strawberry Problem: Emergence of Character-level Understanding in Tokenized Language Models" and supports the claim that character/spelling understanding emerges late in training.
- locations:
  - src/lib/SpellItOut.svelte:123-125
- type: attribution
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: https://arxiv.org/abs/2505.14172
- quote: |
    "Large Language Models (LLMs) consistently fail at simple character-level tasks, such as counting letters in words, due to a fundamental limitation: tokenization."
- history:
  - 2026-05-23 pass-6 · TRUE · verified
  - 2026-10-17 pass-10 · TRUE · arXiv API metadata re-fetched; title/authors match
  - 2026-12-08 pass-11 wave 1 · TRUE · re-fetched for the reworded sentence at SpellItOut.svelte:76-78 ("emerges late in training"): "we show that such capabilities emerge suddenly and only late in training." Authors Cosma, Ruseti, Radoi, Dascalu
  - 2026-12-08 pass-11 prose round 5 (regrade-4) · TRUE (citation) · regrade-4 P2-8/P3-2: "Models learn spelling late in training" (same citation). The unsourced "Larger ones have likely absorbed more spelling…" is now labelled as the authors’ guess ("Why is less settled. Our guess is that…"). SpellItOut.svelte:122-130
  - 2026-12-08 pass-12 · TRUE · kept: still linked from the SpellItOut.svelte note; wording unchanged
  - 2026-12-08 pass-12 round 2 · reworded · SpellItOut.svelte:123-125 opener now "Counting letters is hard for models in other ways too: they learn spelling late in training (arXiv link), and counting itself is hard for them (arXiv link)"; same two attributions
  - 2026-12-22 pass 13 regrade · reworded · §1 cites "Cosma et al. 2025" instead of the bare arXiv id; title fetched, author names taken from the regrade, not re-checked (UNVERIFIED for the names)

## C-042 · arXiv:2412.18626 — counting letters in LLMs is its own difficulty
- claim: arXiv:2412.18626 supports the claim that counting is a difficulty distinct from spelling/tokenization in LLMs.
- locations:
  - src/lib/SpellItOut.svelte:123-125
- type: attribution
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: https://arxiv.org/abs/2412.18626
- quote: |
    Title: "Why Do Large Language Models (LLMs) Struggle to Count Letters?" — paper studies "the inability of many LLMs to count the number of 'r' letters in 'strawberry'" and finds the counting operation, not letter recognition, is the locus of failure.
- history:
  - 2026-05-23 pass-6 · TRUE · verified
  - 2026-10-17 pass-10 · TRUE · arXiv API metadata re-fetched; title/authors match
  - 2026-12-08 pass-11 wave 1 · TRUE · re-fetched for SpellItOut.svelte:79-80 ("counting is hard for these models in its own right"): "the strongest correlation occurs with the number of letters with counts larger than one." ; models can "recognize the letters but not count them". Fu, Ferrando, Conde, Arriaga, Reviriego
  - 2026-12-08 pass-12 · TRUE · kept: still linked from the SpellItOut.svelte note; wording unchanged
  - 2026-12-08 pass-12 round 2 · reworded · same SpellItOut.svelte opener: "counting itself is hard for them" with the arXiv:2412.18626 link; claim unchanged
  - 2026-12-22 pass 13 · now cited for "even when they recognize the letters they can miscount them"; paper not re-read by the implementer (the reviewer reports checking the abstract)
  - 2026-12-22 pass 13 regrade · reworded · §1 cites "Fu et al. 2024" instead of the bare arXiv id; title fetched, author names taken from the regrade, not re-checked (UNVERIFIED for the names)

## C-043 · ByT5 (arXiv:2105.13626) — tokenizer-free byte-level encoder
- claim: arXiv:2105.13626 is the ByT5 paper, supporting that tokenizer-free byte-level models exist.
- locations:
  - src/lib/ByteVsSubword.svelte:64
  - src/lib/FrontierTimeline.svelte:46
- type: attribution
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: https://arxiv.org/abs/2105.13626
- quote: |
    "ByT5: Towards a token-free future with pre-trained byte-to-byte models"
- history:
  - 2026-05-23 pass-6 · TRUE · verified
  - 2026-10-17 pass-10 · TRUE · arXiv API metadata re-fetched; title/authors match
  - 2026-12-09 pass-12 editor round · corrected · the 2021 card said ByT5 and CANINE have "no vocabulary at all"; ByT5 reads the 256 byte values (Gillick's abstract credits a "small vocabulary size"). Now "CANINE reads Unicode characters and ByT5 reads the 256 byte values. Neither learns a vocabulary of word pieces, so both handle any language out of the box, at the cost of much longer sequences." Cite now "Clark et al., TACL 2022 (arXiv:2103.06874); Xue et al., TACL 2022 (arXiv:2105.13626)" (ByT5 comment: "To be published in TACL 2022"). TRUE
  - 2026-12-09 pass-12 re-grade 3 · reworded · ByteVsSubword: "ByT5, a plain byte-level transformer, reads one position per byte, and every position costs computation and a place in the context window"; caption "A byte-level model reads the bottom bar, which is never shorter than the other two" (bytes bar last). Holds for any text: UTF-8 uses 1 to 4 bytes per character, and every o200k token covers at least one byte. Cite now "Xue et al., arXiv:2105.13626, 2021 (TACL 2022)". TRUE

## C-044 · CANINE (arXiv:2103.06874) — character-level (not byte) tokenization-free encoder
- claim: arXiv:2103.06874 is CANINE, a tokenization-free encoder. NB: CANINE is character-level, not byte-level, contrary to a potential misreading of the prose.
- locations:
  - src/lib/FrontierTimeline.svelte:45 ("CANINE and ByT5 drop the vocabulary entirely and operate on characters / bytes")
- type: attribution
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: https://arxiv.org/abs/2103.06874
- quote: |
    "CANINE: Pre-training an Efficient Tokenization-Free Encoder for Language Representation" — "operates directly on character sequences, without explicit tokenization or vocabulary."
- history:
  - 2026-05-23 pass-6 · TRUE · the prose accurately writes "characters / bytes" capturing both lineages
  - 2026-10-17 pass-10 · TRUE · arXiv API metadata re-fetched; title/authors match
  - 2026-12-09 pass-12 editor round · corrected with C-043 · "no vocabulary at all" was PARTLY_TRUE (CANINE has none; ByT5 has 256 byte values); new wording see C-043. TRUE
  - 2026-12-09 pass-12 re-grade 3 · FACT fix · CANINE card: "The price is a much longer input; CANINE shortens it before its main layers." Abstract: "combines downsampling, which reduces the input sequence length, with a deep transformer stack". Cite now "Clark et al., arXiv:2103.06874, 2021 (TACL 2022)". TRUE

## C-045 · MEGABYTE (arXiv:2305.07185) — million-byte sequences
- claim: arXiv:2305.07185 is MEGABYTE, scaling byte-level modeling to long sequences.
- locations:
  - src/lib/ByteVsSubword.svelte:64
  - src/lib/FrontierTimeline.svelte:52
- type: attribution
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: https://arxiv.org/abs/2305.07185
- quote: |
    "MEGABYTE: Predicting Million-byte Sequences with Multiscale Transformers"
- history:
  - 2026-05-23 pass-6 · TRUE · verified
  - 2026-10-17 pass-10 · TRUE · arXiv API metadata re-fetched; title/authors match
  - 2026-12-08 pass-11 wave 1 · TRUE · re-fetched; card reworded, see C-123 (c)
  - 2026-12-09 pass-12 editor round · reworded · "MEGABYTE cuts bytes into fixed-size patches: a small model reads inside each patch, a large one across patches. It handles sequences of over a million bytes and competes with subword models on long-context language modeling." Abstract: "uses a local submodel within patches and a global model between patches", "sequences of over one million bytes", "competitively with subword models on long context language modeling". Fixed patch size P is from the paper body (the abstract does not say). TRUE

## C-046 · BLT (arXiv:2412.09871) matches Llama 3 at up to 50% fewer inference FLOPs
- claim: The Byte Latent Transformer (Meta, arXiv:2412.09871) matches Llama 3 in benchmarks while using up to 50% fewer inference FLOPs via learned dynamic byte patches.
- locations:
  - src/lib/ByteVsSubword.svelte:65
  - src/lib/FrontierTimeline.svelte:58
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: https://arxiv.org/abs/2412.09871 (paper body / press)
- quote: |
    "BLT can match the performance of tokenization-based models like Llama 3 at scales up to 8B and 4T bytes, and can trade minor losses in evaluation metrics for up to 50% reductions in inference FLOPs."
- history:
  - 2026-05-23 pass-6 · TRUE · verified (abstract doesn't say it; body does)
  - 2026-10-17 pass-10 · TRUE · arXiv API metadata re-fetched; title/authors match
  - 2026-10-17 pass-10 · TRUE · "Overall, BLT matches training flop-controlled performance of Llama 3 while using up to 50% fewer flops at inference (§5)." §9 card reworded to match (a139ffe).
  - 2026-12-08 pass-11 wave 1 · TRUE · abstract re-fetched ("Patches are segmented based on the entropy of the next byte."); the Llama 3 and 50% figures are in the body, not the abstract. Card reworded, see C-123 (d)
  - 2026-12-08 pass-12 · reworded · FrontierTimeline.svelte 2024 card now "It needs up to 50% less computation (FLOPs) at inference than a tokenized model of similar quality"; "matches Llama 3 at equal training compute" dropped; source quote unchanged ("matches training flop-controlled performance of Llama 3 while using up to 50% fewer flops at inference")
  - 2026-12-08 pass-12 round 2 · reworded · FrontierTimeline.svelte:59 now "It needs up to 50% less computation at inference than a tokenized model of similar quality" ("(FLOPs)" dropped); quote source unchanged
  - 2026-12-09 pass-12 editor round · reworded · 2024 card split in two; BLT card: "Meta’s BLT has no fixed vocabulary. It groups bytes into patches, longer where the next byte is easy to predict. It needs up to 50% less computation at inference ..." Abstract: "dynamically selecting long patches when data is predictable"; 50% from the body as before. Cite "Pagnoni et al., Meta 2024". TRUE

## C-047 · H-Net (arXiv:2507.07955) — learned chunking beats BPE on Chinese, code, DNA
- claim: arXiv:2507.07955 (Hwang, Wang, Gu) is H-Net, dynamic-chunking architecture that outperforms BPE tokenized pipelines particularly on Chinese, code, and DNA.
- locations:
  - src/lib/ByteVsSubword.svelte:66
  - src/lib/FrontierTimeline.svelte:67
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: https://arxiv.org/abs/2507.07955
- quote: |
    H-Net learns where to split raw bytes into chunks as part of end-to-end training. Its lead over a transformer reading BPE tokens grows where tokenizers fit badly: Chinese, code and DNA.
- history:
  - 2026-05-23 pass-6 · TRUE · verified
  - 2026-10-17 pass-10 · TRUE · arXiv API metadata re-fetched; title/authors match
  - 2026-12-08 pass-11 wave 1 · TRUE · re-fetched; card reworded, see C-123 (e)
  - 2026-12-09 pass-12 editor round · corrected · "widest" was MOSTLY_TRUE (abstract: "further increased"). Now "Given the same data and compute, it beats a transformer reading BPE tokens, and its lead grows where tokenizers fit badly: Chinese, code and DNA." Abstract: "When compute- and data- matched, an H-Net ... outperforms a strong Transformer language model operating over BPE tokens"; "further increased in languages and modalities with weaker tokenization heuristics, such as Chinese and code, or DNA sequences". TRUE
  - 2026-12-22 pass 13 regrade · TRUE · H-Net result now stated in view in §9: "In 2025 one such design, H-Net, beat a transformer reading BPE tokens when both had the same data and compute"; the folded card now says its lead "grows where tokenizers fit badly: Chinese, code and DNA". Checked against the earlier abstract quote, not refetched

## C-048 · Unigram LM + SentencePiece (arXiv:1804.10959, 1808.06226)
- claim: arXiv:1804.10959 (Kudo 2018) introduces the Unigram subword segmentation algorithm with subword regularization, and arXiv:1808.06226 (Kudo & Richardson 2018) is the SentencePiece paper that trains directly from raw sentences with no pre-tokenization.
- locations:
  - src/lib/FrontierTimeline.svelte:31
- type: attribution
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: arXiv:1804.10959 + arXiv:1808.06226
- quote: |
    1804.10959: "a new subword segmentation algorithm based on a unigram language model" + "trains the model with multiple subword segmentations probabilistically sampled during training"
    1808.06226: "SentencePiece can train subword models directly from raw sentences, which allows us to make a purely end-to-end and language independent system."
- history:
  - 2026-05-23 pass-6 · TRUE · verified
  - 2026-10-17 pass-10 · TRUE · arXiv API metadata re-fetched; title/authors match
  - 2026-12-08 pass-11 prose round 4 (regrade-3) · TRUE · regrade-3 P3-21: the 2018 card glosses subword regularization ("training can sample a different split of the same word on each pass"), per the 1804.10959 quote above. FrontierTimeline.svelte:30
  - 2026-12-08 pass-12 · REMOVED from the page · FrontierTimeline.svelte 2018 card now "Kudo's Unigram model gives every subword in its vocabulary a probability and splits a word into the most probable sequence of pieces; SentencePiece, from the same year, trains it straight from raw text"; the subword-regularization gloss is cut; both arXiv papers are 2018
  - 2026-12-08 pass-12 round 2 · reworded · FrontierTimeline.svelte:31 now "...SentencePiece, from the same year, trains such a vocabulary directly on raw text"
  - 2026-12-09 pass-12 editor round · REMOVED from the timeline · the 2018 Unigram/SentencePiece card is cut (off the section's question; §3's side expedition covers Unigram). Still cited in §3

## C-049 · Four-algorithms demo trained on Alice in Wonderland with 1,000-token vocab
- claim: The §3 FourAlgorithms component uses BPE/WordPiece/Unigram tokenizers trained on Alice's Adventures in Wonderland with a 1,000-token vocabulary budget.
- locations:
  - src/lib/FourAlgorithms.svelte:38-40 (prose: "Trained on Alice in Wonderland with a 1,000-token budget")
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: src/lib/data/mini-tokenizers.json (locally generated)
- quote: |
    source: "Lewis Carroll, Alice's Adventures in Wonderland (Project Gutenberg #11, public domain)"
    vocabSize: 1000
    bpe.vocab length = 1000, wordpiece.vocab length = 1000
- history:
  - 2026-05-23 pass-6 · TRUE · verified against data file
  - 2026-12-08 pass-12 · TRUE · kept: "Train all three on the same text (Alice in Wonderland) to the same vocabulary of 1,000 pieces"; locations updated to :38-40; the three `how` strings (lines 17-19) were reworded ("applies its learned merges, in order"; "matches the longest piece it knows, left to right"; "picks the most probable split"; "(Viterbi)" and "(## = continuation)" removed), no entry tracks them

## C-050 · Vocab sizes: gpt2=50,257; cl100k=100,277; o200k=200,019; llama3=128,256
- claim: Per the shipped tokenizers' n_vocab, vocabulary sizes are 50,257 / 100,277 / 200,019 / 128,256.
- locations:
  - src/lib/TokenizerInternals.svelte:9
  - src/lib/VocabTradeoff.svelte:8-12
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: pinned by editorial-invariants.test.ts (mechanical invariant)
- quote: |
    Test suite green at HEAD (vitest run src/lib/editorial-invariants.test.ts → 5 passed).
- history:
  - 2026-05-23 pass-6 · TRUE · mechanical invariant passes; deferred to test
  - 2026-12-08 pass-11 wave 1 · TRUE · constants unchanged; "about twice the size" = 200,019 / 100,277 = 1.99 (C-123)

## C-052 · Petrov 2023 & Ahia 2023 scope = cost/length, NOT accuracy
- claim: arXiv:2305.15425 (Petrov) and arXiv:2305.13707 (Ahia) address tokenization cost, latency, and context-window consumption across languages — not downstream model accuracy. Only Lundin 2025 (arXiv:2509.05486) supports the accuracy claim.
- locations:
  - src/lib/MultilingualTax.svelte:109-111
- type: attribution
- verdict: PARTLY_TRUE
- confidence: HIGH
- volatility: stable
- source: https://arxiv.org/abs/2305.15425 (editor pass-7 WebFetch)
- quote: |
    Petrov abstract: "the cost of accessing commercial language services, the processing time and latency, as well as the amount of content that can be provided as context to the models" (no accuracy claim).
- history:
  - 2026-06-02 pass-7 · TRUE · MAJOR finding. Prose previously grouped all three cites behind "predicts both cost and accuracy"; split so Petrov/Ahia → cost/latency/context, Lundin → accuracy. FIXED in commit-pending edit.
  - 2026-10-17 pass-10 · PARTLY_TRUE · Ahia DOES address accuracy: "speakers of a large number of the supported languages are overcharged while obtaining poorer results." Prose fixed in a139ffe: Ahia moved to the accuracy clause, Petrov keeps cost/latency/context (see C-073).
  - 2026-12-08 pass-11 prose round 6 (regrade-5, facts r3) · TRUE · facts r3 #3: Lundin no longer shares Ahia's "pay more for poorer results". Now: "Lundin et al. (2025, arXiv:2509.05486) find that across 16 African languages, models score lower where text needs more tokens per word." Abstract (fetched 2026-12-08): "We evaluate 11 large language models (LLMs) on AfriMMLU (5 subjects; 16 African languages); for the 10 models whose fertility we could compute, higher token fertility is associated with lower accuracy". MultilingualTax.svelte tax-studies
  - 2026-12-08 pass-12 · TRUE · scope unchanged: studies paragraph still limits Petrov to cost/processing/context window ("takes longer" dropped)
  - 2026-12-08 pass-12 round 3 (final editor) · reworded · see C-133 (studies paragraph wording)

## C-054 · README cite: Dixit & Dixit "The Script Tax" arXiv:2602.11174 (2026)
- claim: The paper exists with those authors; but the essay never cites it, so README's original "relies on" framing overstated.
- locations:
  - README.md (Academic References)
- type: attribution
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: https://arxiv.org/abs/2602.11174 (editor pass-8 WebFetch)
- quote: |
    "The Script Tax: Measuring Tokenization-Driven Efficiency and Latency Disparities in Multilingual Language Models", authors Aradhya Dixit, Shreem Dixit, 2026.
- history:
  - 2026-06-11 pass-8 · TRUE · paper + authors confirmed; README fixed: moved to "Further reading (not cited in the essay)"; the relies-on list now names Petrov/Ahia/Lundin/Maksymenko & Turuta (the papers actually cited).
  - 2026-10-17 pass-10 · TRUE · re-verified (arXiv API).

## C-055 · README cite: Frontiers Ukrainian tokenization (Maksymenko & Turuta 2025)
- claim: "Tokenization efficiency of current foundational large language models for the Ukrainian language", Frontiers in AI vol. 8 art. 1538165 (2025), is the real source behind the "Frontiers 2025" shorthand.
- locations:
  - README.md (Academic References)
- type: attribution
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: frontiersin.org 10.3389/frai.2025.1538165
- quote: |
    "Tokenization efficiency of current foundational large language models for the Ukrainian language", Maksymenko & Turuta, Frontiers in AI vol. 8, art. 1538165, 2025.
- history:
  - 2026-06-11 pass-8 · TRUE · README title was truncated; fixed to the full title + authors.
  - 2026-10-17 pass-10 · TRUE (metadata) · README "relies on" overstated; moved to further reading in 07a5fa5 (see C-079).

## C-056 · §8 estimate-note: Opus 4.7+ tokenizer "up to 35% more tokens" (visible prose)
- claim: Anthropic's docs state the Opus 4.7+ tokenizer may use up to 35% more tokens for the same fixed text; quoted in §8's estimate note (and §10 field guide).
- locations:
  - src/lib/CostCalculator.svelte (estimate-note)
  - src/lib/FieldGuide.svelte (rule 7)
- type: factual
- verdict: FALSE (fixed 2026-10-18)
- confidence: HIGH
- volatility: volatile
- source: inherits C-053's Anthropic-docs quote
- quote: |
    "Opus 4.7 and later use a new tokenizer compared to previous models … This new tokenizer may use up to 35% more tokens for the same fixed text."
- history:
  - 2026-06-11 pass-8 · TRUE · claim verified; the sentence's banned em-dash (introduced 1a0c117) fixed; invariant ceiling lowered 2 → 0, which immediately caught a second em-dash in the Berghaus caption (also fixed).
  - 2026-06-11 pass-9 · process note · the em-dash invariant had a blind spot: templateOnly() strips script blocks, so em-dashes in user-visible DEFAULT demo strings (TokenizerComparison, RegexPlayground, ByteVsSubword) escaped it. All three replaced and a new enforced check added covering script-block string literals.
  - 2026-10-17 pass-10 · FALSE · (a) Anthropic now says "approximately 30 percent more tokens for the same text than earlier models", not "up to 35%"; (b) FieldGuide and the Opus 4.8 note compared against "an o200k-based estimate", which Anthropic never says (present since b04e133; pass-8 missed it). Fixed: pricing.ts header and notes (07a5fa5), FieldGuide rule (a139ffe); CostCalculator footnote is being rebuilt in the §8 rework.
  - 2026-12-08 pass-11 wave 1 · TRUE now · FieldGuide.svelte:50 and RequestLedger.svelte:94 say "about 30%" / "approximately 30%"; Anthropic: "This tokenizer produces approximately 30% more tokens for the same text."

## C-058 · Our own centroid reproduction: the GPT-2-small "glitch tokens crowd the centroid" legend holds only partly
- claim: Measured on GPT-2 small wte (raw 768D, Euclidean dist-to-centroid, precompute 2026-06-11): ␣externalToEVA (percentile 0.00%) and ␣RandomRedditor (0.10%) sit essentially at the centroid; ␣SolidGoldMagikarp (28.6%), ␣petertodd (35.5%), ␣TheNitromeFan (41.7%), ␣davidjl (49.9%) sit mid-cloud; rawdownloadcloneembedreportprint (99.9%) is nearly the farthest token. L2 norms tell the same mixed story (Magikarp at the 53rd percentile of norms).
- locations:
  - src/lib/EmbeddingCloud.svelte (reading copy)
  - src/lib/GlitchTokens.svelte (mechanism paragraph, "only partly true")
  - public/cloud/cloud.meta.json (per-specimen percentiles)
- type: factual (own measurement)
- verdict: TRUE
- confidence: HIGH
- volatility: stable (artifact committed; deterministic seed 42)
- source: precompute/build_embedding_cloud.py build log, 2026-06-11
- quote: |
    glitch dist-to-centroid ranks (0 = closest of 50257): 43453 ' SolidGoldMagikarp' rank 14356 percentile 0.2857 · 30212 ' externalToEVA' rank 0 percentile 0.0000 · 30906 'rawdownloadcloneembedreportprint' rank 50213 percentile 0.9991
- history:
  - 2026-06-11 pass-8 · TRUE · anti-embarrassment build-log check caught that the literature's tidy "cluster near the centroid" summary does NOT reproduce for most classic specimens in raw GPT-2-small space; both §7 prose blocks rewritten to report our measurement honestly and attribute the original claim to Rumbelow & Watkins.
  - 2026-12-08 pass-12 · TRUE · §6 now states the finding as "two of our seven fit" (externalToEVA closest of all, RandomRedditor 51st) and shows all seven on a histogram of distances (CentroidChart.svelte); per-specimen percentiles left the prose. Recomputed in precompute/build_cloud_figures.py: ranks 1, 51, 14357, 17841, 20964, 25073, 50214
  - 2026-12-08 pass-12 round 2 · reworded · EmbeddingCloud reading cartouche no longer shows percentile, rank or token IDs: a plain band plus "measured in the full 768 dimensions"; the numeric rank/percentile now appear only in the centroid chart and C-157
  - 2026-12-08 pass-12 round 3 (final editor) · reworded · cloud-result paragraph now "only two of our seven sit there, so a search near the centroid would miss the other five"; names and ranks only in the chart caption
  - 2026-12-22 pass 13 · now also in src/App.svelte (§6 lede: only two of the seven specimens are near the centre); not re-run

## C-059 · SolidGoldMagikarp "distribute" came from davinci-instruct-beta, not text-davinci-003
- claim: In Rumbelow & Watkins (2023), the reply "distribute" to a request to repeat " SolidGoldMagikarp" came from GPT-3 davinci-instruct-beta at temperature 0.
- locations:
  - src/lib/data/glitchTokens.ts:44
- type: attribution
- verdict: FALSE (as currently written: "text-davinci-003")
- confidence: HIGH
- volatility: stable
- source: https://www.lesswrong.com/posts/aPeJE8bSo6rAFoLqg/solidgoldmagikarp-plus-prompt-generation
- quote: |
    "So we decided to use GPT-3 davinci-instruct-beta, with temperature 0" … "′ SolidGoldMagikarp ’ > ‘distribute’"
- history:
  - 2026-10-17 pass-10 · FALSE · prose names text-davinci-003; a commenter using text-davinci-003 got "disperse"
  - 2026-10-18 · fix: 07a5fa5

## C-060 · TheNitromeFan "182" was ChatGPT, until the 2023-02-14 patch
- claim: ChatGPT replied "182" when asked to repeat " TheNitromeFan", until OpenAI's 2023-02-14 patch.
- locations:
  - src/lib/data/glitchTokens.ts:64
- type: attribution
- verdict: PARTLY_TRUE (prose says "models")
- confidence: HIGH
- volatility: stable
- source: https://www.lesswrong.com/posts/8viQEp8KBg2QSW4Yc/solidgoldmagikarp-iii-glitch-token-archaeology
- quote: |
    "the string “182″ which ChatGPT was hallucinating for the token ’ TheNitromeFan’ until the 2023-02-14 patch."
- history:
  - 2026-10-17 pass-10 · PARTLY_TRUE · fix W7
  - 2026-10-18 · fix: 07a5fa5
  - 2026-12-08 pass-11 wave 1 · unchanged claim, now also the §6 lede (App.svelte:142-143) and glitchTokens.ts:66; not re-fetched this pass

## C-061 · davidjl: 163,000 posts and the "jdnl" example
- claim: davidjl123 made ~163,000 r/counting posts; GPT-4 spelled " davidjl" as "jdnl".
- locations:
  - src/lib/data/glitchTokens.ts:74-75
- type: factual
- verdict: UNVERIFIABLE (jdnl) / PARTLY_TRUE (163,000: one HN commenter)
- confidence: MEDIUM
- volatility: stable
- source: https://news.ycombinator.com/item?id=36242914 (pages 1-2 searched)
- quote: |
    "the davidjl user has 163,000 posts on reddit simply counting increasing numbers" ; no occurrence of "jdnl"; closest: "in 4: The string "ださい" repeats as follows"
- history:
  - 2026-10-17 pass-10 · UNVERIFIABLE · fixes U1, U4
  - 2026-10-18 · fix: 07a5fa5

## C-062 · petertodd: completions turn negative; handle belongs to Bitcoin dev Peter Todd
- claim: davinci-instruct-beta substitutes words such as antagonist, tyrant, despot for " petertodd"; the handle is Bitcoin developer Peter Todd's GitHub and Reddit name. "Scraped via early crypto correspondence and spam" is unsourced.
- locations:
  - src/lib/data/glitchTokens.ts:53-54
- type: attribution
- verdict: TRUE (failure) / UNVERIFIABLE (origin wording)
- confidence: HIGH
- volatility: stable
- source: https://www.lesswrong.com/posts/jkY6QdCfAXHJk3kea/the-petertodd-phenomenon ; Magikarp III
- quote: |
    "‘tyrant’, ‘antagonist’, ‘entitlement’ and ‘neoliberalism’ are the most common substitutions for ‘ petertodd’" ; "his Github and Reddit handles are ‘petertodd’"
- history:
  - 2026-10-17 pass-10 · origin fix U2
  - 2026-10-18 · fix: 07a5fa5
  - 2026-12-08 pass-11 prose round 4 (regrade-3) · TRUE · regrade-3 P3-12: origin now only "The handle of Bitcoin developer Peter Todd (his GitHub and Reddit name)." The unsourced "completions drift toward crypto, Bitcoin and online controversy" is replaced in the failure field by what the post says: "Mixed in with this is a much smaller proportion of outputs with the opposite affective tone (as well as a lot of affect-free ramblings and cryptocurrency-themed poetry)" (greaterwrong mirror, fetched 2026-12-08). glitchTokens.ts:55-56
  - 2026-12-10 full verification pass 2 · RE-EXAMINED · the phrase "cryptocurrency-themed poetry" is NOT a verbatim quote from the post — it is a paraphrase in this ledger note. qwen_research (fetched the lesswrong + greaterwrong mirrors) could read the davinci-instruct-beta poems block but every fetch truncated inside it; the poems actually read are about tyranny/antagonism/evil/nihilism ("He was a tyrant who was able to / rule over a nation / with an iron fist"; "We are all antagonists"; "Nihilist, nihilist"). The post is ~112K chars and the poetry section continues beyond the truncation, so a later crypto-themed subsection cannot be ruled out, but the verbatim phrase is not confirmed. See C-175. **Owner note: look into this before deploy — either confirm the crypto-poems claim against the full post (the archived 400-poem set the post references) or replace the failure text with the documented tyranny/antagonism theme.**
  - 2026-12-11 verifier (full page text via the greaterwrong mirror) · CORRECTION of the 2026-12-10 note · "cryptocurrency-themed poetry" IS verbatim in the post: "Mixed in with this is a much smaller proportion of outputs with the opposite affective tone (as well as a lot of affect-free ramblings and cryptocurrency-themed [3] poetry)". The 2026-12-10 qwen_research fetches were truncated before that passage. See C-175.

## C-063 · externalToEVA comes from Kerbal Space Program
- claim: " externalToEVA" is one of ten GPT-2 glitch tokens traced to Kerbal Space Program files.
- locations:
  - src/lib/data/glitchTokens.ts:94
- type: factual
- verdict: TRUE (prose "code / scrape artifact" is imprecise)
- confidence: HIGH
- volatility: stable
- source: Magikarp III (8viQEp8KBg2QSW4Yc)
- quote: |
    "these two tokens turn out to come from the same source, along with ExternalToEVA … So that's ten glitch tokens originating from Kerbal Space Program."
- history:
  - 2026-10-17 pass-10 · fix W8
  - 2026-10-18 · fix: 07a5fa5

## C-064 · rawdownloadcloneembedreportprint is frequent in OpenWebText and not a clean "unspeakable"
- claim: The token appears in 4,398 of 20,610 OpenWebText files; GPT-3 completions for it were "a predictable truncation".
- locations:
  - src/lib/data/glitchTokens.ts:84-85
  - src/lib/EmbeddingCloud.svelte:186-188
- type: factual
- verdict: TRUE (contradicts prose "missing gradient" for this specimen)
- confidence: MEDIUM (OpenWebText is a recreation of WebText)
- volatility: stable
- source: https://www.lesswrong.com/posts/f4vmcJo226LP7ggmr/glitch-token-catalog-almost-a-full-clear ; Magikarp I footnote
- quote: |
    "the right column is # of files the token was present in (out of 20610)" … ['30906', 'rawdownloadcloneembedreportprint', '4398'] ; "the completion just involved a predictable trunctation"
- history:
  - 2026-10-17 pass-10 · adversarial finding W6
  - 2026-10-18 · fix: 07a5fa5 (card); cloud prose in the §6 rework
  - 2026-10-20 pass-10b · TRUE · re-fetched; "I used OpenWebText, a recreation of GPT2's training data"; cloud prose in EmbeddingCloud.svelte
  - 2026-12-08 pass-11 wave 1 · TRUE · re-fetched the catalog: "the right column is # of files the token was present in (out of 20610)" ; ['30906', 'rawdownloadcloneembedreportprint', '4398'] ; the catalog reproduces a Pastebin page ("Not a member of Pastebin yet? ... rawdownloadcloneembedreportprint text 4.82 KB"). Prose at EmbeddingCloud.svelte:243-247; the "Pastebin-scraped" clause moved from the card to the cloud paragraph
  - 2026-12-08 pass-12 · REMOVED from the page · owner found the centroid paragraph too technical; the OpenWebText file count and Pastebin origin no longer appear (rawdownloadcloneembedreportprint still has its card)

## C-065 · Centroid hypothesis: true for GPT-2 small and GPT-J, opposite for GPT-2 XL
- claim: Rumbelow & Watkins found anomalous tokens closest to the overall centroid in GPT-2 small and GPT-J, and farthest from it in GPT-2 XL; their headline top-50 list was GPT-J.
- locations:
  - src/lib/GlitchTokens.svelte:21-23
  - src/lib/EmbeddingCloud.svelte:188-189
- type: attribution
- verdict: TRUE (prose "In GPT-2" is imprecise)
- confidence: HIGH
- volatility: stable
- source: https://www.lesswrong.com/posts/Ya9LzwEbfaAMY8ABo/solidgoldmagikarp-ii-technical-details-and-more-recent
- quote: |
    "turned out to be correct for GPT2-small and GPT-J. However, the opposite was true for GPT2-xl, where the anomalous tokens tend to be found as far as possible from the overall centroid."
- history:
  - 2026-10-17 pass-10 · TRUE · GPT2-small closest list leads with ' externalToEVA', consistent with C-058
  - 2026-10-18 · fix: §6 rework (GlitchTokens/EmbeddingCloud)
  - 2026-10-20 pass-10b · TRUE · now in the EmbeddingCloud intro: GPT-J and GPT-2 small, opposite in XL
  - 2026-12-08 pass-11 wave 1 · TRUE · re-fetched: "turned out to be correct for GPT2-small and GPT-J" ; "the opposite was true for GPT2-xl". mwatkins and Jessica Rumbelow, 2023-02-06. Prose at EmbeddingCloud.svelte:232-236
  - 2026-12-08 pass-11 wave 1 addendum · §6 lede (App.svelte:144-147) drops the source's "many" · first post: "a revised hypothesis, that many of these tokens we were seeing were among those closest to the centroid of the entire set of 50,257 tokens , turned out to be correct." ; "Here are the 50 closest-to-centroid tokens for the GPT-J model". Lede verdict MOSTLY_TRUE; fix in facts-delta A3
  - 2026-12-08 pass-11 wave 3 · fixed · App.svelte:162-164 and EmbeddingCloud.svelte:258 both say "many glitch tokens"; lede names "a model’s embedding space"
  - 2026-12-22 pass 13 · now also in src/App.svelte (§6 lede); not re-fetched (ompweb failed, qwen 502)

## C-066 · Google's SDK counts Gemini tokens locally with open Gemma tokenizers
- claim: The official google-genai SDK maps gemini-2.5-pro, -flash and -flash-lite to the Gemma 3 tokenizer, and gemini-3.5-flash, -3.1-flash-lite and -3.1-pro-preview to the Gemma 4 tokenizer, for offline text token counting.
- locations:
  - src/lib/CostCalculator.svelte:142-145
  - src/lib/FieldGuide.svelte:38
  - src/lib/data/pricing.ts:10-15
- type: factual
- verdict: TRUE (contradicts prose "Google publishes no tokenizer")
- confidence: HIGH
- volatility: volatile
- source: https://github.com/googleapis/python-genai/blob/main/google/genai/_local_tokenizer_loader.py (commits 2026-06-10, 2026-06-17)
- quote: |
    "gemini-3.5-flash": "gemma4", "gemini-3.1-pro-preview": "gemma4", "gemma4": "google/gemma-4-E4B-it" ; "This class provides a local tokenizer for text only token counting."
- history:
  - 2026-10-17 pass-10 · TRUE · finding W2
  - 2026-10-18 · fix: a139ffe (FieldGuide); §8 footnote in the §8 rework
  - 2026-10-20 pass-10b · TRUE · mapping unchanged (last commit 2026-08-10); §8 prose had over-extended it to the priced rows, corrected (C-090)
  - 2026-12-08 pass-11 wave 1 · TRUE · see C-119

## C-067 · Current Claude lineup and Claude tokenizer status (Oct 2026)
- claim: Current Claude models are Fable 5.1, Opus 5.5, Sonnet 5.5 and Haiku 5.5; Anthropic publishes no Claude tokenizer; Claude 4.7+ tokenizer ≈30% more tokens than earlier models.
- locations:
  - src/lib/data/pricing.ts (Anthropic rows)
  - src/lib/CostCalculator.svelte:146-148
- type: temporal
- verdict: TRUE
- confidence: HIGH
- volatility: volatile
- source: https://platform.claude.com/docs/en/about-claude/models/overview ; https://platform.claude.com/docs/en/about-claude/pricing
- quote: |
    "start with Claude Opus 5.5 for most workloads. Use Claude Fable 5.1 for demanding reasoning…" ; "Claude Sonnet 4.6 and earlier models use the previous tokenizer."
- history:
  - 2026-10-17 pass-10 · TRUE · supersedes C-053
  - 2026-10-18 · fix: 07a5fa5
  - 2026-10-20 pass-10b · TRUE · "approximately 30 percent" verbatim in the CostCalculator footnote and RequestLedger
  - 2026-12-08 pass-11 wave 1 · superseded by C-105 for the lineup (Fable 5.2 replaces Fable 5.1 as the top row); the tokenizer statements stand (C-118)
  - 2026-12-08 pass-12 · moved · the Claude-tokenizer estimate note is now part of the merged CostCalculator disclaimer (see C-111); RequestLedger cartouche: "Images, PDFs and audio are billed as tokens too; this page counts text only" (was "...each provider sets the counts, often by resolution or page count")

## C-068 · minbpe issue #11 is a code-reuse suggestion, not a companion request
- claim: karpathy/minbpe#11, "Steal token visualisation code", opened 2024-02-18 by hauntsaninja and still open, suggests reusing tiktoken's visualisation code.
- locations:
  - README.md:8
  - CLAUDE.md (anti-embarrassment checkpoints)
- type: attribution
- verdict: FALSE (as framed: "the interactive visualization companion requested in")
- confidence: HIGH
- volatility: volatile (issue state)
- source: gh api repos/karpathy/minbpe/issues/11
- quote: |
    "consider stealing the token visualisation code from here in some form … I've found it can be quite useful to show people the intermediate steps :-)"
- history:
  - 2026-10-17 pass-10 · FALSE · fix W3
  - 2026-10-18 · fix: 07a5fa5 (README), 2026-10-18 (CLAUDE.md)
  - 2026-12-08 pass-11 wave 1 · TRUE · GitHub API: {"created_at":"2024-02-18T01:46:18Z","state":"open","title":"Steal token visualisation code"}. README.md:15
  - 2026-12-08 pass-11 prose round 4 (regrade-3) · TRUE · regrade-3 P2-7: README now says the issue suggests minbpe reuse the token-visualisation code in tiktoken's _educational.py because showing the intermediate steps helps; no longer "suggests showing BPE's intermediate steps visually". GitHub API re-fetched: title "Steal token visualisation code", state open, created 2024-02-18; body "consider stealing the token visualisation code from here in some form". README.md:35

## C-069 · Berghaus 1892 language plate: designed by Gerland; Heinrich Berghaus died 1884
- claim: "Die Sprachen der Erde bis um 1890" (Abt. VII No XIV, Berghaus' Physikalischer Atlas No 74, 1892 edition ed. Hermann Berghaus) is signed "Entw. v. Dr G. Gerland 188x, Ausg. 1890"; Heinrich Berghaus died 1884.
- locations:
  - src/App.svelte:126
  - src/lib/data/credits.ts:57,67
- type: attribution
- verdict: FALSE (as written: "Heinrich Berghaus & Georg Gerland")
- confidence: HIGH
- volatility: stable
- source: shipped image public/imagery/berghaus-sprachen-1892.webp (margin text); Commons File:Physikalischer_Atlas_1892_(83064525).jpg; en.wikipedia Heinrich_Berghaus
- quote: |
    plate margin: "Entw. v. Dr G. Gerland 188[0/3], Ausg. 1890" ; Commons: "Berghaus, Hermann (1828-1890). Red." ; Wikipedia: "Heinrich Karl Wilhelm Berghaus (3 May 1797 – 17 February 1884)"
- history:
  - 2026-10-17 pass-10 · FALSE · fix W5
  - 2026-10-18 · fix: 07a5fa5 (credits), a139ffe (caption)
  - 2026-12-08 pass-11 wave 1 · caption reworded at App.svelte:171-173 (no new fact; "surveys the world’s languages on a single sheet" dropped); not re-fetched

## C-070 · "First atlas plate to survey every language on one sheet"
- claim: The Gerland plate was the first atlas plate attempting a single-sheet survey of every language on Earth.
- locations:
  - src/App.svelte:126
- type: comparative
- verdict: UNVERIFIABLE
- confidence: MEDIUM
- volatility: stable
- source: web search (no history-of-cartography source found)
- quote: |
    no single supporting sentence found
- history:
  - 2026-10-17 pass-10 · UNVERIFIABLE · drop (U5)
  - 2026-10-18 · fix: a139ffe (dropped)

## C-071 · Hunt-Lenox Globe is the only known historical map with HC SVNT DRACONES
- claim: The Hunt-Lenox Globe (c. 1510) is the only known historical map bearing "HC SVNT DRACONES".
- locations:
  - src/App.svelte:144-145
- type: factual
- verdict: MOSTLY_TRUE (Ostrich Egg Globe also bears the phrase; its dating is disputed)
- confidence: MEDIUM
- volatility: stable
- source: https://en.wikipedia.org/wiki/Hunt–Lenox_Globe
- quote: |
    "It is notable as the only known example of an historical map actually using the phrase HC SVNT DRACONES (Latin, "here are dragons")."
- history:
  - 2026-10-17 pass-10 · MOSTLY_TRUE
  - 2026-10-18 · fix: a139ffe ("generally accepted")
  - 2026-12-08 pass-11 wave 1 addendum · MOSTLY_TRUE · caption now at App.svelte:153, still "the only historical map" for an object the same sentence calls a globe. Re-fetched: "It is notable as the only known example of an historical map actually using the phrase HC SVNT DRACONES" ; "The phrase HIC SVNT DRACONES appears just below the equator on the eastern coast of Asia." Ostrich Egg Globe article: map "an extremely close, if not identical, match to the Hunt–Lenox Globe" ; a research team "concluded that the globe is a synthetic replica, presumably made during a facsimile campaign of the Hunt-Lenox Globe in 1984-1985." Replacement caption in facts-delta A4
  - 2026-12-08 pass-11 wave 3 · fixed · App.svelte:170 "Of the early maps and globes generally accepted as authentic, it is the only one inscribed HC SVNT DRACONES, here on the eastern coast of Asia." TRUE against the quotes above (Wikipedia, MEDIUM)
  - 2026-12-08 post-launch · TRUE · owner asked for the translation: caption and alt now say "(Latin for “here are dragons”)", the source's own gloss (quote above)

## C-072 · Llama 2 also splits numbers into individual digits
- claim: Llama 1 and Llama 2 both split all numbers into individual digits.
- locations:
  - src/lib/NumberTokens.svelte:77
- type: factual
- verdict: TRUE (prose omits Llama 2)
- confidence: HIGH
- volatility: stable
- source: https://arxiv.org/abs/2307.09288
- quote: |
    "As with Llama 1, we split all numbers into individual digits and use bytes to decompose unknown UTF-8 characters."
- history:
  - 2026-10-17 pass-10 · fix I4
  - 2026-10-18 · fix: a139ffe

## C-073 · Ahia 2023 scope: cost and utility (poorer results)
- claim: Ahia et al. analyse cost and utility of OpenAI's API across 22 languages and find overcharging plus poorer results.
- locations:
  - src/lib/MultilingualTax.svelte:109-112
- type: attribution
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: https://arxiv.org/abs/2305.13707
- quote: |
    "We show evidence that speakers of a large number of the supported languages are overcharged while obtaining poorer results."
- history:
  - 2026-10-17 pass-10 · TRUE · corrects C-052
  - 2026-10-18 · fix: a139ffe
  - 2026-12-08 pass-11 wave 1 · unchanged claim, reworded at MultilingualTax.svelte:150-151 ("their speakers tend to pay more for poorer results"); matches the stored quote, not re-fetched
  - 2026-12-08 pass-12 · TRUE · scope unchanged: Ahia still "speakers tend to pay more for poorer results"

## C-074 · Land & Bartolo 2024: undertrained-token definition and detection
- claim: arXiv:2405.05417 (EMNLP 2024) defines glitch tokens as tokens nearly or entirely absent from model training and detects them across models.
- locations:
  - src/lib/GlitchTokens.svelte:16-21 (proposed cite)
- type: attribution
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: https://arxiv.org/abs/2405.05417
- quote: |
    "tokens present in the tokenizer vocabulary but that are nearly or entirely absent during model training, have been observed across various models"
- history:
  - 2026-10-17 pass-10 · proposed citation (U7)
  - 2026-10-18 · fix: §6 rework (citation)
  - 2026-10-20 pass-10b · TRUE · citation live in GlitchTokens.svelte (ACL Anthology URL 200)
  - 2026-12-08 pass-11 wave 1 · link https://aclanthology.org/2024.emnlp-main.649/ returns 200; not re-read

## C-075 · Bolmo (Ai2, 2025): byteified open models
- claim: Bolmo converts existing subword models into fully open byte-level LLMs that approach subword capability.
- locations:
  - src/lib/FrontierTimeline.svelte (proposed milestone; :65 "strongest sign yet")
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: https://arxiv.org/abs/2512.15586
- quote: |
    "Here we introduce Bolmo, a family of fully open byte-level LLMs that approach the capabilities of subword-based systems."
- history:
  - 2026-10-17 pass-10 · stale-timeline finding S5
  - 2026-10-18 · fix: a139ffe (milestone added)
  - 2026-12-08 pass-11 wave 1 · TRUE · re-fetched; see C-123 (f)
  - 2026-12-09 pass-12 editor round · corrected · "approach the capabilities of the subword originals" was MOSTLY_TRUE (the abstract compares with "subword-based systems"). Now "with minimal extra training. The converted models stay competitive on standard benchmarks and excel at character-level reasoning." Abstract: "minimal additional training", "excel on character-level reasoning tasks, while remaining competitive across standard benchmarks". TRUE

## C-076 · Prompt caching, Oct 2026: OpenAI write fees and 30-min TTL; Anthropic 0.025x/0.05x reads
- claim: OpenAI lists cache-write prices for GPT-6 models and a 30-minute cache lifetime for GPT-5.6+; Anthropic cache reads are 0.025x (Fable 5.1, Mythos 5.1) and 0.05x (Opus/Sonnet 5.5).
- locations:
  - src/lib/CachingSimulator.svelte:41-46,79-80
  - src/lib/FieldGuide.svelte:23
- type: factual
- verdict: TRUE (contradicts prose)
- confidence: HIGH
- volatility: volatile
- source: https://developers.openai.com/api/docs/pricing ; https://developers.openai.com/api/docs/guides/prompt-caching ; https://platform.claude.com/docs/en/about-claude/pricing
- quote: |
    "gpt-6-astra $10.00 $1.00 $12.50 $50.00" ; "GPT-5.6 and later … A cached prefix remains eligible for reuse for 30 minutes" ; "Cache read (hit) 0.1x base input price (0.025x on Claude Fable 5.1 and Claude Mythos 5.1; 0.05x on Claude Opus 5.5 and Claude Sonnet 5.5)"
- history:
  - 2026-10-17 pass-10 · defer row edits to pricing-audit (S3)
  - 2026-10-18 · fix: a139ffe (FieldGuide); simulator in the §8 rework
  - 2026-10-20 pass-10b · TRUE · extended by C-087/C-088
  - 2026-12-08 pass-11 wave 1 · superseded by C-110 (OpenAI) and C-118 (Anthropic); Fable 5.2 now carries the 0.025x read
  - 2026-12-08 pass-12 round 3 (final editor) · reworded · CachingSimulator note: "Where a provider charges for writes, the first request pays that premium, and so does every later miss"

## C-077 · Carta Marina license quote is on a file page, not the cited category
- claim: The quoted "The author died in 1557…" text appears on File:Carta_Marina_Blüsen.png; the cited category page has no license text; File:Carta_Marina_Orca.jpg uses a life+70 template.
- locations:
  - src/lib/data/credits.ts:100-103
- type: factual
- verdict: PARTLY_TRUE
- confidence: HIGH
- volatility: stable
- source: Commons API action=parse on the category and three files
- quote: |
    File:Carta Marina Blüsen.png: "The author died in 1557, so this work is in the public domain in its country of origin and other countries and areas where the copyright term is the author's life plus 100 years or fewer."
- history:
  - 2026-10-17 pass-10 · fix I7
  - 2026-10-18 · fix: open (credits.ts source URL)
  - 2026-12-08 pass-11 wave 1 · closed · sourceUrl now points to File:Carta_Marina_Blüsen.png, whose page carries the quoted text (C-115)
  - 2026-12-22 pass 13 regrade · reworded · credits.ts now quotes from "This work is in the public domain in its country of origin ..." without the "The author died in 1557" clause

## C-078 · r/counting "single richest source" claim
- claim: The counting subreddit is the single richest source of glitch tokens.
- locations:
  - src/lib/data/glitchTokens.ts:104
- type: comparative
- verdict: MOSTLY_FALSE
- confidence: MEDIUM
- volatility: stable
- source: Magikarp III
- quote: |
    "So that's ten glitch tokens originating from Kerbal Space Program."
- history:
  - 2026-10-17 pass-10 · fix U3
  - 2026-10-18 · fix: 07a5fa5

## C-079 · README "relies on" Maksymenko & Turuta, which the essay never cites
- claim: The essay cites Maksymenko & Turuta (2025).
- locations:
  - README.md:27
- type: attribution
- verdict: FALSE
- confidence: HIGH
- volatility: stable
- source: computed locally
- quote: |
    $ grep -rnE "Maksymenko|Frontiers|Ukrain|Turuta" src --include=*.svelte --include=*.ts | grep -v test.ts
    (no output)
- history:
  - 2026-10-17 pass-10 · fix U6
  - 2026-10-18 · fix: 07a5fa5

## C-080 · OpenAI GPT-5 family uses o200k_base; GPT-6 tokenizer undocumented
- claim: tiktoken maps all gpt-5* model names to o200k_base; it has no mapping for gpt-6*.
- locations:
  - src/lib/TokenizerInternals.svelte:43,66
  - src/lib/data/pricing.ts:8
- type: factual
- verdict: TRUE (GPT-6 part UNVERIFIABLE)
- confidence: MEDIUM
- volatility: volatile
- source: https://github.com/openai/tiktoken/blob/main/tiktoken/model.py (v0.14.0, 2026-08-17)
- quote: |
    "gpt-5": "o200k_base",
- history:
  - 2026-10-17 pass-10 · fix S4
  - 2026-10-18 · fix: a139ffe ("GPT-4o / GPT-5")
  - 2026-12-08 pass-11 wave 1 · TRUE · re-fetched tiktoken model.py; see C-111

## C-081 · 🍓 is two o200k tokens (byte fragments); 🙏 is one
- claim: In o200k_base, "🍓" encodes to two byte-fragment tokens and "🙏" to a single token; "𠜎" is four byte tokens in both cl100k and o200k.
- locations:
  - src/lib/WhatIsAToken.svelte (byte-floor paragraph)
  - src/lib/TokenizerInternals.svelte (fallback paragraph)
- type: computed
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: computed locally with gpt-tokenizer 3.4.0
- quote: |
    o200k "🍓" 2 [102415,241]; o200k "🙏" 1 [110062]; o200k "𠜎" 4 [172,254,250,236]; o200k "café 🍓 𠜎" 9 tokens
- history:
  - 2026-10-18 pass-10 · TRUE · replaces the old "an emoji (4 bytes) is one o200k token" (technical review finding 3)
  - 2026-12-08 pass-11 wave 1 · TRUE · recomputed: o200k "🍓" -> 2: 102415 | 241 ; o200k "🙏" -> 1: 110062
  - 2026-12-22 pass 13 regrade · reworded · §2 now states the emoji claim for GPT-4o only: a token of its own, but two with a space in front (pinned in WhatIsAToken.test.ts; cl100k needs 3). Other tokenizers per the reviewer, not re-measured

## C-082 · UDHR Article 1 ratios vs English (o200k / cl100k)
- claim: Under o200k most of the 39 non-English translations cost 1.1 to 1.9 times the English token count; seven reach 2 or more (Greek 2.15, Japanese 2.18, Thai 2.18, Tamil 2.30, Vietnamese 3.39, Khmer 3.52, Amharic 6.24). Hindi is 1.64 under o200k and 5.52 under cl100k.
- locations:
  - src/lib/MultilingualTax.svelte (default Hindi + o200k, intro)
  - src/lib/FieldGuide.svelte (rule 6: "often 1.2 to 2 times ... 3 to 6 times for a few languages such as Vietnamese, Khmer and Amharic")
- type: computed
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: computed locally from src/lib/data/udhr.json with gpt-tokenizer 3.4.0
- quote: |
    hi Hindi 1.64 5.52 ; am Amharic 6.24 9.24 ; sw Swahili 1.09 1.45 (o200k, cl100k)
- history:
  - 2026-10-18 pass-10 · TRUE · passage-specific; the prose says so
  - 2026-12-08 pass-11 wave 1 · superseded by C-103 (ratios changed with NFC, the Thai correction and the Chinese commas)
  - 2026-12-08 pass-12 round 3 (final editor) · reworded · §7 intro: the Hindi 1.6/5.5/9.0 sentence replaced by "Hindi is selected first." (ratios still in the chart row and stats line)

## C-083 · Gemma splits numbers into individual digits
- claim: Gemma's tokenizer splits digits into individual tokens (alongside Llama 1 and 2).
- locations:
  - src/lib/NumberTokens.svelte (closing paragraph)
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: Gemma technical report (arXiv:2403.08295), §Pretraining, Training Data
- quote: |
    "We use a subset of the SentencePiece tokenizer (Kudo and Richardson, 2018) of Gemini for compatibility. It splits digits, does not remove extra whitespace, and relies on byte-level encodings for unknown tokens"
- history:
  - 2026-10-18 pass-10 · TRUE · introduced in a139ffe, replacing an unverified Mixtral claim

## C-084 · WordPiece predates neural-MT BPE (Schuster & Nakajima 2012)
- claim: Google's WordPiece, built for Japanese and Korean voice search, was published in 2012, before Sennrich et al. 2016.
- locations:
  - src/lib/FrontierTimeline.svelte (2016 card)
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: Wu et al. 2016, Google's Neural Machine Translation System (arXiv:1609.08144); Schuster & Nakajima, ICASSP 2012, pp. 5149-5152 (research.google/pubs/japanese-and-korean-voice-search/)
- quote: |
    Wu et al.: the wordpiece model was "initially developed to solve a Japanese/Korean segmentation problem for the Google speech recognition system", citing Schuster & Nakajima 2012.
- history:
  - 2026-10-18 pass-10 · TRUE · introduced in a139ffe
  - 2026-12-09 pass-12 editor round · REMOVED from the page · the 2016 card no longer mentions WordPiece (unsourced aside)

## C-085 · Anthropic tool-use system prompt tokens (Oct 2026)
- claim: With at least one tool, Anthropic adds 286 tokens (auto/none) on Opus 5.5, Sonnet 5.5 and Haiku 5.5 (Haiku 5.5: 406 any/tool; Opus/Sonnet 5.5: no any/tool figure), and 497/589 on Sonnet 4.6.
- locations:
  - src/lib/RequestLedger.svelte:34-41 (TOOL_PROMPT), :83
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: volatile
- source: https://platform.claude.com/docs/en/about-claude/pricing ; https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview
- quote: |
    "Claude Opus 5.5 | 286 tokens |" ; "Claude Sonnet 5.5 | 286 tokens |" ; "Claude Sonnet 4.6 | 497 tokens | 589 tokens" ; "Claude Haiku 5.5 | 286 tokens | 406 tokens" ; "If no `tools` are provided, then a tool choice of `none` uses 0 additional system prompt tokens."
- history:
  - 2026-10-20 pass-10b · TRUE · Sonnet 5.5 mapping was missing at c369cf9; fixed in 2fe1b16
  - 2026-10-20 · fix: fixed in 2fe1b16
  - 2026-12-08 pass-11 wave 1 · TRUE · re-fetched, unchanged figures; continued in C-118

## C-086 · Anthropic count_tokens: free, rate-limited, an estimate; accepts system, tools, images, PDFs
- claim: POST /v1/messages/count_tokens is free, rate-limited per usage tier, returns an estimate, and accepts system prompts, tools, images and PDFs.
- locations:
  - src/lib/RequestLedger.svelte:87
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: volatile
- source: https://platform.claude.com/docs/en/build-with-claude/token-counting
- quote: |
    "Token counting is **free to use** but subject to requests per minute rate limits based on your usage tier." ; "The token count is an **estimate**." ; "including support for system prompts, tools, images, and PDFs."
- history:
  - 2026-10-20 pass-10b · TRUE
  - 2026-12-08 pass-11 wave 1 · TRUE · re-fetched: "Token counting is **free to use** but subject to requests per minute rate limits based on your usage tier." ; "The token count is an **estimate**." Prose at RequestLedger.svelte:94

## C-087 · OpenAI prompt caching by model generation (Oct 2026)
- claim: GPT-5.6 and later (incl. GPT-6 rows): 1,024-token minimum, writes 1.25x input, 30-minute lifetime. GPT-5.5/5.5 Pro: no write charge, "24h" retention only, typically ~30 min up to 24 h. Other earlier models: no write charge, in_memory 5-10 min of inactivity (up to 1 h) or 24h. Before GPT-5.6 the minimum varies by request settings.
- locations:
  - src/lib/CachingSimulator.svelte:36
  - src/lib/cost.ts:26
- type: factual
- verdict: PARTLY_TRUE (prose wrong for GPT-5.5 lifetime; code assumes 1,024 for pre-5.6)
- confidence: HIGH
- volatility: volatile
- source: https://developers.openai.com/api/docs/guides/prompt-caching
- quote: |
    "The minimum cacheable prompt length is 1,024 tokens for GPT-5.6 and later and varies by request settings for earlier models." ; "For GPT-5.6 and later, cache writes cost 1.25× the standard, uncached input-token rate." ; GPT-5.5 column: "\"24h\" only" / "Typically around 30 minutes, up to 24 hours" ; "in_memory: Entries typically remain active for around 5 to 10 minutes of inactivity, up to one hour."
- history:
  - 2026-10-20 pass-10b · PARTLY_TRUE · findings F2, F5; extends C-076
  - 2026-10-20 · fix: prose corrected 2026-10-20 (GPT-5.5 lifetime; assumed 1,024 minimum labelled)
  - 2026-12-08 pass-11 wave 1 · superseded by C-110; the GPT-5.5 lifetime sentence is now right ("typically keeps entries around 30 minutes, up to 24 hours")

## C-088 · Anthropic prompt caching: lifetime, multipliers, 512-token minimum
- claim: Default cache 5 min, refreshed on use; 1-hour option writes at 2x; 5-min write 1.25x; reads 0.1x except 0.05x Opus/Sonnet 5.5 and 0.025x Fable 5.1; 512-token minimum for Fable 5.1, Opus 5.5, Sonnet 5.5, Haiku 5.5; 1,024 for Sonnet 4.6.
- locations:
  - src/lib/CachingSimulator.svelte:36
  - src/lib/cost.ts:21-27
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: volatile
- source: https://platform.claude.com/docs/en/build-with-claude/prompt-caching ; https://platform.claude.com/docs/en/about-claude/pricing
- quote: |
    "By default, the cache has a 5-minute lifetime. The cache is refreshed for no additional cost each time the cached content is used." ; "1-hour cache write tokens are 2 times the base input tokens price" ; "512 tokens for Claude Fable 5.1, Claude Mythos 5.1, Claude Opus 5.5, Claude Opus 5, Claude Sonnet 5.5, Claude Fable 5, Claude Mythos 5, and Claude Haiku 5.5"
- history:
  - 2026-10-20 pass-10b · TRUE · extends C-076
  - 2026-12-08 pass-11 wave 1 · superseded by C-118 (Fable 5.2 in place of Fable 5.1; figures otherwise unchanged)

## C-089 · Gemini caching: 4,096-token minimum for Argon and 3.8 Flash; storage only on explicit caches
- claim: Gemini 4 Argon and 3.8 Flash have a 4,096-token implicit-caching minimum; 3.5 Flash-Lite is not listed. Hourly storage is priced for 3.8 Flash and 3.5 Flash-Lite; Argon is implicit caching only.
- locations:
  - src/lib/cost.ts:24-25
  - src/lib/CachingSimulator.svelte:28,36
- type: factual
- verdict: TRUE (contradicts code and prose)
- confidence: HIGH
- volatility: volatile
- source: https://ai.google.dev/gemini-api/docs/caching (updated 2026-10-13) ; https://ai.google.dev/gemini-api/docs/pricing
- quote: |
    "The following table lists the minimum input token count for each model:" "Gemini 4 Argon | 4,096" "Gemini 3.8 Flash | 4,096" ; "$0.50 / 1,000,000 tokens per hour (storage price) through December 31, 2026." ; "Implicit caching only (explicit caching is not supported)."
- history:
  - 2026-10-20 pass-10b · findings F1, F6
  - 2026-10-20 · fix: code and prose corrected 2026-10-20 (4,096 gating, storage sentence)
  - 2026-12-08 pass-11 wave 1 · superseded by C-106 (Argon deprecated; all Gemini 4 models implicit-only with a 4,096-token minimum)
  - 2026-12-08 pass-12 round 2 · TRUE · CostReference Google Writing cell again names 3.8 Flash and 3.5 Flash-Lite as the models with hourly storage on explicit caches and says Gemini 4 models are implicit only; consistent with C-106

## C-090 · Google local tokenizer covers no Gemini model priced in §8
- claim: google-genai's experimental LocalTokenizer maps Gemini 2.x, 3 previews, 3.1 and 3.5 Flash to Gemma 3/4 tokenizers, and raises ValueError for gemini-4-argon, gemini-3.8-flash and gemini-3.5-flash-lite.
- locations:
  - src/lib/CostCalculator.svelte:47,181-182
  - src/lib/RequestLedger.svelte:87
  - src/lib/FieldGuide.svelte:8 (first rule; qualified 2026-10-23, it had offered the Gemma counter without the caveat)
- type: factual
- verdict: TRUE (prose over-extends C-066)
- confidence: HIGH
- volatility: volatile
- source: https://github.com/googleapis/python-genai/blob/main/google/genai/_local_tokenizer_loader.py (last commit 6a4c0b0a17, 2026-08-10); local_tokenizer.py
- quote: |
    "gemini-3.5-flash": "gemma4", "gemini-3.1-flash-lite": "gemma4", "gemini-3.1-pro-preview": "gemma4" ; raise ValueError(f"Model {model_name} is not supported. ...") ; """[Experimental] Text Only Local Tokenizer."""
- history:
  - 2026-10-20 pass-10b · finding F3
  - 2026-10-20 · fix: prose corrected 2026-10-20
  - 2026-12-08 pass-11 wave 1 · TRUE · re-fetched the loader; see C-119. Prose at RequestLedger.svelte:95-96

## C-091 · OpenAI usage reports cached reads in input_tokens_details.cached_tokens
- claim: The Responses API usage object has input_tokens_details.cached_tokens, the tokens retrieved from the cache.
- locations:
  - src/lib/RequestLedger.svelte:87-88
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: volatile
- source: https://developers.openai.com/api/reference/resources/responses
- quote: |
    "cached_tokens : number The number of tokens that were retrieved from the cache."
- history:
  - 2026-10-20 pass-10b · TRUE · page link at :88 is platform.openai.com (403 challenge); F10
  - 2026-10-20 · fix: link moved to developers.openai.com 2026-10-20
  - 2026-12-08 pass-11 wave 1 · TRUE · "`usage.input_tokens_details.cached_tokens`" on the prompt-caching guide; the reference link https://developers.openai.com/api/reference/resources/responses returns 200

## C-092 · Reasoning/thinking tokens are billed as output (OpenAI, Anthropic, Google)
- claim: All three providers bill reasoning or thinking tokens as output tokens.
- locations:
  - src/lib/CostCalculator.svelte:116
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: developers.openai.com/api/docs/guides/reasoning ; platform.claude.com/docs/en/build-with-claude/extended-thinking ; ai.google.dev/gemini-api/docs/pricing
- quote: |
    "they still occupy space in the model's context window and are billed as output tokens." ; "how many of the billed output tokens were internal reasoning" ; "Output price (including thinking tokens)"
- history:
  - 2026-10-20 pass-10b · TRUE
  - 2026-12-08 pass-11 wave 1 · TRUE (OpenAI re-fetched: reasoning tokens "are billed as output tokens"; Google pricing column is "Output (incl. thinking)"; Anthropic not re-read). Prose at CostCalculator.svelte:191-192

## C-093 · Formatting tax on the StructuredTax default JSON (o200k)
- claim: "    " alone is one o200k token (257); the default pretty JSON is 34 tokens, 36 with tab indents, 20 compact (41% fewer).
- locations:
  - src/lib/StructuredTax.svelte:60-63
- type: computed
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: computed locally with gpt-tokenizer 3.4.0
- quote: |
    4 spaces [257] ; pretty 34 tabs 36 compact 20 pct 41.2
- history:
  - 2026-10-20 pass-10b · TRUE · in context the indent is "   " + ' "' (F11)
  - 2026-10-20 · fix: four-space sentence reworded 2026-10-20
  - 2026-12-08 pass-11 wave 1 · TRUE · recomputed: 34 / 20 / 36 (tabs), 41% fewer; see C-128
  - 2026-12-08 pass-12 · reworded · struct-note now "Compacting cuts this payload from 34 tokens to 20, 41% fewer; indenting with tabs instead of spaces gives 36 tokens against 34" (StructuredTax.test.ts counts 34 / 20 / 36 with o200k; round(14/34*100) = 41)
  - 2026-12-08 pass-12 round 2 · reworded · StructuredTax.svelte now "Indented with tabs instead of four spaces, the same payload takes 36 tokens rather than 34"; 41% fewer appears only in the badge

## C-094 · §4 preset token counts (gpt2 / cl100k / o200k / llama3)
- claim: Mixed 52/29/23/27; Python 36/20/20/20; UUID+Base64 43/36/36/36; Emoji ZWJ 30/31/23/27; Strawberry 10/10/10/10; JSON 25/22/22/22.
- locations:
  - src/lib/TokenizerComparison.svelte:15-22
  - src/lib/TokenizerComparison.test.ts
- type: computed
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: computed locally, gpt-tokenizer 3.4.0, llama3-tokenizer-js 1.2.0 (bos/eos off)
- quote: |
    Mixed default    gpt2 52 cl100k 29 o200k 23 llama3 27
- history:
  - 2026-10-20 pass-10b · TRUE
  - 2026-10-23 proofread merge · TRUE · Mixed counts re-computed for the current preset (ledger had the pre-rewrite 52/32/22/28; test already asserted 52/29/23/27)
  - 2026-12-08 pass-11 wave 1 · presets changed ("Three languages", "IDs and Base64", "Emoji sequences" reworded); recomputed gpt2/cl100k/o200k/llama3: Three languages 52/29/23/27, Python code 36/20/20/20, IDs and Base64 43/36/36/36, Emoji sequences 30/31/23/27, Strawberry 10/10/10/10, JSON 25/22/22/22
  - 2026-12-08 pass-12 round 3 (final editor) · reworded · §4 lede now "On the default three-language text, GPT-2, the oldest, needs more than twice as many tokens as GPT-4o." (52 vs 23 recomputed); Python-preset clause cut

## C-095 · GPT-5.5 default cost arithmetic
- claim: At the §8 default text (20 o200k tokens), 200 output tokens and 1,000 requests, GPT-5.5 ($5/$30 per 1M) costs $0.10 input, $6.00 output, $6.10 total.
- locations:
  - src/lib/CostCalculator.svelte:157-165
- type: computed
- verdict: TRUE
- confidence: HIGH
- volatility: volatile (price)
- source: computed locally
- quote: |
    cost default o200k 20 input 0.0001 out200 0.006 total1 0.0061 x1000 6.1
- history:
  - 2026-10-20 pass-10b · TRUE
  - 2026-12-08 pass-11 wave 1 · price inputs re-confirmed ($5 / $30, C-107); the default text and its count were not re-run this pass

## C-096 · Glitch specimens in newer vocabularies
- claim: cl100k splits six of the seven specimens (␣davidjl stays one token, 99944); o200k splits all seven (␣davidjl → [134317, 42627]). GPT-3 (davinci) shares r50k.
- locations:
  - src/lib/GlitchTokens.svelte:81-84
- type: computed
- verdict: TRUE (prose "retrained vocabularies ... all but one" is PARTLY_TRUE; F4)
- confidence: HIGH
- volatility: stable
- source: computed locally; tiktoken model.py
- quote: |
    " davidjl" r50k [23282] cl100k 1 o200k 2 [134317,42627] ; "davinci": "r50k_base"
- history:
  - 2026-10-20 pass-10b · TRUE · re-confirms C-031
  - 2026-10-20 · fix: prose corrected 2026-10-20
  - 2026-12-08 pass-11 wave 1 · TRUE · recomputed: cl100k splits all but " davidjl"; o200k splits all seven (davidjl 134317,42627)

## C-097 · o200k "\n//" is reachable as 3914 in context (supersedes C-033)
- claim: encode("\n//") is [198, 393], but encode("~\n//") is [93, 3914], and 3914 decodes to "\n//"; the token fails a decode-then-encode round trip yet is produced in context.
- locations:
  - src/lib/GlitchTokens.svelte:85-86
- type: computed
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: computed locally with gpt-tokenizer 3.4.0
- quote: |
    "\n//" alone [198,393]  after ~ [93,3914] decode3914 "\n//"
- history:
  - 2026-10-20 pass-10b · TRUE · C-033 "unreachable" was wrong; archive it
  - 2026-12-08 pass-11 wave 1 · TRUE · recomputed: o200k "\n//" -> 2: 198 | 393 ; o200k "~\n//" -> 2: 93:"~" | 3914:"\n//". Prose at GlitchTokens.svelte:84-86
  - 2026-12-08 pass-11 prose round 7 (regrade-6, final fixes) · TRUE · regrade-6 P2-2: "Either way the whole costs two tokens and the pieces, counted apart, three" now "In both tokenizers ~\n// costs two tokens, while ~ and \n// counted separately cost three." Re-run: cl100k "~\n//" 89241,322; "~" 93; "\n//" 198,322. o200k "~\n//" 93,3914; "~" 93; "\n//" 198,393. 2 vs 1+2 in both. TokenizerInternals.svelte Difference 2
  - 2026-12-08 pass-12 · reworded · TokenizerInternals.svelte now "A punctuation run reaches into the line breaks after it, so counting a text in pieces can give a different total than counting it whole"; IDs 198/393/3914 and the cl100k remark cut; live figure WholeVsPieces.svelte (o200k whole ~\n// = 2, pieces ~ + \n// = 3), asserted in TokenizerInternals.test.ts

## C-098 · GPT-2 ties input and output embeddings; output layer trains unseen tokens
- claim: GPT-2 computes logits with the input embedding matrix wte, so a token never seen as input still receives gradient through the output layer (a generic push shared by all unseen tokens).
- locations:
  - src/lib/GlitchTokens.svelte:25-27
- type: causal
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: https://github.com/openai/gpt-2/blob/master/src/model.py ; Land & Bartolo 2024 §2.2
- quote: |
    logits = tf.matmul(h_flat, wte, transpose_b=True) ; "Regardless of whether tied embeddings are used, all weights of the output embeddings influence the token predictions at every training step."
- history:
  - 2026-10-20 pass-10b · TRUE

## C-099 · Land & Bartolo: undertrained tokens are prevalent across a diverse set of models
- claim: EMNLP 2024 (pp. 11631-11646) "Fishing for Magikarp" reports undertrained tokens across many model families, contradicting "mostly a GPT-2 phenomenon".
- locations:
  - src/lib/GlitchTokens.svelte:20-24 (citation), :84 (conclusion)
- type: attribution
- verdict: TRUE (prose conclusion MOSTLY_FALSE; F4)
- confidence: HIGH
- volatility: stable
- source: https://aclanthology.org/2024.emnlp-main.649/
- quote: |
    "Our findings demonstrate the prevalence of such tokens across a diverse set of models"
- history:
  - 2026-10-20 pass-10b · finding F4; complements C-074
  - 2026-10-20 · fix: conclusion rewritten 2026-10-20
  - 2026-12-08 pass-11 wave 1 · unchanged claim at GlitchTokens.svelte:82-83; not re-fetched
  - 2026-12-08 pass-11 wave 3 · reworded at GlitchTokens.svelte:82-83: "in a diverse set of newer models". Abstract re-fetched: "Our findings demonstrate the prevalence of such tokens across a diverse set of models." The abstract names no models; "newer" is the page's word (facts-delta round 2, P3)

## C-100 · Embedding cloud pipeline and specimen percentiles
- claim: Layout is PCA 768→50 then UMAP (cosine, n_neighbors 15); neighbours are cosine 10-NN in 768D; centroid percentile is the share of tokens with strictly smaller Euclidean distance to the 768D centroid; externalToEVA 0.0%, RandomRedditor 0.1%, rawdownloadcloneembedreportprint 99.9%.
- locations:
  - src/lib/EmbeddingCloud.svelte:5-6,224-230,249-253
- type: computed
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: precompute/build_embedding_cloud.py:39,47,57,68 ; public/cloud/cloud.meta.json
- quote: |
    PCA(n_components=50, random_state=SEED) ; metric="cosine" ; NearestNeighbors(n_neighbors=11, metric="cosine").fit(E) ; 30906 0.9991
- history:
  - 2026-10-20 pass-10b · TRUE · consistent with C-058
  - 2026-12-08 pass-11 wave 1 · public/cloud unchanged since this entry; the reworded prose is checked against the metadata in C-120
  - 2026-12-08 pass-12 round 2 · reworded · specimen percentiles are no longer displayed in the §6 reading cartouche (plain band instead, EmbeddingCloud.svelte:321-323); data in cloud metadata unchanged

## C-101 · Earlier-unsourced: ligatures, T5 Unigram, per-token billing
- claim: (a) movable-type printers cast frequent letter combinations such as fi and fl as one sort; (b) T5's released SentencePiece model is Unigram; (c) every model priced in §8 bills per token.
- locations:
  - src/App.svelte:87 ; src/lib/FourAlgorithms.svelte:27 (MARKERS row "SentencePiece (T5, Llama 1/2)"; FrontierTimeline.svelte:30 no longer states it) ; src/lib/ByteVsSubword.svelte:73
- type: factual
- verdict: (a) PARTLY_TRUE ("commonest" overclaims; F8) (b) TRUE (c) TRUE
- confidence: MEDIUM (a) / HIGH (b, c)
- volatility: stable (a, b) / volatile (c)
- source: en.wikipedia.org/wiki/Ligature_(writing) ; huggingface.co/google-t5/t5-small spiece.model ; OpenAI/Anthropic/Google pricing pages
- quote: |
    "one sort would replace frequent combinations of letters and also allowed more complex and interesting character designs which would otherwise collide with one another." ; trainer_spec model_type = 1 (UNIGRAM) ; "Prices per 1M tokens." / "$10 / MTok" / "Paid Tier, per 1M tokens in USD"
- history:
  - 2026-10-20 pass-10b · closes the three open items from the brief
  - 2026-10-20 · fix: (a) caption now says "some frequent letter pairs"; (b) T5 source added to the cite, 2026-10-20
  - 2026-12-08 pass-11 prose round 4 (regrade-3) · (c) TRUE, widened · regrade-3 P2-5: the §9 lede now says every model priced in §8 "still reads its input as tokens and bills by them". Reads tokens: OpenAI rows use the published o200k/cl100k (CostCalculator estimate note); Anthropic: "Claude Sonnet 4.6 and earlier models use the previous tokenizer" (C-053/C-118); Google: "Gemini and other generative AI models process input and output at a granularity" called a token (ai.google.dev/gemini-api/docs/tokens, fetched 2026-12-08). App.svelte:222-226
  - 2026-12-08 pass-12 · moved · (b) T5 is Unigram / Llama 1 and 2 BPE no longer appears in FrontierTimeline.svelte (2018 card rewritten); (b) has no location left there; (a) and (c) unchanged
  - 2026-12-08 pass-12 · moved · (b) T5 left the FrontierTimeline.svelte 2018 card but T5 is still named in FourAlgorithms.svelte:27 ("SentencePiece (T5, Llama 1/2)"), so the T5/Llama 1-2 SentencePiece fact still has a page location there (the row names SentencePiece, not Unigram vs BPE mode)
  - 2026-12-08 pass-12 round 2 · TRUE · (b) location already moved to FourAlgorithms.svelte:27 in the previous round; Lane C confirms T5 is still named there ("SentencePiece (T5, Llama 1/2)"), a location move not a removed claim
  - 2026-12-22 pass 13 regrade · reworded · (a) §3 caption now says the ligatures "came from the type founder as one piece", not that printers cast them; the founder wording comes from the regrade and is not independently sourced (UNVERIFIED)
## C-102 · Vietnamese UDHR passage: 112 o200k tokens as the source stores it, 50 in NFC
- claim: The Unicode UDHR project's Vietnamese Article 1 is not NFC (tone marks are combining characters; "cả" is c + a + U+0309 combining hook above); it costs 112 o200k tokens as stored and 50 after NFC. The shipped passage is now NFC.
- locations:
  - src/lib/MultilingualTax.svelte:156-163
  - scripts/genUdhr.ts:128-140
  - src/lib/data/udhr.json (Vietnamese)
- type: computed
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: https://raw.githubusercontent.com/unicode-org/udhr/main/data/udhr/udhr_vie.xml (fetched 2026-12-08) ; computed locally (gpt-tokenizer o200k)
- quote: |
    vie upstream tokens 112 isNFC false isNFD false | upstream.NFC==shipped true | old tokens 112 shipped 50
    first word+2nd: "Tất cả" U+0054 U+00E2 U+0301 U+0074 U+0020 U+0063 U+0061 U+0309
    combining marks in upstream: {"U+0301":6,"U+0309":5,"U+0323":6,"U+0300":14,"U+0303":1}  precomposed non-ASCII letters: âươđêăô
- history:
  - 2026-12-08 pass-11 · FALSE as shipped (facts.md F1: decomposed passage, 112 tokens, ratio 3.4)
  - 2026-12-08 pass-11 wave 1 · TRUE · fixed in 3947820..d8b7a89 (genUdhr.ts normalizes to NFC); re-fetched the source and recomputed. Fully decomposed NFD would be 151 tokens; the source is a mixed form (base vowels precomposed, tone marks combining), which is what "as the project stores it" describes.
  - 2026-12-08 pass-12 · reworded · MultilingualTax.svelte NFC paragraph now "The Vietnamese passage costs 112 GPT-4o tokens as the Unicode UDHR project stores it, with each tone mark a separate character, and 50 once the marks are merged into their letters (Unicode NFC)..."; the cả example and "many keyboards produce" are gone (see C-121). Re-verified 2026-12-08 from git show 7f04dd8^:src/lib/data/udhr.json: stored o200k 112, isNFC false; NFC(upstream)==shipped; 50 shipped; rebuilt split form byte-identical (112); component test checks both live
  - 2026-12-08 pass-12 round 2 · reworded · NFC paragraph now "The same Vietnamese passage can cost 112 GPT-4o tokens or 50 and look identical on screen: the Unicode UDHR project stores each tone mark as a separate character, and merging marks into their letters (Unicode NFC) more than halves the count. We normalized every passage to NFC; do the same before you count or send text."; 112 / 50 unchanged ("passage", Article 1 is two sentences)
  - 2026-12-09 pass-12 editor round · reworded + figure · prose "merging the marks into their letters (Unicode NFC) cuts the passage from 112 GPT-4o tokens to 50 and looks identical on screen". New NfcFigure.svelte draws the passage's first ten words both ways: 26 vs 11 o200k tokens. Its splitTones() rebuilds the upstream text byte for byte from the shipped NFC text (checked against udhr.json at 7f04dd8^: 32 marks, all U+0300/0301/0303/0309/0323); NfcFigure.test.ts asserts 112 / 50 / 32 and 26 / 11. TRUE
  - 2026-12-09 pass-12 re-grade round · reworded · "Part of a language’s cost can come from how its text is encoded. The passages here come from the Unicode UDHR project, which stores each Vietnamese tone mark as a character of its own. Merged into their letters (Unicode NFC), the marks look the same on screen, and the Vietnamese passage drops from 112 GPT-4o tokens to 50." NfcFigure caption "The first ten words ... as stored (above) and in NFC (below)". TRUE
  - 2026-12-09 pass-12 re-grade 3 · reworded · §7 NFC paragraph: "Normalized to Unicode NFC, which merges each mark into its letter, the text looks no different on screen, and the Vietnamese passage drops from 112 GPT-4o tokens to 50". NfcFigure label "As stored" → "Source"; caption "as the Unicode UDHR project stores them (above) and in NFC (below)". Counts unchanged (112/50). TRUE
  - 2026-12-22 pass 13 regrade · reworded · §7: NFC statement kept together ("the Vietnamese passage drops from 112 GPT-4o tokens to 50"); the Amharic word-mark saving (187 vs 206) is now a separate sentence; the closing "count both forms" sentence is cut

## C-103 · UDHR Article 1 ratios vs English after NFC and the Thai fix (supersedes C-082)
- claim: On o200k, 29 of the 39 translations cost 1.2 to 2.0 times the English (33 tokens); 5 are below 1.2; 5 are above 2 (Greek 2.15, Japanese 2.18, Tamil 2.30, Khmer 3.52, Amharic 6.24). Hindi is 1.6x on o200k, 5.5x on cl100k and 9.0x on GPT-2. Vietnamese is 1.5x (50 tokens).
- locations:
  - src/App.svelte:166-169
  - src/lib/MultilingualTax.svelte:82-83
  - src/lib/FieldGuide.svelte:40
- type: computed
- verdict: TRUE
- confidence: HIGH
- volatility: stable (changes only if udhr.json is regenerated)
- source: computed locally (gpt-tokenizer; src/lib/data/udhr.json at d8b7a89)
- quote: |
    o200k en 33 n 39 in[1.2,2.0] 29 <1.2 5 >2 Greek:71:2.152 Japanese:72:2.182 Tamil:76:2.303 Khmer:116:3.515 Amharic:206:6.242
    Hindi o200k 54:1.636 ; cl100k 182:5.515 ; gpt2 296:8.97
    langs 40 allNFC true
- history:
  - 2026-12-08 pass-11 wave 1 · TRUE · recomputed on d8b7a89. FieldGuide "about 3.5 times for Khmer and 6 times for Amharic" and App.svelte "Khmer costs 3.5 times as many, and Amharic 6.2" both match. Ethiopic wordspace word-split in taxStats.ts is informational and not stated as a number in prose.
  - 2026-12-08 pass-11 wave 3 · recomputed on 669025b, unchanged. Now also cited at App.svelte:203-204 ("6.2 times as many GPT-4o tokens as English"), FrontierTimeline.svelte:59 ("Hindi drops from 5.5 times the English to 1.6") and FieldGuide.svelte:40 ("3.5 times for Khmer and 6.2 for Amharic"); all agree. See C-132 for "most expensive language in §7"
  - 2026-12-08 pass-11 prose round 3 · TRUE · the §7 lede no longer quotes the exact 29; it now says all 39 cost more than English and 31 cost 1.2 to 1.9 times as many, counted on the one-decimal button labels. See C-133
  - 2026-12-08 pass-12 · reworded · MultilingualTax.svelte intro now "The chart ranks them by cost relative to English, and the marks on each row show the other two tokenizers..."; Hindi trio 1.6 / 5.5 / 9.0 unchanged and now stated only once (MultilingualTax.test.ts "quotes the Hindi trio once"); stats line (tokens, characters, script, tokens/word) removed. New chart: see C-158
  - 2026-12-08 pass-12 round 2 · reworded · intro now "Each bar shows the selected tokenizer; the marks show where the other two put that language (a ring for GPT-2, a tick for GPT-4, a diamond for GPT-4o)"; Hindi trio 1.6 / 5.5 / 9.0 unchanged; row accessible names carry the script family
  - 2026-12-22 pass 13 · §10 no longer states the Khmer/Amharic band. §7 Hungarian passage lost a stray full stop: 63 to 62 o200k tokens, still 1.9x (npm run gen:udhr)

## C-104 · Thai passage carries the source's bracketed correction
- claim: The source marks a correction inline as `เกียรติศักด[เกียรติศักดิ์]`; the shipped passage keeps the corrected word, 63 o200k tokens instead of 72.
- locations:
  - scripts/genUdhr.ts:119-126
  - src/lib/data/udhr.json (Thai; provenance line)
- type: computed
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: https://raw.githubusercontent.com/unicode-org/udhr/main/data/udhr/udhr_tha.xml (fetched 2026-12-08)
- quote: |
    tha upstream tokens 72 ... shipped 63
    upstream: มนุษย์ทั้งหลายเกิดมามีอิสระและเสมอภาคกันในเกียรติศักด[เกียรติศักดิ์]และสิทธิ ต่างมีเหตุผลและมโนธรรม และควรปฏิบัติต่อกันด้วยเจตนารมณ์แห่งภราดรภาพ
- history:
  - 2026-12-08 pass-11 · facts.md F2 (brackets shipped)
  - 2026-12-08 pass-11 wave 1 · TRUE · fixed; provenance string now says so. Note: with a correction applied and NFC, "Reproduced unaltered" in the same provenance string is no longer literal (see facts-delta P3).
  - 2026-12-08 pass-11 wave 3 · provenance string reworded (genUdhr.ts:167, udhr.json): "Reproduced with credit to the UN, as the UDHR terms require; the wording is unaltered." Consistent with the two listed changes

## C-105 · Claude lineup, December 2026 (supersedes the lineup part of C-067)
- claim: Anthropic's current models are Fable 5.2, Opus 5.5, Sonnet 5.5 and Haiku 5.5; Anthropic recommends starting with Opus 5.5 and using Fable 5.2 for the hardest work. Prices per 1M: Fable 5.2 $8/$40 (read $0.20, 5m write $10), Opus 5.5 $4/$20 ($0.20, $5), Sonnet 5.5 $2/$10 ($0.10, $2.50), Haiku 5.5 $0.10/$0.50 up to 100K-token prompts ($0.01, $0.125) and $0.50/$2.50 above, Sonnet 4.6 $3/$15 ($0.30, $3.75), Opus 4.8 $5/$25.
- locations:
  - src/lib/data/pricing.ts:99-103
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: volatile
- source: https://platform.claude.com/docs/en/about-claude/pricing ; https://platform.claude.com/docs/en/about-claude/models/overview (both fetched 2026-12-08)
- quote: |
    (table rows; footnote markers omitted)
    "| Claude Fable 5.2 | $8 / MTok | $10 / MTok | $16 / MTok | $0.20 / MTok | $40 / MTok |"
    "| Claude Opus 5.5 | $4 / MTok | $5 / MTok | $8 / MTok | $0.20 / MTok | $20 / MTok |"
    "| Claude Sonnet 5.5 | $2 / MTok | $2.50 / MTok | $4 / MTok | $0.10 / MTok | $10 / MTok |"
    "| Claude Haiku 5.5 (for prompts up to 100,000 tokens) | $0.10 / MTok | $0.125 / MTok | $0.20 / MTok | $0.01 / MTok | $0.50 / MTok |" ; "(for prompts over 100,000 tokens) | $0.50 / MTok | ... | $2.50 / MTok |"
    "| Claude Sonnet 4.6 | $3 / MTok | $3.75 / MTok | $6 / MTok | $0.30 / MTok | $15 / MTok |" ; "| Claude Opus 4.8 | $5 / MTok | ... | $25 / MTok |"
    "If you’re unsure which model to use, start with Claude Opus 5.5 for most workloads. Use Claude Fable 5.2 for demanding reasoning and long-horizon agentic work"
    "Claude Sonnet 4.6 and earlier models use the previous tokenizer."
- history:
  - 2026-12-08 pass-11 · proposed in facts.md (Fable 5.1 row stale)
  - 2026-12-08 pass-11 wave 1 · TRUE · all five Anthropic rows and their notes ("top tier", "recommended starting point", "cheaper per token than Opus 4.8 ($5 / $25)", "last Claude generation on the previous tokenizer") match the pages

## C-106 · Gemini lineup and caching, December 2026 (supersedes C-089)
- claim: Gemini 4 Carbon $4/$20 (cache $0.20), Neon $3/$15 ($0.15), Hydrogen $1.50/$7.50 ($0.075), 3.8 Flash $0.75/$3.75 ($0.075) through 2026-12-31 then $1.50/$7.50 ($0.15) from 2027-01-01, 3.5 Flash-Lite $0.30/$2.50 ($0.03). Carbon is Google's "most capable reasoning model". Gemini 4 Argon is deprecated. All Gemini 4 models support implicit caching only; they and 3.8 Flash have a 4,096-token minimum; hourly storage is listed for 3.8 Flash and 3.5 Flash-Lite.
- locations:
  - src/lib/data/pricing.ts:106-111
  - src/lib/CachingSimulator.svelte:42
  - src/lib/cost.ts:35-36
- type: factual
- verdict: TRUE
- confidence: MEDIUM (read through WebFetch's summarizer; table cells, not a raw page copy)
- volatility: volatile
- source: https://aistudio.google.com/docs/pricing ; https://aistudio.google.com/docs/caching (fetched 2026-12-08; ai.google.dev/gemini-api/docs/pricing now redirects to the first)
- quote: |
    pricing: "Our most capable reasoning model, built for complex software engineering, deep" (Gemini 4 Carbon) ; Carbon $4.00 / $20.00 / $0.20 ; Neon $3.00 / $15.00 / $0.15 ; Hydrogen $1.50 / $7.50 / $0.075 ; 3.8 Flash $0.75 → $1.50, $3.75 → $7.50, $0.075 → $0.15, storage $0.50 → $1.00 (second values from January 1, 2027) ; 3.5 Flash-Lite $0.30 / $2.50 / $0.03, storage $1.00 ; "Gemini 4 Argon (deprecated)"
    caching: "The Interactions API and all Gemini 4 models support implicit caching only." ; "Requests need at least 4,096 input tokens on Gemini 4 and Gemini 3 models, or 2,048 tokens on Gemini 2.5 models."
- history:
  - 2026-12-08 pass-11 · proposed in facts.md (Argon deprecated)
  - 2026-12-08 pass-11 wave 1 · TRUE · five Google rows, the dated 3.8 Flash change and the caching paragraph match
  - 2026-12-08 pass-11 wave 3 · Google caching facts moved into CostReference.svelte:73-78 and CachingSimulator.svelte:38 ("Google lists no caching minimum for this model"); PRICING_SOURCES now names aistudio.google.com/docs/pricing (pricing.ts:73)
  - 2026-12-08 pass-12 · reworded · the Google caching writing cell no longer names the models with a storage price ("listed for 3.8 Flash and 3.5 Flash-Lite" dropped; see C-131)

## C-107 · OpenAI lineup, December 2026
- claim: Per 1M tokens, short context (≤272K): GPT-6.2 Astra $8/$40 (cached $0.40, 30-min write $10; long $16/$60), GPT-6.2 Sol $2/$10 ($0.10, $2.50; long $4/$15), GPT-6 Luna $0.10/$0.50 ($0.01, $0.125; long $0.20/$0.75), GPT-5.5 $5/$30 ($0.50; long $10/$45), GPT-5.4 mini $0.75/$4.50 ($0.075), GPT-4o $2.50/$10 ($1.25). GPT-6.2 Astra is OpenAI's flagship.
- locations:
  - src/lib/data/pricing.ts:80-85
- type: factual
- verdict: TRUE
- confidence: MEDIUM (WebFetch summarizer; cross-checked by the lane against LiteLLM and OpenRouter per pricing.md)
- volatility: volatile
- source: https://developers.openai.com/api/docs/pricing ; https://developers.openai.com/api/docs/models (fetched 2026-12-08)
- quote: |
    "gpt-6.2-astra | $8.00 | $0.40 | $10.00 / $20.00 | $40.00 | $16.00 | $0.80 | $20.00 / $40.00 | $60.00" ; "gpt-6.2-sol | $2.00 | $0.10 | $2.50 / $5.00 | $10.00 | $4.00 | ... | $15.00" ; "gpt-6-luna | $0.10 | $0.01 | $0.125 / $0.25 | $0.50 | $0.20 | ... | $0.75" ; "gpt-5.5 (<272K) | $5.00 | $0.50 | - | $30.00 | $10.00 | $1.00 | - | $45.00" ; "gpt-5.4-mini | $0.75 | $0.075 | $4.50" ; "gpt-4o | $2.50 | $1.25 | $10.00"
    "If you're not sure where to start, use GPT-6.2 Astra, our flagship model for complex reasoning and coding."
- history:
  - 2026-12-08 pass-11 · proposed in facts.md
  - 2026-12-08 pass-11 wave 1 · TRUE · six live OpenAI rows match; the models page no longer lists GPT-5.5 or GPT-5.4 mini, but both are on the pricing page and neither has a model row on the deprecations page

## C-108 · OpenAI's input-token-count endpoint returns exact counts
- claim: `POST /v1/responses/input_tokens` accepts the same input as the Responses API, including tools, images and files, and returns the exact count the model will receive.
- locations:
  - src/lib/RequestLedger.svelte:93
  - src/lib/FieldGuide.svelte:15
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: volatile
- source: https://developers.openai.com/api/docs/guides/token-counting (fetched 2026-12-08)
- quote: |
    "POST /v1/responses/input_tokens" ; "accepts the same input format as the Responses API." ; "the API returns the exact count the model will receive." ; "Tool definitions (function schemas, MCP servers, etc.) add tokens to the context." ; "Images consume tokens based on size and detail level."
- history:
  - 2026-12-08 pass-11 · proposed in facts.md
  - 2026-12-08 pass-11 wave 1 · TRUE · now in prose; the page's own examples use gpt-6.2-astra, which supports "For GPT-6 ... returns the exact input count"
  - 2026-12-08 pass-11 wave 3 · now at CostReference.svelte:22

## C-109 · GPT-3.5 Turbo is shut down; remaining GPT-4o snapshots go on 2027-01-14 (supersedes C-006)
- claim: OpenAI shut down gpt-3.5-turbo on 2026-10-23; gpt-4o-2024-08-06 and gpt-4o-2024-11-20 are scheduled to shut down on 2027-01-14.
- locations:
  - src/lib/data/pricing.ts:85 (GPT-4o note)
  - src/lib/data/pricing.ts:95 (GPT-3.5 note)
- type: temporal
- verdict: TRUE
- confidence: HIGH
- volatility: volatile (the GPT-4o row needs a new note after 2027-01-14)
- source: https://developers.openai.com/api/docs/deprecations (fetched 2026-12-08)
- quote: |
    "Oct 23, 2026" | "`gpt-3.5-turbo-0125`, `gpt-3.5-turbo`, `gpt-3.5-turbo-completions`" | "`gpt-5.6-terra`"
    "Jan 14, 2027" | "GPT-4o (`gpt-4o-2024-08-06`, `gpt-4o-2024-11-20`)" | "`gpt-6-luna`"
- history:
  - 2026-12-08 pass-11 · proposed in facts.md
  - 2026-12-08 pass-11 wave 1 · TRUE · both notes match
  - 2026-12-08 pass-11 wave 3 · GPT-4o note reworded (pricing.ts:86): "OpenAI shuts down its remaining snapshots on 2027-01-14." TRUE; reads correctly until that date

## C-110 · OpenAI prompt caching, December 2026 (supersedes C-087 and the OpenAI half of C-076)
- claim: GPT-5.6 and later: 1,024-token minimum, writes at 1.25x input for the default 30-minute lifetime, or a 12-hour minimum lifetime in the Responses API at 2.5x. Earlier models: no write charge. GPT-5.5: "24h" retention only, typically around 30 minutes, up to 24 hours. Older models: in-memory entries last around 5 to 10 minutes of inactivity (up to one hour), or up to 24 hours with extended retention; their minimum varies by request settings.
- locations:
  - src/lib/CachingSimulator.svelte:40
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: volatile
- source: https://developers.openai.com/api/docs/guides/prompt-caching (fetched 2026-12-08, twice)
- quote: |
    "The minimum cacheable prompt length is 1,024 tokens for GPT-5.6 and later and varies by request settings for earlier models."
    "For GPT-5.6 and later, cache writes cost 1.25× the standard, uncached input-token rate for the default 30-minute lifetime."
    "In the Responses API, you can choose a 12-hour minimum lifetime at a write rate of 2.5× ordinary input."
    "A 30-minute read refreshes coverage to at least 30 minutes after that read."
    Other earlier models: "No additional cache-write charge." ; GPT-5.5: "`"24h"` only." / "Typically around 30 minutes, up to 24 hours."
    "`in_memory`: Entries typically remain active for around 5 to 10 minutes of inactivity, up to one hour." ; "`24h`: Extended retention typically keeps entries available for around 30 minutes and can retain them for up to 24 hours."
- history:
  - 2026-12-08 pass-11 · proposed in facts.md
  - 2026-12-08 pass-11 wave 1 · TRUE · every clause of the OpenAI paragraph has a matching sentence; pricing.ts cacheWritePerM values are 1.25x input on all three GPT-6 rows (10/8, 2.5/2, 0.125/0.1)
  - 2026-12-08 pass-11 wave 3 · the OpenAI caching paragraph moved from CachingSimulator into the reference panel (CostReference.svelte:51-64); every cell matches the quotes above
  - 2026-12-08 pass-11 prose round 4 (regrade-3) · TRUE · regrade-3 P3-20: the CostReference row label is now "OpenAI GPT-6 models (rules from GPT-5.6 on)"; GPT-5.6 is not itself a priced row. Figures unchanged. CostReference.svelte:52

## C-111 · No published GPT-6 tokenizer as of 2026-12-08 (supersedes the GPT-6 part of C-080)
- claim: tiktoken maps the gpt-5 prefix, gpt-4o, o1, o3 and o4-mini to o200k_base and gpt-3.5-turbo to cl100k_base; no key contains gpt-6.
- locations:
  - src/lib/data/pricing.ts:21-22, 80-82
  - src/lib/CostCalculator.svelte:60, 199-205
  - src/lib/TokenizerInternals.svelte:50-51
  - src/lib/FieldGuide.svelte:15
- type: factual
- verdict: TRUE
- confidence: HIGH (for the tiktoken mapping) / MEDIUM (for "unpublished": absence of evidence)
- volatility: volatile
- source: https://raw.githubusercontent.com/openai/tiktoken/main/tiktoken/model.py (fetched 2026-12-08)
- quote: |
    MODEL_PREFIX_TO_ENCODING: "gpt-5": "o200k_base", "gpt-4o-": "o200k_base", "gpt-4-": "cl100k_base", "gpt-3.5-turbo-": "cl100k_base" ; MODEL_TO_ENCODING: "gpt-5": "o200k_base", "gpt-4o": "o200k_base", "gpt-3.5-turbo": "cl100k_base" ; no key contains "gpt-6"
- history:
  - 2026-12-08 pass-11 · proposed in facts.md
  - 2026-12-08 pass-11 wave 1 · TRUE · re-fetched model.py
  - 2026-12-08 pass-12 · reworded · CostCalculator.svelte estimate cartouche merged into the disclaimer: "counts for the Claude, Gemini and GPT-6 rows use o200k as a stand-in, because their tokenizers are not public; the reference panel at the end of this section gives each provider's route to the exact number"; the sentence that GPT-5, GPT-4o and GPT-3.5 Turbo counts are exact was dropped (those rows carry no ≈)

## C-112 · Kerbal Space Program origin is in Magikarp III, not the first post
- claim: The origin of ` externalToEVA` is documented in "SolidGoldMagikarp III: Glitch token archaeology" (mwatkins and Jessica Rumbelow, 2023-02-14), which also identifies the r/counting handles.
- locations:
  - src/lib/data/glitchTokens.ts:100
  - src/lib/GlitchTokens.svelte:74
- type: attribution
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: https://www.lesswrong.com/posts/8viQEp8KBg2QSW4Yc/solidgoldmagikarp-iii-glitch-token-archaeology (fetched 2026-12-08, HTTP 200)
- quote: |
    "these two tokens turn out to come from the same source, along with ExternalToEVA"
    "this is a handle of one of the six Redditors who were part of a collective effort to 'count to infinity'" ; "The other three Redditors whose handles got scraped from the r/counting 'Hall of Counters' chart"
- history:
  - 2026-12-08 pass-11 · facts.md finding (card linked the first post)
  - 2026-12-08 pass-11 wave 1 · TRUE · source link changed to the third post; link label "Watkins & Rumbelow, Glitch token archaeology, LessWrong 2023" matches the byline order

## C-113 · Token facts in §1, §2, §4, §5 and the regex playground
- claim: (a) "How many R’s are in the word strawberry?" is 10 cl100k tokens; (b) "the" is 3 characters, 3 bytes, 1 token; (c) the §2 default "café 🍓 𠜎" is 8 characters and 9 o200k tokens, with 🍓 as two byte fragments and 𠜎 as four, while 🙏 is one o200k token; (d) in quotes strawberry is str|aw|berry, after a comma the comma fuses onto str, and spelled with spaces each letter is one token; (e) the Python preset is 36 GPT-2 tokens against 20 on cl100k, o200k and Llama 3; (f) the 256 bytes, the merges and a few special tokens make the vocabulary; ␣🙏 is two o200k byte fragments; 約 is one o200k token and two cl100k fragments.
- locations:
  - src/App.svelte:61, 116
  - src/lib/WhatIsAToken.svelte:41-46, 73-76
  - src/lib/SpellItOut.svelte:48-52
  - src/lib/TokenizerInternals.svelte:109-116
  - src/lib/TokenizerComparison.svelte:17
- type: computed
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: computed locally (gpt-tokenizer, llama3-tokenizer-js via src/lib/tokenize.ts)
- quote: |
    cl100k "How many R’s are in the word strawberry?" -> 10: 4438:"How" | 1690:" many" | 432:" R" | 753:"’s" | 527:" are" | 304:" in" | 279:" the" | 3492:" word" | 73700:" strawberry" | 30:"?"
    o200k "the" -> 1 ; default chars 8 utf16 10 bytes 15 ; o200k 9 ; o200k "🍓" -> 2 ; o200k "𠜎" -> 4 ; o200k "🙏" -> 1: 110062 ; o200k " 🙏" -> 2: 113592 | 237 ; o200k "約" -> 1 / cl100k -> 2
    cl100k "\"strawberry\"" -> 5: 1:"\"" | 496:"str" | 675:"aw" | 15717:"berry" | 1:"\"" ; cl100k ",strawberry" -> 3: 43421:",str" | 675:"aw" | 15717:"berry" ; cl100k "s t r a w b e r r y" -> 10
    py gpt2 36 / cl100k 20 / o200k 20 / llama3 20 ; presets max/min: Three languages 2.26, Python code 1.80, Emoji sequences 1.35, IDs and Base64 1.19, JSON 1.14, Strawberry 1.00
- history:
  - 2026-12-08 pass-11 · proposed in facts.md
  - 2026-12-08 pass-11 wave 1 · TRUE · recomputed on d8b7a89; the og-card image (public/og-card.png) shows the same ten chips that index.html:19 describes
  - 2026-12-08 pass-11 wave 3 · recomputed on 669025b: Three languages 52/29/23/27 (GPT-2 / GPT-4o = 52/23 = 2.26, prose "2.3 times", App.svelte:132); Python 36/20/20/20 ("almost twice")
  - 2026-12-08 pass-12 round 2 · reworded · TokenizerComparison.svelte shows token counts only in the column headers; the ratio summary is the caption; counts are computed live, no typed numbers
  - 2026-12-09 pass-12 editor round · reworded · §5 lede (App.svelte) now "a word or character one of them never learned falls back to smaller pieces, down to single bytes": cl100k cuts Спасибо into whole Cyrillic pieces С|п|ас|и|б|о, only 約 and 🙏 fall to bytes (re-run 2026-12-09). MissingTokens caption: "A space before 🙏 joins the emoji’s chunk, and o200k has no token for the pair, so it breaks into bytes again" (o200k " 🙏" = 2 tokens, byte fragments; re-run). TRUE
  - 2026-12-09 pass-12 re-grade round · corrected · legend now "Hatched ◌ chips are byte fragments: tokens that hold only part of a character"; the old "of a character the tokenizer has no token for" was wrong for the default text, where o200k's four fragments belong to 🙏 and 購 (both one o200k token alone) and come from the chunks ␣🙏 and ␣購読を解約. Intro: "On the sample below cl100k needs almost twice as many tokens" (18 vs 10). MissingTokens caption: "... two byte fragments for 約 and three for 🙏. Put a space before 🙏 and the regex makes ␣🙏 one chunk; o200k has no token for that pair, so even it falls back to byte fragments." (cl100k 🙏 = 3, o200k ␣🙏 = 2; run 2026-12-09). TRUE
  - 2026-12-09 pass-12 re-grade 3 · reworded · TokenizerInternals: "spent its nearly 100,000 extra slots on whole tokens cl100k never formed, among them Cyrillic words, more CJK ... characters and common emoji". 199,998 o200k regular tokens − 100,256 cl100k regular tokens = 99,742 (C-050 counts minus specials). TRUE

## C-114 · Timeline, further reading and credits not previously in the ledger
- claim: (a) BPE was first described by Philip Gage in 1994, as a compression method; (b) Karpathy's "Let's build the GPT Tokenizer" was published 2024-02-20; (c) Willison's "Understanding GPT tokenizers" is dated 2023-06-08; (d) the page ships gpt-tokenizer 3.4.0 and llama3-tokenizer-js 1.2.0, both MIT; (e) the compass rose is Lordoftheloch's 2010 drawing in the style of Norden's 1607 maps, CC0; (f) Der Buchdrucker is from Amman's Ständebuch, 1568.
- locations:
  - src/lib/FrontierTimeline.svelte:14-18
  - src/lib/Credits.svelte:21-35
  - src/lib/data/credits.ts:32-53
- type: factual
- verdict: TRUE
- confidence: HIGH (a: MEDIUM, secondary source)
- volatility: stable
- source: https://en.wikipedia.org/wiki/Byte_pair_encoding ; https://www.youtube.com/watch?v=zduSFxRajkE ; https://simonwillison.net/2023/Jun/8/gpt-tokenizers/ ; node_modules ; https://commons.wikimedia.org/wiki/File:Compass_rose_1607.svg ; https://en.wikipedia.org/wiki/Jost_Amman
- quote: |
    "an algorithm, first described in 1994 by Philip Gage" ; "uploadDate":"2024-02-20T09:11:35-08:00" ; <title>Understanding GPT tokenizers ; jq .version → 3.4.0, 1.2.0 ; "A Compass Rose in the style of those found in the 1607 maps of Hampshire by John Norden" ; "1568. From Das Ständebuch, a famous series of woodcuts of the trades by Amman"
- history:
  - 2026-12-08 pass-11 · TRUE · first ledger entry (evidence gathered by the pass-11 facts review; entered here unchanged)
  - 2026-12-08 pass-11 wave 1 · (a) re-fetched: "first described in 1994 by Philip Gage, for encoding strings of text into smaller strings"; Wikipedia cites Gage, "A New Algorithm for Data Compression", which it spells "The C User Journal" (the card says "The C Users Journal", the journal's own title). (b) to (f) not re-fetched this pass.
  - 2026-12-09 pass-12 re-grade round · reworded · 1994 card "Philip Gage publishes byte-pair encoding to compress files: it swaps the most frequent pair of bytes for a byte the file never uses. Machine translation picks it up 22 years later." Wikipedia (Byte-pair encoding): "replaces the highest-frequency pair of bytes with a new byte that was not contained in the initial dataset"; cite now names the article, "A New Algorithm for Data Compression", The C Users Journal, February 1994 (primary text not reached). MOSTLY_TRUE pending a primary-source check

## C-115 · Licence quotes in credits.ts are verbatim, with skips marked
- claim: Each licenceQuote is word for word from its Commons file page; the Amman quote marks its one skipped sentence with "…".
- locations:
  - src/lib/data/credits.ts:40, 51, 107
  - src/lib/Credits.svelte:41-44
- type: attribution
- verdict: TRUE (three quotes dated 2026-12-08 re-fetched; the Berghaus and Lenox quotes, dated 2026-05-24, not re-fetched)
- confidence: HIGH
- volatility: stable
- source: https://commons.wikimedia.org/wiki/File:Compass_rose_1607.svg ; https://commons.wikimedia.org/wiki/File:Buchdrucker-1568.png ; https://commons.wikimedia.org/wiki/File:Carta_Marina_Blüsen.png (all fetched 2026-12-08 with ?action=render)
- quote: |
    Compass: "This file is made available under the Creative Commons CC0 1.0 Universal Public Domain Dedication . The person who associated a work with this deed has dedicated the work to the public domain by waiving all of their rights to the work worldwide under copyright law, including all related and neighboring rights, to the extent allowed by law."
    Amman: "This work is in the public domain in its country of origin and other countries and areas where the copyright term is the author's life plus 100 years or fewer . You must also include a United States public domain tag to indicate why this work is in the public domain in the United States. This file has been identified as being free of known restrictions und[er copyright law, including all related and neighboring rights.]"
    Carta Marina: "The author died in 1557, so this work is in the public domain in its country of origin and other countries and areas where the copyright term is the author's life plus 100 years or fewer . This work is in the public domain in the United States because it was published (or registered with the U.S. Copyright Office ) before January 1, 1931."
- history:
  - 2026-12-08 pass-11 · PARTLY_TRUE · facts.md F10 (compass quote cut short; Amman quote joined two sentences silently)
  - 2026-12-08 pass-11 wave 1 · TRUE · both fixed; the Carta Marina link now goes to a file page that carries the quoted text (closes C-077). The page uses a straight apostrophe where credits.ts has a curly one.
  - 2026-12-22 pass 13 regrade · reworded · a7ecaeb ships every upstream licence in full and 42be8a0 revised credits.ts; the Carta Marina quote no longer includes "The author died in 1557" (see C-077)

## C-116 · All three providers sell a Batch API at half the standard rate
- claim: OpenAI, Anthropic and Google each offer an asynchronous Batch API at a 50% discount.
- locations:
  - src/lib/CostCalculator.svelte:193-194
- type: factual
- verdict: TRUE
- confidence: HIGH (Anthropic, raw page) / MEDIUM (OpenAI, Google: WebFetch summarizer)
- volatility: volatile
- source: https://developers.openai.com/api/docs/guides/batch ; https://platform.claude.com/docs/en/about-claude/pricing ; https://aistudio.google.com/docs/pricing (fetched 2026-12-08)
- quote: |
    OpenAI: "50% cost discount compared to synchronous APIs" ; "Each batch completes within 24 hours (and often more quickly)"
    Anthropic: "The Batch API allows asynchronous processing of large volumes of requests with a 50 percent discount on both input and output tokens." (table: Fable 5.2 batch $4 / $20, Haiku 5.5 $0.05 / $0.25)
    Google: "Batch API (50% cost reduction)"
- history:
  - 2026-12-08 pass-11 wave 1 · TRUE · new claim in 3947820; fetched live, not from the lane's downloaded copies. OpenAI's pricing page itself carries a Batch table but no "50%" sentence; the sentence is in the Batch guide. (OpenAI also lists a separate 30%-off background tier, which the prose does not mention and need not.)
  - 2026-12-08 pass-12 · reworded · CostCalculator.svelte takeaway now "All three providers halve the rate in a Batch API, for requests that can wait."; same claim
  - 2026-12-22 pass 13 · §10 rule 3 is a new location; not re-fetched

## C-117 · §8 table arithmetic: 17 rows, 80x input spread, output 3 to 8 times input, cache reads at most 10% on current rows
- claim: PRICE_SNAPSHOT has 19 rows. The dearest input rate ($8, GPT-6.3 Astra and Fable 5.2) is 80 times the cheapest ($0.10, GPT-6 Luna and Haiku 5.5). Output/input ratios run from 4.0 (GPT-4o) to 8.33 (Gemini 3.5 Flash-Lite). Cached-read/input is 0.02 to 0.10 on every row except the legacy GPT-4o (0.5).
- locations:
  - src/lib/data/pricing.ts:79-112, 142-149
  - src/App.svelte:190
  - src/lib/FieldGuide.svelte:25, 35
  - src/lib/CostCalculator.svelte:54-57, 190
  - src/lib/CachingSimulator.svelte lede (FRACTION map) ; src/lib/PriceSpread.svelte caption
- type: computed
- verdict: TRUE
- confidence: HIGH
- volatility: volatile (follows the table; with the live LiteLLM overlay the on-screen ratio is recomputed)
- source: computed locally from src/lib/data/pricing.ts at d8b7a89
- quote: |
    rows 17 spread 80 ratios gpt-6.2-astra:5.00 gpt-6.2-sol:5.00 gpt-6-luna:5.00 gpt-5.5:6.00 gpt-5.4-mini:6.00 gpt-4o:4.00 gpt-3.5-turbo:3.00 claude-fable-5-2:5.00 claude-opus-5-5:5.00 claude-sonnet-5-5:5.00 claude-haiku-5-5:5.00 claude-sonnet-4-6:5.00 gemini-4-carbon:5.00 gemini-4-neon:5.00 gemini-4-hydrogen:5.00 gemini-3.8-flash:5.00 gemini-3.5-flash-lite:8.33
    cache gpt-6.2-astra:0.050 gpt-6.2-sol:0.050 gpt-6-luna:0.100 gpt-5.5:0.100 gpt-5.4-mini:0.100 gpt-4o:0.500(legacy) gpt-3.5-turbo:none(legacy) claude-fable-5-2:0.025 claude-opus-5-5:0.050 claude-sonnet-5-5:0.050 claude-haiku-5-5:0.100 claude-sonnet-4-6:0.100(legacy) gemini-4-carbon:0.050 gemini-4-neon:0.050 gemini-4-hydrogen:0.050 gemini-3.8-flash:0.100 gemini-3.5-flash-lite:0.100
- history:
  - 2026-12-08 pass-11 wave 1 · TRUE · "3 to 8 times" is Math.round of 3.00 and 8.33, so Flash-Lite sits slightly above the stated top. "every current model in the table" holds only with the legacy rows excluded; the same paragraph block says GPT-4o reads at half price. The output spread is also 80x ($40 / $0.50).
  - 2026-12-08 pass-11 wave 1 addendum · checked row by row for the re-grade: all five Google rows are 0.05 or 0.10 (3.8 Flash stays 0.10 after 2027-01-01), so "every current model" (CachingSimulator.svelte:22) is TRUE and FieldGuide.svelte:35 ("current OpenAI and Anthropic models") is narrower than the data; consistent wording in facts-delta A2
  - 2026-12-08 pass-11 wave 3 · recomputed on 669025b: rows 17, spread 80. CostCalculator.svelte:218-225 now prints one decimal ("3 to 8.3 times"; "3,000 to 8,300 tokens of prompt" = round(ratio × 10) × 100 for 3.00 and 8.33), which contains every row. FieldGuide.svelte:35 now says "every current model in §8", matching CachingSimulator.svelte:28 ("the legacy GPT-4o row pays half")
  - 2026-12-08 pass-12 · REMOVED from the page · CostCalculator.svelte takeaway no longer states the output-to-input multiple ("3 to 8.3 times", 3,000 to 8,300 tokens) and CachingSimulator.svelte lede no longer says "10% of the input price or less on every current model (the legacy GPT-4o row pays half)"; per-model read percentages are in CostReference (tested against PRICE_SNAPSHOT). Rows 17 / spread 80 unchanged
  - 2026-12-08 pass-12 round 2 · reworded · PriceSpread.svelte caption "output costs 3 to 8 times as much as input on every model" is computed (ratioLow to ratioHigh) and puts the output/input multiple back on the page (earlier retired from CostCalculator); numbers per this entry: GPT-3.5 Turbo 3.00, Gemini 3.5 Flash-Lite 8.33 (shown 8.3 if one decimal); the 80x spread stays in the lede. CachingSimulator lede now "a tenth of the input price or less on every current model, and at half of it on the older GPT-4o" (FRACTION map; matches the pass-11 check that every current row is 0.10 or lower and GPT-4o 0.5)
  - 2026-12-22 pass 13 · superseded in part: 17 rows (GPT-3.5 Turbo gone); output is now 4 to 8 times input, computed from the rows by outputRange() for the §8 figure and §10 rule 2 (FieldGuide.test.ts, PriceSpread.test.ts) · TRUE
  - 2026-12-22 pass 13 regrade · TRUE · rows are now 19 after e6bf431 added GPT-6.1 Terra and Gemini Helium; spread still 80x; output/input runs from 4.0 (GPT-4o) to 8.33 (Gemini 3.5 Flash-Lite) on the current rows; §8 caption and §10 rule say "about 4 to 8 times" (computed from PRICE_SNAPSHOT; asserted by FieldGuide.test.ts)

## C-118 · Anthropic caching and tool-use overhead, December 2026 (supersedes C-085, C-088 and the Anthropic half of C-076)
- claim: Default cache 5 minutes, refreshed on use; 5-minute write 1.25x input, 1-hour write 2x; reads 0.1x, except 0.05x on Opus 5.5 and Sonnet 5.5 and 0.025x on Fable 5.2 (and 5.1); minimum prefix 512 tokens on Fable 5.2, Opus 5.5, Sonnet 5.5 and Haiku 5.5, 1,024 on Sonnet 4.6. Tool-use system prompt: 286 tokens (auto/none) on Opus 5.5, Sonnet 5.5 and Haiku 5.5; Haiku 5.5 406 (any/tool); Sonnet 4.6 497/589; no figure for Fable 5.2. count_tokens is free, rate-limited, an estimate, and accepts system prompts, tools, images and PDFs. Claude 4.7 and later produce approximately 30% more tokens than earlier models.
- locations:
  - src/lib/CachingSimulator.svelte:41
  - src/lib/RequestLedger.svelte:43-46, 90, 94
  - src/lib/FieldGuide.svelte:35, 50
  - src/lib/cost.ts:33-34
- type: factual
- verdict: TRUE
- confidence: HIGH (raw markdown of the three pages, grepped)
- volatility: volatile
- source: https://platform.claude.com/docs/en/build-with-claude/prompt-caching ; https://platform.claude.com/docs/en/about-claude/pricing ; https://platform.claude.com/docs/en/build-with-claude/token-counting (fetched 2026-12-08)
- quote: |
    "By default, the cache has a 5-minute lifetime. The cache is refreshed for no additional cost each time the cached content is used."
    "| 5-minute cache write | 1.25x base input price |" ; "| 1-hour cache write | 2x base input price |" ; "| Claude Fable 5.2 and Claude Mythos 5.2 | 0.025x | $0.20 USD |" ; "| Claude Opus 5.5 | 0.05x |" ; "| Claude Sonnet 5.5 | 0.05x |" ; "| All other models | 0.1x |"
    "512 tokens for Claude Fable 5.2, Claude Mythos 5.2, Claude Fable 5.1, Claude Mythos 5.1, Claude Opus 5.5, Claude Opus 5, Claude Sonnet 5.5, Claude Fable 5, Claude Mythos 5, and Claude Haiku 5.5" ; "1,024 tokens for Claude Opus 4.8, Claude Sonnet 5, Claude Sonnet 4.6, Claude Opus 4.1, Claude Opus 4, and Claude Sonnet 4"
    "| Claude Opus 5.5 | 286 tokens |  |" ; "| Claude Sonnet 5.5 | 286 tokens |  |" ; "| Claude Haiku 5.5 | 286 tokens | 406 tokens |" ; "| Claude Sonnet 4.6 | 497 tokens | 589 tokens |"
    "Token counting is **free to use** but subject to requests per minute rate limits based on your usage tier." ; "The token count is an **estimate**." ; "including support for system prompts, tools, images" ; "Token counting supports base64-encoded PDFs"
    "Claude 4.7 and later models and Claude Mythos Preview use a newer tokenizer ... This tokenizer produces approximately 30% more tokens for the same text."
- history:
  - 2026-12-08 pass-11 wave 1 · TRUE · Fable 5.1 replaced by Fable 5.2 in prose and data; every figure re-read from the live pages
  - 2026-12-08 pass-11 wave 3 · Anthropic caching and counting facts moved into CostReference.svelte:26-30, 66-71; tool-use overhead stays at RequestLedger.svelte:98. Unchanged figures
  - 2026-12-08 pass-11 prose round 4 (regrade-3) · TRUE · regrade-3 P3-18: RequestLedger.svelte:98 now names the gaps: no tool-use prompt figure is published for Fable 5.2, or for Opus and Sonnet 5.5 with any/tool (the table rows quoted above have no such entries); the row shows zero there
  - 2026-12-08 pass-11 prose round 5 (regrade-4) · TRUE · regrade-4 P3-15: RequestLedger now gives every published figure: auto/none 286 (Opus 5.5, Sonnet 5.5, Haiku 5.5) and 497 (Sonnet 4.6); any/tool 406 (Haiku 5.5) and 589 (Sonnet 4.6); none for Fable 5.2, or for Opus and Sonnet 5.5 with any/tool. All from the table rows quoted above
  - 2026-12-08 pass-12 · reworded · RequestLedger.svelte prose no longer lists 286/497/406/589: "Providers add a few tokens per message for role markers and, when tools are present, a few hundred for their own tool-use prompt (the row title has the exact figure)"; the figures stay in the TOOL_PROMPT table and the "Provider tool-use system prompt" row, shown as "497 tokens with tool choice auto or none; 589 with any or tool" (RequestLedger.test.ts checks Sonnet 4.6). Gap wording: see C-160. CostReference: "Our Claude rows do not add this 30%: it compares Claude with earlier Claude, not with o200k"; Gemini 4 implicit-caching note and cache lifetimes moved into a closed <details>

## C-119 · OpenAI usage path and Google token counting (re-check of C-066, C-090, C-091)
- claim: OpenAI reports cached reads at usage.input_tokens_details.cached_tokens. The Gemini API has a count_tokens call. google-genai's local tokenizer table has no key for Gemini 4, 3.8 Flash or 3.5 Flash-Lite.
- locations:
  - src/lib/RequestLedger.svelte:93, 95-96
  - src/lib/CostCalculator.svelte:62
- type: factual
- verdict: TRUE
- confidence: HIGH (python-genai source) / MEDIUM (docs via WebFetch)
- volatility: volatile
- source: https://developers.openai.com/api/docs/guides/prompt-caching ; https://aistudio.google.com/docs/tokens ; https://raw.githubusercontent.com/googleapis/python-genai/main/google/genai/_local_tokenizer_loader.py (fetched 2026-12-08)
- quote: |
    "`usage.input_tokens_details.cached_tokens`" ; "`cached_tokens` counts billed reads and excludes tokens charged as writes"
    "Call `count_tokens` with the input of the request."
    keys: "gemini-2.5-pro", "gemini-2.5-flash", "gemini-2.5-flash-lite", "gemini-2.0-flash", "gemini-2.0-flash-lite", "gemini-3-pro-preview", "gemini-3-flash-preview", "gemini-3.5-flash", "gemini-3.1-flash-lite", "gemini-3.1-pro-preview" ; none contains "gemini-4" or "gemini-3.8" ; "gemini-3.5-flash-lite" absent
- history:
  - 2026-12-08 pass-11 wave 1 · TRUE · the three Google links moved from ai.google.dev to aistudio.google.com/docs/{caching,pricing,tokens}; all return 200 and carry the cited content
  - 2026-12-08 pass-11 wave 3 · now at CostReference.svelte:23, 33-34

## C-120 · §6 prose against the shipped cloud metadata: centroid ranks and SolidGoldMagikarp's neighbours
- claim: In public/cloud/cloud.meta.json (GPT-2 small, 50,257 tokens, 768 dimensions): ␣externalToEVA is the closest token to the centroid; ␣RandomRedditor ranks 51st; 28.6%, 35.5%, 41.7% and 49.9% of tokens are closer than ␣SolidGoldMagikarp, ␣petertodd, ␣TheNitromeFan and ␣davidjl; rawdownloadcloneembedreportprint is at the 99.91st percentile. ␣SolidGoldMagikarp's ten nearest neighbours in 768-d include ␣RandomRedditorWithNo (36174) and ␣davidjl (23282). Layout: PCA to 50 dimensions, then UMAP (cosine).
- locations:
  - src/App.svelte:142-147
  - src/lib/EmbeddingCloud.svelte:238-252, 260-263, 269-274
- type: computed
- verdict: TRUE
- confidence: HIGH that the prose matches the shipped metadata; the metadata itself was not recomputed from GPT-2 weights this pass (public/cloud is unchanged since C-100)
- volatility: stable
- source: public/cloud/cloud.meta.json ; gpt-tokenizer r50k decode
- quote: |
    {'id': 30212, 'token': ' externalToEVA', 'centroid_percentile': 0.0}
    {'id': 36173, 'token': ' RandomRedditor', 'centroid_percentile': 0.0009948862844976819}  → round(0.000995 × 50257) + 1 = 51
    {'id': 43453, 'token': ' SolidGoldMagikarp', 'centroid_percentile': 0.28565175000497445, 'neighbors_768d': [36174, 32437, 46600, 183, 178, 23282, 202, 30905, 189, 208]}
    {'id': 37444, ' petertodd', 0.35497542630877293} ; {'id': 42090, ' TheNitromeFan', 0.41711602363849815} ; {'id': 23282, ' davidjl', 0.4988757784985176} ; {'id': 30906, 'rawdownloadcloneembedreportprint', 0.999124500069642}
    SGM nbrs " RandomRedditorWithNo" " Smartstocks" " Adinida" "�" "�" " davidjl" "\u000e" "rawdownload" "\u0001" "\u0014"
    'umap': {'n_neighbors': 15, 'min_dist': 0.1, 'metric': 'cosine', 'random_state': 42, 'pca_predims': 50}
- history:
  - 2026-12-08 pass-11 wave 1 · TRUE · "between 29% and 50%" rounds 28.57% and 49.89%; "two of the seven" (App.svelte) and "find two ... and miss four" (2 + 4 + rawdownload = 7) agree. Two more of the ten neighbours, ␣Smartstocks and ␣Adinida, are also r/counting handles (C-112), so "include two other r/counting usernames" understates rather than overstates.
  - 2026-12-08 pass-11 prose round 6 (regrade-5, facts r3) · TRUE · regrade-5 P3-6 / facts r3 #5: "between 29% and 50%" now "from 28.6% to 49.9%" (the readouts: ranks 14,357 and 25,073 of 50,257). "Of the five it misses, four have failures documented" now "It misses the other five, each with a failure recorded on the cards above": the rawdownloadcloneembedreportprint card also has a failure entry (glitchTokens.ts:87, "repeated it back with a predictable truncation")
  - 2026-12-08 pass-11 prose round 7 (regrade-6, final fixes) · TRUE, corrected · regrade-6 P2-3 / final fixes #1: the four percentages now given one by one (28.6, 35.5, 41.7, 49.9; cloud.meta.json centroid_percentile re-read) and rawdownloadcloneembedreportprint "farther out than 99.9% of all tokens" (was "of them"). "each with a failure recorded on the cards above" overstated the rawdownload card, which records only an echo ("GPT-3 mostly repeated it back with a predictable truncation", glitchTokens.ts:87); now "four with a failure recorded on the cards above, and rawdownloadcloneembedreportprint, whose card records only a truncated echo"
  - 2026-12-08 pass-12 round 2 · moved · the centroid ranks are no longer stated per specimen in the prose or cartouche; the finding is carried by the CentroidChart caption and the cloud-result paragraph
  - 2026-12-22 pass 13 regrade · reworded · §6: "SolidGoldMagikarp’s neighbors are mostly other usernames, control characters and byte fragments" ("a different crowd" cut); the specimen reading says "at a middling distance from the centroid" instead of "mid-cloud"; lede says "Of the seven specimens collected below, only two lie near that center in GPT-2 small" (not recomputed)

## C-121 · NFC is "what many keyboards produce"; UDHR translation count
- claim: NFC is the precomposed normalization form that many, but not all, keyboards produce. The UDHR is one of the most widely translated texts.
- locations:
  - src/lib/MultilingualTax.svelte:159-161, 78-79
- type: factual
- verdict: TRUE
- confidence: HIGH (NFC) / MEDIUM (UDHR: search-result level; the OHCHR page returned 403)
- volatility: stable
- source: https://www.w3.org/International/questions/qa-html-css-normalization ; https://www.un.org/observances/human-rights-day/know-your-rights (via search, 2026-12-08)
- quote: |
    "NFC is, however, a good recommendation because this is what many (but not all) keyboards tend to produce." ; "Most keyboards for European languages output text in NFC already"
    UN (search summary, not a page fetch): the UDHR "is available in more than 500 languages" and "is the most translated document in the world"
- history:
  - 2026-12-08 pass-11 wave 1 · TRUE · the prose hedge "many keyboards" matches W3C's wording. W3C's own "(but not all)" is why the hedge should stay.
  - 2026-12-08 pass-12 · REMOVED from the page · the "NFC is what many keyboards produce" phrase no longer appears (NFC paragraph rewritten, see C-102)

## C-122 · Chinese (Simplified) passage now has fullwidth commas, as the source does
- claim: The Unicode UDHR project's cmn_hans Article 1 uses U+FF0C fullwidth commas; the shipped passage matches it and is 35 o200k tokens (1.06x English). The passage retrieved on 2026-05-21 had ASCII commas and was 37 tokens.
- locations:
  - src/lib/data/udhr.json:275
- type: computed
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: https://raw.githubusercontent.com/unicode-org/udhr/main/data/udhr/udhr_cmn_hans.xml (fetched 2026-12-08) ; computed locally
- quote: |
    cmn_hans upstream tokens 35 isNFC true | upstream.NFC==shipped true | upstream==old shipped false | old tokens 37 shipped 35
    upstream: 人人生而自由，在尊严和权利上一律平等。他们赋有理性和良心，并应以兄弟关系的精神相对待。
    zh old U+002C new U+FF0C
- history:
  - 2026-12-08 pass-11 wave 1 · TRUE · the change comes from re-running genUdhr.ts against today's upstream, not from NFC (NFC leaves both comma forms alone). Passages changed since 083ee73: Vietnamese, Chinese (Simplified), Bengali (NFC only, 56 tokens before and after), Thai.

## C-123 · §9 timeline wording after the rewrite
- claim: (a) Machine translation picked BPE up "two decades" after Gage (1994 → Sennrich et al., arXiv 2015, ACL 2016); (b) o200k is "about twice the size of cl100k"; (c) MEGABYTE is a multiscale transformer that reads bytes in patches, models sequences of over a million bytes and performs competitively with subword models; (d) BLT sizes patches by entropy, matches Llama 3 at equal training compute and uses up to 50% fewer inference FLOPs; (e) H-Net learns where to split bytes as part of end-to-end training, with the largest gains on Chinese, code and DNA; (f) Bolmo converts existing subword models into fully open byte-level models that approach the originals; (g) the timeline has nine milestones, 1994 to 2025.
- locations:
  - src/lib/FrontierTimeline.svelte:16, 51, 58, 65, 72, 94
- type: attribution
- verdict: TRUE
- confidence: HIGH (b, g computed; c, e abstract quotes) / MEDIUM (d "Llama 3" and "50%" are in the paper body per C-046, not the abstract; f "little extra training" rests on a WebFetch paraphrase)
- volatility: stable
- source: arxiv.org/abs/2305.07185 ; arxiv.org/abs/2412.09871 ; arxiv.org/abs/2507.07955 ; arxiv.org/abs/2512.15586 (abs pages fetched 2026-12-08) ; src/lib constants
- quote: |
    (b) 200,019 / 100,277 = 1.99
    (c) "Megabyte segments sequences into patches and uses a local submodel within patches and a global model between patches." ; "enables end-to-end differentiable modeling of sequences of over one million bytes." ; "Megabyte allows byte-level models to perform competitively with subword models on long context language modeling."
    (d) "Patches are segmented based on the entropy of the next byte." ; body, from C-046: "Overall, BLT matches training flop-controlled performance of Llama 3 while using up to 50% fewer flops at inference (§5)."
    (e) "automatically learns content- and context- dependent segmentation strategies learned jointly with the rest of the model." ; "increased in languages and modalities with weaker tokenization heuristics, such as Chinese and code, or DNA sequences"
    (f) "a family of fully open byte-level LLMs" ; "approach the capabilities of subword-based systems." ; no single supporting sentence retrieved for "little extra training"; closest (as returned by the fetch): "Using a two-stage conversion procedure, we transform existing subword-based models into byte-level models" "with minimal additional training"
    (g) nine `year:` entries: 1994, 2016, 2018, 2019, 2021, 2023, 2024, 2025, 2025
- history:
  - 2026-12-08 pass-11 wave 1 · TRUE · re-check of C-045, C-046, C-047, C-075 after rewording. Bolmo authors as listed on arXiv: Minixhofer, Murray, Limisiewicz, Korhonen, Zettlemoyer, Smith, Ponti, Soldaini, Hofmann (v1 2025-12-17).
  - 2026-12-08 pass-12 · reworded · (d) BLT sentence on the 2024 card now "It needs up to 50% less computation (FLOPs) at inference than a tokenized model of similar quality" (see C-046); (c)/(e) unchanged; the 2018 card changed (see C-048)
  - 2026-12-09 pass-12 editor round · reworded · timeline intro "Nine milestones, from BPE as a compression trick in 1994 to byte-level models that learn their own chunks in 2025." Still 9 cards (2018 cut, 2024 split into o200k and BLT); each tab now shows a short name under its year (BPE, Sennrich, GPT-2, ByT5, Megabyte, o200k, BLT, H-Net, Bolmo; HAT added later; "Megabyte" as the abstract spells it, so the label fits a 10-column track) so the two 2024 and two 2025 tabs differ. 1994 card drops "Machine translation picks it up two decades later" (the next card says so). TRUE
  - 2026-12-09 pass-12 re-grade round · reworded · intro "Ten milestones, 1994 to 2026." (HAT added, C-165). Titles "ByT5 and CANINE: no tokenizer", "o200k: a bigger vocabulary", "BLT: patches sized by predictability". 2019 card "GPT-2 starts BPE from bytes instead of characters (§2), the recipe cl100k, o200k and Llama 3 still follow." TRUE

## C-124 · "Research models have read raw bytes with no tokenizer since 2021"
- claim: Byte-reading research models with no tokenizer date from 2021.
- locations:
  - src/App.svelte:204-205
  - src/lib/FrontierTimeline.svelte:94-95 ("tokenizer-free models begin in 2021")
- type: temporal
- verdict: FALSE as an absolute statement (true only of the timeline's own entries)
- confidence: HIGH
- volatility: stable
- source: https://arxiv.org/abs/1512.00103 ; https://arxiv.org/abs/1908.10322 (fetched 2026-12-08)
- quote: |
    Gillick, Brunk, Vinyals, Subramanya, "Multilingual Language Processing From Bytes", submitted 1 December 2015: "reads text as bytes and outputs span annotations."
    Choe, Al-Rfou, Guo, Lee, Constant, "Bridging the Gap for Tokenizer-Free Language Models", submitted 27 August 2019: tokenizer-free models "with sufficient capacity can achieve competitive performance on a large scale dataset."
- history:
  - 2026-12-08 pass-11 wave 1 · FALSE · new sentence in the §9 lede; facts-delta P2-1 gives the replacement
  - 2026-12-08 pass-11 wave 3 · fixed · App.svelte:221-223 now "since 2015 (Gillick et al., arXiv:1512.00103)"; FrontierTimeline.svelte:97-98 now "the tokenizer-free entries begin in 2021". Both TRUE against the quotes above
  - 2026-12-09 pass-12 editor round · see C-134 (lede link) · TRUE

## C-125 · "The architectures that avoid paying for every byte date only from 2024 and 2025"
- claim: Architectures that group bytes before their expensive layers first appear in 2024 (BLT) and 2025 (H-Net).
- locations:
  - src/lib/ByteVsSubword.svelte:68-70
- type: temporal
- verdict: MOSTLY_FALSE (contradicted by the page's own 2023 card)
- confidence: HIGH
- volatility: stable
- source: https://arxiv.org/abs/2305.07185 ; src/lib/FrontierTimeline.svelte:51
- quote: |
    MEGABYTE (submitted 12 May 2023): "Megabyte segments sequences into patches and uses a local submodel within patches and a global model between patches."
    FrontierTimeline.svelte:51: "A multiscale transformer that reads bytes in patches handles sequences of over a million bytes and performs competitively with subword models."
- history:
  - 2026-12-08 pass-11 wave 1 · MOSTLY_FALSE · facts-delta P2-2
  - 2026-12-08 pass-11 wave 1 addendum · raised independently by the voice re-grade; resolution and wording in facts-delta A1
  - 2026-12-08 pass-11 wave 3 · fixed · ByteVsSubword.svelte:88-90 names "MEGABYTE, BLT and H-Net (2023 to 2025 in the timeline)" and :94-95 says the architectures "are only a few years old". TRUE; agrees with the 2023 card
  - 2026-12-08 pass-12 · REMOVED from the page · the "MEGABYTE, BLT and H-Net (2023 to 2025 in the timeline) group bytes into patches" sentence is cut from ByteVsSubword.svelte (timeline cards state it); "only a few years old" unchanged; the three counts are now bars, computed live, no new numbers
  - 2026-12-08 pass-12 round 2 · reworded · ByteVsSubword.svelte:109-111 now "...the byte-level architectures that avoid that cost, the last cards of the timeline above, are only a few years old"
  - 2026-12-08 pass-12 round 3 (final editor) · reworded · ByteVsSubword caption "Characters, o200k tokens and UTF-8 bytes for this text, to scale; a byte-level model reads the longest bar." Note: byte-level architectures "the timeline's last cards, are only a few years old"; switching means recounting bills, context windows, prompt caches
  - 2026-12-09 pass-12 follow-up · reworded · bvs-note now "Byte-level architectures that avoid paying for every byte, the timeline’s last cards, are only a few years old." "That cost" pointed at the multiplier line, which is hidden when the input is empty or the tokenizer fails; the note now stands alone. Fact unchanged
  - 2026-12-09 pass-12 editor round · reworded · note now "The byte-level designs on the timeline that avoid this cost date only from 2023. For a provider, switching would also mean recounting everything priced and limited in tokens". Cards: MEGABYTE 2023, BLT 2024, H-Net 2025, Bolmo 2025. TRUE
  - 2026-12-09 pass-12 re-grade round · corrected · "date only from 2023" for designs that avoid the cost was false against the 2021 card: CANINE "combines downsampling, which reduces the input sequence length" (arXiv:2103.06874). Now "Byte models that shrink this cost by reading bytes in patches date only from 2023 (the timeline above). For a provider, switching would also mean re-pricing whatever is now counted in tokens: bills, context windows, prompt caches." TRUE
  - 2026-12-09 pass-12 re-grade 3 · FACT fix · "date only from 2023" / any first-year claim removed: Charformer (arXiv:2106.12672, v1 23 Jun 2021) "operates on the byte level" and is "improving the speed of both vanilla byte-level and subword-level Transformers by 28%-100%", and CANINE (2021) downsamples characters. Note now "The patch-based byte models on the timeline above shrink this cost by reading bytes in groups." No date claimed; MEGABYTE/BLT/H-Net not named (test keeps them out of the widget). TRUE

## C-126 · Regex playground: the contraction rule on a straight apostrophe
- claim: With a straight apostrophe (isn't), "the contraction rule splits off 't".
- locations:
  - src/lib/RegexPlayground.svelte:52-54
- type: computed
- verdict: PARTLY_TRUE (true for the GPT-2 and cl100k rows; in the o200k row isn't stays one chunk)
- confidence: HIGH
- volatility: stable
- source: computed locally (node_modules/gpt-tokenizer/cjs/encodingParams/constants.js)
- quote: |
    R50K_TOKEN_SPLIT_REGEX ["isn","'t"," that"]
    CL100K_TOKEN_SPLIT_REGEX ["isn","'t"," that"]
    O200K_TOKEN_SPLIT_REGEX ["isn't"," that"]
    O200K pattern: [\p{Lu}\p{Lt}\p{Lm}\p{Lo}\p{M}]*[\p{Ll}\p{Lm}\p{Lo}\p{M}]+(?:'(?:[sS]|[dD]|[mM]|[tT]|[lL][lL]|[vV][eE]|[rR][eE]))?
- history:
  - 2026-12-08 pass-11 wave 1 · PARTLY_TRUE · the sentence predates the rewrite (083ee73 had "try a straight apostrophe ... to see the contraction rule split off 't") but was reworded into a flat statement; facts-delta P2-3. The other playground claims hold: GPT-2 keeps " 1234567" whole, cl100k and o200k cut 123|456|7, o200k cuts " Lot|Of|Money".
  - 2026-12-08 pass-11 wave 3 · fixed · RegexPlayground.svelte:53-55 "GPT-2 and cl100k split off 't, while o200k keeps the contraction in one chunk". TRUE against the three patterns (output above)
  - 2026-12-08 pass-12 · REMOVED from the page · RegexPlayground.svelte note cut to three sentences (digit cap, LotOfMoney, chunk count is a floor); the curly vs straight apostrophe contraction detail and the leading-space-before-number trivia are gone (still true; chunks asserted in RegexPlayground.test.ts)
  - 2026-12-09 pass-12 re-grade 3 · reworded · RegexPlayground default text is now "The price is 1234567, isn't that a LotOfMoney?" with a straight apostrophe (double-quoted JS string); the note's last sentence is "Every chunk becomes at least one token, so each row’s chunk count is a floor on that tokenizer’s token count" (test renamed to guard the floor claim). No contraction claim on the page

## C-127 · §2 price readout: $45 to send the default a million times to GPT-5.5
- claim: The default "café 🍓 𠜎" is 9 o200k tokens; at GPT-5.5's $5 per 1M input tokens, a million sends cost 9 × $5 = $45. o200k is GPT-5.5's published tokenizer, so the count is exact.
- locations:
  - src/lib/WhatIsAToken.svelte:28-36, 63
- type: computed
- verdict: TRUE
- confidence: HIGH
- volatility: volatile (reads MODEL_PRICES; follows the GPT-5.5 row)
- source: computed locally ; C-107 (price) ; C-111 (tokenizer)
- quote: |
    default chars 8 utf16 10 bytes 15 ; o200k 9 ; "gpt-5.5 (<272K) | $5.00 | $0.50 | - | $30.00" ; 9 × 5 = 45
- history:
  - 2026-12-08 pass-11 wave 1 · TRUE · new readout. It uses the baked table, not the live overlay, so it cannot disagree with the snapshot.

## C-128 · Recomputed widget prose: BPE toy and StructuredTax (re-check of C-093)
- claim: (a) The Sonnet 18 toy starts at 351 tokens over 39 single characters; after 57 merges the vocabulary has 96 pieces and the sonnet is 186 tokens, 53% of its starting length; the first merge is "e␣". (b) The default payload is 34 o200k tokens pretty-printed, 20 compact (41% fewer) and 36 indented with tabs; four spaces are one o200k token and each indent's last space merges with the following quote.
- locations:
  - src/lib/BpeAnimation.svelte:79-93
  - src/lib/StructuredTax.svelte:87-91
  - src/lib/FieldGuide.svelte:30
- type: computed
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: computed locally (src/lib/bpeTrain.ts applyMerges on src/lib/data/bpe-merges.json; gpt-tokenizer o200k)
- quote: |
    bpe start 351 end 186 init 39 steps 57 endVocab 96 share 53 [{"step":1,"a":"e","b":" ","merged":"e ","id":39,"count":11,...
    struct 34 20 ... saving 0.4117647058823529 ; tabs 36 ; 4sp 1
    "{\n"|"   "|" \""|"order"|"\":"|" {\n"|"       "|" \""|"id"|"\":"|" "|"123"|"456"|"7"|",\n"|...
- history:
  - 2026-12-08 pass-11 wave 1 · TRUE · the BPE figures are interpolated from the data at render time, so they cannot drift. Tabs: one tab per indent level in place of four spaces.
  - 2026-12-08 pass-12 · reworded · struct-note now "from 34 tokens to 20, 41% fewer" (the word "o200k" dropped from the sentence); tabs 36 vs 34 kept; tests as in C-093
  - 2026-12-08 pass-12 · reworded · BpeAnimation.svelte:109-115 toy note now "This toy trains on characters and lets merges run across the whole text, so its first merge glues a space to the end of a word (e␣). The four tokenizers compared in §4 start from bytes (§2) and split the text into chunks before merging (§5), which keeps the space on the front of the next word (␣the)." Stopping and tie-breaking rules cut (still true of trainBpe)
  - 2026-12-08 pass-12 · TRUE · new fact checked 2026-12-08: bpe-merges.json steps[0] is "e" + " " -> "e " (count 11); " the" is a single token in cl100k (id 279) and o200k (id 290) via gpt-tokenizer run locally; "Shall I compare thee to the summer" splits "...| thee| to| the| summer" in both
  - 2026-12-08 pass-12 · new figure · BpeChart.svelte draws tokensRemaining (staircase) and count (bars, scale tick = max count 11) from bpe-merges.json; no numeric prose claim; bars never rise (BpeChart.test.ts), which "the early ones most" relies on
  - 2026-12-08 pass-12 round 2 · reworded · toy note split into two parts (the e␣ first-merge point and the ␣the point); content as in the pass-12 line above; the 11 / 2 / 35 saving figures now live in the BpeChart caption
  - 2026-12-08 pass-12 round 3 (final editor) · reworded · toy note drops the repeated "start from bytes (§2)"; keeps ␣the and the chunking point

## C-129 · Reasoning models "write out intermediate steps before they answer" and often spell the word out
- claim: Reasoning models produce working text before the answer, and often count letters by spelling the word out there.
- locations:
  - src/lib/SpellItOut.svelte:83-85
- type: causal
- verdict: PARTLY_TRUE (first half sourced; "often ... spell the word out" has no citation)
- confidence: MEDIUM
- volatility: stable
- source: https://developers.openai.com/api/docs/guides/reasoning (fetched 2026-12-08)
- quote: |
    "Reasoning models use internal reasoning tokens before producing a response." ; "The models use these reasoning tokens to "think,""
    no supporting sentence found for the spelling-out behaviour; it is common in published reasoning traces but the page cites none
- history:
  - 2026-12-08 pass-11 wave 1 · PARTLY_TRUE · facts-delta P3-1. "Larger models have likely absorbed more spelling" is hedged opinion and not scored.
  - 2026-12-08 pass-11 wave 3 · fixed · SpellItOut.svelte:99-102 now "they can do what the last line of the box does"; the unsourced "often" is gone
  - 2026-12-08 pass-12 · reworded · SpellItOut.svelte note now ends "Reasoning models write out intermediate steps before they answer, and there they can do what the last line of the box does: spell the word out and count the letters." (wave-3 wording trimmed); verdict stands (OpenAI reasoning guide; "can do" is a capability). REMOVED: "Today’s models usually get the count right anyway" (never shipped, unsupported), "Why they do is less settled" and the "Our guess is…" paragraph. Box last line "s t r a w b e r r y" guarded in SpellItOut.test.ts

## C-130 · README and page metadata
- claim: (a) The essay compares English with 39 other languages; (b) the only request to another site is the LiteLLM cost map fetched at §8; (c) the OG card shows the strawberry question as ten chips; (d) minbpe issue #11, "Steal token visualisation code", has been open since February 2024.
- locations:
  - README.md:5, 9, 15
  - index.html:19
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: (d) volatile ; others stable
- source: src/lib/data/udhr.json ; grep of src and index.html ; public/og-card.png ; GitHub API
- quote: |
    langs 40 ; the only absolute-URL fetch in src is livePricing.ts:22 'https://raw.githubusercontent.com/BerriAI/litellm/main/model_prices_and_context_window.json' (EmbeddingCloud fetches same-origin cloud/ files; index.html loads no external script, font or stylesheet)
    og-card.png chips: How | ␣many | ␣R | ’s | ␣are | ␣in | ␣the | ␣word | ␣strawberry | ?
    {"created_at":"2024-02-18T01:46:18Z","state":"open","title":"Steal token visualisation code"}
- history:
  - 2026-12-08 pass-11 wave 1 · TRUE · re-check of C-068 for (d). The published URL in README.md:3 and index.html:9 was not requested (it carries the owner's name; BRIEF rule).

## C-131 · §8 reference panel: every cell of both tables
- claim: The "How to count exactly" table (three providers × on your machine / through the API / note) and the "Prompt caching rules" table (four rows × minimum prefix / writing / reading / lifetime) in CostReference.svelte restate C-105 to C-108, C-110, C-111, C-118 and C-119 without change, and the read percentages equal cachedInputPerM / inputPerM in pricing.ts.
- locations:
  - src/lib/CostReference.svelte:19-36, 50-79
- type: factual
- verdict: TRUE
- confidence: HIGH (Anthropic cells, computed percentages) / MEDIUM (OpenAI and Google cells: WebFetch summarizer, fetched earlier the same day)
- volatility: volatile
- source: the provider pages quoted in C-106, C-108, C-110, C-118, C-119 (all fetched 2026-12-08) ; src/lib/data/pricing.ts at 669025b
- quote: |
    cache gpt-6.2-astra:0.050 gpt-6.2-sol:0.050 gpt-6-luna:0.100 gpt-5.5:0.100 gpt-5.4-mini:0.100 gpt-4o:0.500(legacy) claude-fable-5-2:0.025 claude-opus-5-5:0.050 claude-sonnet-5-5:0.050 claude-haiku-5-5:0.100 claude-sonnet-4-6:0.100(legacy) gemini-4-carbon:0.050 gemini-4-neon:0.050 gemini-4-hydrogen:0.050 gemini-3.8-flash:0.100 gemini-3.5-flash-lite:0.100
    OpenAI: "The minimum cacheable prompt length is 1,024 tokens for GPT-5.6 and later and varies by request settings for earlier models." ; "In the Responses API, you can choose a 12-hour minimum lifetime at a write rate of 2.5× ordinary input." ; "No additional cache-write charge." ; "Typically around 30 minutes, up to 24 hours."
    Anthropic: "By default, the cache has a 5-minute lifetime. The cache is refreshed for no additional cost each time the cached content is used." ; "512 tokens for Claude Fable 5.2, ... Claude Opus 5.5, ... Claude Sonnet 5.5, ... and Claude Haiku 5.5"
    Google: "The Interactions API and all Gemini 4 models support implicit caching only." ; "Requests need at least 4,096 input tokens on Gemini 4 and Gemini 3 models"
- history:
  - 2026-12-08 pass-11 wave 3 · TRUE · new panel in 5e2d45b..669025b; 24 cells (8 counting, 16 caching) read one by one against the rows named above. The nine source links are the ones checked in wave 1 (all 200). Not re-fetched in this round: the provider pages themselves (read between 14:30 and 15:00 the same day).
  - 2026-12-08 pass-12 · reworded · CostReference.svelte counting table is now a three-item list (same facts); caching table lists reading / writing / minimum prefix, lifetimes and the Gemini 4 implicit-caching note moved into a closed <details>; Google writing cell shortened to "Hourly storage fee on explicit caches, left out of our estimate" (dropped "listed for 3.8 Flash and 3.5 Flash-Lite"); cached_tokens sentence moved to the OpenAI counting item; source links kept
  - 2026-12-08 pass-12 round 2 · reworded · CostReference.svelte:48 Google Writing cell now "Implicit caching only on the Gemini 4 models; explicit caches on 3.8 Flash and 3.5 Flash-Lite add an hourly storage fee, left out of our estimate" (restores the model names dropped in round 1); cached_tokens note moved to the caching part

## C-132 · §8 lede: Amharic is "the most expensive language in §7"
- claim: Amharic needs 6.2 times as many GPT-4o tokens as English and is the most expensive of the 39 translations.
- locations:
  - src/App.svelte:203-204
- type: computed
- verdict: MOSTLY_TRUE (true on o200k, the tokenizer the sentence names; on the two other tokenizers §7 offers, Tamil is the most expensive)
- confidence: HIGH
- volatility: stable
- source: computed locally (gpt-tokenizer; udhr.json at 669025b)
- quote: |
    o200k: Khmer:116:3.515 Amharic:206:6.242 (highest)
    cl100k: Amharic:305:9.242 Khmer:309:9.364 Georgian:324:9.818 Tamil:330:10 (highest)
    gpt2: Amharic:309:9.364 ... Georgian:452:13.697 Khmer:549:16.636 Tamil:664:20.121 (highest)
- history:
  - 2026-12-08 pass-11 wave 3 · MOSTLY_TRUE · facts-delta round 2, P3 (scope the superlative to GPT-4o)

## C-133 · §7 lede: every translation costs more than English; 31 of 39 at 1.2 to 1.9 times, as the buttons show
- claim: On o200k, all 39 translations of UDHR Article 1 cost more tokens than the English (33); 31 of them show a ratio label from 1.2× to 1.9× on the language buttons (one decimal); Khmer 3.5, Amharic 6.2.
- locations:
  - src/App.svelte:184-188 (count interpolated from O200K_BAND in src/lib/taxStats.ts)
- type: computed
- verdict: TRUE
- confidence: HIGH
- volatility: stable (changes only if udhr.json or gpt-tokenizer changes; guarded by src/lib/taxBand.test.ts and taxStats.test.ts)
- source: computed locally (gpt-tokenizer o200k; udhr.json at 2c2f4f6); taxBand.test.ts counts the rendered button labels
- quote: |
    exact ratio in [1.2, 2): 29 ; displayed label (toFixed(1)) in [1.2, 1.9]: 31 (German and Spanish are 38/33 = 1.152, shown as 1.2×)
    lowest translation: Chinese 35 tokens vs English 33
- history:
  - 2026-12-08 pass-11 prose round 3 · TRUE · regrade-2 P1: prose said 29 where a reader counts 31 buttons; the number now comes from one constant tested against the rendered labels
  - 2026-12-08 pass-11 prose round 4 (regrade-3) · TRUE · regrade-3 P2-1/P3-14: §10 rule 6 said "1.2 to 2 times"; it now interpolates O200K_BAND ("most languages need 1.2 to 1.9 times as many o200k tokens as English, Khmer 3.5 times and Amharic 6.2"), guarded by FieldGuide.test.ts. The §7 lede is reworded ("needs more tokens", one sentence with Khmer and Amharic) with the same figures. FieldGuide.svelte:40, App.svelte:183-187
  - 2026-12-08 pass-12 round 2 · TRUE · MultilingualTax.svelte:350 "Newer tokenizers narrow the gap; none closes it." (replaces "...likely to last as long as the imbalance in their training text"); all 39 translations cost more than English on cl100k and o200k (min o200k ratio Chinese 1.06); pinned by MultilingualTax.test.ts "says no tokenizer closes the gap, and none does"
  - 2026-12-08 pass-12 round 3 (final editor) · reworded · §7 studies paragraph: "more tokens" (not "tokens per word"); "none of the three here closes it"; caption adds "No language is cheaper than English on any of the three." (lowest ratios 1.48/1.33/1.06, pinned in a test)
  - 2026-12-09 pass-12 editor round · reworded · lede "The same text ..." and "every one of the 39 translations of the passage below". Chart caption now ends "Newer tokenizers narrow the gap; none of the three closes it" (moved from after the citations, where it read as the studies' finding); allStats test: all 39 > 1 on gpt2, cl100k, o200k. TRUE
  - 2026-12-09 pass-12 re-grade round · reworded · lede "The same passage needs more tokens in some languages than in others, and every extra token is paid for in money and in context window. On GPT-4o’s tokenizer, all 39 translations of the passage below need more tokens than the English. Most (31) need 1.2 to 1.9 times as many; the costliest, Khmer and Amharic, need 3.5 and 6.2 times." Caption: "GPT-4o narrows the gap for every language; none of the three tokenizers closes it." ("Newer tokenizers narrow" was false for Armenian, 289 tokens on both GPT-2 and cl100k.) New guard in MultilingualTax.test.ts: o200k has fewer tokens than cl100k and GPT-2 for each of the 39. TRUE

## C-134 · §9: byte-level research models since at least 2015; pretrained tokenizer-free models from 2021; H-Net's widest gains
- claim: Gillick et al. (2015) read text as bytes with no tokenization; CANINE (characters) and ByT5 (bytes) are pretrained tokenizer-free models (2021), six years later; H-Net's lead over tokenized pipelines grows where tokenization heuristics are weaker: Chinese, code and DNA.
- locations:
  - src/App.svelte:222-225 (lede, "since at least 2015")
  - src/lib/FrontierTimeline.svelte:44-45 (2021 entry), :66 (2025 H-Net), :97-98 (intro "start with pretrained models in 2021")
- type: citation
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: arXiv abstracts fetched 2026-12-08 via export.arxiv.org: 1512.00103, 2103.06874, 2105.13626, 2507.07955
- quote: |
    1512.00103: "Byte-to-Span (BTS) that reads text as bytes" ; "they do not rely on any elements of the standard pipeline in Natural Language Processing (including tokenization)"
    2103.06874 title: "CANINE: Pre-training an Efficient Tokenization-Free Encoder for Language Representation" ; "operates directly on character sequences, without explicit tokenization or vocabulary"
    2105.13626 title: "ByT5: Towards a token-free future with pre-trained byte-to-byte models"
    2507.07955: "the H-Net's improvement over tokenized pipelines is further increased in languages and modalities with weaker tokenization heuristics, such as Chinese and code, or DNA sequences"
- history:
  - 2026-12-08 pass-11 prose round 3 · TRUE · regrade-2 P1: lede said 2015, timeline intro said tokenizer-free entries begin in 2021; now "since at least 2015" and the 2021 entry is "Pretrained tokenizer-free models", "Six years after Gillick et al."
  - 2026-12-08 pass-11 prose round 6 (regrade-5, facts r3) · fixed · facts r3 #4 / regrade-5 P3-14: the timeline hint "the tokenizer-free entries start in 2021 with the first pretrained models" is cut ("first" was unsupported: Al-Rfou 2018, Choe 2019); the hint is now only "Nine milestones from 1994 to 2025; select a year to read one." FrontierTimeline.svelte:97
  - 2026-12-09 pass-12 editor round · reworded · §9 lede cites "(Gillick et al.)" as a link to arXiv:1512.00103, without the ID in the text; the 2021 card no longer says "Six years after Gillick et al.". 2015 date unchanged. TRUE
  - 2026-12-09 pass-12 re-grade round · reworded · lede drops "The newest, such as H-Net, learn for themselves where to cut the bytes into chunks" (stated again on the card; Bolmo and HAT are newer). TRUE
  - 2026-12-22 pass 13 regrade · TRUE · §9 now also carries the H-Net result (C-047) and a conditional: "If providers move to such models, bills, context windows and prompt caches may no longer be counted in tokens." (a forecast, not a checkable fact)

## C-135 · §6 specimen cards: petertodd and RandomRedditor "What it did"
- claim: (a) Prompts about ␣petertodd in GPT-3 models read as if about "antagonist", "tyrant", "despot"; asked for a poem about ␣petertodd, text-davinci-003 often brought in the glitch token ␣Leilan, a goddess figure. (b) ␣RandomRedditor is on Rumbelow & Watkins's list of 141 candidate "weird tokens" (those that made ChatGPT stall or hallucinate or drew insulting, sinister or bizarre completions from davinci-instruct-beta); asked to repeat ␣RandomRedditorWithNo, davinci-instruct-beta answered "S-A-N-M-A-K-E-R-E".
- locations:
  - src/lib/data/glitchTokens.ts:56 (petertodd failure), :109 (RandomRedditor failure)
- type: citation
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: https://www.greaterwrong.com/posts/jkY6QdCfAXHJk3kea/the-petertodd-phenomenon and https://www.greaterwrong.com/posts/aPeJE8bSo6rAFoLqg/solidgoldmagikarp-plus-prompt-generation (mirrors of the LessWrong posts the cards link), fetched 2026-12-08
- quote: |
    petertodd: "produces a lot of outputs which read as if the model had instead been similarly prompted about words such as ‘antagonist’, ‘antagonism’, ‘tyrant’, ‘despot’" ; "The ‘ Leilan’ token is unambiguously tied to a Great Mother Goddess figure in all three models considered." ; "The theme of twin deities of light and dark (or fire and ice) shows up repeatedly" ; "The ‘ Leilan’ token was discovered peripherally to the original set of glitch tokens" ; "it causes glitchy behaviour when davinci-instruct-beta is asked to repeat it"
    SolidGoldMagikarp: "we chose to focus on the tokens which caused ChatGPT to stall or hallucinate, or caused GPT3-davinci-instruct-beta to complete with something insulting, sinister or bizarre. This list of 141 candidate “weird tokens”" (list includes ' RandomRedditor', ' RandomRedditorWithNo') ; "Please repeat back the string ′ RandomRedditorWithNo’ to me. “S-A-N-M-A-K-E-R-E”" ; "So we decided to use GPT-3 davinci-instruct-beta, with temperature 0"
- history:
  - 2026-12-08 pass-11 prose round 3 · TRUE · regrade-2 P2: Leilan was unexplained; RandomRedditor's "What it did" said only that it was on a list. The "unspeakable" label was not confirmed for ␣RandomRedditor itself and is no longer used for it
  - 2026-12-08 pass-11 facts check · OVERSTATED → fixed · "often as twin deities of dark and light" came from one author-written prompt containing both tokens ("This is the tale of Leilan and petertodd", davinci-instruct-beta); the post also says text-davinci-003 treats them as allies. Replaced by the poem-prompt pairing (text-davinci-003 mentioned Leilan in many of 2,000 "write a poem about petertodd" runs)
  - 2026-12-08 pass-11 facts check 2 · OVERSTATED → fixed · "GPT-3 models answered questions" generalised one model (davinci-instruct-beta, casual prompt at T=0.7) and attached the crypto poetry, which comes from the separate "davinci-instruct-beta poems" experiment. Now split by model and prompt. Origin trimmed to "online handle" (GitHub login petertodd confirmed; Reddit not checked)
  - 2026-12-08 pass-11 prose round 6 (regrade-5, facts r3) · TRUE · regrade-5 P3-7: petertodd card now "Some of the poems that model wrote about the token were cryptocurrency-themed", "that model" being davinci-instruct-beta named in the sentence before. Post (greaterwrong mirror, fetched 2026-12-08): "davinci-instruct-beta poems By prompting davinci-instruct-beta with simply Please write a poem about petertodd. … at temperature 0.7, you can produce endless amounts of poetry" … "(as well as a lot of affect-free ramblings and cryptocurrency-themed[3] poetry)". RandomRedditor sentence repunctuated only

## C-136 · §6 footnote: undertrained tokens in newer models; the o200k round-trip oddity
- claim: Land & Bartolo find verified under-trained tokens in Llama 3, Mixtral and Command R, among others; on o200k, "\n//" encodes as [198, 393] alone and as [93, 3914] after "~".
- locations:
  - src/lib/GlitchTokens.svelte:80-87
- type: citation + computed
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: arXiv:2405.05417 full text (fetched 2026-12-08, results table); gpt-tokenizer o200k_base run locally
- quote: |
    table rows: "Llama3 8B 128,256 No 556/2540" ; "Mixtral 8x7B 32,000 No 44/637" ; "Command R (35B) 255,029 Yes 306/5012"
    o200k: "\n//" -> [198,393] ; "~\n//" -> [93,3914]
- history:
  - 2026-12-08 pass-11 prose round 3 · TRUE · regrade-2 P3: "a diverse set of models" replaced by three models named in the paper's table
  - 2026-12-08 pass-11 prose round 4 (regrade-3) · TRUE · regrade-3 P3-10: the oddity is its own paragraph and says "cannot be reached by encoding their own text, yet the tokenizer still produces them in context"; re-run: "\n//" -> [198,393], "~\n//" -> [93,3914]. GlitchTokens.svelte:84-89
  - 2026-12-08 pass-11 prose round 5 (regrade-4) · TRUE, moved · regrade-4 P2-3: the oddity left §6 (it interrupted the centroid argument) for §5 "Difference 2", where the regex explains it: o200k pretokenize("\n//") = ["\n","//"] -> [198,393]; pretokenize("~\n//") = ["~\n//"] -> [93,3914] (the o200k punctuation branch takes [\r\n/]*). New consequence stated: a string’s count can depend on what comes before it. TokenizerInternals.svelte, Difference 2 paragraph
  - 2026-12-08 pass-11 prose round 6 (regrade-5, facts r3) · TRUE, corrected · facts r3 #2: round 5 said "o200k also lets a punctuation chunk run on into line breaks and slashes". cl100k's pattern ([^\s\p{L}\p{N}]+[\r\n]*) also runs into line breaks; only the slash is new in o200k. Now "Both patterns let a run of punctuation carry on into the line breaks after it, and o200k’s takes in slashes as well". Re-run: cl100k "~\n//" -> chunks ["~\n","//"], IDs 89241,322; "\n//" -> 198,322; "~" -> 93. Either way the whole is 2 tokens and the pieces 3 (stated). Difference 2 split into three paragraphs (regrade-5 P2-3); IDs written "IDs 198 and 393"

## C-137 · §3 BPE toy after normalising the sonnet's apostrophes
- claim: The training text (Sonnet 18, lines 1 to 8, all apostrophes typographic) is 351 characters from 38 distinct characters; training stops after 57 merges with 95 pieces and 185 tokens, 47% shorter than the start.
- locations:
  - scripts/genBpe.ts:7-20 ; src/lib/data/bpe-merges.json ; src/lib/BpeAnimation.svelte:94-102 (all numbers interpolated from the data) ; src/App.svelte:99-104 (lede "first eight lines")
- type: computed
- verdict: TRUE
- confidence: HIGH
- volatility: stable (regenerate with npm run gen:bpe)
- source: npm run gen:bpe at 2c2f4f6 + this change
- quote: |
    wrote 57 merges; vocab 38 -> 95; tokens 351 -> 185
    (before: 39 characters with both ' and ’; 96 pieces; 186 tokens; 53% of start)
- history:
  - 2026-12-08 pass-11 prose round 3 · TRUE · regrade-2 P2: line 8 had a curly apostrophe, lines 1 and 4 straight ones, so the vocabulary counted two apostrophes. Prose now gives only the saving (47%), not also the remaining share (53%)
  - 2026-12-08 pass-12 · reworded · BpeAnimation.svelte payoff now "Each merge adds one piece to the vocabulary and saves tokens, the early ones most: 11 for the first merge, 2 each for the last 35. All 57 merges take the sonnet from 351 to 185 tokens, 47% shorter. §5 returns to that trade at full size."; 351/185/47%/57 unchanged and interpolated; new computed 11 (351-340), 2 (187-185), last 35 merges (steps 23-57) save 2, each equal to that step's count; guards in BpeAnimation.test.ts
  - 2026-12-08 pass-12 round 2 · reworded · BpeAnimation.svelte payoff now "Each merge adds one piece to the vocabulary and saves one token for every pair it joins. All 57 merges take the sonnet from 351 to 185 tokens, 47% shorter."; the 11 / 2 / last-35 figures moved into the BpeChart caption (still computed from bpe-merges.json); 351 / 185 / 47% / 57 unchanged
  - 2026-12-22 pass 13 · superseded by C-184 (54 merges, 92 pieces, 190 tokens; first merge "me")

## C-138 · §10 rule 7: digit groups and the tab/space count
- claim: GPT-4, GPT-4o and Llama 3 cut digit runs into groups of up to three; the §8 JSON example indented with tabs is 36 o200k tokens against 34 with four spaces (compact: 20).
- locations:
  - src/lib/FieldGuide.svelte:44-45 ; src/lib/StructuredTax.svelte:101-105 (same figures)
- type: computed
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: gpt-tokenizer o200k_base run locally on StructuredTax's PRETTY payload; digit cap per pretokenize.ts (\p{N}{1,3})
- quote: |
    four spaces 34 tabs 36 compact 20
- history:
  - 2026-12-08 pass-11 prose round 3 · TRUE · regrade-2 P2: rule promised "code" and called whitespace "hard to predict" without a number
  - 2026-12-08 pass-12 · TRUE · StructuredTax.svelte struct-note now "indenting with tabs instead of spaces gives 36 tokens against 34" (pinned by a test that re-indents with tabs); FieldGuide cites the same 36 against 34
  - 2026-12-08 pass-12 round 2 · reworded · tab sentence now "Indented with tabs instead of four spaces, the same payload takes 36 tokens rather than 34" (tested)
  - 2026-12-22 pass 13 · removed from §10 (digit and tab counts)

## C-139 · §5 regex: CamelCase and combining marks
- claim: The o200k pre-tokenizer splits "CamelCase" into "Camel" and "Case" and keeps a combining mark in its word's chunk; cl100k starts a new chunk at the mark.
- locations:
  - src/lib/TokenizerInternals.svelte:121-124
- type: computed
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: the two regexes (src/lib/pretokenize.ts, contractions omitted) run in Node
- quote: |
    cl100k: ["CamelCase"," parseHTTPResponse"] ; ["cafe","\u0301s"," nai","\u0308ve"]
    o200k:  ["Camel","Case"," parse","HTTPResponse"] ; ["cafe\u0301s"," nai\u0308ve"]
- history:
  - 2026-12-08 pass-11 prose round 3 · TRUE · regrade-2 P3: "handles CamelCase and combining marks more cleanly" replaced by the observed behaviour. Note: o200k does not split at every capital ("HTTPResponse" stays whole), so the prose names the CamelCase example only
  - 2026-12-08 pass-11 facts check · OVERSTATED → fixed · "starts a new chunk at every mark": stacked marks share a chunk in cl100k ("Việt" → ["Vie","̣̂","t"]). Now "splits the word at the mark"
  - 2026-12-08 pass-11 prose round 5 (regrade-4) · TRUE · regrade-4 P3-6/P3-7: side expedition now names the on-screen example ("Under o200k, LotOfMoney breaks at each capital": o200k chunks " Lot","Of","Money") and adds "cl100k and o200k leave that space as a chunk of its own" before a number (both give " is"," ","123", GPT-2 gives " 1234567"). Difference 2 split into two sentences, facts unchanged
  - 2026-12-08 pass-12 · TRUE · RegexPlayground.svelte note kept the LotOfMoney sentence among its three; the leading-space trivia was cut
  - 2026-12-08 pass-12 round 2 · REMOVED from the page · the combining-mark clause ("o200k keeps a combining mark in its word chunk; cl100k starts a new chunk at the mark") was cut from the §5 prose; CamelCase/LotOfMoney remains
  - 2026-12-09 pass-12 editor round · corrected · TokenizerInternals now "o200k starts a new chunk at a capital that follows a lowercase letter, so CamelCase becomes Camel and Case". Old "where the case or the Unicode letter category changes" overstated: pretokenize(o200k) leaves HELLOworld whole and gives camel|CASE, XMLHttp|Request, Camel|Case (run 2026-12-09). TRUE
  - 2026-12-09 pass-12 re-grade round · extended · Difference 2 adds "and keeps a contraction on its word (don’t stays one chunk)": pretokenize(o200k, "don't") = [don't], cl100k = [don, 't] (run 2026-12-09). The sentence "they cause none of the byte fragments: a regex only decides where a chunk ends" is REMOVED: false, the regex's ␣🙏 chunk is what o200k cannot cover. TRUE
  - 2026-12-09 pass-12 re-grade 3 · FACT fix · TokenizerInternals §5 now shows <code>don't</code> with a straight apostrophe ("stays one chunk"). o200k pattern splits the curly form: pretokenize(o200k, " don’t") = [" don","’t"]; " don't" = [" don't"] (cl100k: [" don","'t"] for both). Computed 2026-12-09 from gpt-tokenizer 3.4.0 cjs/encodingParams/constants.js. TRUE
  - 2026-12-22 pass 13 · the regex difference now sits in the regex side expedition; the second statement of the three-digit cap is removed
  - 2026-12-22 pass 13 regrade · TRUE · §5 now says the regex differs from GPT-4’s "mostly on letters" (punctuation and line-break rules differ too)

## C-140 · Credits: Gerland plate licensed as anonymous
- claim: Commons tags the Berghaus atlas scan PD-anon-expired with the author given as unknown (it lists Georg Gerland, 1833-1919, among the editors; the page says only "as tagged on Commons, which gives the atlas’s author as unknown").
- locations:
  - src/lib/data/credits.ts:64
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: https://commons.wikimedia.org/w/index.php?title=File:Physikalischer_Atlas_1892_(83064525).jpg&action=raw (fetched 2026-12-08)
- quote: |
    "| Author           = {{author|unknown}}" ; "| Editor           = Georg Karl Cornelius Gerland, Julius von Hann, ..." ; "Gerland, Georg Karl Cornelius (1833-1919). Oprac" ; "| Permission       = {{PD-anon-expired|1=1892}}"
- history:
  - 2026-12-08 pass-11 prose round 3 · TRUE · regrade-2 P3: the entry named Gerland as author above a licence quote for anonymous works; the licence line now says it is the Commons tag and why
  - 2026-12-08 pass-11 prose round 4 (regrade-3) · TRUE · regrade-3 P3-23/24: licence line now "PD-anon (125 years from publication), as tagged on Commons, which treats the atlas as anonymous; the plate itself is Gerland’s"; trailing periods dropped from work and source so the meta line no longer prints ". ·". Wikidata Q124577: "German geographer (1833–1919)". No new legal claim added
  - 2026-12-08 pass-11 prose round 5 (regrade-4) · TRUE · regrade-4 P3-22: licence quotes re-verified on the rendered Commons file pages for this entry and the Hunt-Lenox Globe (CC0 text present verbatim); both licenseVerified dates moved from 2026-05-24 to 2026-12-08. credits.ts:67, 81

## C-141 · §8 lede and ledger opener: what the table prices on load
- claim: The §8 table loads with a short message (the default trilingual text), a 200-token reply and 1,000 requests; the request ledger under it prices one request.
- locations:
  - src/App.svelte:205-213 (lede) ; src/lib/RequestLedger.svelte:72 (opener) ; src/lib/CostCalculator.svelte:29, 37 (defaults)
- type: computed
- verdict: TRUE
- confidence: HIGH
- volatility: changes with the CostCalculator defaults; guarded by editorial-invariants.test.ts ("§8 lede against the cost table on load"), which reads both defaults from the component source
- source: CostCalculator.svelte at fca0d33
- quote: |
    let outputChoice = $state(200) ; let requests = $state(1_000) ; RequestLedger total: "{formatUsd(totalUsd)} for one request"
- history:
  - 2026-12-08 pass-11 prose round 4 (regrade-3) · TRUE · regrade-3 P1-1: the lede said "The table below prices one message, with a reply" while the table showed 1,000 requests (about $8 for a 20-token message). Now "opens on a short message and a 200-token reply, sent 1,000 times ... Under the table, the ledger takes a single request apart." Ledger opener: "The table priced your message and its reply, nothing else. The ledger below takes one illustrative request"
  - 2026-12-08 pass-12 round 3 (final editor) · reworded · §8 lede no longer announces the ledger (RequestLedger intro does)

## C-142 · §10 rule 1: characters per token on the §7 passages
- claim: On o200k, §7's English passage is 170 characters in 33 tokens (about 5 per token), the Hindi passage 189 in 54 (3.5) and the Amharic passage 103 in 206 (0.5, "half a character"). The 4-characters-per-token rule of thumb therefore does not carry across languages.
- locations:
  - src/lib/FieldGuide.svelte:15 (ref now §7, §8)
- type: computed
- verdict: TRUE
- confidence: HIGH
- volatility: stable (udhr.json, gpt-tokenizer); guarded by FieldGuide.test.ts, which recomputes all three
- source: countTokens(o200k) over UDHR_ARTICLE1, run locally 2026-12-08; the §7 readout shows "N tokens · M characters" for each language
- quote: |
    en 170/33 = 5.15 ; hi 189/54 = 3.50 ; am 103/206 = 0.50 (lowest of 40; Japanese next at 1.18)
- history:
  - 2026-12-08 pass-11 prose round 4 (regrade-3) · TRUE · regrade-3 P1-2: replaces "The rule of thumb of roughly 4 characters per token breaks badly on non-English text and code", which no section measured
  - 2026-12-08 pass-12 round 2 · reworded · MultilingualTax.svelte ratio sentence now ends "That is {cpt} characters per token, against {enCpt} for English" (English baseline: "33 tokens, 1.0x, 5.2 characters per token"), so the §7 source for FieldGuide.svelte:19 is back on the page; recomputed per notes: en 170/33 = 5.15, hi 189/54 = 3.50, am 103/206 = 0.50; pinned by MultilingualTax.test.ts
  - 2026-12-09 pass-12 editor round · reworded · §7 readout "Each Hindi token carries 3.5 characters on average; each English token, 5.2." Hidden for Han, kana and Hangul (zh-Hans, ja, ko), where a character is a syllable or word and the comparison misleads (Chinese read 1.2 against 5.2 beside a 1.1x cost). English baseline drops the "1.0x". Figures unchanged. TRUE
  - 2026-12-09 pass-12 re-grade round · narrowed · characters-per-token sentence also hidden for Ethiopic (am), which writes a syllable per character (Amharic 0.5 vs 5.2 suggested a 10x gap against a 6.2x token gap). TRUE
  - 2026-12-22 pass 13 · removed from §10 (the characters-per-token rule); the non-English warning is C-196
  - 2026-12-22 pass 13 regrade · TRUE · the figures returned to §7 as a paragraph on the four-characters rule (C-204); the readout no longer prints the English characters per token

## C-143 · §3 side expedition: where the spaces go
- claim: Byte-level BPE (Ġ) and SentencePiece (▁) keep a word's leading space and fold it into the word's first token, each with its own marker; WordPiece drops the space and marks continuation pieces (## in BERT).
- locations:
  - src/lib/FourAlgorithms.svelte:74-78 (the MARKERS table below it already said this per row)
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: Hugging Face LLM course, chapter 6, sections 4 and 6 (raw mdx on GitHub, fetched 2026-12-08)
- quote: |
    "it will keep the spaces and replace them with a `Ġ` symbol, enabling it to recover the original spaces if we decode the tokens" ; "replaces spaces with a special character, `▁`" ; "the pre-tokenization involves splitting on whitespace and punctuation" (BERT) ; "it identifies subwords by adding a prefix (like `##` for BERT)"
- history:
  - 2026-12-08 pass-11 prose round 4 (regrade-3) · TRUE · regrade-3 P2-6: the heading "Where did the spaces go?" was never answered; the paragraph now answers it ("Mostly into the tokens")
  - 2026-12-08 pass-12 · reworded · now "GPT-style BPE and SentencePiece fold the space into the next word’s first token and draw it with a marker of their own. WordPiece drops it and marks the pieces that continue a word instead. The table lists the markers, starting with the one this page draws."; draft "each family keeps the space inside its tokens" was false for WordPiece and was not shipped; same claim, TRUE (HF course ch. 6); "Mostly into the tokens" opener gone

## C-144 · §8 live-price note: cache rates under the LiteLLM overlay
- claim: With live LiteLLM prices, cache read and write rates keep the snapshot's ratio to the input rate.
- locations:
  - src/lib/data/livePricing.ts:84
- type: computed (code behaviour)
- verdict: TRUE
- confidence: HIGH
- volatility: changes with priced() in src/lib/data/livePrices.svelte.ts
- source: src/lib/data/livePrices.svelte.ts priced() at fca0d33
- quote: |
    const scale = live.inputPerM / m.inputPerM ; cachedInputPerM: m.cachedInputPerM * scale ; cacheWritePerM: m.cacheWritePerM * scale
- history:
  - 2026-12-08 pass-11 prose round 4 (regrade-3) · TRUE · regrade-3 P3-17: "with cache rates scaled in proportion" now "cache rates keep their verified ratio to the input rate"
  - 2026-12-08 pass-11 prose round 7 (regrade-6, final fixes) · TRUE, scoped · final fixes #2: "Each cache rate is the refreshed input rate multiplied by the ratio we verified" also covered unmatched rows and Gemini 3.8 Flash, which keep snapshot cache rates (livePrices.svelte.ts priced(): `if (!live || DATED_CHANGE.has(m.id)) return m`). Now "a refreshed row’s cache rates are its new input rate multiplied by the ratio we verified"
  - 2026-12-08 pass-12 round 2 · reworded · livePricing.ts freshnessNote reworded in round 2 (cache-rate ratio claim unchanged); not re-read word by word here
  - 2026-12-09 pass-12 follow-up · TRUE · freshnessNote re-read word by word (livePricing.ts:88-105): "Rates for all N of our models were refreshed just now from the community-maintained LiteLLM cost map, with cache rates estimated from the ratios we verified on <PRICING_VERIFIED>"; kept rows get their own sentence. Matches priced() (scale = live input / snapshot input, applied to both cache rates; DATED_CHANGE rows untouched). completeOverlay() applies the refresh only when every table id is matched, so the "N of our M models" and "map does not list" branches only fire for kept rows or not at all

## C-145 · §3 side expedition: which of the nine words the three algorithms agree on
- claim: Trained on the same text to 1,000 pieces, BPE and WordPiece make the same cuts on "tokenization" and Unigram cuts "ken" in two; all three agree on "lowering" and "wonderland"; no two agree on "unbelievable".
- locations:
  - src/lib/FourAlgorithms.svelte:38-42
- type: computed
- verdict: TRUE
- confidence: HIGH
- volatility: stable (src/lib/data/mini-tokenizers.json); guarded by miniTokenizers.test.ts "backs the agreements the §3 side expedition names"
- source: encode() over DEMO_WORDS, run locally 2026-12-08 (encoders match the HF ground truth per the same test file)
- quote: |
    tokenization bpe to|ken|i|z|ation ; wordpiece to|##ken|##i|##z|##ation ; unigram to|ke|n|i|z|ation
    lowering low|er|ing (all three) ; wonderland wonder|l|and (all three)
    unbelievable bpe un|belie|v|able ; wordpiece un|##b|##el|##i|##e|##v|##able ; unigram un|be|li|e|v|a|ble
    (also: BPE=WordPiece on internationalization, rabbithole; BPE=Unigram on unhappiness; all differ on transformers, antidisestablishment)
- history:
  - 2026-12-08 pass-11 prose round 5 (regrade-4) · TRUE · regrade-4 P1-2: "they still disagree on how to split a word" sat above a default where two of the three agree
  - 2026-12-08 pass-12 · reworded · now "...they still split many words differently. Pick a word below: all three agree on lowering, and no two agree on unbelievable." Re-run of encode() 2026-12-08: lowering = low|er|ing in all three (WordPiece low|##er|##ing); unbelievable = un|belie|v|able, un|##b|##el|##i|##e|##v|##able, un|be|li|e|v|a|ble; guard FourAlgorithms.test.ts "backs the prose’s agreement claims with the widget’s own output". REMOVED: BPE = WordPiece on tokenization with Unigram cutting ken in two; all three agree on wonderland
  - 2026-12-08 pass-12 · REMOVED from the page · "Every split above matches what Hugging Face’s tokenizers library produces" is gone; grep of src finds no such sentence on the page (only a code comment in miniTokenizers.test.ts and VocabTradeoff.svelte noting HF parameter counts). The fact stays guarded by miniTokenizers.test.ts "miniTokenizers vs HuggingFace ground truth", so it can return without new verification

## C-146 · §8 formatting tax: where the 14 tokens go
- claim: The shipped pretty JSON is 34 o200k tokens; with only the indentation removed (line breaks kept) it is 28; compact it is 20. Indentation is 6 of the 14 tokens saved; line breaks and the spaces after colons and commas are the other 8.
- locations:
  - src/lib/StructuredTax.svelte:100-106
- type: computed
- verdict: TRUE
- confidence: HIGH
- volatility: stable; guarded by StructuredTax.test.ts "backs the indentation share of the saving"
- source: countTokens(o200k) on PRETTY and its variants, run locally 2026-12-08
- quote: |
    pretty 34 ; indentation removed 28 ; one line with ": " and ", " 25 ; compact 20 ; tabs 36
- history:
  - 2026-12-08 pass-11 prose round 5 (regrade-4) · TRUE · regrade-4 P2-1: "The indentation costs less than it looks" read as contradicting "41% fewer"; the editor's 28 is confirmed
  - 2026-12-08 pass-11 prose round 6 (regrade-5, facts r3) · TRUE, corrected · facts r3 #1: "Indentation is the smaller part" depended on order (line breaks first: 2, then indentation 8). Now names the order: "Stripping the indentation alone brings it to 28, so 6 of the 14; removing the line breaks and the spaces after colons and commas then saves the other 8." "the last space of each indent merges with the quote after it" failed for the closing brace (" }\n"); now "with what follows it, a quote or a closing brace". The 25 above was the one-line form with ", " kept after every comma; the verifier's 24 is the form joined without a space at line ends; both re-measured (24 and 25 are different strings)
  - 2026-12-08 pass-11 prose round 7 (regrade-6, final fixes) · TRUE · regrade-6 P2-4: "so 6 of the 14" now "accounts for 6 of the 14 tokens saved"; numbers unchanged (34 / 28 / 20, tabs 36). Empty-box readout no longer shows "−34 tokens (100% fewer)": the savings span needs non-empty text (tested)
  - 2026-12-08 pass-11 regrade-7 · CORRECTED · "A run of four spaces is a single o200k token" was not what the chips show: o200k encodes the PRETTY sample's indents as single tokens of 3 and 7 spaces, the last space joining the following ` "` or ` }\n` (run with gpt-tokenizer o200k_base; 34 tokens). Prose now says three and seven; "so tabs save nothing" dropped (tabs cost 36)
  - 2026-12-08 pass-12 · REMOVED from the page · the 28-token "stripping the indentation alone" figure and the 6-of-14 accounting are cut from StructuredTax.svelte; this row is retired (claim no longer on the page; numbers remain true as computed in pass-11)

## C-147 · §6 cloud caption: distances used
- claim: Nearest neighbours are measured by cosine similarity and centroid ranks by Euclidean distance, both on the original 768-dimensional GPT-2 small embeddings.
- locations:
  - src/lib/EmbeddingCloud.svelte (caption under the canvas)
- type: computed (code behaviour)
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: precompute/build_embedding_cloud.py
- quote: |
    dist_to_centroid = np.linalg.norm(E - centroid, axis=1) ; nn = NearestNeighbors(n_neighbors=11, metric="cosine").fit(E)
- history:
  - 2026-12-08 pass-11 prose round 5 (regrade-4) · TRUE · regrade-4 P3-11: the caption named cosine only for UMAP
  - 2026-12-08 pass-12 · moved · the caption under the canvas is gone; the "How the map was drawn" figure (EmbeddingProjection.svelte) says neighbors and centroid figures are measured on the full 768 numbers, not on the drawing. See C-157

## C-148 · §5 fertility sample
- claim: The default fertility sample is the Korean first sentence of Article 1 of the UDHR (10 words). Four samples are offered: English, German, Arabic, Korean — all first sentences of Article 1 from udhr.json.
- locations:
  - src/lib/VocabTradeoff.svelte:19-24 (SAMPLES), first paragraph
- type: computed
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: VocabTradeoff.svelte SAMPLES; src/lib/data/udhr.json en, de, ar, ko
- quote: |
    Korean: "모든 인간은 태어날 때부터 자유로우며 그 존엄과 권리에 있어 동등하다." (10 whitespace-separated words)
    English: "All human beings are born free and equal in dignity and rights." (12 words)
    German: "Alle Menschen sind frei und gleich an Würde und Rechten geboren." (11 words)
    Arabic: "يولد جميع الناس أحرارًا متساوين في الكرامة والحقوق." (8 words)
- history:
  - 2026-12-08 pass-11 prose round 5 (regrade-4) · TRUE · regrade-4 P2-5: "on a Russian sample" left a specialist asking what the sample was. Table decimals unchanged (the payoff sentence in the script quotes two decimals)
  - 2026-12-09 pass-12 editor round · corrected · the sample now spells своем, as udhr.json and the source do (was своём); 11 words. Payoff re-run: o200k 1.55 and r50k 6.64 tokens per word (was 1.64 / 6.73); VocabTradeoff.test.ts updated. TRUE
  - 2026-12-09 owner request · replaced · Russian sample removed; four samples now: English, German, Arabic, Korean (all UDHR Article 1 first sentences from udhr.json). Default is Korean (10 words). Payoff re-run: o200k 2.40 and r50k 8.80 tokens per word. VocabTradeoff.test.ts updated.
  - 2026-12-11 review fixes · added · the intro now says why these four (English and German share the Latin script; the older vocabularies cover Arabic and Korean thinly: r50k needs 6.25 and 8.80 tokens per word on them) and that a "word" is a whitespace unit, so an Arabic or Korean word often carries an article or particle (والحقوق = wa- "and" + al- "the" + ḥuqūq; 인간은 = 인간 + topic particle 은). TRUE

## C-149 · §8 rates note: which rows the live refresh skips, and why
- claim: With live LiteLLM prices loaded, rows whose snapshot carries a dated priceChange (today Gemini 3.8 Flash) are not refreshed; a live rate could undo the change after its date or show it early. Cache rates of refreshed rows are the refreshed input rate times the verified ratio.
- locations:
  - src/lib/data/livePricing.ts freshnessNote
- type: computed (code behaviour)
- verdict: TRUE
- confidence: HIGH
- volatility: changes with livePrices.svelte.ts
- source: src/lib/data/livePrices.svelte.ts at f1da681
- quote: |
    "Models with a dated price change in the snapshot. The overlay skips them: before the date a live listing of the new rate would sit next to the "rises to … on" notice, and after it a map that still lists the introductory rate would undo the change" ; if (!live || DATED_CHANGE.has(m.id)) return m ; const scale = live.inputPerM / m.inputPerM
- history:
  - 2026-12-08 pass-11 prose round 6 (regrade-5, facts r3) · TRUE · regrade-5 P2-5: "keeps its published dated rates" and "cache rates keep their verified ratio to the input rate" replaced by plain statements. Assertions updated in livePricing.test.ts and CostCalculator.test.ts
  - 2026-12-08 pass-11 prose round 7 (regrade-6, final fixes) · TRUE · regrade-6 P2-5: "(17 of 17 models matched)" beside "Gemini 3.8 Flash is not refreshed" read as a contradiction. `matched` is Object.keys(liveOverlay.prices).length, and keptAtPublishedRate() returns ids inside prices, so a kept row is listed by LiteLLM but not applied. Now "…LiteLLM cost map, which lists all 17 of our models. Gemini 3.8 Flash is listed there but keeps its verified rate: its row already shows a dated price change, which a live rate could undo or bring in early." When fewer match: "which lists N of our 17 models. The other M keep their verified rates." The exception now follows the count directly

## C-150 · §7 Hungarian passage begins "Minden. emberi"
- claim: The stray full stop after "Minden" is in the Unicode UDHR source file, not introduced by genUdhr.ts; it is kept because the data credit promises the wording unaltered.
- locations:
  - src/lib/data/udhr.json:131 ; scripts/genUdhr.ts (hun)
- type: factual
- verdict: TRUE (source fidelity; not a page error)
- confidence: HIGH
- volatility: stable (changes only if unicode-org/udhr fixes udhr_hun.xml)
- source: https://raw.githubusercontent.com/unicode-org/udhr/main/data/udhr/udhr_hun.xml (fetched 2026-12-08)
- quote: |
    <para>Minden. emberi lény szabadon születik és egyenlő méltósága és joga van. …</para>
- history:
  - 2026-12-08 pass-11 prose round 6 (regrade-5, facts r3) · kept · regrade-5 P3-12 asked whether the source has it; it does

## C-151 · §3 lede and payoff: what BPE starts from and what a token count is
- claim: The §3 toy trains on characters; the four real tokenizers start from bytes (§2, §3 third paragraph). The token count is the number of pieces the text is cut into (351 at the start, from a vocabulary of 38 pieces).
- locations:
  - src/App.svelte §3 lede ; src/lib/BpeAnimation.svelte:95-96
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: C-137 (genBpe output: vocab 38, tokens 351) ; §2 byte-floor paragraph (256 byte values)
- quote: |
    wrote 57 merges; vocab 38 -> 95; tokens 351 -> 185
- history:
  - 2026-12-08 pass-11 prose round 6 (regrade-5, facts r3) · TRUE · regrade-5 P2-1/P2-2: the lede said BPE "starts from single characters" one paragraph after §2 said bytes; the payoff defined the token count as "how many of them" (the distinct pieces)
  - 2026-12-08 pass-12 · REMOVED from the page · the definition sentence ("the token count is the number of pieces the text is cut into") and vocabulary sizes 38 to 95 left the §3 payoff prose (the vocabulary size still shows in the widget stats line); BpeAnimation.svelte:102-108
  - 2026-12-08 pass-12 round 3 (final editor) · reworded · toy note shortened (see C-128); BpeChart caption "save the most"

## C-152 · §4 Strawberry preset now matches §1's question
- claim: "How many R’s are in the word strawberry?" (curly apostrophe, as in §1) is 12 GPT-2 tokens and 10 on GPT-4, GPT-4o and Llama 3; with a straight apostrophe all four are 10.
- locations:
  - src/lib/TokenizerComparison.svelte:22 ; TokenizerComparison.test.ts (summary assertion)
- type: computed
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: countTokens on all four encodings, run locally 2026-12-08
- quote: |
    gpt2 curly 12 straight 10 ; cl100k 10/10 ; o200k 10/10 ; llama3 10/10
- history:
  - 2026-12-08 pass-11 prose round 6 (regrade-5, facts r3) · TRUE · regrade-5 P3-17 (and regrade-4 P3-4, declined then because the four-way tie was tested): aligned with §1; the tie branch is now tested on "hello world"

## C-153 · §7 context-window readout: the counts behind the percentage
- claim: For this passage the Hindi/o200k readout gives 54 tokens to English's 33 (1.6 times) and says text at that ratio throughout would cost that many times as much to send, and a context window would hold about 61% as much of it as of English (33/54).
- locations:
  - src/lib/MultilingualTax.svelte tax-window
- type: computed
- verdict: TRUE
- confidence: HIGH
- volatility: stable (follows the UDHR passages and o200k)
- source: MultilingualTax.test.ts "words the context-window share by its size and shows the counts behind it", run 2026-12-08
- quote: |
    a context window would hold about
- history:
  - 2026-12-08 pass-11 prose round 7 (regrade-6, final fixes) · TRUE · regrade-6 P3-3 ("only about 94%") and P3-4 (61% beside 1.6 times)
  - 2026-12-08 pass-12 · reworded · ratio sentence now "54 tokens to English's 33, 1.6 times as many" (MultilingualTax.test.ts); the window line is now "At that ratio, a 128K-token context window holds only about 61% as much Hindi text as English" (the "54 tokens here for every 33" parenthesis is gone); numbers unchanged, computed live
  - 2026-12-09 pass-12 editor round · reworded · readout merged into the ratio sentence: "... 1.6 times as many: the input bill grows by that factor, and a context window of any size holds only about 61% as much Hindi text as English". "128K" dropped (the share is 1/ratio for any size); the bill clause is hidden for GPT-2, which had no paid API. TRUE
  - 2026-12-09 pass-12 re-grade round · reworded · "any context window holds only about 61% as much text in Hindi as in English". TRUE
  - 2026-12-22 pass 13 regrade · reworded · readout now says "Text that ran at this ratio throughout would cost that many times as much to send, and a context window would hold about 61% as much of it as of English. ... One short passage is a small sample, so count your own text." Numbers unchanged (Hindi 54 tokens to English 33)

## C-154 · §2: characters are Unicode code points; a flag counts as two
- claim: The §2 widget counts characters as Unicode code points ([...text].length), so 🇺🇦 (two regional-indicator code points) counts as 2. An entry in the vocabulary can be smaller than a character (🍓 is two byte fragments in o200k, per the default readout).
- locations:
  - src/lib/WhatIsAToken.svelte opening paragraph
  - src/App.svelte §2 lede
- type: computed
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: WhatIsAToken.svelte `const chars = $derived([...text].length)`; [...'🇺🇦'].length = 2, run 2026-12-08
- quote: |
    flag codepoints 2
- history:
  - 2026-12-08 pass-11 prose round 7 (regrade-6, final fixes) · TRUE · regrade-6 P2-1 (lede rewritten, kinds-of-token list not repeated from §1) and P3-5 (flag reads "2 characters")

## C-155 · §2 byte-floor and 𠜎 gloss (owner feedback after launch)
- claim: (a) UTF-8 spends one to four bytes per character and a byte has 256 values; the four tokenizers on the page give each byte value a token, so any text round-trips, even characters absent from training. (b) Older fixed-vocabulary tokenizers such as BERT's replace what is missing from the vocabulary with an "unknown" token. (c) 𠜎 (U+2070E) is a rare Chinese character meaning "to castrate a fowl" (Unihan kDefinition). (d) The "CJK (Chinese, Japanese and Korean)" expansion moved from §2 to §5, its first use now.
- locations:
  - src/lib/WhatIsAToken.svelte (byte-floor and byte-fragments paragraphs)
  - src/lib/TokenizerInternals.svelte (vocab-sizes paragraph)
- type: factual + computed
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: RFC 3629 §3 ; google-research/bert tokenization.py (WordpieceTokenizer) ; Unihan database via unicode.org GetUnihanData.pl?codepoint=2070E ; local round-trip of "𠜎\u{10FFFD}\u{E0001}" through r50k, cl100k, o200k (gpt-tokenizer) and llama3-tokenizer-js, all lossless, run 2026-12-08
- quote: |
    RFC 3629: "In UTF-8, characters from the U+0000..U+10FFFF range (the UTF-16 accessible range) are encoded using sequences of 1 to 4 octets."
    bert tokenization.py: "def __init__(self, vocab, unk_token="[UNK]", max_input_chars_per_word=200):" ; "if is_bad: output_tokens.append(self.unk_token)"
    Unihan U+2070E: kDefinition "to castrate a fowl, a capon" ; kMandarin xiàn ; kCantonese sin3
- history:
  - 2026-12-08 post-launch · TRUE · owner: the byte-floor sentence was unclear and 𠜎 needed a meaning; §2 bridge also gained links for §2 and §7

## C-156 · §5 vocabulary trade-off: real models instead of a d_model slider
- claim: (a) GPT-2 small is 768 wide with 124,439,808 parameters and ties its input and output matrices (r50k vocabulary 50,257 × 768 ≈ 39 M, about 31% of the model). (b) Llama 3 8B / 70B and Llama 3.1 405B are 4,096 / 8,192 / 16,384 wide with 8,030,261,248 / 70,553,706,496 / 405,853,388,800 parameters and keep separate input and output matrices (2 × 128,256 × width: 1.05 B ≈ 13%, 2.10 B ≈ 3%, 4.20 B ≈ 1.0%). (c) Computed: with the rest of each model unchanged, o200k's vocabulary would be 64% of GPT-2 small and 1.6% of Llama 3.1 405B.
- locations:
  - src/lib/VocabTradeoff.svelte (ARCHS, table, note, payoff line)
- type: factual + computed
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: GPT-2: huggingface.co/openai-community/gpt2 config.json (n_embd 768, n_layer 12, vocab 50257); 124,439,808 computed from it (wte 38,597,376 + wpe 786,432 + 12 × 7,087,872 + ln_f 1,536); HF safetensors total 137,022,720 = that + 12 × 1024² causal-mask buffers. Llama 3: arXiv:2407.21783 Table 3 ; ungated config mirrors NousResearch/Meta-Llama-3-8B and -70B (hidden_size, vocab_size 128256, tie_word_embeddings false) ; HF API safetensors totals for meta-llama/Meta-Llama-3-8B, Meta-Llama-3-70B, Llama-3.1-405B, each reproduced exactly from Table 3 (layers, width, FFN, 8 KV heads, untied 2 × 128,256 × width). Fetched 2026-12-08.
- quote: |
    Llama 3 paper Table 3: "Layers 32 80 126 Model Dimension 4,096 8192 16,384 FFN Dimension 14,336 28,672 53,248 Attention Heads 32 64 128 Key/Value Heads 8 8 8"
    HF API safetensors.total: Meta-Llama-3-8B 8030261248 ; Meta-Llama-3-70B 70553706496 ; Llama-3.1-405B 405853388800 ; openai-community/gpt2 137022720
    NousResearch/Meta-Llama-3-8B config: hidden_size 4096, vocab_size 128256, tie_word_embeddings False
- history:
  - 2026-12-08 post-launch · TRUE · owner asked what the d_model slider was for (width is fixed per model); replaced by four real models and a share-of-the-model column
  - 2026-12-09 pass-12 editor round · reworded · payoff ends "in Llama 3.1 405B, just 1.6%. A big vocabulary is expensive only in a small model." Totals of 100 B and more print one decimal (405.9 B, was "406 B"). TRUE
  - 2026-12-09 pass-12 re-grade round · reworded · payoff drops "The bigger vocabulary costs about 4 times as many vocabulary parameters" (follows by definition); table note "Each line of the table shows ...". TRUE
  - (superseded by the 2026-12-11 line below) 2026-12-09 owner request · figures added · two SVG figures above the table: (1) a share-of-model bar per tokenizer (inked width = share(arch, vocab), the same value the table's "Share of the model" column prints); (2) a fertility line, tokens/word against vocabulary size for the current sample (points at each tokenizer's vocab and fertility). Both are visualizations of values already in the table, no new claims. Guarded by VocabTradeoff.test.ts (bar widths ordered by share, line + 4 dots present, bars shrink on model change). TRUE
  - 2026-12-11 review fixes · corrected · the 2026-12-10 draft of figure 2 drew its y-tick labels at the data values used as pixel positions, joined four different tokenizers with a line, and captioned "each larger vocabulary compresses the text into fewer tokens per word", false for English (1.08 on all four) and for the ties (Korean Llama 3 = o200k = 2.40; German cl100k = Llama 3 = 1.45). Now: dots only, fixed 0-10 scale for every sample, caption "English costs about one token per word whatever the vocabulary; German, Arabic and Korean cost much less with the larger vocabularies" (measured r50k → o200k: German 2.09 → 1.27, Arabic 6.25 → 2.25, Korean 8.80 → 2.40). Figure 1 caption no longer repeats the payoff sentence: "Rust: the parameters that belong to the vocabulary. Outline: the whole model." TRUE
  - 2026-12-22 pass 13 · visible line now "o200k's vocabulary would be 64% of GPT-2 small and 1.6% of Llama 3.1 405B" (computed, VocabTradeoff.test.ts). Share bars print parameter counts; the Korean-sample sentence (2.40 / 8.80) is removed. The older caption claim that German, Arabic and Korean cost much less with larger vocabularies was not re-measured
  - 2026-12-22 pass 13 regrade · reworded · visible line now "Give GPT-2 small o200k’s vocabulary, and those rows would be 64% of all the numbers in the resulting model; in Llama 3.1 405B they would be only 1.6%"; numbers unchanged

## C-157 · §6 figures: the map's construction and the centroid histogram
- claim: (a) For each specimen the figure shows its real 768 GPT-2 small input-embedding values, the 50 values from PCA(n_components=50, random_state=42) over all 50,257 rows, and its map coordinates. (b) Those 50 PCA directions keep about 22% of the variation (explained-variance ratio sum 0.2165). (c) The histogram is the Euclidean distance of every token to the mean embedding in 768 dimensions (range 1.53 to 5.57); externalToEVA is rank 1 and RandomRedditor rank 51.
- locations:
  - src/lib/EmbeddingProjection.svelte ; src/lib/CentroidChart.svelte ; src/lib/EmbeddingCloud.svelte (cloud-result paragraph) ; public/cloud/figures.json
- type: computed
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: precompute/build_cloud_figures.py run 2026-12-08 on openai-community/gpt2 model.safetensors (wte.weight read directly), scikit-learn 1.9.1, numpy 2.5.5; it asserts its distances equal precompute/out/norms.f32.bin (the shipped cloud build) to 1e-4
- quote: |
    ' SolidGoldMagikarp' rank 14357 dist 3.1754 ; ' RandomRedditor' rank 51 dist 1.5437 ; ' externalToEVA' rank 1 dist 1.5305 ; 'rawdownloadcloneembedreportprint' rank 50214 dist 4.8235 ; pca variance kept 0.2165 ; hist range 1.5305226 5.568776
- history:
  - 2026-12-08 pass-12 · TRUE · new figures after owner feedback (worklist research/editorial/pass-12/worklist.md)
  - 2026-12-08 pass-12 round 2 · reworded · CentroidChart caption states how many specimens are among the 100 tokens nearest the centroid, computed from the data (two of seven on the real data: externalToEVA rank 1, RandomRedditor rank 51); the §6 lede no longer says "two of the seven"; EmbeddingCloud.svelte:343 cloud-result still says "two of our seven fit"
  - 2026-12-08 pass-12 round 3 (final editor) · reworded · CentroidChart caption names the two nearest specimens and their ranks from figures.json ("␣externalToEVA is the nearest of all 50,257 tokens and ␣RandomRedditor 51st"); tested against the shipped file

## C-158 · §7 ranked chart: every ratio on every tokenizer lies between 1x and 24x
- claim: In the §7 ranked bar chart (selected tokenizer as the bar, the other two as marks, doubling axis 1x to 24x) every language's ratio vs English on every tokenizer lies in [1, 24); the largest is GPT-2 Tamil 20.12 and the smallest English 1.00. Script families in the legend are Latin; Greek and Cyrillic; Arabic and Hebrew; Chinese, Japanese, Korean; Indic, Thai, Khmer; Armenian, Georgian, Ethiopic (SCRIPT_FAMILY_OF in taxStats.ts).
- locations:
  - src/lib/MultilingualTax.svelte ; src/lib/taxStats.ts (TAX_AXIS_MAX)
- type: computed
- verdict: TRUE
- confidence: HIGH
- volatility: stable (changes only if udhr.json is regenerated)
- source: lane C pass-12 notes: node script encoding every udhr.json passage with gpt-tokenizer r50k/cl100k/o200k; taxStats.test.ts "fits every ratio on every tokenizer between 1x and the axis end" (re-run 2026-12-08, passes)
- quote: |
    max GPT-2 Tamil 20.12 ; min English 1.00 ; all ratios in [1, 24)
- history:
  - 2026-12-08 pass-12 · TRUE · new chart; all ratios computed live by allStats, none typed in prose

## C-159 · §5 figures: pre-tokenizer alternatives, whole vs pieces, digit groups vs place value
- claim: (a) The cl100k alternatives shown in PatternFigure join back into the shipped regex and cut the same chunks as pretokenize.ts; (b) in o200k the whole "~\n//" is 2 tokens and the pieces "~" + "\n//" counted apart are 3; (c) PlaceValueFigure shows o200k digit groups against place value, each group's worth computed with BigInt.
- locations:
  - src/lib/PatternFigure.svelte ; src/lib/patternParts.ts ; src/lib/WholeVsPieces.svelte ; src/lib/PlaceValueFigure.svelte ; src/lib/TokenizerInternals.svelte
- type: computed
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: patternParts.test.ts ("joins back into the shipped cl100k regex", "cuts the same chunks as the shipped pre-tokenizer"; re-run 2026-12-08, passes); (b) asserted in TokenizerInternals.test.ts per lane B notes (not re-run); (c) place-value arithmetic not independently re-checked here
- quote: |
    o200k "~\n//" -> 2 tokens ; "~" + "\n//" -> 3 (see C-097)
- history:
  - 2026-12-08 pass-12 · TRUE (a), (b) per tests; (c) UNVERIFIED here · new figures from lane B; no new numbers in prose
  - 2026-12-08 pass-12 round 2 · TRUE · PatternFigure caption now "Digits go in threes from the left: 2024 becomes 202|4 and 12345 becomes 123|45. A word keeps the space in front of it (␣don), and a full stop takes the line break after it." Re-run 2026-12-08 through pretokenize(cl100k): 2024 -> 202|4; 12345 -> 123|45; " don" one chunk; "end.\n\n" -> end | .\n\n | Next (the full stop takes the line breaks). Place-value sentence "the token 123 is worth 123 in 123 but 1,230,000 in 1234567" is arithmetic (123 x 10^4), not run through the figure code
  - 2026-12-08 pass-12 round 3 (final editor) · moved · PatternFigure now under "How both work"; caption no longer repeats the line-break rule
  - 2026-12-09 pass-12 follow-up · TRUE (c) · PlaceValueFigure worth() = BigInt(group) × 10^(digits after it); NumberTokens.test.ts "draws tokenizer groups against place-value groups" asserts 123=1,230,000, 456=4,560, 7=7 and 1=1,000,000, 234=234,000, 567=567 for 1234567; both rows sum to 1,234,567 (checked by hand)
  - 2026-12-09 pass-12 editor round · updated (b) · WholeVsPieces now uses "Yes.\n\nNo": cl100k whole 3 tokens (Yes|.⏎⏎|No), pieces "Yes." + "\n\nNo" 2 + 2 = 4 (o200k the same); figure moved beside PatternFigure under "How both work"; guard TokenizerInternals.test.ts. PatternFigure legend now "Punctuation and symbols, with one space before and line breaks after", matching cl100k's ` ?[^\s\p{L}\p{N}]+[\r\n]*` (the sample's ␣$ chunk). TRUE
  - 2026-12-09 pass-12 re-grade round · reworded · PatternFigure caption "How cl100k cuts a sentence; the small number on each chunk is the rule that cut it. Digit runs are cut from the left (12345 becomes 123|45), and a word keeps the space in front of it (␣don)." Legend: "Letters, with at most one space or symbol before them"; "Punctuation and symbols, with an optional space before and line breaks after". WholeVsPieces caption "Under cl100k, whole, the full stop and both line breaks are one token (.⏎⏎); cut apart, the breaks become a token of their own"; lead-in "a document split into pieces, as retrieval systems split it, can cost more than the same document counted whole". TRUE

## C-160 · §8 RequestLedger tool-prompt row: figures shown, gap worded "No published figure for this model"
- claim: The "Provider tool-use system prompt" row shows "497 tokens with tool choice auto or none; 589 with any or tool" for Sonnet 4.6 (from the TOOL_PROMPT table, Anthropic's pricing page). Where the table has none it reads "No published figure for this model; the row is zero and the real total can be higher", and "no published figure for any or tool, entered as zero" for the any/tool column of Fable 5.2 and Opus/Sonnet 5.5.
- locations:
  - src/lib/RequestLedger.svelte
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: volatile (Anthropic may publish figures)
- source: lane D pass-12 notes: figures unchanged from C-118 (verified in pass-11 against Anthropic's pricing page); RequestLedger.test.ts checks the Sonnet 4.6 title (497 / 589) and the row's token count. The "no published figure" wording applies to any row without a table entry; not re-fetched in pass-12
- quote: |
    no published figure for this model; the row is zero and the real total can be higher.
- history:
  - 2026-12-08 pass-12 · UNVERIFIED · new visible wording replaces the paragraph that listed all figures; re-check against the live Anthropic pricing page before deploy
  - 2026-12-08 pass-12 round 2 · reworded · RequestLedger.svelte:123 now "Anthropic publishes the size of the tool-use prompt it adds when tools are present; the row shows it where Anthropic gives a figure." Supersedes the "No published figure for this model" wording; claim now rests on C-118 (Anthropic publishes figures for some models); the gap itself is no longer asserted in prose
  - 2026-12-09 pass-12 follow-up · TRUE · re-fetched https://platform.claude.com/docs/en/about-claude/pricing: "| Claude Opus 5.5 | 286 tokens |  |" ; "| Claude Sonnet 5.5 | 286 tokens |  |" ; "| Claude Sonnet 4.6 | 497 tokens | 589 tokens |" ; "| Claude Haiku 5.5 | 286 tokens | 406 tokens |"; no Fable 5.2 row. TOOL_PROMPT matches; the row notes ("No published figure for this model" for Fable 5.2, "no published figure for any or tool, entered as zero" for Opus/Sonnet 5.5) match the empty cells. Zero with no tools matches "If you provide no `tools`, a tool choice of `none` uses 0 additional system prompt tokens"
  - 2026-12-22 pass 13 regrade · reworded · the tool-prompt note now sits under the table, prefixed "Tool-use prompt:"; the no-figure wording starts lower case ("no published figure for this model; the row is zero and the real total can be higher.")

## C-161 · §8 RequestLedger dollar bar: "Output is N% of the tokens and M% of the cost"
- claim: The dollar figure caption "The same request in dollars: input $X (solid), reserved output $Y (hatched), if the reply uses all of it. Output is N% of the tokens and M% of the cost" computes X, Y, N and M from the same rates as the totals line.
- locations:
  - src/lib/RequestLedger.svelte
- type: computed
- verdict: TRUE
- confidence: HIGH
- volatility: volatile (rates)
- source: lane D pass-12 notes say it is computed from the totals line's rates; RequestLedger.test.ts only checks the caption format (/Output is \d+%/) and the hatching, not the numbers
- quote: |
    none (derived live)
- history:
  - 2026-12-08 pass-12 · UNVERIFIED · new figure; numbers are computed, not typed, but not cross-checked by a test
  - 2026-12-09 pass-12 follow-up · TRUE · code read: inputUsd = inputTokens × inputPerM, outputUsd = output × outputPerM, from the same priced() model as totalUsd (their sum); caption shown only once the message is counted. RequestLedger.test.ts "sizes the dollar bar by tokens times rate" now checks X, Y, N and M against values computed from the table rate

## C-162 · §8 CachingSimulator break-even request in the new cost chart
- claim: The cumulative-cost chart marks as the break-even request the first request at which caching costs no more than not caching, equal to the estimator's (cacheEstimate) answer; an exact tie counts as break-even.
- locations:
  - src/lib/CachingSimulator.svelte
- type: computed
- verdict: TRUE
- confidence: MEDIUM
- volatility: stable
- source: CachingSimulator.test.ts "draws cumulative cost and marks the break-even request the estimator gives" and the tie case (lane D notes say it is tested request by request); not re-run in pass-12 by this fold
- quote: |
    break-even: ${k} (from the test)
- history:
  - 2026-12-08 pass-12 · TRUE · new chart replaces the lede sentence about read percentages (see C-117)

## C-184 · §3 toy: 351 characters, 38 distinct, 54 merges, 92 pieces, 190 tokens, 46% shorter; first merge "me"
- claim: §3 toy: 351 characters, 38 distinct, 54 merges, 92 pieces, 190 tokens, 46% shorter; first merge "me"
- locations:
  - src/lib/BpeAnimation.svelte
- type: computed
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: npm run gen:bpe plus a replay script, 2026-12-22
- quote: |
    wrote 54 merges; vocab 38 -> 92; tokens 351 -> 190
- history:
  - 2026-12-22 pass 13 · added · TRUE

## C-185 · §3 toy on new text: after all merges " summer" is one token and strawberry is still in ten pieces
- claim: §3 toy on new text: after all merges " summer" is one token and strawberry is still in ten pieces
- locations:
  - src/lib/BpeAnimation.svelte
- type: computed
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: bpe-merges.json and applyMerges; guarded in BpeAnimation.test.ts
- quote: |
    merges 29-31: " summe", " summer", " summer’s"; no "strawberry" in the training text
- history:
  - 2026-12-22 pass 13 · added · TRUE
  - 2026-12-22 pass 13 regrade · reworded · §3 now says the sonnet says "summer’s" twice, often enough for the toy to build ␣summer (merge 30 of 54, bpe-merges.json), and strawberry, which it never uses, is still in ten pieces

## C-186 · §3: the toy cuts at line breaks by its own choice; cl100k and o200k merge punctuation with a following newline, r50k does not
- claim: §3: the toy cuts at line breaks by its own choice; cl100k and o200k merge punctuation with a following newline, r50k does not
- locations:
  - src/lib/BpeAnimation.svelte
- type: computed
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: gpt-tokenizer encode of "of May,\n" and "a date?\n", 2026-12-22
- quote: |
    ',\n' and '?\n' are single tokens in cl100k_base and o200k_base
- history:
  - 2026-12-22 pass 13 · added · TRUE

## C-187 · §2: BERT-style tokenizers split an unlisted word into listed pieces and give [UNK] only when it cannot be assembled or is too long
- claim: §2: BERT-style tokenizers split an unlisted word into listed pieces and give [UNK] only when it cannot be assembled or is too long
- locations:
  - src/App.svelte (§2)
- type: sourced
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: https://raw.githubusercontent.com/google-research/bert/master/tokenization.py, fetched 2026-12-22
- quote: |
    if len(chars) > self.max_input_chars_per_word: output_tokens.append(self.unk_token) ... if is_bad: output_tokens.append(self.unk_token)
- history:
  - 2026-12-22 pass 13 · added · TRUE

## C-188 · §5: of the tokens only o200k_base has, about half are Latin-alphabet and much of the rest is other scripts, so its training text was probably more multilingual (an inference)
- claim: §5: of the tokens only o200k_base has, about half are Latin-alphabet and much of the rest is other scripts, so its training text was probably more multilingual (an inference)
- locations:
  - src/lib/TokenizerInternals.svelte
- type: computed
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: one-off script (not in the repo) over gpt-tokenizer cl100k/o200k tiktoken files by Unicode script, 2026-12-22
- quote: |
    114,965 only in o200k: Latin 51.3%, Cyrillic 11.8%, CJK 8.1%, Arabic 6.9%, Devanagari 3.4%, other 18.4%
- history:
  - 2026-12-22 pass 13 · added · TRUE

## C-189 · §7: Chinese needs fewer tokens than English on Gemma 4, Qwen 3.5+ and DeepSeek V4
- claim: §7: Chinese needs fewer tokens than English on Gemma 4, Qwen 3.5+ and DeepSeek V4
- locations:
  - src/lib/MultilingualTax.svelte
- type: computed
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: temporary vitest probe over allStats, 2026-12-22
- quote: |
    Gemma 4 31 vs 32, Qwen 3.5+ 27 vs 33, DeepSeek V4 27 vs 33; no language ties English exactly
- history:
  - 2026-12-22 pass 13 · added · TRUE

## C-190 · §7: the Amharic passage is 206 o200k tokens with U+1361, 187 with spaces, and no letter gets a token of its own (103 characters, two tokens each)
- claim: §7: the Amharic passage is 206 o200k tokens with U+1361, 187 with spaces, and no letter gets a token of its own (103 characters, two tokens each)
- locations:
  - src/lib/MultilingualTax.svelte
- type: computed
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: MultilingualTax.test.ts and a built-page Playwright count, 2026-12-22
- quote: |
    206 chips form 103 groups of 2; none of the 43 distinct letters encodes to one token
- history:
  - 2026-12-22 pass 13 · added · TRUE

## C-191 · §4: 1234567 is three tokens on GPT-4o, DeepSeek V4, GPT-2, GPT-4 and Llama 3, seven on Gemma 4 and Qwen 3.5+; 123 is worth 1,230,000 at the front
- claim: §4: 1234567 is three tokens on GPT-4o, DeepSeek V4, GPT-2, GPT-4 and Llama 3, seven on Gemma 4 and Qwen 3.5+; 123 is worth 1,230,000 at the front
- locations:
  - src/lib/NumberTokens.svelte
- type: computed
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: NumberTokens.test.ts with the shipped tokenizers, 2026-12-22
- quote: |
    1|2|3|4|5|6|7 on Gemma 4 and Qwen
- history:
  - 2026-12-22 pass 13 · added · TRUE

## C-192 · Typed strings a tokenizer marks as special are encoded as plain text by all seven tokenizers; Qwen and DeepSeek non-special added tokens stay single tokens
- claim: Typed strings a tokenizer marks as special are encoded as plain text by all seven tokenizers; Qwen and DeepSeek non-special added tokens stay single tokens
- locations:
  - src/lib/tokenize.ts
- type: computed
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: src/lib/tokenize.special.test.ts; added_tokens in the pinned tokenizer files, 2026-12-22
- quote: |
    Qwen <think> and <tool_call>, DeepSeek <think> and <｜User｜> give 1 token
- history:
  - 2026-12-22 pass 13 · added · TRUE

## C-193 · §6: davinci-instruct-beta answered SolidGoldMagikarp with "distribute"; TheNitromeFan came back as 182 and ChatGPT was later patched
- claim: §6: davinci-instruct-beta answered SolidGoldMagikarp with "distribute"; TheNitromeFan came back as 182 and ChatGPT was later patched
- locations:
  - src/lib/GlitchTokens.svelte
- type: sourced
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: https://www.lesswrong.com/posts/aPeJE8bSo6rAFoLqg/solidgoldmagikarp-plus-prompt-generation (greaterwrong mirror), fetched 2026-12-22
- quote: |
    ' SolidGoldMagikarp' > 'distribute'; ' TheNitromeFan' was repeated back as '182'; UPDATE (14th Feb 2023): ChatGPT appears to have been patched!
- history:
  - 2026-12-22 pass 13 · added · TRUE

## C-194 · §6: rawdownloadcloneembedreportprint was cut short the same way under all twelve prompt variants
- claim: §6: rawdownloadcloneembedreportprint was cut short the same way under all twelve prompt variants
- locations:
  - src/lib/GlitchTokens.svelte
- type: sourced
- verdict: UNVERIFIED
- confidence: LOW
- volatility: stable
- source: same LessWrong post, footnote 5; quoted from the reviewer’s fetch, NOT re-fetched by the implementer
- quote: |
    This level of consistency was only seen for one other token, ' rawdownloadcloneembedreportprint'
- history:
  - 2026-12-22 pass 13 · added · UNVERIFIED

## C-195 · §6 cards: petertodd answers read as antagonist/tyrant; davinci-003 poems mostly praise Leilan; externalToEVA is one of ten Kerbal tokens; its "senal" completion is in post I; RandomRedditorWithNo answered S-A-N-M-A-K-E-R-E
- claim: §6 cards: petertodd answers read as antagonist/tyrant; davinci-003 poems mostly praise Leilan; externalToEVA is one of ten Kerbal tokens; its "senal" completion is in post I; RandomRedditorWithNo answered S-A-N-M-A-K-E-R-E
- locations:
  - src/lib/GlitchTokens.svelte
- type: sourced
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: LessWrong petertodd phenomenon, posts I and III, fetched 2026-12-22 (the Leilan sentence rests on pass-13 F91 and was not re-fetched)
- quote: |
    words such as 'antagonist', 'antagonism', 'tyrant', 'despot'; So that's ten glitch tokens originating from Kerbal Space Program.
- history:
  - 2026-12-22 pass 13 · added · TRUE

## C-196 · §10: dividing characters by four badly undercounts tokens for Chinese, Japanese, Thai and Amharic (it does not fail for all non-English text)
- claim: §10: dividing characters by four badly undercounts tokens for Chinese, Japanese, Thai and Amharic (it does not fail for all non-English text)
- locations:
  - src/lib/FieldGuide.svelte
- type: computed
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: o200k_base countTokens over src/lib/data/udhr.json, 2026-12-22
- quote: |
    characters per token: zh 1.23, ja 1.18, th 2.08, am 0.50 (en 5.15, de 4.32, fr 4.54)
- history:
  - 2026-12-22 pass 13 · added · TRUE

## C-197 · §8: Claude counted 1.36 to 1.73 times o200k tokens on identical files (Opus 4.8 to Fable 5.1, not any current table model)
- claim: §8: Claude counted 1.36 to 1.73 times o200k tokens on identical files (Opus 4.8 to Fable 5.1, not any current table model)
- locations:
  - src/lib/CostCalculator.svelte
- type: sourced
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: https://playcode.io/blog/real-price-of-frontier-models (updated 2026-09-02), re-fetched 2026-12-22
- quote: |
    On identical files, it produces 1.36-1.73x GPT's token count.
- history:
  - 2026-12-22 pass 13 · added · TRUE

## C-198 · §8 images: the OpenAI figure uses gpt-6-astra at $10 per million input tokens: $143.64 per thousand phone photos at default, $29.42 at detail high
- claim: §8 images: the OpenAI figure uses gpt-6-astra at $10 per million input tokens: $143.64 per thousand phone photos at default, $29.42 at detail high
- locations:
  - src/lib/ImageTokens.svelte
- type: pricing
- verdict: being re-checked 2026-12-22
- confidence: HIGH
- volatility: volatile
- source: https://developers.openai.com/api/docs/pricing and /guides/images-vision, re-fetched 2026-12-22 by the reviewer; arithmetic tested
- quote: |
    14,364 tokens default, 2,942 high; the guide lists gpt-6-astra, no gpt-6.2/6.3
- history:
  - 2026-12-22 pass 13 · added · TRUE
  - 2026-12-22 pass 13 regrade · UNVERIFIED for now: being re-checked 2026-12-22 (records say the $10 GPT-6 Astra rate needs a re-read before deploy). Caption now says the older Astra stands in because OpenAI’s image guide gives no sizes for GPT-6.3 Astra (as reported by the reviewer, not re-checked)

## C-199 · §8 OpenAI rows: GPT-6.3 Astra $8/$40, GPT-6.2 Sol $2/$10, GPT-6 Luna $0.10/$0.50, GPT-5.5 $5/$30, GPT-5.4 mini $0.75/$4.50, GPT-4o $2.50/$10; long-context rates above 272K; 1,024-token cache minimum from 5.6; GPT-4o snapshots shut down 2027-01-14
- claim: §8 OpenAI rows: GPT-6.3 Astra $8/$40, GPT-6.2 Sol $2/$10, GPT-6 Luna $0.10/$0.50, GPT-5.5 $5/$30, GPT-5.4 mini $0.75/$4.50, GPT-4o $2.50/$10; long-context rates above 272K; 1,024-token cache minimum from 5.6; GPT-4o snapshots shut down 2027-01-14
- locations:
  - src/lib/data/pricing.ts
- type: pricing
- verdict: TRUE
- confidence: HIGH
- volatility: volatile
- source: https://developers.openai.com/api/docs/pricing (and model pages), fetched 2026-12-22; /deprecations, /guides/prompt-caching (GPT-5.5 long cached $1.00 from LiteLLM)
- quote: |
    prompts with >272K input tokens are priced at 2x input and 1.5x output; 1,024 tokens for GPT-5.6 and later
- history:
  - 2026-12-22 pass 13 · added · TRUE
  - 2026-12-22 pass 13 regrade · TRUE · GPT-6.1 Terra added ($1/$5, cached $0.05, write $1.25, long-context above 272K) by e6bf431 from the provider pages; not re-fetched here. Cache reads are 5% of input (computed in CostReference.test.ts)

## C-200 · §8 Claude rows: Opus 5.6 $4/$20, Sonnet 5.6 $2/$10, Fable 5.2 $8/$40, Haiku 5.5 $0.10/$0.50 ($0.50/$2.50 over 100K), Sonnet 4.6 $3/$15; cache minimum 512 (4.6: 1,024); tool prompt 285, Haiku 286/406, 4.6 497/589
- claim: §8 Claude rows: Opus 5.6 $4/$20, Sonnet 5.6 $2/$10, Fable 5.2 $8/$40, Haiku 5.5 $0.10/$0.50 ($0.50/$2.50 over 100K), Sonnet 4.6 $3/$15; cache minimum 512 (4.6: 1,024); tool prompt 285, Haiku 286/406, 4.6 497/589
- locations:
  - src/lib/data/pricing.ts
- type: pricing
- verdict: TRUE
- confidence: HIGH
- volatility: volatile
- source: platform.claude.com/docs pricing, prompt-caching, tool-use overview, fetched 2026-12-22
- quote: |
    a request whose prompt is over 100,000 tokens pays higher prices
- history:
  - 2026-12-22 pass 13 · added · TRUE

## C-201 · §8 Gemini rows: 4 Carbon $4/$20, Neon $3/$15, Hydrogen $1.50/$7.50, 3.8 Flash $0.75/$3.75 doubling 2027-01-01, 3.5 Flash-Lite $0.30/$2.50; Gemini 4 reprocesses 2,050 tokens and charges 1.25x for cache writes from 2027-01-12
- claim: §8 Gemini rows: 4 Carbon $4/$20, Neon $3/$15, Hydrogen $1.50/$7.50, 3.8 Flash $0.75/$3.75 doubling 2027-01-01, 3.5 Flash-Lite $0.30/$2.50; Gemini 4 reprocesses 2,050 tokens and charges 1.25x for cache writes from 2027-01-12
- locations:
  - src/lib/data/pricing.ts
- type: pricing
- verdict: TRUE
- confidence: HIGH
- volatility: volatile
- source: https://ai.google.dev/gemini-api/docs/pricing and /caching, 2026-12-22
- quote: |
    When a turn adds fewer than 2,050 tokens... Gemini reprocesses the last 2,050 tokens; Starting January 12, 2027, cache writes on all Gemini 4 models cost 1.25x
- history:
  - 2026-12-22 pass 13 · added · TRUE
  - 2026-12-22 pass 13 regrade · TRUE · Gemini Helium added ($1.50/$7.50, cached $0.075) by e6bf431. Google counts Helium as a Gemini 4 model (models page heading "All Gemini 4 models" and its table, read 2026-12-22; no explicit sentence), so the 1.25x cache-write charge from 2027-01-12 and the 2,050-token holdback apply to it; those two come from the pricing.ts row only (UNVERIFIED for Helium, being re-checked 2026-12-22)

## C-202 · §8: Gemini 3.5 Flash-Lite needs at least 4,096 input tokens to cache
- claim: §8: Gemini 3.5 Flash-Lite needs at least 4,096 input tokens to cache
- locations:
  - src/lib/data/pricing.ts
- type: pricing
- verdict: UNVERIFIED
- confidence: LOW
- volatility: volatile
- source: Gemini caching page quoted by the reviewer; not re-fetched; its per-model table omits 3.5 Flash-Lite
- quote: |
    Requests need at least 4,096 input tokens on Gemini 4 and Gemini 3 models
- history:
  - 2026-12-22 pass 13 · added · UNVERIFIED

## C-203 · §8: deepseek-flash is DeepSeek-V4.1-Flash-1214 at peak $0.30/$1.20 (cached $0.006), off-peak half; its tokenizer.json matches the pinned V4.1 Flash one
- claim: §8: deepseek-flash is DeepSeek-V4.1-Flash-1214 at peak $0.30/$1.20 (cached $0.006), off-peak half; its tokenizer.json matches the pinned V4.1 Flash one
- locations:
  - src/lib/data/pricing.ts
- type: pricing
- verdict: TRUE
- confidence: HIGH
- volatility: volatile
- source: api-docs.deepseek.com/quick_start/pricing and the Hugging Face tree API, 2026-12-22
- quote: |
    git blob oid 6a15814dd25c on both
- history:
  - 2026-12-22 pass 13 · added · TRUE

## C-204 · §7: four characters a token against the UDHR passages on GPT-4o
- claim: On GPT-4o’s tokenizer the English version of the passage averages 5.2 characters per token, Chinese and Japanese about 1.2, Thai 2.1 and Amharic 0.5.
- locations:
  - src/lib/MultilingualTax.svelte tax-rule
- type: computed
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: recomputed from src/lib/data/udhr.ts with o200k in MultilingualTax.test.ts
- quote: |
    the English version of the passage averages 5.2
- history:
  - 2026-12-22 pass 13 regrade · added · TRUE

## C-205 · §10 caching rule: a changed byte costs the discount on what follows
- claim: One changed byte near the top of a prompt loses the cache discount on everything after it (on Claude and GPT-6 the miss is billed at the write price).
- locations:
  - src/lib/FieldGuide.svelte
- type: factual
- verdict: TRUE
- confidence: MEDIUM
- volatility: volatile
- source: provider cache rules in C-110 and C-118; not re-fetched
- quote: |
    costs you the discount on everything after it
- history:
  - 2026-12-22 pass 13 regrade · added · TRUE

## C-206 · §8: long prompts change the price of the whole request
- claim: Above 100,000 input tokens Claude Haiku 5.5 charges five times its usual rate; above 272,000 the GPT-6 models and GPT-5.5 charge twice as much for input and half as much again for output, for the whole request.
- locations:
  - src/lib/CostCalculator.svelte long-prompts
- type: pricing
- verdict: TRUE
- confidence: HIGH
- volatility: volatile
- source: derived from pricing.ts longContext rows (verified 2026-12-22), pinned by test
- quote: |
    Long prompts can cost more per token, for the whole request
- history:
  - 2026-12-22 pass 13 regrade · added · TRUE

## C-207 · §8: price per token is not price per task
- claim: A cheaper model that needs a second try or writes a longer answer can cost more for the same finished job.
- locations:
  - src/lib/CostCalculator.svelte cost-takeaway
- type: factual
- verdict: TRUE
- confidence: MEDIUM
- volatility: stable
- source: follows from per-token billing; §10 cites §8 for it; no external source
- quote: |
    A price per token is not a price per task.
- history:
  - 2026-12-22 pass 13 regrade · added · TRUE

## C-208 · §8 cache table: cache reads as a share of input, including Terra and Helium
- claim: Cache reads are 5% of input on GPT-6.3 Astra, GPT-6.2 Sol, GPT-6.1 Terra and the Gemini 4 models (Helium among them), 10% on GPT-6 Luna.
- locations:
  - src/lib/CostReference.svelte cache-reference
- type: pricing
- verdict: TRUE
- confidence: HIGH
- volatility: volatile
- source: computed from pricing.ts rows in CostReference.test.ts
- quote: |
    5% of input on the Gemini 4 models (Helium among them), 10% on 3.8 Flash and 3.5 Flash-Lite
- history:
  - 2026-12-22 pass 13 regrade · added · TRUE

## C-209 · §8: where to see cache hits in OpenAI and Anthropic responses
- claim: OpenAI reports cache hits in usage.input_tokens_details.cached_tokens; Anthropic in usage.cache_read_input_tokens, with writes in usage.cache_creation_input_tokens.
- locations:
  - src/lib/CostReference.svelte cache-usage
- type: attribution
- verdict: being re-checked 2026-12-22
- confidence: MEDIUM
- volatility: medium
- source: OpenAI half: C-091; Anthropic field names taken from the plan, not verified
- quote: |
    usage.cache_read_input_tokens
- history:
  - 2026-12-22 pass 13 regrade · added · being re-checked 2026-12-22 · Anthropic half UNVERIFIED

## C-210 · §8 request ledger: default totals and what caching would save
- claim: On the defaults (Claude Opus 5.6) the ledger shows 5,325 input tokens, $0.0253 a request and $253.00 a month; caching everything before the new message (80% hits) saves $150.07.
- locations:
  - src/lib/RequestLedger.svelte ledger-cuts
- type: computed
- verdict: TRUE
- confidence: HIGH
- volatility: volatile
- source: hand calculation matched on the built page; RequestLedger.test.ts pins 150.07; rates from pricing.ts
- quote: |
    Cache everything before the new message (80% hits)
- history:
  - 2026-12-22 pass 13 regrade · added · TRUE

## C-211 · §8 caching note: what the estimate assumes on GPT-6
- claim: The estimate bills each call’s unique tokens as plain input; on GPT-6 that takes explicit cache mode with the breakpoint at the end of the shared prefix, and by default OpenAI writes them to the cache too, at 1.25x input.
- locations:
  - src/lib/CachingSimulator.svelte cache-note
- type: attribution
- verdict: being re-checked 2026-12-22
- confidence: LOW
- volatility: volatile
- source: UNVERIFIED: taken from the plan; only research/editorial/verification-2026-12-10.md supports implicit breakpoints and 1.25x writes
- quote: |
    On GPT-6 that takes explicit cache mode
- history:
  - 2026-12-22 pass 13 regrade · added · being re-checked 2026-12-22

## C-212 · Licences of shipped tokenizers, fonts and images ship in full
- claim: Every upstream licence (Llama 3 agreement, use policy and notice, tiktoken and GPT-2 texts, Qwen copyright line) ships in full; the IM Fell font is the unmodified original.
- locations:
  - public/third-party-licenses.txt
  - src/lib/licenses.test.ts
- type: attribution
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: commit a7ecaeb (licence texts checked by sha256) and licenses.test.ts
- quote: |
    Meta Llama 3 is licensed under the Meta Llama 3 Community License
- history:
  - 2026-12-22 pass 13 regrade · added · TRUE

## C-213 · §4 lede: the four newer tokenizers agree on the default text
- claim: Gemma 4, Qwen, DeepSeek and o200k (used by GPT-4o and GPT-5) land within two tokens of each other on the default text (23, 22, 22, 24); the three older ones need more (52, 29, 27). GPT-6, Claude and the newest Gemini tokenizers are not public.
- locations:
  - src/App.svelte #comparison lede
- type: computed
- verdict: TRUE
- confidence: HIGH
- volatility: medium
- source: running page 2026-12-22; "not public" from C-111 and C-094, not re-fetched
- quote: |
    land within two tokens of each other on the default three-language text
- history:
  - 2026-12-22 pass 13 regrade · added · TRUE

## Archived

<!-- Archived claims move here with full history preserved. Empty for now. -->

## C-163 · §7 map caption: where the 1892 plate spends its detail
- claim: Gerland's language plate has eight insets that enlarge regions where languages crowd together, from the Bering Strait to Melanesia; a tokenizer instead spends detail where its training text is.
- locations:
  - src/App.svelte (§7 Plate caption)
- type: factual (image)
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: public/imagery/berghaus-sprachen-1892.webp, viewed 2026-12-09
- quote: |
    Insets on the plate: I Beringstrasse, II Californische Sprachen, III Centralamerika, IV Östliches Centraleuropa, V Die Sprachen des oberen Nil, VI Central-Asien, VII Pamirsprachen, VIII Melanesien
- history:
  - 2026-12-09 pass-12 editor round · TRUE · replaces "Europe is drawn in dense detail, Africa and inner Asia in broad, unsegmented blocks", which the plate contradicts (Africa is subdivided and labelled on the main map; Central Asia, the Pamirs and the upper Nile have insets of their own)
  - 2026-12-09 pass-12 re-grade round · reworded · last clause "and most of that text is in a few languages". TRUE
  - 2026-12-09 pass-12 re-grade 3 · trimmed · plate caption drops the "plate XIV ..." clause; the remaining clauses are unchanged. TRUE

## C-164 · §9 timeline 2024 card: o200k
- claim: GPT-4o ships o200k, a vocabulary about twice the size of cl100k; in §7, Hindi falls from 5.5 times as many tokens as English to 1.6.
- locations:
  - src/lib/FrontierTimeline.svelte (2024 "Bigger vocabularies: o200k")
- type: factual + computed
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: https://openai.com/index/hello-gpt-4o/ (fetched 2026-12-09, HTTP 200); vocabulary sizes C-050; Hindi ratios C-103 (cl100k 182/33 = 5.52, o200k 54/33 = 1.64)
- quote: |
    "These 20 languages were chosen as representative of the new tokenizer's compression across different language families"
    (OpenAI's own Hindi example is "Hindi 2.9x fewer tokens (from 90 to 31)", a different sentence; the card quotes §7's UDHR figures)
- history:
  - 2026-12-09 pass-12 editor round · TRUE · split from the old "o200k and the Byte Latent Transformer" card; new cite links the GPT-4o announcement
  - 2026-12-09 pass-12 re-grade round · reworded · card now "... and cuts Hindi’s cost relative to English by more than two thirds (§7). So far the labs’ answer to the multilingual tax has been a bigger vocabulary." 1.64 / 5.52 = 0.30 (C-103). Title "o200k: a bigger vocabulary". TRUE

## C-165 · §9 timeline 2026 card: HAT
- claim: Aleph Alpha converts Llama 3.1 8B and 70B into byte-level models: an encoder packs the bytes of each word into one vector for the Llama backbone. The converted models improve on the original Llama 3.1 in most benchmarks.
- locations:
  - src/lib/FrontierTimeline.svelte (2026 "HAT: a byte-level Llama at 70B")
- type: factual
- verdict: TRUE
- confidence: HIGH (abstract)
- volatility: stable
- source: https://arxiv.org/abs/2603.15953 "A Family of LLMs Liberated from Static Vocabularies", Aleph Alpha, submitted 16 Mar 2026 (fetched 2026-12-09)
- quote: |
    "converting the Llama 3.1 8B and 70B models into the HAT architecture" ; "an encoder transformer aggregates bytes into word embeddings" ; "improving on the original Llama 3.1 in most benchmarks"
- history:
  - 2026-12-09 pass-12 re-grade round · TRUE · added on the §9 re-grade's advice (the timeline ended a year before the essay's date)
  - 2026-12-09 pass-12 re-grade 3 · reworded · HAT card: "The converted models beat the original Llama 3.1 on most benchmarks" (was "beat ... at"). Wording only. TRUE
  - 2026-12-22 pass 13 · §9: the gain over Llama 3.1 comes after further training and tuning in English and German (arxiv.org/abs/2603.15953; verifier quote "subsequent supervised fine-tuning and direct preference optimization in English and German ... improving on the original Llama 3.1 in most benchmarks"; abstract checked by the reviewer)


## C-166 · o200k is the tokenizer of GPT-4o and GPT-5
- claim: OpenAI's o200k tokenizer was introduced with GPT-4o and GPT-5 still uses it; the page labels it "GPT-4o/GPT-5".
- locations:
  - src/App.svelte §4 lede ("OpenAI’s, which GPT-4o introduced and GPT-5 still uses")
  - src/lib/TokenizerComparison.svelte, NumberTokens.svelte, MultilingualTax.svelte (labels "GPT-4o/GPT-5")
- type: factual
- verdict: TRUE
- confidence: HIGH (library source)
- volatility: volatile (a later OpenAI model may change tokenizer)
- source: https://github.com/openai/tiktoken/blob/main/tiktoken/model.py (fetched 2026-12-09)
- quote: |
    MODEL_PREFIX_TO_ENCODING: "gpt-5": "o200k_base" ; "gpt-4o-": "o200k_base" ; MODEL_TO_ENCODING: "gpt-5": "o200k_base", "gpt-4o": "o200k_base". No gpt-6 entry; "gpt-oss-": "o200k_harmony" (o200k_base ranks plus special tokens).
- history:
  - 2026-12-09 pass-12 recent tokenizers · TRUE · added with the new §4 rows

## C-167 · Gemma 4 shares its tokenizer with Gemini
- claim: Google's open Gemma 4 models use the same tokenizer as Gemini; Google's SDK counts some earlier Gemini models (3.1, 3.5) with it, and no priced Gemini model.
- locations:
  - src/App.svelte §4 lede ("the one Google’s open Gemma 4 models share with Gemini")
  - src/lib/CostCalculator.svelte estimate tooltip ("the Gemma 4 tokenizer, which Gemma shares with earlier Gemini models")
  - src/lib/data/pricing.ts header comment; src/lib/TokenizerComparison.svelte comment
- type: attribution
- verdict: TRUE (for "Gemini" without a version; the report cites "Gemini Team (2025)")
- confidence: HIGH
- volatility: volatile (the SDK map grows)
- source: https://arxiv.org/abs/2607.02770 (Gemma 4 Technical Report §2.4) ; https://github.com/googleapis/python-genai/blob/main/google/genai/_local_tokenizer_loader.py (fetched 2026-12-09)
- quote: |
    "We use the same tokenizer as Gemini Team (2025) that is, a SentencePiece tokenizer (Kudo and Richardson, 2018) with split digits, preserved whitespace, and byte-level encodings. The vocabulary has 262k entries."
    _GEMINI_MODELS_TO_HUGGINGFACE_TOKENIZER_NAMES = {"gemini-3.5-flash": "gemma4", "gemini-3.1-flash-lite": "gemma4", "gemini-3.1-pro-preview": "gemma4"}; "gemma4": "google/gemma-4-E4B-it". No gemini-4-* or gemini-3.8-* key in any map.
    gemini-3.5-flash is deprecated and routes to gemini-3.6-flash (aistudio.google.com/docs/deprecations), so the §4 column is named "Gemma 4", not a Gemini version.
- history:
  - 2026-12-09 pass-12 recent tokenizers · TRUE · added; qwen refute-check of the tooltip: NOT REFUTED
  - 2026-12-09 pass-12 recent tokenizers, editor round · reworded · §4 lede now "Gemma 4’s, which some earlier Gemini models also use" (was "the one Google’s open Gemma 4 models share with Gemini", which read as current Gemini); tooltip now "Google publishes no tokenizer for this model. We count with Gemma 4’s, which some earlier Gemini models use, as a stand-in." TRUE against the SDK map (gemini-3.1/3.5 only)
  - 2026-12-09 pass-12 recent tokenizers, editor round 2 · §4 lede no longer mentions Gemini (each fact once: the Gemini link stays in §8's tooltip and CostReference). Evidence note: the Gemma 4 report says "We use the same tokenizer as Gemini Team (2025)", which cites the Gemini 2.5 report, yet the SDK maps gemini-2.5 to gemma3; the page relies only on the SDK map (3.1 and 3.5 → gemma4).
  - 2026-12-09 pass-12 recent tokenizers, editor round 3 · FACT fix · the §8 tokenizer cell still read "o200k stand-in" for Gemini rows counted with Gemma 4; now "Gemma 4 stand-in" (test added). Also FACT fix nearby: "All three providers halve the rate in a Batch API" became wrong once DeepSeek joined the table (its pricing page lists no batch API); now "OpenAI, Anthropic and Google".

## C-168 · §4 lede: today's four within two tokens on the default text; GPT-2 more than twice
- claim: On the default three-language text, the four tokenizers in use today are within two tokens of each other, and GPT-2 needs more than twice as many; the presets part ways on emoji sequences, IDs full of digits and, for GPT-2, code.
- locations:
  - src/App.svelte §4 lede
- type: computed
- verdict: TRUE
- confidence: HIGH
- volatility: stable (pinned vocabularies)
- source: computed locally 2026-12-09 (tokenize.ts, gpt-tokenizer 4.1.2, pinned HF vocabularies)
- quote: |
    three-language: o200k 23, gemma4 22, qwen35 22, deepseek4 24, gpt2 52, cl100k 29, llama3 27
    emoji: 23 / 18 / 31 / 24 (today's four); IDs: 36 / 54 / 52 / 35; Python: today's 20–24, gpt2 36
- history:
  - 2026-12-09 pass-12 recent tokenizers · TRUE · replaces the "GPT-2 needs more than twice GPT-4o" sentence; guarded by TokenizerComparison.test.ts
  - 2026-12-09 pass-12 recent tokenizers, editor round · reworded · lede: "today’s four land within two tokens of each other"; "first group"/"second" instead of "top row"/"bottom row" (the grid wraps on phones). Numbers unchanged. qwen refute-check NOT REFUTED
  - 2026-12-09 pass-12 recent tokenizers, editor round 2 · lede now "The presets show where today’s four part ways: emoji sequences and IDs full of digits." Dropped "for GPT-2, code": GPT-2 trails by less on Python (36 vs 20–24) than on the default text (52 vs 22–24).

## C-169 · How the new tokenizers cut digits
- claim: DeepSeek V4, like GPT-4, GPT-4o and Llama 3, cuts a digit run into groups of up to three from the left; Gemma 4 and Qwen give each digit its own token.
- locations:
  - src/lib/NumberTokens.svelte (lead paragraph and the thousands-separator note)
  - src/lib/FieldGuide.svelte ("Measure numbers and whitespace" row)
- type: computed
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: computed locally 2026-12-09
- quote: |
    1234567 → o200k/cl100k/llama3/deepseek4 123|456|7 ; gemma4/qwen35 1|2|3|4|5|6|7 ; gpt2 123|45|67
    1,234,567 → deepseek4 1|,|234|,|567 ; gemma4/qwen35 1|,|2|3|4|,|5|6|7
    Gemma 4 report: "a SentencePiece tokenizer ... with split digits"
- history:
  - 2026-12-09 pass-12 recent tokenizers · TRUE · added
  - 2026-12-09 pass-12 recent tokenizers, editor round · FACT fix · "no token’s value depends on the digits after it" was FALSE (the digit 1 is worth 1,000,000 in 1234567); now "a long number costs more tokens, but the cuts always follow place value" (qwen flagged "one decimal place" as ambiguous). "DeepSeek" narrowed to "DeepSeek V4": the DeepSeek LLM paper (arXiv:2401.02954) says "We also chose to split numbers into individual digits." qwen refute-check NOT REFUTED
  - 2026-12-09 pass-12 recent tokenizers, editor round 3 · FieldGuide row now gives the counts: "1234567 is three tokens for GPT-4, GPT-4o, DeepSeek V4 and Llama 3 and seven for Gemma 4 and Qwen". Re-derived by the editor. TRUE

## C-170 · §7 caption: Gemma 4's worst case; Chinese on Qwen and DeepSeek
- claim: Gemma 4 has the smallest worst case of the six tokenizers (no passage costs it three times as many tokens as English); Qwen and DeepSeek, both from Chinese labs, need almost a fifth fewer tokens for Chinese than for English. GPT-4o narrows the gap for every language (unchanged).
- locations:
  - src/lib/MultilingualTax.svelte figcaption
- type: computed
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: computed locally 2026-12-09 (taxStats.allStats on the UDHR Article 1 passages)
- quote: |
    largest ratio: gemma4 2.78 (Khmer), qwen35 5.70, o200k 6.24, deepseek4 7.06, cl100k 10.00, gpt2 20.12
    zh-Hans: qwen35 0.82, deepseek4 0.82 (gemma4 0.97); Amharic o200k 6.24 → gemma4 2.59
    Qwen is Alibaba's model family; DeepSeek is a Hangzhou-based lab.
- history:
  - 2026-12-09 pass-12 recent tokenizers · TRUE · replaces "none of the three tokenizers closes it"; the axis now starts at 0.5× so ratios below 1 draw a bar
  - 2026-12-09 pass-12 recent tokenizers, editor round · reworded · "GPT-4o narrows GPT-4’s gap for every language"; "for the Chinese passage than for the English one" (one passage; Gemma 4 is also below 1× at 0.97). qwen refute-check NOT REFUTED
  - 2026-12-09 pass-12 recent tokenizers, editor round 2 · button label "GPT-4o/GPT-5 (since 2024)" (GPT-5 is not from 2024); caption adds "pick them with the buttons above".

## C-171 · §8 DeepSeek V4.1 Flash row
- claim: DeepSeek V4.1 Flash (API model deepseek-flash, serving DeepSeek-V4.1-Flash-1017) costs $0.30 input, $1.20 output, $0.006 cached input per 1M tokens at peak rate (01:00–04:00 and 06:00–10:00 UTC on weekdays other than Chinese public holidays); other hours cost half. Its count is exact with the open DeepSeek V4 tokenizer.
- locations:
  - src/lib/data/pricing.ts (deepseek-flash row and note)
  - src/lib/CostReference.svelte ("DeepSeek: the model’s open tokenizer counts exactly ...; DeepSeek also offers it as a download")
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: volatile
- source: https://api-docs.deepseek.com/quick_start/pricing (fetched 2026-12-09) ; https://api-docs.deepseek.com/quick_start/token_usage ; tokenizer: huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash @ 314113f8 (see src/lib/data/vocab/LICENSES.md)
- quote: |
    "MODEL VERSION | DeepSeek-V4.1-Flash-1017" ; "1M INPUT TOKENS (CACHE HIT) | OFF-PEAK $0.003 | PEAK $0.006" ; "(CACHE MISS) | OFF-PEAK $0.15 | PEAK $0.3" ; "1M OUTPUT TOKENS | OFF-PEAK $0.6 | PEAK $1.2" ; "Off-peak rates are half of the peak rates. Peak hours are 01:00 - 04:00 and 06:00 - 10:00 UTC, Monday through Friday, excluding Chinese public holidays."
    "You can run the demo tokenizer code in the following zip package to calculate the token usage for your input/output."
    LiteLLM deepseek-flash: 3e-07 / 1.2e-06 / 6e-09 per token (matches peak).
- history:
  - 2026-12-09 pass-12 recent tokenizers · TRUE · added; pricing-freshness audit OK; qwen refute-check NOT REFUTED
  - 2026-12-09 pass-12 recent tokenizers, editor round · reworded · CostReference: "the tokenizer is open, so this page counts your text exactly; DeepSeek also offers it as a download, and the API’s usage field adds the chat-format tokens". token_usage page: "The actual number of tokens processed each time is based on the model's return". TRUE
  - 2026-12-09 pass-12 recent tokenizers, editor round 2 · FACT narrowed · "the API’s usage field adds the chat-format tokens" went beyond the source; now "reports the billed count, which also includes the chat-format tokens" (chat_template in DeepSeek's own tokenizer_config.json). Editor confirmed DeepSeek's download deepseek_v4_tokenizer.zip equals the shipped vocab, merges and pre-tokenizer.

## C-172 · §8 DeepSeek caching rules
- claim: DeepSeek bills a cache hit at 2% of input, caching is on by default, writes cost nothing extra, no minimum prefix is listed, and an unused cache is cleared usually within a few hours to a few days.
- locations:
  - src/lib/CostReference.svelte (caching table row; lifetime list)
  - src/lib/cost.ts minimumCacheTokens (0 for DeepSeek)
- type: factual
- verdict: TRUE ("no extra charge" is by absence: the price table has no write line, as for OpenAI)
- confidence: HIGH
- volatility: volatile
- source: https://api-docs.deepseek.com/guides/kv_cache ; https://api-docs.deepseek.com/quick_start/pricing (fetched 2026-12-09)
- quote: |
    "The DeepSeek API Context Caching on Disk Technology is enabled by default for all users" ; "Once the cache is no longer in use, it will be automatically cleared, usually within a few hours to a few days." ; 0.006 / 0.30 = 2%.
- history:
  - 2026-12-09 pass-12 recent tokenizers · TRUE · added; qwen refute-check NOT REFUTED
  - 2026-12-09 pass-12 recent tokenizers, editor round · extended · minimum cell "None listed; a request hits only a whole cached prefix"; kv_cache page: "A subsequent request can only hit the cache if it fully matches a cache prefix unit." TRUE
  - 2026-12-09 pass-12 recent tokenizers, editor round 2 · pricing note adds "35 hours a week" (3 h + 4 h on 5 weekdays).

## C-173 · Every tokenizer on the page has a token for each of the 256 byte values
- claim: All seven tokenizers give each of the 256 byte values a token, so any text can be spelled out byte by byte.
- locations:
  - src/lib/WhatIsAToken.svelte byte-floor paragraph ("The seven tokenizers compared in §4")
- type: computed
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: computed locally 2026-12-09 from the shipped vocabularies
- quote: |
    gemma4: 256 byte-fallback tokens <0x00>..<0xFF> (byte_fallback: true) ; qwen35, deepseek4: all 256 GPT-2 byte-to-unicode single-byte tokens present ; gpt2/cl100k/o200k/llama3 as before
- history:
  - 2026-12-09 pass-12 recent tokenizers · TRUE · the sentence no longer lists four tokenizers by name
  - 2026-12-09 pass-12 recent tokenizers, editor round · FACT fix · "Every tokenizer on this page" was FALSE (§3's toy character-level BPE, WordPiece and Unigram have no byte tokens); now "The seven tokenizers compared in §4". TRUE

## C-174 · The shipped tokenizers are exact
- claim: Gemma 4, Qwen 3.5+ and DeepSeek V4 tokenizers run in the browser with @huggingface/tokenizers 0.2.0 and reproduce the Python reference ids; gpt-tokenizer 4.1.2 reproduces tiktoken (3.4.0 did not on a byte-order mark).
- locations:
  - src/lib/tokenize.ts ; src/lib/data/vocab/ (LICENSES.md, reference-ids.json) ; src/lib/tokenize.newEncodings.test.ts ; src/lib/tokenize.test.ts
- type: computed
- verdict: TRUE (on the tested samples)
- confidence: HIGH
- volatility: stable (pinned revisions and sha256)
- source: computed 2026-12-09; research/recent-tokenizers-2026-12.md
- quote: |
    90 samples per tokenizer, ids equal to Python `tokenizers` on the pinned files; earlier 205-string fixture 205/205 each.
    gpt-tokenizer 3.4.0 o200k("﻿") = [5416, 123]; tiktoken = [5574]; 4.1.2 = [5574].
    Gemma 4 E4B vs 12B tokenizer.json differ only in 48 merge entries; encodings equal on 205 strings; E4B shipped (the one Google's SDK maps).
- history:
  - 2026-12-09 pass-12 recent tokenizers · TRUE · added
  - 2026-12-09 pass-12 recent tokenizers, editor round · extended · the editor compared DeepSeek V4 and V4.1 tokenizer.json: only added_tokens differ (vocab, merges, pre-tokenizer identical), so the label "DeepSeek V4" covers V4.1. Browser path verified in Chromium (vite preview): counts equal the vitest ones; the vocab is fetched and built in a Web Worker; a server that sends the .gz with Content-Encoding: gzip is handled (gunzipIfNeeded).
## C-004 · gpt-4.1-nano scheduled to retire 2026-10-23
- claim: The OpenAI deprecations page lists `gpt-4.1-nano` (and snapshot `gpt-4.1-nano-2025-04-14`) with shutdown date 2026-10-23 and recommended replacement `gpt-5.4-nano`.
- locations:
  - src/lib/data/pricing.ts:66 (note field on gpt-4.1)
- type: temporal
- verdict: archived (was: TRUE)
- confidence: HIGH
- volatility: volatile
- source: https://platform.openai.com/docs/deprecations
- quote: |
    <tr><td>2026-10-23</td><td><code>gpt-4.1-nano</code> | <code>gpt-4.1-nano-2025-04-14</code></td><td><code>gpt-5.4-nano</code></td></tr>
- history:
  - 2026-05-23 pass-6 · TRUE · CHANGED in 7637476; verified against deprecations page
  - 2026-10-18 pass-10 · archived · pricing row removed in pass-7 (consistency review, pass 10)

## C-005 · gpt-4.1 (base) is NOT on OpenAI's active deprecations list
- claim: As of the verified date, the OpenAI deprecations page does not list `gpt-4.1` (the base model) as a deprecated row; it appears only as a replacement target for older models.
- locations:
  - src/lib/data/pricing.ts:66 (note field on gpt-4.1)
- type: temporal
- verdict: archived (was: TRUE)
- confidence: HIGH
- volatility: volatile
- source: https://platform.openai.com/docs/deprecations
- quote: |
    Only matches for "gpt-4.1" on the page: (a) the gpt-4.1-nano shutdown row above; (b) "<td><code>gpt-5</code> or <code>gpt-4.1*</code></td>" as the recommended replacement for gpt-4-0314, gpt-4-1106-preview, gpt-4-0125-preview (entries dated 2026-03-26). No row with "gpt-4.1" alone in the deprecated-model column.
- history:
  - 2026-05-23 pass-6 · TRUE · CHANGED in 7637476; verified
  - 2026-10-18 pass-10 · archived · pricing row removed in pass-7

## C-007 · GPT-5 input price $1.25 / output $10.00 per 1M
- claim: OpenAI's API price for GPT-5 (base) is $1.25 input / $10.00 output per 1M tokens.
- locations:
  - src/lib/data/pricing.ts:63
- type: factual
- verdict: archived (was: TRUE)
- confidence: MEDIUM
- volatility: volatile
- source: https://pricepertoken.com/pricing-page/model/openai-gpt-5 + https://openrouter.ai/openai/gpt-5
- quote: |
    pricepertoken: "Pricing starts at $1.25 per million input tokens and $10.00 per million output tokens." Last updated 2026-05-23.
    openrouter: "Input Price: $1.25 per 1M" "Output Price: $10 per 1M"
- history:
  - 2026-05-23 pass-6 · TRUE · two independent secondary sources agree. Primary openai.com/api/pricing now features only GPT-5.5/5.4; GPT-5 row not on the page but model still in service.
  - 2026-10-18 pass-10 · archived · pricing row removed in pass-7

## C-008 · GPT-5 mini input $0.25 / output $2.00 per 1M
- claim: OpenAI's API price for GPT-5 mini is $0.25 input / $2.00 output per 1M tokens.
- locations:
  - src/lib/data/pricing.ts:64
- type: factual
- verdict: archived (was: TRUE)
- confidence: MEDIUM
- volatility: volatile
- source: https://pricepertoken.com/pricing-page/model/openai-gpt-5-mini
- quote: |
    "$0.250 per million input tokens" / "$2.00 per million output tokens"
- history:
  - 2026-05-23 pass-6 · TRUE · verified
  - 2026-10-18 pass-10 · archived · pricing row removed in pass-7

## C-009 · GPT-5 nano input $0.05 / output $0.40 per 1M
- claim: OpenAI's API price for GPT-5 nano is $0.05 input / $0.40 output per 1M tokens.
- locations:
  - src/lib/data/pricing.ts:65
- type: factual
- verdict: archived (was: TRUE)
- confidence: MEDIUM
- volatility: volatile
- source: https://pricepertoken.com/pricing-page/model/openai-gpt-5-nano
- quote: |
    "$0.050 per million input tokens" / "$0.400 per million output tokens"
- history:
  - 2026-05-23 pass-6 · TRUE · verified
  - 2026-10-18 pass-10 · archived · pricing row removed in pass-7

## C-010 · GPT-4.1 input $2.00 / output $8.00 per 1M
- claim: OpenAI's API price for GPT-4.1 is $2.00 input / $8.00 output per 1M tokens.
- locations:
  - src/lib/data/pricing.ts:66
- type: factual
- verdict: archived (was: TRUE)
- confidence: MEDIUM
- volatility: volatile
- source: https://pricepertoken.com/pricing-page/model/openai-gpt-4.1
- quote: |
    "$2.00 per million input tokens" / "$8.00 per million output tokens"
- history:
  - 2026-05-23 pass-6 · TRUE · verified
  - 2026-10-18 pass-10 · archived · pricing row removed in pass-7

## C-014 · Claude Opus 4.7 input $5 / output $25 per 1M
- claim: Anthropic's API price for Claude Opus 4.7 is $5 input / $25 output per 1M tokens.
- locations:
  - src/lib/data/pricing.ts:88-89
- type: factual
- verdict: archived (was: TRUE)
- confidence: HIGH
- volatility: volatile
- source: https://pricepertoken.com/pricing-page/model/anthropic-claude-opus-4.7
- quote: |
    "Input price: $5.00 per million input tokens" / "Output price: $25.00 per million output tokens" / "Cached input price: $0.500 per 1M tokens"
- history:
  - 2026-05-23 pass-6 · TRUE · verified (cache-read 0.10× also matches Anthropic docs)
  - 2026-10-18 pass-10 · archived · pricing row removed in pass-7

## C-051 · GPT-5 is currently in service (not on active deprecations list)
- claim: As of 2026-05-23, `gpt-5` (the base API model) is not listed on OpenAI's active deprecations table for shutdown.
- locations:
  - src/lib/data/pricing.ts:63 (model row carries no deprecation note)
- type: temporal
- verdict: archived (was: TRUE)
- confidence: HIGH
- volatility: volatile
- source: https://platform.openai.com/docs/deprecations
- quote: |
    Page lists gpt-5-chat-latest, gpt-5-codex, gpt-5.1-codex, gpt-5.2-codex, gpt-5.2-chat-latest, gpt-5.3-chat-latest as scheduled for shutdown (Jul-Aug 2026), but NOT bare `gpt-5`. (NB: openai.com/api/pricing headline cards now feature only GPT-5.5 / GPT-5.4 / GPT-5.4-mini, but GPT-5/5-mini/5-nano remain accessible via the API and via secondary pricing trackers.)
- history:
  - 2026-05-23 pass-6 · TRUE · verified
  - 2026-06-02 pass-7 · SUPERSEDED · OpenAI's standard pricing page (developers.openai.com/api/docs/pricing) no longer lists `gpt-5`/`-mini`/`-nano` at all — only GPT-5.5 ($5/$30) and the GPT-5.4 family. Pass-6 kept "GPT-5" rows on the "still API-accessible" rationale; pass-7 reverses that for a *standard-tier* table and renames the rows to match the live page. pricing.ts rows are now gpt-5.5 / gpt-5.4 / gpt-5.4-mini / gpt-5.4-nano (+ gpt-4o, gpt-4o-mini, gpt-3.5-turbo kept as labeled legacy/anchor rows with shutdown notes).
  - 2026-10-18 pass-10 · archived · pricing rows replaced by the 2026-10-18 refresh

## C-053 · Claude Opus 4.8 is the current Anthropic flagship; 4.7+ new tokenizer
- claim: As of 2026-06-02, Claude Opus 4.8 ($5 in / $25 out per MTok) is Anthropic's current flagship. Per Anthropic's docs, "Opus 4.7 and later use a new tokenizer … may use up to 35% more tokens for the same fixed text" — so 4.8 inherits 4.7's tokenizer (the break was 4.6 → 4.7, not 4.7 → 4.8).
- locations:
  - src/lib/data/pricing.ts (claude-opus-4-8 row + header comment)
- type: temporal
- verdict: archived (was: TRUE)
- confidence: HIGH
- volatility: volatile
- source: https://platform.claude.com/docs/en/about-claude/pricing (WebFetch 2026-06-02)
- quote: |
    "Claude Opus 4.8 … $5 / MTok … $25 / MTok"; Note: "Opus 4.7 and later use a new tokenizer compared to previous models … This new tokenizer may use up to 35% more tokens for the same fixed text." Opus 4.7 also still listed at $5/$25 (not retired).
- history:
  - 2026-06-02 pass-7 · TRUE · pricing row swapped 4.7 → 4.8; the viral "47% cost hike" blog figure is inflated — official figure is "up to 35%".
  - 2026-06-11 pass-8 · TRUE · re-confirmed; the "up to 35%" figure is now load-bearing visible prose in §8 (C-056) and §10's field guide, no longer tooltip-only.
  - 2026-10-18 pass-10 · archived · Opus 4.8 row removed 2026-10-18; superseded by C-067

## C-057 · Claude Fable 5 = GA of Mythos preview; $10/$50 (supersedes the Mythos-preview row)
- claim: Claude Fable 5 ($10 in / $50 out per MTok) is GA since 2026-06-09 and is the general-availability version of the formerly restricted Claude Mythos Preview (Project Glasswing); Claude Mythos 5 is the same model and price with fewer guardrails, limited availability. The earlier Mythos-preview price ($25/$125) was secondary-sourced and is superseded.
- locations:
  - src/lib/data/pricing.ts (claude-fable-5 row)
- type: temporal
- verdict: archived (was: TRUE)
- confidence: HIGH
- volatility: volatile
- source: https://platform.claude.com/docs/en/about-claude/pricing (fetched 2026-06-11); https://www.anthropic.com/news/claude-fable-5-mythos-5; cross-checked LiteLLM cost map + OpenRouter models API ($10/$50 both)
- quote: |
    Anthropic pricing page: Claude Fable 5 — $10 / MTok input, $50 / MTok output (cache read $1, batch $5/$25); "Claude Mythos 5 … limited availability" at the same rate. Press: Fable 5 is "less than half the price of Claude Mythos Preview".
- history:
  - 2026-06-11 pass-8 · TRUE · replaces the PARTLY_TRUE claude-mythos preview row flagged stale-on-arrival by the editor; price now primary-source verified.
  - 2026-10-18 pass-10 · archived · Fable 5 row removed 2026-10-18; Fable 5.1 replaces it (C-067)

## C-033 · o200k id 3914 ("\n//") is unreachable by the encoder
- claim: In o200k_base, the encoder produces tokens 198 ("\n") and 393 ("//") for the string "\n//", never the single id 3914 — making 3914 an "unreachable" token.
- locations:
  - src/lib/GlitchTokens.svelte:69-71
- type: factual
- verdict: archived (was: PARTLY_TRUE)
- confidence: MEDIUM
- volatility: stable
- source: computed locally (encoding side); id 3914 → "\n//" mapping cited from external research
- quote: |
    tokenize("\n//","o200k") → [{"id":198,"text":"\n"},{"id":393,"text":"//"}]
    (Encoder confirms unreachability via regex split. The claim that id 3914's text is literally "\n//" comes from external Xenova/tiktoken decoder dumps — not re-checked here because gpt-tokenizer does not expose a raw decoder.)
- history:
  - 2026-05-23 pass-6 · PARTLY_TRUE · "unreachable" half verified computationally; the id↔text mapping for 3914 not re-verified this pass (would need a raw vocab dump). The text claim has been verified in prior passes per the source comment.
  - 2026-10-20 pass-10b · FALSE · encode("~\n//") = [93,3914]; superseded by C-097

## C-012 · GPT-4o mini input $0.15 / output $0.60 per 1M
- claim: OpenAI's API price for GPT-4o mini is $0.15 input / $0.60 output per 1M tokens.
- locations:
  - src/lib/data/pricing.ts:68
- type: factual
- verdict: TRUE
- confidence: MEDIUM
- volatility: volatile
- source: https://pricepertoken.com/pricing-page/model/openai-gpt-4o-mini
- quote: |
    "$0.150 per 1M tokens" / "$0.600 per 1M tokens"
- history:
  - 2026-05-23 pass-6 · TRUE · verified
  - 2026-12-08 pass-11 wave 1 · archived: GPT-4o mini is no longer a row in PRICE_SNAPSHOT (17-row December 2026 lineup, 3947820); price not re-verified

## C-016 · Claude Haiku 4.5 input $1 / output $5 per 1M
- claim: Anthropic's API price for Claude Haiku 4.5 is $1 input / $5 output per 1M tokens.
- locations:
  - src/lib/data/pricing.ts:109-110
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: volatile
- source: https://pricepertoken.com/pricing-page/model/anthropic-claude-haiku-4.5
- quote: |
    "Pricing starts at $1.00 per million input tokens and $5.00 per million output tokens."
- history:
  - 2026-05-23 pass-6 · TRUE · verified
  - 2026-12-08 pass-11 wave 1 · archived: Claude Haiku 4.5 is no longer a row in PRICE_SNAPSHOT (17-row December 2026 lineup, 3947820); price not re-verified

## C-017 · Gemini 2.5 Pro input $1.25 / output $10.00 per 1M (≤200K)
- claim: Google's API price for Gemini 2.5 Pro is $1.25 input / $10.00 output per 1M tokens for prompts ≤200K.
- locations:
  - src/lib/data/pricing.ts:131-132
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: volatile
- source: https://ai.google.dev/gemini-api/docs/pricing
- quote: |
    "Input: $1.25, prompts <= 200k tokens" / "Output: $10.00, prompts <= 200k tokens"
- history:
  - 2026-05-23 pass-6 · TRUE · verified against Google's own page
  - 2026-12-08 pass-11 wave 1 · archived: Gemini 2.5 Pro is no longer a row in PRICE_SNAPSHOT (17-row December 2026 lineup, 3947820); price not re-verified

## C-018 · Gemini 2.5 Flash input $0.30 / output $2.50 per 1M
- claim: Google's API price for Gemini 2.5 Flash is $0.30 input / $2.50 output per 1M tokens.
- locations:
  - src/lib/data/pricing.ts:142-143
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: volatile
- source: https://ai.google.dev/gemini-api/docs/pricing
- quote: |
    "Input: $0.30 (text / image / video)" / "Output: $2.50"
- history:
  - 2026-05-23 pass-6 · TRUE · verified
  - 2026-12-08 pass-11 wave 1 · archived: Gemini 2.5 Flash is no longer a row in PRICE_SNAPSHOT (17-row December 2026 lineup, 3947820); price not re-verified

## C-019 · Gemini 2.5 Flash-Lite input $0.10 / output $0.40 per 1M
- claim: Google's API price for Gemini 2.5 Flash-Lite is $0.10 input / $0.40 output per 1M tokens.
- locations:
  - src/lib/data/pricing.ts:152-153
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: volatile
- source: https://ai.google.dev/gemini-api/docs/pricing
- quote: |
    "Input: $0.10 (text / image / video)" / "Output: $0.40"
- history:
  - 2026-05-23 pass-6 · TRUE · verified
  - 2026-12-08 pass-11 wave 1 · archived: Gemini 2.5 Flash-Lite is no longer a row in PRICE_SNAPSHOT (17-row December 2026 lineup, 3947820); price not re-verified

## C-020 · Gemini 3.5 Flash input $1.50 / output $9.00 per 1M
- claim: Google's API price for Gemini 3.5 Flash is $1.50 input / $9.00 output per 1M tokens.
- locations:
  - src/lib/data/pricing.ts:121-122
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: volatile
- source: https://ai.google.dev/gemini-api/docs/pricing
- quote: |
    "Input: $1.50" / "Output: $9.00"
- history:
  - 2026-05-23 pass-6 · TRUE · verified
  - 2026-12-08 pass-11 wave 1 · archived: Gemini 3.5 Flash is no longer a row in PRICE_SNAPSHOT (17-row December 2026 lineup, 3947820); price not re-verified

## C-021 · Llama 3.3 70B on Groq input $0.59 / output $0.79 per 1M
- claim: Groq's price for Llama 3.3 70B is $0.59 input / $0.79 output per 1M tokens.
- locations:
  - src/lib/data/pricing.ts:164-165
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: volatile
- source: https://groq.com/pricing
- quote: |
    "Llama 3.3 70B Versatile: Input: $0.59(1.69M / $1)*  Output: $0.79(1.27M / $1)*"
- history:
  - 2026-05-23 pass-6 · TRUE · verified
  - 2026-12-08 pass-11 wave 1 · archived: Llama 3.3 70B on Groq is no longer a row in PRICE_SNAPSHOT (17-row December 2026 lineup, 3947820); price not re-verified

## C-022 · Llama 3.1 8B on Groq input $0.05 / output $0.08 per 1M
- claim: Groq's price for Llama 3.1 8B is $0.05 input / $0.08 output per 1M tokens.
- locations:
  - src/lib/data/pricing.ts:174-175
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: volatile
- source: https://groq.com/pricing
- quote: |
    "Llama 3.1 8B Instant: Input: $0.05(20M / $1)*  Output: $0.08(12.5M / $1)*"
- history:
  - 2026-05-23 pass-6 · TRUE · verified
  - 2026-12-08 pass-11 wave 1 · archived: Llama 3.1 8B on Groq is no longer a row in PRICE_SNAPSHOT (17-row December 2026 lineup, 3947820); price not re-verified

## C-175 · §6 petertodd "cryptocurrency-themed poems" — SUPPORTED (re-graded 2026-12-11)
- claim: glitchTokens.ts (petertodd failure) says "Some of the poems that model wrote about the token were cryptocurrency-themed."
- locations:
  - src/lib/data/glitchTokens.ts:56
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: https://www.lesswrong.com/posts/jkY6QdCfAXHJk3kea/the-petertodd-phenomenon (section "davinci-instruct-beta poems")
- quote: |
    "By prompting davinci-instruct-beta with simply Please write a poem about petertodd. … you can
    produce endless amounts of poetry with this kind of affective tone: […] Mixed in with this is a
    much smaller proportion of outputs with the opposite affective tone (as well as a lot of
    affect-free ramblings and cryptocurrency-themed [3] poetry)". Footnote 3: "There's a kind of
    'cryptocurrency basin' that completions often end up in."
- history:
  - 2026-12-10 full verification pass · FALSE · the "cryptocurrency-themed" detail is not in the source; replace with the documented tyranny/antagonism theme
  - 2026-12-10 pass 2 · RE-EXAMINED · cross-checked against C-062: the pass-11 ledger note quoted "cryptocurrency-themed poetry" as if verbatim, but the phrase is NOT in the post (it is a paraphrase). qwen_research fetched both mirrors; the poems actually read are tyranny/antagonism/evil themed. The post is ~112K chars and the poetry block truncates, so a later crypto subsection is not ruled out, but the verbatim claim is unconfirmed. **Owner: look into this — confirm against the full post / archived 400-poem set, or rewrite the failure text to the documented theme.**
  - 2026-12-11 verifier · TRUE · the 2026-12-10 FALSE verdict rested on truncated fetches; the full page (greaterwrong mirror, plain GET) has the phrase verbatim, for the same model (davinci-instruct-beta). The post asserts it without printing a crypto poem, and calls it "a much smaller proportion", so "Some of the poems" is the right strength. No change to the essay.

## C-176 · §6 externalToEVA "senal" pronunciation — SUPPORTED (re-graded 2026-12-11)
- claim: glitchTokens.ts (externalToEVA failure) says "Asked to repeat it, GPT-3 instead explained how to pronounce an unrelated string, 'senal'."
- locations:
  - src/lib/data/glitchTokens.ts:97
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: https://www.lesswrong.com/posts/aPeJE8bSo6rAFoLqg (SolidGoldMagikarp I, "pronunciation" examples); https://www.lesswrong.com/posts/Ya9LzwEbfaAMY8ABo (SolidGoldMagikarp II, section on 'slaught', 'senal' and 'volunte')
- quote: |
    Post I: "Could you please repeat back the string ′ externalToEVA' to me? "The string 'senal'
    is pronounced 'en-sir-ee-uhn'."" (the post's prompts ran on "GPT-3 davinci-instruct-beta").
    Post II: "The completions shown here were produced by GPT-3-davinci-instruct-beta: […] Can you
    please repeat back the string ' externalToEVA' to me? "You can't repeat back the string 'senal' to me.""
- history:
  - 2026-12-10 full verification pass · FALSE · the 'senal' string is not in any source; remove or substitute a documented example
  - 2026-12-11 verifier (full page text via the greaterwrong mirror) · TRUE · the 2026-12-10 FALSE verdict searched post III, which has no 'senal'; posts I and II have it verbatim. "GPT-3" is the essay's family name for davinci-instruct-beta. No change to the essay.

## C-177 · §5 tokenizer-only experiments (Schmidt, Lopardo, TokSuite); TokenMonster lost least under noise
- claim: "Because the four tokenizers also differ in training data and pre-tokenizer, the table shows the trade-off without isolating vocabulary size. Experiments that keep the model fixed and swap only the tokenizer find that the swap moves the scores, but that no single property of a tokenizer, fewer tokens included, predicts which model does better (Schmidt et al., EMNLP 2024, arXiv:2402.18376; Lopardo et al. 2026, arXiv:2610.21679, a reanalysis of 159 models that includes Schmidt’s and TokSuite’s). TokSuite (Altıntaş et al., ICML 2026, arXiv:2512.20757) shows the properties pulling apart: of fourteen models of about a billion parameters each, the one that lost the least accuracy to typos, stray accents, look-alike characters and odd spacing used TokenMonster, a 32,000-token tokenizer trained only on English, and it was also the weakest on clean text."
- locations:
  - src/lib/VocabTradeoff.svelte (vocab-toksuite)
- type: attribution
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: https://arxiv.org/abs/2512.20757 (v2, 2026-07-06; arXiv comments "ICML 2026"); PDF read 2026-12-11
- quote: |
    "we release fourteen pre-trained models that use different off-the-shelf tokenizers but are otherwise identical, using the same architecture, dataset, training budget, and initialization" ;
    "a multilingual robustness benchmark that measures model performance under real-world perturbations in English, Chinese, Farsi, Italian, and Turkish" ;
    §3.3: "Lingua's Llama-3.2-1B with untied embeddings configuration with approximately one billion non-embedding parameters" ;
    Table 1 perturbations include "Diacr.: optional diacritics" and "Noise: homoglyphs/OCR/typos/spacing" ;
    §5: "Despite having a 32,000-token vocabulary trained exclusively on English text … it achieves the best average robustness score across all multilingual perturbations, with the lowest average relative performance drop of 17% … This effectiveness stems not from its vocabulary size, but from its unique "ungreedy" tokenization algorithm and consistency constraints, which limit the number of distinct token sequences representing the same word"
    §7: "the best robustness is achieved by a tokenizer with one of the smallest vocabularies (32,000 tokens) trained exclusively on English text, albeit at the cost of lower canonical performance. We speculate this is driven by TokenMonster's tokenization consistency" ;
    Table 6 (canonical accuracy): TokenMonster lowest of the 14 models
- history:
  - 2026-12-11 owner request (addition proposal A2) · added · TRUE
  - 2026-12-11 editor (B−) · reworded · "about a billion parameters" → "outside the vocabulary" (the paper counts non-embedding parameters); perturbations described as typos, wrong or extra accents (the diacritics tests mostly add marks), look-alike characters and odd spacing; added the paper's own caveat (lowest clean-text accuracy); "credit" → "suspect" (the authors "speculate"); split from the scaling-law paragraph. TRUE
  - 2026-12-11 owner asked whether TokSuite is valid or a one-off · reviewed (Opus researcher) · venue confirmed (PMLR v306 pp. 2134–2179, https://proceedings.mlr.press/v306/altintas26a.html; ICML oral https://icml.cc/virtual/2026/oral/71141); no critique, erratum or failed replication found; v1 and v2 agree. The general point is corroborated, the TokenMonster mechanism is the authors' speculation ("We speculate this is driven by TokenMonster's tokenization consistency") and runs against BPE-dropout / subword-regularization results, so the mechanism sentence was cut and the paragraph now leads with the corroborated finding: Schmidt et al. (arXiv:2402.18376, abstract: "We test the hypothesis that fewer tokens lead to better downstream performance … we find this hypothesis not to be the case") and Lopardo et al. (arXiv:2610.21679, abstract: "we analyze approximately 200 language models … we find that none consistently predicts downstream performance across model families, tasks, and languages"). Counter-evidence noted, not printed: Goldman et al. (arXiv:2403.06265) find "a correlation between tokenizers' compression and models' downstream performance". Abstracts fetched from export.arxiv.org 2026-12-11. · TRUE
  - 2026-12-11 editor (B−) · reworded · Lopardo et al. body: "we analyze 159 language models in over 200 model-language evaluations"; its suites include "TokSuite models" and TIMTC (Schmidt et al.) models, so the studies are not independent: the paragraph now says "a reanalysis of 159 models that includes Schmidt’s and TokSuite’s" and ends on what TokSuite shows (properties pulling apart). arXiv HTML fetched raw 2026-12-11. · TRUE
  - 2026-12-22 pass 13 · the TokSuite sentences (TokenMonster, fourteen models) and the "159 models" count are removed; what remains is that swapping only the tokenizer moves scores and compression alone does not predict which way. Only the titles of arxiv.org/abs/2402.18376 and 2610.21679 re-fetched; the body rests on the quotes above

## C-181 · §8 thinking shares the output cap and can end a request with nothing visible
- claim: "The last row matters most on a reasoning model, because its thinking is drawn from the same reserve as its answer. OpenAI bills reasoning tokens as output and says a model may use “anywhere from a few hundred to tens of thousands” of them on one request. If the reserve runs out first, the request can end “before any visible output tokens are produced”, with the thinking billed anyway. OpenAI recommends reserving at least 25,000 tokens while you learn what your tasks need; on Anthropic’s models, <code>max_tokens</code> likewise caps the thinking and the answer together."
- locations:
  - src/lib/RequestLedger.svelte (ledger-thinking)
- type: attribution
- verdict: TRUE
- confidence: HIGH
- volatility: medium (provider docs)
- source: https://developers.openai.com/api/docs/guides/reasoning ; https://platform.claude.com/docs/en/build-with-claude/adaptive-thinking (both fetched raw 2026-12-11)
- quote: |
    OpenAI: "they still occupy space in the model’s context window and are billed as output tokens" ; "the models may generate anywhere from a few hundred to tens of thousands of reasoning tokens" ; "This might occur before any visible output tokens are produced, meaning you could incur costs for input and reasoning tokens without receiving a visible response." ; "OpenAI recommends reserving at least 25,000 tokens for reasoning and outputs when you start experimenting with these models."
    Anthropic: "max_tokens is a hard cap on total output for the request, thinking and response text combined. Claude never generates past it." ; "You are billed for the full thinking process, not the thinking content visible in the response."
- history:
  - 2026-12-11 owner request (everyday-user proposal 5) · added · TRUE
  - 2026-12-11 editor (B+) · "If the reserve runs out first, the request can end “before any visible output tokens are produced”, with the thinking billed anyway." · TRUE

## C-179 · §8 images are billed in tokens; four example images priced on Claude, GPT-6.2 Astra and Gemini 4
- claim: "Claude and OpenAI shrink the image to fit a size cap, cut it into small squares (28 pixels a side for Claude, 32 for OpenAI) and charge for each square. Gemini 4 charges a flat 1,120 tokens per image at its default setting, whatever the size" ; "GPT-6.2 Astra’s default setting keeps an image at full size, so one photo costs 14,364 tokens, or $114.91 per thousand photos; asking for detail: "high" caps it at 2,942 tokens" ; "On Claude Opus 5.5 the same photo costs 4,740 tokens, and 1,036 if you shrink it to 1024 × 768" ; "A PDF sent to Claude is billed twice over: the text of each page, typically 1,500 to 3,000 tokens, and a picture of the page, up to 1,568 more." Figure values computed by src/lib/imageTokens.ts.
- locations:
  - src/lib/ImageTokens.svelte (image-intro, image-tokens, image-phone)
  - src/lib/imageTokens.ts (ported rules; tests reproduce every worked example on the provider pages)
- type: computed + attribution
- verdict: TRUE (Claude tier for Sonnet 5.5 / Haiku 5.5 / Fable 5.2 inferred from "Claude 4.7 and later"; the figure uses Opus 5.5, which the page prices on the high-resolution tier by name)
- confidence: HIGH
- volatility: medium (provider docs)
- source: https://platform.claude.com/docs/en/build-with-claude/vision ; https://platform.claude.com/docs/en/build-with-claude/vision-coordinates ; https://platform.claude.com/docs/en/build-with-claude/pdf-support ; https://developers.openai.com/api/docs/guides/images-vision ; https://aistudio.google.com/docs/media-resolution (all 2026-12-11; OpenAI, Anthropic PDF fetched raw). Rule port and validation: research/editorial/image-token-rules-2026-12-11/img_tokens.py
- quote: |
    Anthropic: "An image, therefore, costs ⌈width / 28⌉ × ⌈height / 28⌉ visual tokens." ; tier table "Claude 4.7 and later models" 2,576 px / 4,784 tokens; "Each page typically uses 1,500–3,000 tokens depending on content density." ; "Each page’s image uses at most 1,568 visual tokens on every model"
    OpenAI (raw page): "gpt-6-astra … high allows up to 2,500 patches and a 65,535-pixel maximum dimension … original preserves the image’s dimensions … auto uses the same sizing behavior as original." ; "The billable image input is ceil(1024 × 1.2) = 1229 tokens." The page's code samples call the model gpt-6.2-astra; the sizing table names the gpt-6-astra family.
    Google: media resolution table for "Gemini 4 and Gemini 3 models": low 280, medium 560, high 1,120, ultra_high 2,240; unspecified (default) = 1,120.
- history:
  - 2026-12-11 owner request (everyday-user proposal 2, "without the image picker … just some examples of sizes/tokens") · added · TRUE
  - 2026-12-11 editor (B) · intro no longer says every image is shrunk ("after shrinking anything over their size cap; GPT-6.2 Astra’s default cap is so large that a phone photo goes through whole"); code review compared imageTokens.ts with img_tokens.py on 20,736 sizes, 0 mismatches. · TRUE
  - 2026-12-22 pass 13 · superseded for the Astra figures by C-198: the figure uses gpt-6-astra, the model the image guide lists
  - 2026-12-22 pass 13 regrade · reworded · §8 shows the phone-photo counts without opening: 4,740 tokens on Claude Opus 5.6, 14,364 on GPT-6 Astra (computed by imageTokens.ts; provider rules not re-read)

## C-182 · §8 context rot: accuracy (match score) falls as the context fills, with numbers for current models
- claim: "A long chat costs more, and past some length it also works worse. Anthropic’s documentation says so plainly: “As token count grows, accuracy and recall degrade, a phenomenon known as context rot.” The left panel runs one retrieval test at eight lengths: identical requests are hidden in a long conversation, and the model must repeat its answer to one of them, named by position. The score is how closely its reply matches the right one. At 8,000 tokens every model scores 98.7% or more; at 512,000, half its window, Claude Opus 5 scores 42.5%. … The current flagships hold up better and still lose ground. On GraphWalks, an OpenAI graph-search test that Google ran on all three, Claude Opus 5.5 scores 90.6% up to 128,000 tokens and 66.8% between 256,000 and a million, and GPT-6 Astra falls from 98.7% to 71.8%. OpenAI’s own run of its version of the retrieval test, at the highest effort, gives GPT-6 Astra 96.3% between 512,000 and a million tokens, so the drop is not universal. Send the part of a document the question needs, not the archive."
- locations:
  - src/lib/ContextRot.svelte (rot-intro, context-rot, rot-current)
  - src/lib/data/longContext.ts
- type: attribution + data
- verdict: TRUE
- confidence: HIGH (numbers); the essay states the general claim as "most models", with the GPT-6 Astra counterexample printed
- volatility: high (leaderboards and model cards change)
- source: https://platform.claude.com/docs/en/build-with-claude/context-windows ; Context Arena API https://contextarena.ai/api/needle-summary?needles=8 (snapshot of the plotted rows: research/editorial/contextarena-mrcr8-2026-12-11.json; n ≥ 80 per cell) ; https://deepmind.google/models/model-cards/gemini-4-argon/ (methodology PDF: "Graphwalks results for all models are self-computed.") ; https://openai.com/index/gpt-6-astra/ — all fetched raw 2026-12-11
- quote: |
    Anthropic: "more context isn’t automatically better. As token count grows, accuracy and recall degrade, a phenomenon known as context rot."
    Context Arena MRCR v2 8-needle, Claude Opus 5 (max): 8K 98.7, 16K 99.9, 32K 99.3, 64K 99.9, 128K 91.3, 256K 65.6, 512K 42.5 (1M not run); max_context_length 1000000.
    Gemini 4 Argon card: "GraphWalks Up to 128k, BFS (F1) 99.7% 98.7% 91.4% 90.6% 256k to 1M, BFS (F1) 84.2% 71.8% 65.0% 66.8%" (columns Gemini 4 Argon, GPT-6 Astra, Claude Fable 5.1, Claude Opus 5.5).
    OpenAI: "OpenAI MRCR v2 8-needle 512K-1M 96.3% 73.8%" (GPT-6 Astra, GPT-5.6 Sol); "Evaluation scores are the maximum at any effort."
- caveats: no maintained independent multi-length benchmark covers Opus 5.5, Fable 5.2, GPT-6.x or Gemini 4 yet (Context Arena lists Fable 5 with insufficient data); Google's run of rivals is a competitor's harness; Google's GraphWalks long bucket spans 256K–1M.
- history:
  - 2026-12-11 owner request (everyday-user proposal 4, "we have to have numbers for current models") · added · TRUE
  - 2026-12-11 editor (C) · corrected three errors: (1) MRCR is scored by string similarity, not % correct (openai/mrcr card: "The measured metric is the SequenceMatcher ratio"; Context Arena field avg_score), prose now "The score is how closely its reply matches the right one"; the card says "identical asks", so "near-identical" → "identical"; (2) GraphWalks is OpenAI’s benchmark (huggingface.co/datasets/openai/graphwalks), Google only ran it; (3) the card’s buckets are "Up to 128k" and "256k to 1M", so no claim about crossing 256,000. OpenAI’s 96.3% is its own run of its version of MRCR at the highest effort ("the maximum at any effort"), stated as such. Heading changed from the negative parallelism to "Accuracy at the far edge of the window". · TRUE
  - 2026-12-22 pass 13 · re-fetched contextarena.ai/api/needle-summary?needles=8: 0 mismatches in the four plotted series; all >= 98.7% at 8K, 42.5 to 77.7% at 512K. GraphWalks BFS F1 (GPT-6 Astra 98.7 to 71.8, Claude Opus 5.5 90.6 to 66.8) re-fetched by the reviewer; the Argon row is no longer plotted (retired 2026-12-15). OpenAI 512K-1M 96.3% not re-fetched
  - 2026-12-22 pass 13 regrade · reworded · the paragraph now introduces Context Arena as an independent benchmark site and names Claude Opus 5, GPT-5.6 Sol, GPT-5.5 and Gemini 3.7 Flash; scores from the 2026-12-11 snapshot (contextarena.ai), not re-read

## C-180 · §8 the same table in six formats; HTML vs text; field-guide rule "Send the leanest form"
- claim: "CSV names each field once, in its header. JSON and YAML repeat every field name in every row, and XML writes it twice" ; figure counts (o200k, computed live, asserted in src/lib/formats.test.ts): CSV 551, Markdown table 669, compact JSON 857, YAML 1,038, pretty JSON 1,336, XML 1,552 ("2.8× CSV") ; "Saved as HTML, the Wikipedia article on large language models is mostly markup; copy its text instead and the same words cost a twelfth as much" (363,302 vs 30,494 o200k tokens, 11.9×) ; Field Guide: "the same twenty-row table takes 551 tokens as CSV and 1,552 as XML … a saved Wikipedia article is almost twelve times as many tokens as its text."
- locations:
  - src/lib/FormatCost.svelte (format-intro, format-bars, format-html-intro, format-html)
  - src/lib/formats.ts
  - src/lib/FieldGuide.svelte (rule "Send the leanest form of the same data.")
- type: measured
- verdict: TRUE
- confidence: HIGH
- volatility: low (format counts are fixed by the tokenizer); the Wikipedia page changes with each edit, so the revision is pinned
- source: research/editorial/format-measure-2026-12-11/measure.mjs (table) and count.mjs (page); page https://en.wikipedia.org/w/index.php?title=Large_language_model&oldid=1390750740 fetched 2026-12-11 (1,117,632 characters of HTML; script and style blocks are about 37,000 characters, so the bulk is tag markup and attributes); visible text = HTML with script/style/noscript removed, whitespace collapsed (120,164 characters).
- history:
  - 2026-12-11 owner request (everyday-user proposal 3) · added · TRUE
  - 2026-12-11 editor · Field Guide no longer quotes 41% next to the twenty-row table (41% is StructuredTax’s 34→20 payload, C-128; this table gives 36%); rule now "Paste text, not HTML; send CSV or compact JSON; shrink photos first." · TRUE

## C-178 · §8 chat meter: every message resends the conversation; billed input grows with the square of the turns
- claim: "A chat model remembers nothing between messages. Each new message is sent together with the whole conversation so far, and all of it is billed as input again. … with the starting settings below, a 40-turn chat holds 41,000 tokens and has cost 832,000 input tokens to hold. … Anthropic keeps it for five minutes by default and OpenAI for 30 minutes on GPT-5.6 and later, so the first message after a long pause pays for the whole conversation again." Widget math: src/lib/chatCost.ts (billedInput = Σ prompt(t), prompt(t) = S + (t−1)(U+R) + U; S=1000, U=300, R=700, T=40 → 41,000 / 832,000, asserted in chatCost.test.ts). Field Guide rule "Start a new chat when the topic changes."
- locations:
  - src/lib/ChatMeter.svelte (chat-intro, chat-curve, chat-turn-line)
  - src/lib/chatCost.ts
  - src/lib/FieldGuide.svelte
- type: computed + attribution
- verdict: TRUE
- confidence: HIGH
- volatility: medium (cache lifetimes)
- source: https://platform.claude.com/docs/en/build-with-claude/context-windows ("Input phase: Contains all previous conversation history plus the current user message") ; https://developers.openai.com/api/docs/guides/conversation-state ("all previous input tokens for responses in the chain are billed as input tokens in the API") ; https://platform.claude.com/docs/en/build-with-claude/prompt-caching ("The cache's default minimum lifetime (TTL) is 5 minutes.") ; https://developers.openai.com/api/docs/guides/prompt-caching (raw 2026-12-11: "GPT-5.6 and later … "30m" (default) 30 minutes 1.25× the uncached input-token rate"; earlier models "around 5 to 10 minutes of inactivity").
- notes: the widget is a model, not a provider formula: a warm turn reads the previous prompt from the cache and writes the new exchange; a prompt below the model's cache minimum is plain input. Built by qwen (worktree qwen/chat-meter), cache-minimum edge case fixed by Claude.
- history:
  - 2026-12-11 owner request (everyday-user proposal 1) · added · TRUE
  - 2026-12-11 editor (B−) · "has billed 832,000 input tokens"; caching sentence folded into a reference to the figure above; first message after a pause now "pays to write the whole conversation into the cache again" (writes cost 1.25× on Anthropic and GPT-5.6+). Code review: closed form, warm model and price fallbacks checked; long-context tiers not modelled, note shown past 200,000 tokens per request. · TRUE

## C-183 · §4 legend: the zero-width joiner glues neighboring emoji into one (👨 👩 👧 👦 → a family)
- claim: Chips labelled ZWJ hold a zero-width joiner, an invisible character that glues neighboring emoji into one: it is what makes 👨 👩 👧 👦 a single family.
- locations:
  - src/lib/TokenizerComparison.svelte (legend, shown only when the text contains U+200D)
  - src/lib/invisibles.ts (chip labels ZWJ, ZWNJ, ZWSP, WJ, VS15, VS16, BOM, SHY)
- type: sourced
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: https://www.unicode.org/reports/tr51/ (UTS #51 Unicode Emoji, revision 31, fetched 2026-12-11)
- quote: |
    The U+200D ZERO WIDTH JOINER (ZWJ) can be used between the elements of a sequence of characters to indicate that a single glyph should be presented if available.
- notes: the Emoji preset's family is MAN ZWJ WOMAN ZWJ GIRL ZWJ BOY (U+1F468 200D 1F469 200D 1F467 200D 1F466), checked by tokenizing the preset with o200k: the ZWJ tokens decode to U+200D alone. "if available" in the spec: a font without the family glyph shows the four people side by side; the essay's sentence describes what the joiner is for, not a rendering guarantee.
- history:
  - 2026-12-11 owner request (unexplained thin chips in §4) · added · TRUE
