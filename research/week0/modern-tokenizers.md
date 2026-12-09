# Week 0 Research: Modern Tokenizers & JS Libraries

Verified reference for the specific tokenizers `token-atlas` ships and the client-side
JavaScript libraries that implement them. Every numeric claim is sourced; unconfirmed
claims are flagged `UNVERIFIED:`.

Research date: 2026-05-20. Versions captured: `gpt-tokenizer@3.4.0`,
`js-tiktoken@1.0.21`, `llama3-tokenizer-js@1.2.0`, `@anthropic-ai/tokenizer@0.0.4`.

---

## 1. OpenAI tiktoken encodings

Source of truth for vocab sizes and regexes: tiktoken's `tiktoken_ext/openai_public.py`
and the model→encoding map in `tiktoken/model.py`.

### gpt2 (GPT-2)

- **Vocab size: 50,257** — confirmed in `openai_public.py` (`explicit_n_vocab=50257`).
  (= 50,000 BPE merges + 256 byte tokens + 1 `<|endoftext|>` special token.)
- **Type:** byte-level BPE.
- **Pre-tokenization regex** (`pat_str`):
  ```
  's|'t|'re|'ve|'m|'ll|'d| ?\p{L}+| ?\p{N}+| ?[^\s\p{L}\p{N}]+|\s+(?!\S)|\s+
  ```
  (tiktoken's current source uses the possessive-quantifier equivalent
  `'(?:[sdmt]|ll|ve|re)| ?\p{L}++| ?\p{N}++| ?[^\s\p{L}\p{N}]++|\s++$|\s+(?!\S)|\s`,
  functionally the GPT-2 pattern.)
- **Digit handling:** `\p{N}+` / `\p{N}++` — greedily grabs an entire run of digits as
  one pre-token, which BPE then splits into whatever merges happen to exist. There is no
  fixed-width digit grouping, so multi-digit numbers fragment unpredictably ("arbitrary"
  digit splitting).

### cl100k_base (GPT-3.5-turbo / GPT-4)

- **Vocab size: 100,277** — `explicit_n_vocab=100277`. Includes 5 special tokens:
  `<|endoftext|>`=100257, `<|fim_prefix|>`=100258, `<|fim_middle|>`=100259,
  `<|fim_suffix|>`=100260, `<|endofprompt|>`=100276. (`enc.n_vocab` returns 100277;
  IDs 100261–100275 are unused gaps.)
- **Type:** byte-level BPE.
- **Pre-tokenization regex** (`pat_str`):
  ```
  (?i:'s|'t|'re|'ve|'m|'ll|'d)|[^\r\n\p{L}\p{N}]?\p{L}+|\p{N}{1,3}| ?[^\s\p{L}\p{N}]+[\r\n]*|\s*[\r\n]+|\s+(?!\S)|\s+
  ```
- **Digit handling — the key change:** the digit clause is now `\p{N}{1,3}`, which caps
  each digit pre-token at **3 characters**. The vocabulary contains exactly **1,110**
  pure-digit tokens (10 one-digit + 100 two-digit + 1,000 three-digit), so numbers are
  tokenized in stable chunks of up to 3 digits. This is the headline difference vs gpt2's
  unbounded `\p{N}+`.
- Contraction handling also became case-insensitive (`(?i:...)`), and whitespace/newline
  handling was refined vs gpt2.

### o200k_base (GPT-4o, o1/o3/o4-mini, gpt-4.1, gpt-5)

- **Vocab size: 200,019** — confirmed via tiktoken (`enc.n_vocab` = 200019). Includes
  special tokens `<|endoftext|>`=199999 and `<|endofprompt|>`=200018. NOTE: highest
  defined ID is 200018, so 200019 is the count, not the max usable contiguous range —
  there are reserved/unused gaps (see Sources: HF gpt-oss discussion).
