# Pass 11: technical correctness, code and deploy review

Reviewer lens: what the page computes and shows, code quality, deploy readiness.
Reviewed: branch `pass-10` at `582328a` (source unchanged at `cdfa466`; only `TODO.md` and `research/` moved).
Live build: `http://127.0.0.1:4173/token-atlas/` (its `dist/` has the same asset hashes as a fresh
`VITE_BASE=/token-atlas/ vite build` of `582328a`, so the served page is this commit).

Scratch dir with every script and raw output: `<scratch>/tech/`
(`dump.mjs`, `probe.mjs`, `edge.mjs`, `edge2.mjs`, `num.mjs`, `ml.mjs`, `pre.mjs`, `analyze2.py`, `t.py`, `out/`).

## How the ground truth was computed

- The brief's `.venv` does not exist in the repo. I built one in scratch: `tiktoken 0.14.0`, `tokenizers 0.23.3`.
- Llama 3: the Hugging Face `tokenizer.json` of `NousResearch/Meta-Llama-3-8B` (ungated copy of Meta's file,
  vocab 128,256), loaded with `tokenizers`. This is independent of the `llama3-tokenizer-js` library the page ships.
- Page values were read with Playwright (Chromium, 1280x900) from `data-token-id` on every chip and from the
  `data-testid` counters, for the default inputs and for 10 adversarial strings typed into each of 10 inputs
  (empty, special-token text, lone surrogate, combining marks and ligatures, odd whitespace, numbers, HTML/XSS,
  ZWJ emoji, five scripts mixed, 4,950 chars of English).

Result: **141 chip rows compared by token ID, 96 identical, 45 different.** All 45 differences are either the
special-token crash (P1-1, 9 rows) or the number widget's by-design digit filter (36 rows). No other ID, count,
ratio or cost on the page disagrees with tiktoken or the HF Llama 3 tokenizer.

## Check results, reported exactly

- `npm run check`: `COMPLETED 369 FILES 0 ERRORS 0 WARNINGS 0 FILES_WITH_PROBLEMS`, `tsc -p tsconfig.node.json` clean.
- `npx vitest run` (clean copy of `582328a`, own `node_modules`), two full runs while the host load average was
  about 137 on 32 cores:
  - run 1: 4 failed tests (timeouts in `VocabTradeoff.test.ts`, `inView.test.ts` and two others; tail of output only kept);
  - run 2: `Test Files 1 failed | 37 passed (38)`, `Tests 1 failed | 256 passed (257)`; the failure was
    `inView.test.ts > defers tokenizer work and chips until the comparison section approaches`, `Test timed out in 5000ms`.
  - `npx vitest run src/lib/inView.test.ts src/lib/VocabTradeoff.test.ts` alone, twice: `2 passed`, `6 passed` both times.
  - Verdict: the suite passes; the failures are 5-second default timeouts on first tokenizer-table load under
    load. See P3-1.
- `VITE_BASE=/token-atlas/ vite build`: succeeds, no warnings. Entry `index-*.js` 242.76 kB (94.24 kB gzip),
  CSS 43.39 kB; lazy chunks r50k 473 kB, cl100k 950 kB, o200k 2,013 kB, llama3 3,192 kB (gzip 203 / 439 / 1,024 / 1,824 kB).
- `npm ci --dry-run`: lockfile consistent. `npm audit --omit=dev`: 0 vulnerabilities.
- Live page console over a full scroll: 0 errors, 0 warnings, 34 requests, all 200. The only off-origin
  request is the LiteLLM JSON (287 kB).

---

## P1: must fix before publishing

### P1-1. Typing `<|endoftext|>` crashes every GPT tokenizer on the page, and the page keeps showing numbers for the old text

- **Where:** `src/lib/tokenize.ts:36` (`encode: (text) => encoder.encode(text)`), reached from every widget.
- **Behaviour:** `gpt-tokenizer` throws `Disallowed special token found: <|endoftext|>` for any text containing a
  special-token string of that encoding (`<|endoftext|>`, `<|fim_prefix|>`, `<|endofprompt|>` ...). No caller
  catches it. Measured on the live page (`edge.mjs`):
  - Share link `?text=hi <|endoftext|> there`: GPT-2, GPT-4 and GPT-4o columns stay at `… tokens` with no chips;
    Llama 3 shows 8 tokens. Console: 6 uncaught `pageerror`s.
  - Typing `a<|endoftext|>` into §4 after the default: the three GPT columns keep **`52 / 29 / 23 tokens` and the
    old chips for the previous text**, next to a Llama 3 column for the new text. The page shows wrong numbers
    for the current input with no hint.
  - §8 cost table with `x<|endoftext|>`: every row keeps the previous count (20 / 30) and price; 18 uncaught errors.
  - §1 hook, §1 spell rows, §2, §5, structured-format widget: empty or stale in the same way.
