# Correctness review: 582328a..pass-10 (src, scripts, vite.config.ts, index.html, public, .github, package.json)

Method: I read the diff file by file (the shared state first: pricing, the live overlay, chips, Announce, loaders, chunk reload, deploy), built the Pages bundle in a scratch copy (`VITE_BASE=/token-atlas/ vite build`, exit 0), and ran four scratch tests in `<scratch>/cr/repo/src/zz/` (output in `.../cr/log.txt`). The repo itself is unchanged. Each finding says whether it was RUN or READ.

No P1 found. Deploy, base path and the pricing date logic hold up (see "Checked, no finding" at the end).

## P2

### P2-1. §1 says "strawberry splits into several pieces" while the tokenizer is still loading (RUN)
`src/lib/StrawberryHook.svelte:44`: `mentionsStrawberry = !failed && /strawberry/i.test(prompt)`. Until cl100k arrives, `tokens` is `[]` and `failed` is false, so `strawberryToken` is null and the `{:else if mentionsStrawberry}` branch renders "Written this way, strawberry splits into several multi-letter pieces…". On the default prompt that is false: the word is one token. This is the first widget on the page, and the claim shows on every cold load until the ~1 MB chunk arrives.
- Scenario: tokenize pending (a cold load). The scratch test rendered `hook-callout-split` = "Written this way, strawberry splits into several multi-lette…" next to the status "Loading the tokenizer…".
- Fix: track `ready` (set it true in the resolve branch) and render the split callout only when `ready && !strawberryToken && /strawberry/i.test(prompt)`. Add a pending case to `StrawberryHook.failure.test.ts`. The bug predates this pass, but the failure lane changed this line and did not cover loading.

### P2-2. Six widgets have no rejection handler: "…" forever and unhandled rejections when a tokenizer chunk fails (RUN)
Lane Q added "… then ?" states to ByteVsSubword, StructuredTax, RequestLedger, SpellItOut, WhatIsAToken, TokenizedText and StrawberryHook. These call sites still have no rejection handler:
- `src/lib/CostCalculator.svelte:115` `estimateCost(...).then(...)` (17 rows)
- `src/lib/TokenizerComparison.svelte:46` `countTokens(current, col.id).then(...)`
- `src/lib/MultilingualTax.svelte:38` and `:64` (`allStats`, `tokenStats`)
- `src/lib/NumberTokens.svelte:37`, `src/lib/VocabTradeoff.svelte:34`, `src/lib/TokenizerInternals.svelte:34` (`Promise.all(...).then(...)`)

Scenario: `countTokens` and `tokenize` reject (a stale chunk with the one-shot reload already used, or offline). The scratch test gave:
- §8 `tokens-gpt-5.5` = "…" and `cost-gpt-5.5` = "…" indefinitely.
- §4 header `count-gpt2` = "…" while the TokenizedText under it already says "The tokenizer could not be loaded".
- 26 unhandled promise rejections across these components.

`src/lib/loadFailure.test.ts` covers only the components that were fixed, so the suite misses this.

Fix: add the `() => { if (!cancelled) failed = true }` branch the other widgets use, and render "?" for failed cells (in CostCalculator, per row: `failed[m.id]`). Add these components to `loadFailure.test.ts`.

### P2-3. Pinning on a shared inspector: one row clears or overrides another row's pin (RUN)
`src/lib/TokenChips.svelte:44-52`: every TokenChips instance owns its own `hovered` and `pinned`, and calls `onhover(...)`. The parents give several rows one inspector (`active = t`): TokenizerComparison (4 rows), TokenizerInternals (2), NumberTokens (3), MultilingualTax. The scratch test on TokenizerComparison showed:
1. Click chip A in the GPT-2 column. A has aria-selected=true and the inspector shows A.
2. Hover a chip in the GPT-4 column, then move off. The inspector clears (`token-tooltip` gone), but A is still drawn highlighted with aria-selected=true.
3. Pin chip B in the GPT-4 column. Both A and B now have aria-selected=true.
4. Unpin B. The inspector is empty, but A still shows as pinned.