- **Type:** byte-level BPE.
- **Pre-tokenization regex** (`pat_str`, 7 alternatives joined by `|`):
  ```
  [^\r\n\p{L}\p{N}]?[\p{Lu}\p{Lt}\p{Lm}\p{Lo}\p{M}]*[\p{Ll}\p{Lm}\p{Lo}\p{M}]+(?i:'s|'t|'re|'ve|'m|'ll|'d)?|
  [^\r\n\p{L}\p{N}]?[\p{Lu}\p{Lt}\p{Lm}\p{Lo}\p{M}]+[\p{Ll}\p{Lm}\p{Lo}\p{M}]*(?i:'s|'t|'re|'ve|'m|'ll|'d)?|
  \p{N}{1,3}|
   ?[^\s\p{L}\p{N}]+[\r\n/]*|
  \s*[\r\n]+|
  \s+(?!\S)|
  \s+
  ```
- **What improved (multilingual/CJK):** the word clauses now explicitly model Unicode
  case categories (`\p{Lu}` uppercase, `\p{Lt}` titlecase, `\p{Lm}` modifier,
  `\p{Lo}` "other letters" — which is where CJK, Hangul, etc. live) and combining marks
  (`\p{M}`). Combined with the ~2x larger vocabulary, this gives far better compression
  on non-Latin scripts (fewer tokens per CJK character). Digit handling stays at
  `\p{N}{1,3}` (same 3-digit cap as cl100k).

### Encoding → model mapping (from `tiktoken/model.py`)

| Encoding | Models |
|---|---|
| `gpt2` | `gpt2`, `gpt-2` |
| `cl100k_base` | `gpt-4`, `gpt-3.5-turbo`, `gpt-3.5`, `davinci-002`, `babbage-002`, `text-embedding-ada-002`, `text-embedding-3-small`, `text-embedding-3-large` |
| `o200k_base` | `gpt-4o`, `gpt-4.1`, `gpt-5`, `o1`, `o3`, `o4-mini` (+ prefixes `gpt-4o-`, `chatgpt-4o-`, `o1-`, `o3-`, `o4-mini-`, `gpt-4.5-`, `gpt-4.1-`, `gpt-5-`) |

(Also exist but out of project scope: `r50k_base`/`p50k_base`/`p50k_edit` for legacy
davinci/codex; `o200k_harmony` for the gpt-oss open-weight models.)

### Tokenizer comparison table

| Encoding | Vocab size | Algorithm | Used by | Digit rule | Notable regex feature |
|---|---|---|---|---|---|
| `gpt2` | 50,257 | byte-level BPE | GPT-2 | `\p{N}+` (unbounded → arbitrary splits) | simplest pattern; case-sensitive contractions |
| `cl100k_base` | 100,277 | byte-level BPE | GPT-3.5-turbo, GPT-4, embeddings | `\p{N}{1,3}` (3-digit chunks; 1,110 digit tokens) | case-insensitive contractions; newline-aware |
| `o200k_base` | 200,019 | byte-level BPE | GPT-4o, gpt-4.1, gpt-5, o1/o3/o4-mini | `\p{N}{1,3}` | explicit Unicode case + `\p{Lo}`/`\p{M}` classes → better CJK/multilingual |

---

## 2. LLaMA-3 tokenizer

- **Vocab size: 128,256** — confirmed (HF `transformers` Llama3 docs; Llama 3.1 config).
  This is ~128K base BPE tokens (100k inherited region + extension) plus 256 reserved
  special tokens (`<|begin_of_text|>`, `<|end_of_text|>`, `<|eot_id|>`,
  `<|start_header_id|>`, `<|end_header_id|>`, and reserved placeholders).
- **Algorithm:** byte-level BPE **based on tiktoken** — a deliberate switch away from the
  **SentencePiece** tokenizer used by LLaMA-1/2 (which had a ~32K vocab). Meta state the
  switch improved compression / encoding efficiency. The `tokenizer.model` file ships in
  tiktoken format, not SentencePiece format.
- This is why LLaMA-3 belongs in the project's "modern tiktoken-family" grouping
  alongside GPT-4/4o, not with the older SentencePiece models.

---