- **Why P1:** this is the first string a tokenizer-literate reader types into a tokenizer demo, and the result
  is silent wrong output plus a broken share link.
- **Fix (verified in node against the shipped library):** encode special-token strings as ordinary text, which is
  what tiktoken does with `disallowed_special=()`:

  ```ts
  // tokenize.ts
  const AS_PLAIN_TEXT = { disallowedSpecial: new Set<string>() }
  async function tiktokenLoaded(
    importEncoder: () => Promise<{ default: { encode(t: string, o?: { disallowedSpecial?: Set<string> }): number[] } }>,
    ...
    encode: (text) => encoder.encode(text, AS_PLAIN_TEXT),
  ```

  Evidence: `enc.encode('hi <|endoftext|> there', { disallowedSpecial: new Set() })` returns
  `[6151,83739,8862,728,428,91,29,1070]`, identical to `tiktoken.get_encoding('cl100k_base').encode(..., disallowed_special=())`.
- **Add a test** in `tokenize.test.ts`: `tokenize('a<|endoftext|>b', enc)` resolves for gpt2/cl100k/o200k and the
  bytes rejoin to the input. Note for the prose owner: Llama 3's own markers (`<|begin_of_text|>`, `<|eot_id|>`)
  typed into §4 become single special IDs in the Llama column (this matches the HF tokenizer's default), while the
  GPT columns will spell theirs out as text after this fix. If that asymmetry is unwanted, say so in one sentence
  under §4 rather than changing the Llama behaviour.

### P1-2. The deploy cannot work yet: private repo on a Free plan, Pages off, workflow not on `main`, and the footer links to the private repo

- **Evidence (gh api):** repo `private: true`, `has_pages: false`, `GET /pages` 404, no `github-pages` environment;
  account plan `free`. GitHub Pages is not available for private repositories on Free. `deploy.yml` is not on
  `origin/main` (`pass-10` is 21 commits ahead); the workflow triggers only on `push` to `main`.
- `src/lib/Credits.svelte:17` links readers to `https://github.com/jaromirsvoboda/token-atlas`, which is a 404
  for everyone else while the repo is private.
- **Launch steps (owner):** make the repo public, set Settings > Pages > Source to "GitHub Actions", merge
  `pass-10` to `main`. `actions/deploy-pages` fails with "Ensure GitHub Pages has been enabled" if step 2 is skipped.
- **What going public exposes (decide before flipping):**
  - `research/` (35+ tracked files, including this pass). `research/editorial/pass-11/BRIEF.md` and
    `REWRITE-BRIEF.md` contain `~/...` paths (9 occurrences) and the local agent setup;
    `TODO.md:100` and `pass-10/consistency.md:137` mention "the private preview".
  - `.claude/agents/*.md`, `CLAUDE.md`, `DESIGN.md`, `TODO.md`.
  - All 101 commits carry the author address `jaromirsvoboda@email.cz`.
  - Scan result for the tracked tree, the full history (`git log --all -p`) and `dist/`: no API keys, private-key
    blocks, internal IPs (100.64/10, 172.16, 192.168, 10/8), private network or host names. The three `dist` hits
    (`pulsar`, `Golem`, `@gmail`) are vocabulary entries inside the tokenizer tables.
- **Fix:** either drop `research/editorial/pass-11/*BRIEF.md` paths (replace with repo-relative paths) and the two
  private-preview mentions before publishing, or publish from a fresh public repo with a squashed history. No secret
  rotation is needed.

### P1-3. After 2026-12-01 the cost section disagrees with itself (cross-reference to `pricing.md` P1-1 / P2-3)

Pricing reviewer owns the rates. The technical side, measured today on the live page (`edge.mjs`):

- LiteLLM reachable: table row `Gemini 4 Argon ... rises to $4.00 / $20.00 per 1M tokens on 2026-12-01 ... $0.08 $4.00 ≈ $4.08`.
  The row is already priced at $4 / $20 and still says it "rises to" that on a past date.
- LiteLLM blocked, malformed, or hanging past 8 s: the row falls back to `$0.04 $2.00 ≈ $2.04`, the rate that ended a week ago.
- **The request ledger and the caching simulator never see the live overlay.** `RequestLedger.svelte:55` and
  `CachingSimulator.svelte:12` read `MODEL_PRICES` directly; only `CostCalculator.svelte:78` applies `live`.
  With Gemini 4 Argon selected the ledger shows `$0.03` for 5,040 input + 1,500 output tokens (snapshot $2 / $10;
  the table's own rate gives $0.05), and the simulator prices at $2. Any future drift between LiteLLM and the
  snapshot reproduces this split for other models.
- **Fix:** (1) apply the pricing patch so the snapshot is current; (2) hold the overlay in one shared rune module
  and have all three widgets price through it:

  ```ts
  // src/lib/data/livePrices.svelte.ts
  import { MODEL_PRICES, type ModelPrice } from './pricing'
  import type { LivePrice } from './livePricing'
  export const liveOverlay = $state<{ prices: Record<string, LivePrice> | null }>({ prices: null })
  export const priced = (m: ModelPrice): ModelPrice =>
    liveOverlay.prices?.[m.id] ? { ...m, ...liveOverlay.prices[m.id] } : m
  ```

  `CostCalculator` sets `liveOverlay.prices = p`; ledger and simulator use `priced(model)`. Because the overlay
  only carries input and output rates, the simulator must also scale `cachedInputPerM` / `cacheWritePerM` by
  `live.inputPerM / snapshot.inputPerM`, or state under the simulator that cache rates come from the dated snapshot.

---

## P2: should fix

### P2-1. No error or loading state when a tokenizer chunk fails to load; widgets show `0 tokens` or `…` forever

- **Where:** every `tokenize(...)` / `countTokens(...)` / `estimateCost(...)` / `allStats(...)` call in
  `TokenizedText.svelte:33`, `StrawberryHook.svelte:16`, `SpellItOut.svelte:29`, `WhatIsAToken.svelte:18`,
  `TokenizerComparison.svelte:45`, `NumberTokens.svelte:37`, `TokenizerInternals.svelte` (count effect),
  `VocabTradeoff.svelte:34`, `MultilingualTax.svelte:36,61`, `CostCalculator.svelte:79`, `RequestLedger.svelte:30`,
  `StructuredTax.svelte:28`, `ByteVsSubword.svelte:21`. None has a `.catch`. (`grep -n "\.catch\|catch {"` over
  `src/lib` finds handlers only in `EmbeddingCloud`, `StructuredTax.minify`, `urlState`, `tokenize`'s decoder.)
- **Measured** with the four tokenizer chunks blocked (`edge.mjs`): §4 counts `…` forever, §2 shows **`0 tokens`**,
  first cost row shows `0`, multilingual stats block missing, 88 uncaught `Failed to fetch dynamically imported module`
  errors, and no text anywhere telling the reader anything failed.
- **Why it will happen in production:** every deploy replaces the hashed chunk names. A reader who opened the page
  before a redeploy and scrolls afterwards requests chunks that no longer exist. Flaky mobile connections do the
  same. Also on a slow first load the §1 hook is simply blank until 439 kB (gzip) of cl100k arrives: there is no
  "loading" hint either.
- **Fix:**
  1. `src/main.ts`: `window.addEventListener('vite:preloadError', () => window.location.reload())` (Vite's documented
     hook for stale chunks after a deploy).
  2. Give `TokenizedText` three states. Minimal change:

     ```ts
     let status = $state<'loading' | 'ready' | 'failed'>('loading')
     tokenize(currentText, currentEncoding).then(
       (result) => { if (!cancelled) { tokens = result; status = 'ready' } },
       () => { if (!cancelled) { tokens = []; status = 'failed' } },
     )
     ```

     and render `Loading the tokenizer…` / `The tokenizer could not be loaded. Reload the page to try again.` in
     place of the chips.
  3. Initialise the bare counters to `null` and print `…` instead of `0` (`WhatIsAToken.svelte:14`,
     `ByteVsSubword.svelte:16`, `StructuredTax.svelte:21-22`, `RequestLedger.svelte:18`, internals counts), and on
     rejection clear them, so a failure can never leave a stale or zero number on screen.

### P2-2. The request ledger counts the user message with o200k for every model

- **Where:** `RequestLedger.svelte:30` `countTokens(current, 'o200k')`, label at `:50` `User message (o200k)`.
- **Measured:** with GPT-3.5 Turbo selected the ledger says 20 user tokens; the cost table directly above says 30
  for the same text and model (cl100k). The label is honest but the two widgets contradict each other.
- **Fix:** `countTokens(current, model.encoding)` (read `model` inside the effect so it re-runs on model change)
  and label the row `` `User message (${model.estimated ? 'o200k estimate' : model.tokenizerLabel})` ``.

### P2-3. Money is printed without thousands separators; extreme inputs print exponents

- **Where:** `src/lib/cost.ts:46-54` `formatUsd`.
- **Measured (`num.mjs`), reachable from the dropdowns alone** (1,000,000 requests, 4,000 output tokens):
  `GPT-5.5 ... $100.00 $120000.00 $120100.00`, `GPT-3.5 Turbo ... $6015.00`. Token counts next to them use
  `toLocaleString` (`6,540`).
  Typed extremes: custom output `1e12` gives `$30000000000.10`; caching simulator with `1e30` gives
  `$3.0000000000000006e+54`; ledger history `1e21` gives `1,000,000,000,000,000,000,000` tokens and `$10000000000000000.00`.
- **Fix:**

  ```ts
  if (usd >= 0.01) return usd.toLocaleString('en-US', { style: 'currency', currency: 'USD' })
  ```

  and add `max="100000000"` plus a `Math.min(1e8, …)` clamp where the number inputs are read
  (`CostCalculator.svelte:27`, `RequestLedger.svelte:45-51`, `cost.ts:31-33`). Update the `formatUsd` tests.

### P2-4. Large pastes freeze the page: every token becomes a DOM node with six event handlers, in four columns

- **Where:** `TokenChips.svelte:51-70` renders one `<span>` per token with no cap; `TokenizerComparison` mounts four
  of them and separately re-encodes the text for the counts (`:45`).
- **Measured on §4** (host under heavy load, so absolute times are inflated; chip counts are not):
  11,200 chars: 17,287 chips, 5.7 s to settle. 44,800 chars: 68,887 chips, 21 s. 300,000 chars: 516,175 chips,
  283 s with the tab unresponsive. Only the `?text=` URL parameter is capped (5,000 chars); the textareas are not.
- **Fix:** keep counts exact, cap what is drawn. In `TokenChips.svelte`:

  ```svelte
  const MAX_DRAWN = 2000
  const drawn = $derived(tokens.length > MAX_DRAWN ? tokens.slice(0, MAX_DRAWN) : tokens)
  ...{#each drawn as token, i (i)}...{/each}
  {#if tokens.length > MAX_DRAWN}<span class="more">… {(tokens.length - MAX_DRAWN).toLocaleString()} more tokens not drawn</span>{/if}
  ```

  Optionally debounce the tokenising effects by about 150 ms for inputs over 5,000 chars.

### P2-5. Share links can exceed what the host will serve

- **Where:** `src/lib/urlState.ts:28` syncs any text up to 5,000 UTF-16 units into `?text=` / `?cost=`.
- **Problem:** 5,000 CJK or Cyrillic characters percent-encode to 30 to 45 kB of URL. GitHub Pages sits behind
  Fastly, whose documented URL limit is 8 KB; a reader who pastes a long non-Latin text and then reloads (or shares
  the address bar) would get an error page instead of the essay. **Not measured against the live host** (there is
  none yet); the limit is from Fastly's published resource limits.
- **Fix:** cap by encoded size on both sides:

  ```ts
  const MAX_ENCODED_PARAM = 2000
  const fits = (v: string) => v.length <= MAX_TEXT_PARAM_LENGTH && encodeURIComponent(v).length <= MAX_ENCODED_PARAM
  ```

  use `fits(value)` in `syncTextParam` (delete the param otherwise) and in `readTextParam`. Check once after the
  first deploy with a 2,000-byte and a 9,000-byte query.

### P2-6. Leftover debug files and an unused 402 kB artifact in the published tree

- `probe2.mjs`, `probe4.mjs` (repo root, tracked): scratch scripts that `import { getEncoding } from 'js-tiktoken'`,
  which is not a dependency, so they cannot run. Delete.
- `verify_tokens.py` (repo root): a one-off glitch-ID check. Move to `scripts/` or delete.
- `public/cloud/norms.f32.bin` (402,056 bytes) is copied into every deploy but nothing in `src/` fetches it
  (`grep -rn "norms" src` finds nothing outside tests; the component reads `cloud.meta.json` and `cloud.f32.bin`).
  Remove it from `public/` (keep the generator output out of the deploy) or use it.
- `TODO.md` "Before launch" still says the deploy workflow does not exist and `index.html` has no OG tags; both exist.
- `.gitignore` has no entry for `.claude/worktrees/`. Five agent worktrees are in the repo right now with 191
  `*.test.ts` files; `npx vitest run` from the repo root will collect them. Add `.claude/worktrees/` to `.gitignore`
  and `exclude: [...configDefaults.exclude, '.claude/**']` to the `test` block in `vite.config.ts`.

---

## P3: polish

- **P3-1. Timeout-flaky tests.** `inView.test.ts:30` and the `VocabTradeoff` fertility test rely on the 5 s default
  while loading multi-megabyte tokenizer tables. They timed out here only under extreme load, but the deploy is
  gated on `npx vitest run` on a small CI runner. Set `test: { testTimeout: 20_000 }` in `vite.config.ts`.
- **P3-2. Prose numbers with no guard.** "41% fewer" is hard-coded in `StructuredTax.svelte:64` and
  `FieldGuide.svelte:23`; "100×" in `FieldGuide.svelte:18`. Both are correct today (34 to 20 o200k tokens = 41%;
  $10 vs $0.10 input = 100×) but nothing fails if the sample or the price table changes, and the pricing patch
  changes the table. Add to `editorial-invariants.test.ts`: compute the compact/pretty ratio with `countTokens` and
  `max/min` of `inputPerM`, and assert the strings contain them.
- **P3-3. `App.test.ts`** asserts only that five sections exist (10 of 10 expectations are presence checks). Fine as
  a smoke test; do not count it as coverage.
- **P3-4. Caching simulator shows `Saved -25%`** when caching costs more (Sonnet 4.6, prefix 10,000, unique 100,
  2 requests, 0% hits: `$0.06` vs `$0.08`). The arithmetic is right; the label is not. In
  `CachingSimulator.svelte` print `{savedPct < 0 ? 'Costs more' : 'Saved'}` with `Math.abs(savedPct)`.
- **P3-5. Ledger accepts fractions:** history `12.7` gives `3,552.7` tokens. Wrap the five editable parts in `Math.round`.
- **P3-6. UDHR Simplified Chinese no longer matches upstream.** Re-running `npm run gen:udhr` today changes only
  `retrieved` and the `zh-Hans` passage: upstream now has full-width commas (U+FF0C) where the shipped JSON has ASCII
  commas. Effect on shipped numbers: o200k 37 vs 35 tokens (both print `1.1×`), cl100k 52 vs 50 (`1.6×` vs `1.5×`),
  GPT-2 82 vs 86 (`2.5×` vs `2.6×`). The provenance string says "verbatim". Regenerate (the facts review's NFC fix
  regenerates this file anyway) and update `retrieved`.
- **P3-7. `mini-tokenizers.json` regenerates with float noise only** (about 130 Unigram scores differ in the last
  digit with `tokenizers 0.23.3`; BPE, WordPiece, ground truth and demo words identical). Nothing to fix; pin the
  `tokenizers` version in a comment in `scripts/genTokenizers.py` if byte-stable output matters.
- **P3-8. 140 kB of `mini-tokenizers.json` sits in the entry bundle** although its widget lives inside a closed
  `<details>`. The entry chunk is 242.76 kB (94 kB gzip), not "~21 KB gzipped" as `vite.config.ts:20` says. Either
  `await import('./data/mini-tokenizers.json')` on first open of the expedition, or correct the comment.
- **P3-9. Workflow hardening.** `deploy.yml` is correct for a project site (base path set, `upload-pages-artifact`
  of `dist`, concurrency group, check and tests gate the build). All four action tags exist
  (`checkout@v7`, `setup-node@v7`, `upload-pages-artifact@v5`, `deploy-pages@v5`). Two optional improvements:
  move `pages: write` and `id-token: write` from the top level to the `deploy` job (the build job needs only
  `contents: read`), and pin the actions to commit SHAs if you want supply-chain pinning (tags are mutable).
- **P3-10. No `404.html`.** On Pages a mistyped path under `/token-atlas/` shows GitHub's generic 404. Add
  `public/404.html` with a one-line link back to `/token-atlas/` (plain HTML; no redirect script needed).
- **P3-11. `package.json`** has no `description`, `license`, `repository`, `homepage` or `engines`. Add
  `"license": "MIT"`, `"homepage": "https://jaromirsvoboda.github.io/token-atlas/"`,
  `"engines": { "node": ">=22.12" }` (Vite 8's floor on the 22 line; CI uses 22).
- **P3-12. README.** Run instructions are accurate. Missing: the live URL, the Node version, how to regenerate the
  data (`npm run gen:bpe`, `gen:udhr`, `gen:tokenizers`, `precompute/`), and the Pages build command
  (`VITE_BASE=/token-atlas/ npm run build`). "All tokenizers and visualizers run 100% locally in your browser" is
  true; add that §8 fetches one public price file. The GitHub repo description contains an em dash; the page's own
  prose bans them.
- **P3-13. `vite.config.ts:16` `preview.allowedHosts: true`** turns off the host check for `vite preview`. It does
  not affect the static deploy; remove it once the private preview is no longer needed.
- **P3-14. `WhatIsAToken.svelte:65`** "a common emoji such as 🙏 is a single token" is true only for the bare
  emoji (o200k `[110062]`); after a space it is two byte fragments (`[113592, 237]`), which is how it appears in the
  §4, §5 and §8 defaults. §5 already explains this (`TokenizerInternals.svelte:114`). Suggested text:
  "while a common emoji such as 🙏, typed on its own, is a single token."
- **P3-15. Embedding cloud has no retry** after a failed fetch (`EmbeddingCloud.svelte:60-76` sets `failed` once).
  Acceptable; a "Try again" button that re-runs `load` would cover flaky connections.

---

## Checked and found correct

Token IDs and counts (page vs tiktoken / HF Llama 3):

- §1 hook: `How many R’s are in the word strawberry?` is 10 cl100k tokens, ` strawberry` is #73700, 3 R's.
  Spell rows: 1, 5, 3 and 10 tokens (`"`,`str`,`aw`,`berry`,`"`; `,str`,`aw`,`berry`; ten single letters).
- §2: `café 🍓 𠜎` is 8 characters, 15 bytes, 9 o200k tokens; 🍓 is two fragments, 𠜎 four. Example buttons recounted.
- §4: all six presets in all four tokenizers: 52/29/23/27, 36/20/20/20, 43/36/36/36, 30/31/23/27, 10/10/10/10, 25/22/22/22.
  Numbers: `123|45|67` for GPT-2, `123|456|7` for the other three; with separators `1|,|234|,|567` (GPT-2 `…|5|67`).
- §5: `Спасибо! 🙏 購読を解約` is 18 cl100k / 10 o200k. Vocabulary sizes 50,257 / 100,277 / 128,256 / 200,019 match
  `n_vocab` and the HF file. Tokens per word for both samples match (Russian 6.73 / 3.27 / 2.00 / 1.64).
  Embedding-table sizes equal `2 × vocab × d_model` (412 M, 821 M, 1.05 B, 1.64 B at 4,096).
- Pre-tokenizer playground: `pretokenize()` output equals `regex.findall(tiktoken._pat_str)` for all three encodings
  on 3,014 strings (14 hand-written edge cases plus 3,000 generated from letters, digits, marks, whitespace,
  contractions and emoji). 0 mismatches.
- §6: all seven GPT-2 glitch IDs decode to the listed strings; the "modern split" uses cl100k (` SolidGoldMagikarp`
  5 tokens; ` davidjl` is still one cl100k token). `public/cloud`: both `.bin` files are 50,257 × 2 float32,
  no NaN, bounds match the meta; every `centroid_percentile` recomputed from the distances agrees to 4 decimals;
  nearest-neighbour labels decode correctly. **Not re-derived:** the UMAP coordinates and norms from GPT-2 weights
  (needs the model download and the pinned UMAP stack); only internal consistency was checked.
- §7: all 40 languages × 3 encodings: displayed ratio, token count, tokens/word, chips and sort order equal
  tiktoken on `udhr.json` (English = 33 tokens in all three). Hindi o200k 54 tokens, 1.6×, "about 61%".
- §8 table: 20 o200k / 30 cl100k tokens for the default; every input, output and total cell equals
  `tokens × rate × requests`. Ledger default 6,540 tokens and $0.13; Anthropic tool-prompt rows 286 / 497 / 589 / 406.
  Caching default $3.24 / $1.24 / 62% matches `cacheEstimate` by hand. Structured format 34 to 20 tokens, 41%.
- §9: 33 characters, 60 bytes, 11 tokens, 5.5×.
- Generators: `npm run gen:bpe` reproduces `bpe-merges.json` byte for byte.

Robustness:

- LiteLLM blocked, malformed JSON, and a hung connection all fall back to the snapshot with no console error; the
  8 s deadline works; the "refreshed" note appears only when all rows matched.
- `?text=` / `?cost=` with `<img onerror>` and `"><script>`: rendered as text, nothing executes; no `{@html}`,
  `innerHTML` or `eval` anywhere in `src/`. A 5,001-char `?text=` is ignored and the default shown.
- Empty, negative and non-numeric values in every number field produce 0, never `NaN`.
- Deep links `#cost`, `#field-guide`, `#multilingual`, `#frontier` land with the section top at 0 px after all
  lazy content has loaded.
- Svelte 5: no `$:`, `export let`, `on:` directives or event dispatchers; effects that write state do so inside
  promise callbacks or behind cancel flags; listeners, observers and aborts are cleaned up. No `console.*`,
  `debugger`, TODO or FIXME in shipped source.
- `index.html`: title, description, OG tags with absolute `jaromirsvoboda.github.io/token-atlas/` URLs,
  `og-card.png` is 1200 × 630. Favicon and all assets resolve under the base path. Canonical and the remaining
  head tags are covered in `landscape.md`.
- `LICENSE` is MIT with the owner's name and 2026.

First-pass review by qwen (local model) over 15 component files returned 9 flags; I kept the missing rejection
handlers (already measured, P2-1), the negative "Saved" label (P3-4) and the missing cloud retry (P3-15), and
rejected the rest after reading the code (`cacheEstimate` already coerces inputs, so no `NaN`; the BPE scrubber
recomputes 57 merges over 351 tokens, which is negligible).

## Verdict

1. Everything the page computes is right: 96 of 96 comparable chip rows and every count, ratio and cost match
   tiktoken and the HF Llama 3 tokenizer.
2. One real bug blocks publishing: special-token text crashes the GPT tokenizers and leaves stale numbers on screen
   (two-line fix, verified).
3. The deploy is not wired up yet: the repo is private on a Free plan, Pages is off and the workflow is not on
   `main`; going public exposes `research/` with local paths, so decide that first.
4. The cost section needs the pricing patch plus one shared price source, or the table, ledger and simulator
   disagree whenever LiteLLM and the snapshot differ.
5. After that the remaining work is resilience (failed chunk loads, big pastes, long share URLs) and cleanup;
   none of it changes a number a reader sees.

## Addendum (after the parent's follow-up)

- **`dist/` rebuild at 13:19:** not from this review. My only build ran in the scratch copy with
  `--outDir ../dist-check` (scratch), and my first command in the session ran after 13:20. Before copying
  `node_modules` I briefly symlinked the repo's `node_modules` into the scratch copy and ran `npm run check` and one
  `vitest` run through it (all 38 files failed to resolve, nothing was built or written to `dist/`).
- **Unicode normalization, other data:** checked every string for NFC (`unicodedata.normalize`).
  - `udhr.json`: only `vi` and `bn` are non-NFC (same two the parent found); all 40 language names are NFC.
  - `mini-tokenizers.json` (5,153 strings, all ASCII), `bpe-merges.json` (676 strings), `cloud.meta.json`,
    `index.html`, and every line of `src/**/*.svelte` and `src/**/*.ts` (presets, default inputs, glitch-token
    data, samples): 0 non-NFC.
  - User-input path: `tokenize.ts` does not normalize, and that is correct. tiktoken does not normalize, and the
    HF Llama 3 `tokenizer.json` has `"normalizer": null`. The adversarial string with combining marks, a ligature,
    full-width letters and Å/Å (`áé ﬁ ＡＢＣ ÅÅ`) produced identical IDs on the page and in
    tiktoken / HF for every widget. No normalization should be added to the input path; fix only the generator
    (`scripts/genUdhr.ts`, `.normalize('NFC')`), as `facts.md` proposes.