Fix: lift the pin to the parent. Either pass `pinnedKey` and `onpin` props, so a parent with a shared inspector keeps one pin (row id plus index) and each row draws `aria-selected` from it, or have a row's `onhover(null)` fall back to the parent's current pin rather than null.

## P3

### P3-1. §3 side expedition: no failure state, and on the CSS-preload failure path it never retries (READ, plus the built output)
`src/App.svelte:33-39,121`. In the built entry, Vite wraps the whole chain: `xi(()=>import('./FourAlgorithms-….js').then(ok, ()=>r=!1), __vite__mapDeps([7,8]))`, where deps 7 and 8 are FourAlgorithms' JS and CSS.
- If the JS import fails, the inner handler resets `algorithmsRequested`, but the panel keeps saying "Loading the tokenizers…" (role=status) until the reader closes and reopens it.
- If the CSS preload fails, Vite's `handlePreloadError` runs. When `chunkReload` declines to reload (offline, or a second failure within 60 s), it throws. The rejection bypasses the inner handler: it is unhandled, `algorithmsRequested` stays true, and reopening never retries.

Fix:
```ts
async function loadAlgorithms() {
  if (algorithmsRequested) return
  algorithmsRequested = true
  try { FourAlgorithms = (await import('./lib/FourAlgorithms.svelte')).default }
  catch { algorithmsRequested = false; algorithmsFailed = true }
}
```
Render a "could not be loaded" line when `algorithmsFailed` is set.

### P3-2. The live overlay can undo the dated price change, or contradict its notice (READ)
`src/lib/data/livePrices.svelte.ts:13-21` lays the LiteLLM rates over `pricesOn(todayIso())` rows without checking the dates:
- From 2027-01-01, `effectivePrice` makes Gemini 3.8 Flash $1.50 / $7.50 (cache read $0.15). If LiteLLM still lists the introductory $0.75 / $3.75 (the 2026-12-08 fixture does), the overlay puts the old rate back. It also scales the cache rate down to $0.075. The freshness line then says the rates were "refreshed just now".
- Before 2027-01-01, if LiteLLM lists the new rate early, the row shows $1.50 as the current price and also "rises to $1.50 / $7.50 … on 2027-01-01".

Fix: skip the overlay for a row whose `priceChange` date is within a few weeks (or whose snapshot row has a pending change), or accept a live rate only when it matches either the snapshot rate or the dated rate. Add a pinned-clock test for 2027-01-02 with the fixture overlay.

### P3-3. Snapshot rates on the page disagree with the live table once the overlay loads (READ)
- `src/App.svelte:208` and `src/lib/FieldGuide.svelte:10` use `PRICE_SPREAD`, which is computed from `MODEL_PRICES` (the snapshot) at module load.
- `src/lib/WhatIsAToken.svelte:54` prices §2 with the snapshot GPT-5.5 row (`MODEL_PRICES`, not `priced()`). Its comment says the rate "cannot drift from §8".

With a live refresh that changes any extreme input rate or GPT-5.5's rate, the lede, the Field Guide and §2 quote different numbers from the table. The fixture equals the snapshot today, so the numbers agree now; they diverge the first time LiteLLM moves.
Fix: derive these from `pricesOn(todayIso()).map(priced)` inside a `$derived`, or say in the copy that they are snapshot rates.

### P3-4. The request ledger total leaves out the user message while it shows "…" or "?" (READ)
`src/lib/RequestLedger.svelte:62` uses `tokens: userTokens ?? 0`, so `inputTokens`, `totalTokens`, `totalUsd`, the capacity bar and the "exceeds the context window" alert all count the user message as 0 while its row shows "…" or "?". The total reads as a confident number that is missing a part.
Fix: when `userTokens === null`, render the totals as "…" or "?" too, or label them "excluding the user message".