## 3. JavaScript libraries (client-side — the project depends on these)

### `gpt-tokenizer` (niieani)

- npm: `gpt-tokenizer@3.4.0`, MIT, **0 runtime dependencies**, pure JavaScript (TS source).
- **Coverage:** all OpenAI tiktoken encodings — `gpt2` (the GitHub title explicitly lists
  "GPT-2"), `r50k_base`, `p50k_base`, `p50k_edit`, **`cl100k_base`**, **`o200k_base`**.
  Covers the full project scope (gpt2 + cl100k + o200k) in a single package.
- **API:** `encode(text)` → `number[]`, `decode(tokens)` → `string`, plus streaming
  generators (`encodeGenerator`, `decodeGenerator`, `decodeAsyncGenerator`), `countTokens`,
  and chat-aware helpers. Encodings importable individually via
  `gpt-tokenizer/encoding/cl100k_base`, `gpt-tokenizer/encoding/o200k_base`, etc., and
  dynamically via `await import('gpt-tokenizer/model/...')` — directly enables the
  lazy-loading strategy DESIGN.md wants.
- **Size:** npm `dist.unpackedSize` ≈ **53 MB** across 1,348 files — but that is the whole
  package including *every* encoding's BPE rank table plus cjs+esm+umd builds. What ships
  to the browser is one encoding at a time. UNVERIFIED: the specific "~50KB" figure in
  DESIGN.md — bundlephobia/packagephobia were not reachable (403/403). Plausible reading:
  ~50KB is the *core tokenizer code* (encode/decode logic) excluding the BPE rank data,
  which is loaded per-encoding. The full per-encoding payload (code + ranks) is much larger
  than 50KB. Treat "~50KB" as code-only and confirm with a real bundle measurement before
  citing it.

### `js-tiktoken` (dqbd)

- npm: `js-tiktoken@1.0.21`, MIT, one dependency (`base64-js`), part of the `dqbd/tiktoken`
  monorepo. unpackedSize ≈ 22 MB / 32 files (again, all encodings bundled in the package).
- **Pure JavaScript port of OpenAI's tiktoken — no WASM.** Its sibling package in the same
  repo, `tiktoken` (a.k.a `@dqbd/tiktoken`), is the **WASM** binding; `js-tiktoken` exists
  specifically for environments where WASM is awkward or unsupported (edge runtimes like
  Cloudflare Workers / Vercel Edge, and bundling simplicity).
- **API:** `getEncoding("cl100k_base")` / `encodingForModel("gpt-4")` returning an object
  with `.encode()` / `.decode()`; plus a lightweight `js-tiktoken/lite` entry where you
  pass the rank data yourself (`new Tiktoken(o200k_base)`), which is the bundle-size-
  conscious path.
- **Relationship to project:** functionally overlaps with `gpt-tokenizer` for the OpenAI
  encodings. `gpt-tokenizer` is the more feature-rich / "smallest footprint"-marketed of
  the two; `js-tiktoken` is the more literal upstream port. Either covers gpt2/cl100k/o200k.

### `llama3-tokenizer-js` (belladoreai)

- npm: `llama3-tokenizer-js@1.2.0`, MIT, **0 dependencies**, single-file (code + data baked
  in). unpackedSize ≈ 12.9 MB / 15 files (data is ~3 MB before minify+gzip per the README).
- **Coverage:** the LLaMA-3 (128,256-token tiktoken-based) tokenizer only.
- **Size claims:** README says the data "takes up 3MB before minification and gzipping."
  UNVERIFIED: the precise "~1MB gzipped" figure in DESIGN.md — the README states the
  pre-compression size (3MB) but does not state the final gzipped number on the pages
  fetched. ~1MB gzipped is *plausible* (3MB of mostly base64/text rank data compresses
  well), but should be confirmed with an actual gzip measurement of the shipped bundle.
- Zero-deps and single-file claims: **confirmed** (README + npm metadata).

### Lazy-loading / bundle-weight sanity check

