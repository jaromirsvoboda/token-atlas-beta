# Recent tokenizers we could add (research, 2026-12-09)

Owner request: let readers see tokenizers they use day to day, not ones from years ago.
Hard bar (CLAUDE.md): open vocabulary, exact client-side reproduction.

## What people use now

OpenRouter token volume around 2026-12-09 (third-party mirrors of the live page; rank not
verified first-hand): DeepSeek V4.1 Flash leads by far, then GLM 5.3 Flash, Kimi K3.1 Pro,
Claude Opus 5.5, GPT-6 Luna, Tencent Hy4 Flash, MiniMax M3.1 Flash. Closed: Claude, GPT-6, Gemini.

- **OpenAI:** tiktoken 0.14 maps `gpt-5*` to `o200k_base` and has no `gpt-6` entry. OpenAI has
  published no encoding after o200k. `o200k_harmony` (gpt-oss) is o200k_base plus special tokens:
  `mergeable_ranks = base_enc["mergeable_ranks"]` in tiktoken `openai_public.py`, and 205/205
  equal on our fixture. Adds nothing for ordinary text.
- **Gemini:** Gemma 4 report (arXiv:2607.02770), checked first-hand: "We use the same tokenizer as
  Gemini Team (2025) that is, a SentencePiece tokenizer ... The vocabulary has 262k entries."
  google/gemma-4-31B-it is ungated, Apache-2.0, 5.2M downloads, tokenizer.json 32.2 MB.
  This is the only exact open stand-in for a closed product's tokenizer.

## Candidates measured (exactness: @huggingface/tokenizers 0.2.0 vs Python reference)

Fixture: 205 strings (prose, code, digits, emoji ZWJ, zh/ja/ko, ar, he, hi, th, am, Czech NFC/NFD,
apostrophes, whitespace, 12 long mixed texts), no special tokens. Scripts and data:
`/tmp/claude-1001/s/263877379577/scratchpad/tokjs/` (ephemeral).

| family (repo) | licence, gated | vocab | match | vocab gzip | changed vs previous gen |
|---|---|---|---|---|---|
| Gemma 4 (google/gemma-4-12B-it) | Apache-2.0, no | 262,144 | 205/205 | 5.4 MB | Gemma 3 is gated; same-vocab unverified |
| Qwen 3.5/3.6/3.8/4 (Qwen/Qwen3.6-27B) | Apache-2.0, no | 248,070 | 205/205 | 3.5 MB | new at 3.5 (Qwen3 was 151,669); Qwen4 README: "same BPE vocabulary as the Qwen3.5 series" |
| DeepSeek V4/V4.1 (DeepSeek-V4.1-Flash) | MIT, no | 129,280 | 205/205 | 1.9 MB | file differs from V3.x, size same |
| GLM-5.x (zai-org/GLM-5.3) | custom glm-5.3 / MIT (5.1, 5.3-Flash), no | 154,856 | 205/205 | 3.0 MB | changed at GLM-5, stable since |
| Mistral Tekken (Mistral-Large-3) | Apache-2.0, no | 131,072 | 205/205 vs HF tokenizers | 2.7 MB | not checked against `mistral_common` |
| Kimi K2–K3.1 (tiktoken.model) | modified-MIT, no | 163,584 + specials | 205/205, hand-written JS port | 1.3 MB | identical file K2 → K3.1 |
| MiniMax M3 | modified-MIT, no | 200,064 | not measured | — | changed at M3 |
| Llama 4 | Llama licence, gated | 202,048 | skipped | — | — |

JS library: `@huggingface/tokenizers` 0.2.0, Apache-2.0, ~11 KB gzip. Node timing 5–30 ms per 5k chars.

## Side finding: gpt-tokenizer 3.4.0 is not exact on a BOM

Checked first-hand: 3.4.0 o200k encodes U+FEFF as [5416, 123]; tiktoken gives [5574]. The
agent found 3/205 fixture strings differ for cl100k and o200k; gpt-tokenizer 4.1.2 matched 205/205.
Upgrading to 4.x fixes it (API changes in 4.x not yet checked against the site).

## Decision (owner, 2026-12-09) and what shipped

All four recommendations approved. Shipped: Gemma 4, Qwen 3.5+ and DeepSeek V4 in §4 (two
groups: in use today / earlier generations), §4 NumberTokens and §7 (bars only; marks stay
the GPT lineage); o200k labelled "GPT-4o/GPT-5"; gpt-tokenizer 4.1.2. §8: a DeepSeek V4.1
Flash row counted exactly; Gemini rows stay ESTIMATES but use the Gemma 4 tokenizer as the
proxy, because Google's SDK maps only gemini-3.1/3.5 to it (3.5 Flash is deprecated and routes
to 3.6 Flash) and no priced Gemini model. Qwen has no §8 row: nothing official says the paid
qwen3.x-plus/max API models use the open tokenizer.

Loading: the three vocabularies (~9.5 MB gzipped) are fetched and the tokenizers built in a
Web Worker; building takes 1.5–3 s each on pulsar and would otherwise freeze the page.

## Claude (researched 2026-12-09): no exact open tokenizer

- Anthropic: the archived `anthropic-tokenizer-typescript` says "As of the Claude 3 models,
  this algorithm is no longer accurate"; the token-counting docs call `count_tokens` "an
  estimate" and say Claude 4.7 and later use a newer tokenizer producing "approximately 30
  percent more tokens".
- Best reconstruction: github.com/sanderland/ctok (MIT, Python). Vocabularies for Claude 3 to
  Opus 4.6 and for Opus 4.7+/Sonnet 5/Fable 5, built by probing `count_tokens`. Claims exact
  COUNTS on its corpora (only ~272 held-out texts), "one valid minimum-cost tiling, not a claim
  about Anthropic's exact segmentation"; the author reports errors up to 10% on scripts with
  many marks (Devanagari); Opus 5.5's +2-token offset "not yet modeled"; Sonnet/Haiku 5.5 not
  covered. No JS port. Redistribution under Anthropic's terms unresolved.
- Others (ctoc ~96%, ah-ah-ah, Xenova 68%) are worse.
- Options if wanted later: (a) precompute Claude counts offline with ctok for the page's fixed
  texts (§7 passages) and ship numbers, labelled "reconstructed, not Anthropic-verified";
  (b) calibrate the §8 o200k proxy with third-party ratios (PlayCode, Sept 2026: Claude/o200k
  1.36–1.73× by content type on Sonnet 5 era models). Neither is exact; the CLAUDE.md rule
  keeps Claude out of the exact tokenizers.