### P3-5. Unprompted live announcement when the price overlay lands (READ)
`src/lib/CachingSimulator.svelte:19` feeds `<Announce>`. Its first value is the silent baseline, but when CostCalculator's fetch fills `liveOverlay`, `model` changes, so `spoken` changes, so the polite region speaks "Without caching $…, with caching $…" a few seconds after the reader scrolled into §8, without any action on their part. RequestLedger has no Announce, so only the caching widget does this.
Fix: re-baseline the Announce when the change comes from the overlay. For example, pass a `key` prop tied to `liveOverlay.prices` that resets `armed`.

### P3-6. A capped chip row announces the drawn count as the token count (READ)
`src/lib/TokenizedText.svelte:80` passes `drawn` (at most 2,000 tokens) to TokenChips, whose `rowName` (`src/lib/TokenChips.svelte:24,113`) says "<label>: 2000 tokens" for a longer text. The visible note says "first 2,000 of N".
Fix: pass the total as a prop (for example `total={tokens.length}`) and use it in `rowName`.

### P3-7. The live-price effect in CostCalculator has no test (READ)
`src/lib/CostCalculator.svelte:93-106` returns early when `import.meta.env.MODE === 'test'`. Tests cover `fetchLivePrices`, `completeOverlay` and `priced` separately, and set `liveOverlay.prices` by hand, but nothing runs the component path (visibility gate, saveData gate, the `cancelled` flag, the complete-only assignment).
Fix: inject the fetch (a prop or a module-level setter) so one component test can run the effect with the fixture.

### P3-8. Stale bundle-size comment (RUN: build log)
`vite.config.ts:23-26` says the entry is "about 250 kB (98 kB gzipped), of which 140 kB is the four-algorithms widget's mini-tokenizer data". The build gives an entry of 202.09 kB (73.80 kB gzip), and FourAlgorithms is its own 62.20 kB chunk.
Fix: update the comment.

## Checked, no finding
- **Deploy** (`.github/workflows/deploy.yml`): job-level `pages: write` and `id-token: write` on deploy only, `contents: read` at the top. That is GitHub's recommended split; deploy-pages needs nothing else. The build runs check, vitest and `VITE_BASE=/token-atlas/` before upload. Node 22 satisfies `engines`.
- **Base path**: in the scratch build, `dist/index.html` has `/token-atlas/favicon.svg`, `/token-atlas/apple-touch-icon.png` and `/token-atlas/assets/…`. `public/404.html` links `/token-atlas/` and is copied verbatim. The removed `public/cloud/norms.f32.bin` is no longer referenced (EmbeddingCloud fetches only `cloud.meta.json` and `cloud.f32.bin`, and both are still in `public/cloud`).
- **Pricing dates**: `chunkReload.ts` has a one-shot guard. The listener is installed once. When `preventDefault` is called, the import resolves to `undefined` and the widgets briefly show "failed" before the reload. That is harmless.
- **`effectivePrice`, `pricesOn` and `completeOverlay`**: the fixture resolves all 17 ids. `freshnessNote` "N of 17" can only ever be 17 of 17, because partial overlays are dropped by design.
- **Special tokens**: `tokenize.ts` with `disallowedSpecial: new Set()` encodes `<|endoftext|>` as plain text. I ran `gpt-tokenizer` directly and got `[64, 83739, 8862, 728, 428, 91, 29, 293]`, with no throw.
- **Announce**: the timer is cleared on every change, the first value is a silent baseline, and empty values are never spoken.
- **Listeners and timers**: TokenChips' reset effect uses `untrack` and cannot loop. AtlasNav, EmbeddingCloud and BpeAnimation remove their listeners and intervals. EmbeddingCloud's retry resets `failed`.
- **Tokenizer loader**: `tokenize.ts` `ensure()` drops failed loads from `inflight`, so a later call retries.
- **Generated data**: `udhr.json` has all 40 passages in NFC with no brackets (script). `genUdhr.ts` fails the run on an unhandled bracket.
- **Quoted figures**: the "Amharic 6.2×, most expensive in §7 for GPT-4o" figure checks out (6.24; next is Khmer at 3.52). So does §2 "8 characters, 9 tokens" (o200k = 9). Both were run.