DESIGN.md's concern (loading every tokenizer eagerly ≈ 5–8 MB and freezes the page) is the
right order of magnitude:

- LLaMA-3 alone: ~3 MB of rank data uncompressed (~1 MB gzipped, est.).
- o200k_base ranks (~200K entries) and cl100k ranks (~100K entries) are each on the order
  of MBs uncompressed.
- gpt2 ranks (~50K entries) smaller, sub-MB.

Summing the uncompressed rank tables for gpt2 + cl100k + o200k + llama3 lands comfortably in
the **multi-MB (≈5–8 MB uncompressed)** range, so eager loading would indeed cause a heavy
parse/init hit on the main thread. **Mitigation is well-supported:** both `gpt-tokenizer`
(per-encoding subpath + dynamic `import()`) and `js-tiktoken` (`/lite` + fetch-on-demand
rank data) are designed for exactly this lazy, one-encoding-at-a-time loading. Recommend
loading each tokenizer's data only when its section/comparison column becomes active, and
ideally decoding ranks off the main thread (Web Worker) for the big o200k table.

### JS library comparison table

| Library | Version | License | Deps | Coverage | WASM? | Lazy-load path |
|---|---|---|---|---|---|---|
| `gpt-tokenizer` | 3.4.0 | MIT | 0 | gpt2, p50k, r50k, cl100k, o200k | No (pure JS) | per-encoding subpath + dynamic `import()` |
| `js-tiktoken` | 1.0.21 | MIT | 1 (`base64-js`) | all tiktoken encodings | No (pure JS; WASM lives in sibling `tiktoken`) | `js-tiktoken/lite` + fetch ranks |
| `llama3-tokenizer-js` | 1.2.0 | MIT | 0 | LLaMA-3 only | No (pure JS, single file) | single bundle (load on demand) |

---

## 4. Claude tokenizer (CUT from v1) — justification

- **Anthropic publishes no official tokenizer.** Token counting is only via their
  server-side `count_tokens` API; no client-side vocab/merge files are released.
- The community option is **`Xenova/claude-tokenizer`** (HF) / `@anthropic-ai/tokenizer`
  npm — a reverse-engineered port adapted from artifacts in Anthropic's older Python SDK.
- **It models a Claude 1/2-era tokenizer with a ~64,995-token vocab**, not current Claude
  3+ models. So it is both reverse-engineered *and* stale.
- **Accuracy — the "~68%" figure is now SOURCED (was worth flagging):** an independent
  March 2026 benchmark against Anthropic's real token-counting API measured the unmodified
  Xenova tokenizer at **68% of samples within ±10%** of the true count, with a **mean
  absolute error of 12.48%**. Worst cases: repeated characters ~82.6% error, symbols
  ~37.7%, emoji ~26%. So DESIGN.md's "~68% accurate" matches this specific "within-10%"
  metric, though it's a small-sample community benchmark, not an Anthropic figure.
- **Conclusion:** the cut is well-justified for the essay — shipping a reverse-engineered,
  vocabulary-mismatched (Claude 1/2 era), ~68%-within-10% tokenizer next to the *exact*
  GPT/LLaMA tokenizers would undermine the project's accuracy positioning.

---

## DESIGN.md numbers: verdicts

| DESIGN.md claim | Verdict |
|---|---|
| gpt2 vocab 50,257 | CORRECT |
| cl100k vocab ~100,277 | CORRECT (exactly 100,277) |
| o200k vocab ~200,019 | CORRECT (n_vocab = 200,019; note unused gaps above max ID 200,018) |
| LLaMA-3 vocab 128K / 128,256 | CORRECT (128,256) |
| LLaMA-3 is tiktoken/BPE, not SentencePiece (vs L1/L2) | CORRECT |
| cl100k/o200k group digits in chunks of ≤3; gpt2 arbitrary | CORRECT (`\p{N}{1,3}` vs `\p{N}+`; 1,110 digit tokens in cl100k) |
| `gpt-tokenizer` supports gpt2 + cl100k + o200k, pure JS, encode/decode | CORRECT |
| `gpt-tokenizer` ~50KB | UNVERIFIED — bundlephobia/packagephobia unreachable; likely core-code-only excluding per-encoding rank data. Measure before citing. |
| `llama3-tokenizer-js` ~1MB gzipped, zero deps | Zero deps CORRECT. ~1MB gzipped UNVERIFIED — README states 3MB pre-gzip only; ~1MB gzipped plausible but unconfirmed. |
| Eager-load all tokenizers ≈ 5–8MB, freezes page | CORRECT order of magnitude (multi-MB uncompressed rank tables; lazy-load well-supported by both libs). |
| Xenova Claude tokenizer ~68% accurate | NOW SOURCED — 68% within ±10%, mean abs err 12.48% (independent Mar-2026 benchmark). Also note Xenova uses a stale ~64,995-token Claude 1/2-era vocab. |

---

## Sources

- tiktoken model→encoding map: https://github.com/openai/tiktoken/blob/main/tiktoken/model.py
- tiktoken encodings (regex + vocab): https://github.com/openai/tiktoken/blob/main/tiktoken_ext/openai_public.py
- tiktoken repo / README: https://github.com/openai/tiktoken
- cl100k digit-token count + special tokens: https://simonwillison.net/2023/Jun/8/gpt-tokenizers/
- OpenAI cookbook (token counting / encodings): https://github.com/openai/openai-cookbook/blob/main/examples/How_to_count_tokens_with_tiktoken.ipynb
- o200k vocab / 200019 reserved-token discussion: https://huggingface.co/openai/gpt-oss-20b/discussions/151
- o200k_base background: https://grokipedia.com/page/O200k_base_tokenizer
- o200k_harmony / gpt-oss context: https://modal.com/blog/what-is-o200k-harmony
- GPT-4o tokenizer analysis: https://leehanchung.github.io/blogs/2024/05/15/gpt-4o-tokenizer/
- LLaMA-3 tokenizer (transformers docs): https://huggingface.co/docs/transformers/main/en/model_doc/llama3
- LLaMA-3 model card: https://huggingface.co/meta-llama/Meta-Llama-3-8B
- LLaMA-3 tiktoken vs sentencepiece deep dive: https://aceofgreens.github.io/llama_3.html
- LLaMA-3 vocab 128256 deep dive: https://medium.com/@yuxiaojian/understand-how-llama3-1-works-a-deep-dive-into-the-model-flow-b149aba04bed
- gpt-tokenizer npm: https://www.npmjs.com/package/gpt-tokenizer
- gpt-tokenizer repo: https://github.com/niieani/gpt-tokenizer
- js-tiktoken npm: https://www.npmjs.com/package/js-tiktoken
- dqbd/tiktoken repo (JS + WASM): https://github.com/dqbd/tiktoken
- dqbd/tiktoken JS README (pure-JS vs WASM): https://github.com/dqbd/tiktoken/blob/main/js/README.md
- llama3-tokenizer-js repo: https://github.com/belladoreai/llama3-tokenizer-js
- Xenova/claude-tokenizer (HF): https://huggingface.co/Xenova/claude-tokenizer
- Claude tokenizer accuracy benchmark (68% / 12.48% MAE): https://dev.to/jerown/anthropic-never-released-their-tokenizer-heres-what-we-found-testing-the-alternatives-b05
- JS tokenizer library comparison (2026): https://www.pkgpulse.com/guides/gpt-tokenizer-vs-js-tiktoken-vs-xenova-transformers-llm-2026

### Verified directly via `npm view` (2026-05-20)

- `gpt-tokenizer@3.4.0` — MIT, 0 deps, unpackedSize 53,103,516 B, 1,348 files
- `js-tiktoken@1.0.21` — MIT, dep `base64-js`, unpackedSize 22,432,828 B
- `llama3-tokenizer-js@1.2.0` — MIT, 0 deps, unpackedSize 12,886,153 B, 15 files
- `@anthropic-ai/tokenizer@0.0.4` — unpackedSize 1,404,424 B
