// Per-model API pricing for the §8 cost calculator. USD per 1M tokens.
//
// VOLATILE: prices change and models get retired. Re-verify against each
// provider's page before any deploy. Sources + caveats in
// research/week0/pricing.md and research/editorial/pass-11/pricing.md.
//
// DATED CHANGES: a row may carry a published future price (`priceChange`).
// `PRICE_SNAPSHOT` is the table as verified; `MODEL_PRICES` is the same table
// with every change whose date has arrived folded in, so a past "rises to"
// becomes the price and only upcoming changes stay pending.
//
// TOKEN COUNTS: two honesty tiers.
//  • EXACT: models whose tokenizer is published and shipped here: GPT-5
//    family and GPT-4o (o200k_base), DeepSeek V4.1
//    Flash (the open DeepSeek V4 tokenizer.json; deepseek-flash serves
//    DeepSeek-V4.1-Flash-1214, an open-weight model whose tokenizer.json is
//    byte-identical to the pinned V4.1 Flash one).
//  • ESTIMATED: everything else, counted with a labeled PROXY.
//    Anthropic publishes no tokenizer for current Claude models, and its docs
//    say Claude 4.7 and later use a newer tokenizer that produces about 30%
//    more tokens for the same text than earlier Claude models; Claude rows use
//    o200k. Gemini rows use the Gemma 4 tokenizer: Gemma 4 uses "the same
//    tokenizer as Gemini Team (2025)" and Google's SDK counts Gemini 3.1 and
//    3.5 tokens with it, but no priced Gemini model is documented as using it.
//    OpenAI has not published GPT-6's tokenizer (tiktoken maps only gpt-5* to
//    o200k_base), so GPT-6 rows assume o200k. Exact counts for those come
//    from each provider's token-count API, which our $0 / no-backend rule
//    forbids.
import type { EncodingName } from '../tokenize'

export type Provider = 'OpenAI' | 'Anthropic' | 'Google' | 'DeepSeek' | 'Meta'

export interface ModelPrice {
  id: string
  name: string
  provider: Provider
  /** Tokenizer used to COUNT tokens — the model's real one when exact, or the
   *  proxy (o200k, or Gemma 4 for Gemini) when `estimated`. */
  encoding: EncodingName
  /** Human label for the model's REAL tokenizer (what the count column groups
   *  by). For estimated models this names the unshipped tokenizer (e.g.
   *  "proprietary"), which is why their counts are a proxy. */
  tokenizerLabel: string
  /** USD per 1,000,000 input tokens. */
  inputPerM: number
  /** USD per 1,000,000 output tokens. */
  outputPerM: number
  /** Hosting provider (relevant for open-weights models with many hosts). */
  host?: string
  /** True when the provider ships no client-side tokenizer, so the token count
   *  (and therefore the cost) is a proxy ESTIMATE, not exact. */
  estimated?: boolean
  /** Retired / superseded model, kept to show an older tokenizer generation. */
  legacy?: boolean
  /** USD per 1,000,000 cached input tokens (cache hit / read), where published. */
  cachedInputPerM?: number
  /** USD per 1,000,000 tokens written to the cache (Anthropic 5-minute write,
   *  OpenAI GPT-6 cache write), where the provider charges for writes. */
  cacheWritePerM?: number
  /** A published, dated price change (e.g. an introductory rate ending),
   *  in force from `from` (YYYY-MM-DD) on. `cachedInputPerM` only where the
   *  provider dates a new cache-read rate too. */
  priceChange?: { from: string; inputPerM: number; outputPerM: number; cachedInputPerM?: number }
  /** Higher rates for long prompts. A request whose whole prompt is over
   *  `above` tokens is billed at these rates from its first token: input,
   *  output, cache read and cache write alike. Use `priceAt`. */
  longContext?: { above: number; inputPerM: number; outputPerM: number; cachedInputPerM?: number; cacheWritePerM?: number }
  /** A published, dated charge for cache writes where writing was free. Kept
   *  apart from `priceChange`, which dates the input and output rates. */
  cacheWriteFrom?: { from: string; perM: number }
  /** Shortest prefix the provider caches, in tokens; 0 where none is listed. */
  minCacheTokens: number
  /** Tokens at the end of the previous prompt that implicit caching leaves
   *  uncached (Google, Gemini 4). */
  cacheHoldback?: number
  /** Provider's published tool-use system prompt, [tool choice auto or none,
   *  any or tool]; null where no figure is listed. */
  toolPromptTokens?: readonly [number, number | null]
  /** Row id of the next model down from the same provider, which the request
   *  ledger offers as a saving. Chosen by hand: the nearest cheaper row can be
   *  a previous generation. */
  stepDown?: string
  /** Short caveat surfaced on the row (e.g. tiered pricing, new tokenizer). */
  note?: string
}

export const PRICING_VERIFIED = '2026-12-22'

// The verification date and "each provider’s pricing page" are in the
// freshness line (livePricing.ts `freshnessNote`), which renders just before
// this; neither the disclaimer nor PRICING_SOURCES repeats them.
export const PRICING_DISCLAIMER =
  `Rates quoted in the notes are USD per 1M tokens, input / output, standard tier. Providers change rates and retire models often, so check again before you budget.`

export const PRICING_SOURCES =
  'OpenAI (developers.openai.com/api/docs/pricing, deprecations page, tiktoken model.py), Anthropic (platform.claude.com/docs/en/about-claude/pricing, models overview), Google (aistudio.google.com/docs/pricing, deprecations page), DeepSeek (api-docs.deepseek.com/quick_start/pricing); cross-checked against the LiteLLM cost map and the OpenRouter models API.'

// Grouped by provider; within a provider, flagship first then cheaper/older
// tiers. `tokenizerLabel` is the model's REAL tokenizer: the count column
// clusters by it. The legacy rows keep an older generation in view (GPT-4o
// until it shuts down, Claude Sonnet 4.6's pre-4.7 tokenizer).
export const PRICE_SNAPSHOT: readonly ModelPrice[] = [
  // OpenAI: GPT-5 family and GPT-4o exact (o200k_base), GPT-6 estimated.
  // Minimum prefix: 1,024 from GPT-5.6 on; OpenAI says it varies for earlier
  // models, so 1,024 is our assumption there.
  { id: 'gpt-6.3-astra', name: 'GPT-6.3 Astra', provider: 'OpenAI', encoding: 'o200k', tokenizerLabel: 'unpublished', inputPerM: 8, outputPerM: 40, cachedInputPerM: 0.4, cacheWritePerM: 10, longContext: { above: 272_000, inputPerM: 16, outputPerM: 60, cachedInputPerM: 0.8, cacheWritePerM: 20 }, minCacheTokens: 1024, stepDown: 'gpt-6.2-sol', estimated: true, note: 'Prompts over 272K tokens cost $16 / $60.' },
  { id: 'gpt-6.2-sol', name: 'GPT-6.2 Sol', provider: 'OpenAI', encoding: 'o200k', tokenizerLabel: 'unpublished', inputPerM: 2, outputPerM: 10, cachedInputPerM: 0.1, cacheWritePerM: 2.5, longContext: { above: 272_000, inputPerM: 4, outputPerM: 15, cachedInputPerM: 0.2, cacheWritePerM: 5 }, minCacheTokens: 1024, stepDown: 'gpt-6-luna', estimated: true, note: 'Prompts over 272K tokens cost $4 / $15.' },
  { id: 'gpt-6.1-terra', name: 'GPT-6.1 Terra', provider: 'OpenAI', encoding: 'o200k', tokenizerLabel: 'unpublished', inputPerM: 1, outputPerM: 5, cachedInputPerM: 0.05, cacheWritePerM: 1.25, longContext: { above: 272_000, inputPerM: 2, outputPerM: 7.5, cachedInputPerM: 0.1, cacheWritePerM: 2.5 }, minCacheTokens: 1024, stepDown: 'gpt-6-luna', estimated: true, note: 'Prompts over 272K tokens cost $2 / $7.50.' },
  { id: 'gpt-6-luna', name: 'GPT-6 Luna', provider: 'OpenAI', encoding: 'o200k', tokenizerLabel: 'unpublished', inputPerM: 0.1, outputPerM: 0.5, cachedInputPerM: 0.01, cacheWritePerM: 0.125, longContext: { above: 272_000, inputPerM: 0.2, outputPerM: 0.75, cachedInputPerM: 0.02, cacheWritePerM: 0.25 }, minCacheTokens: 1024, estimated: true, note: 'Prompts over 272K tokens cost $0.20 / $0.75.' },
  { id: 'gpt-5.5', name: 'GPT-5.5', provider: 'OpenAI', encoding: 'o200k', tokenizerLabel: 'o200k_base', inputPerM: 5, outputPerM: 30, cachedInputPerM: 0.5, longContext: { above: 272_000, inputPerM: 10, outputPerM: 45, cachedInputPerM: 1 }, minCacheTokens: 1024, stepDown: 'gpt-6.2-sol', note: 'Prompts over 272K tokens cost $10 / $45.' },
  { id: 'gpt-5.4-mini', name: 'GPT-5.4 mini', provider: 'OpenAI', encoding: 'o200k', tokenizerLabel: 'o200k_base', inputPerM: 0.75, outputPerM: 4.5, cachedInputPerM: 0.075, minCacheTokens: 1024, stepDown: 'gpt-6-luna' },
  { id: 'gpt-4o', name: 'GPT-4o', provider: 'OpenAI', encoding: 'o200k', tokenizerLabel: 'o200k_base', inputPerM: 2.5, outputPerM: 10, cachedInputPerM: 1.25, minCacheTokens: 1024, stepDown: 'gpt-6.2-sol', legacy: true, note: 'Kept as the o200k reference point. OpenAI shuts down its remaining snapshots on 2027-01-14.' },

  // Anthropic: ESTIMATED (no published tokenizer; o200k proxy). Tool-use
  // figures from the tool use overview.
  { id: 'claude-fable-5-2', name: 'Claude Fable 5.2', provider: 'Anthropic', encoding: 'o200k', tokenizerLabel: 'proprietary', inputPerM: 8, outputPerM: 40, cachedInputPerM: 0.2, cacheWritePerM: 10, minCacheTokens: 512, stepDown: 'claude-opus-5-6', estimated: true, note: 'Cache reads cost 2.5% of the input rate.' },
  { id: 'claude-opus-5-6', name: 'Claude Opus 5.6', provider: 'Anthropic', encoding: 'o200k', tokenizerLabel: 'proprietary', inputPerM: 4, outputPerM: 20, cachedInputPerM: 0.2, cacheWritePerM: 5, minCacheTokens: 512, stepDown: 'claude-sonnet-5-6', toolPromptTokens: [285, null], estimated: true, note: 'Cheaper per token than Opus 4.8 ($5 / $25).' },
  { id: 'claude-sonnet-5-6', name: 'Claude Sonnet 5.6', provider: 'Anthropic', encoding: 'o200k', tokenizerLabel: 'proprietary', inputPerM: 2, outputPerM: 10, cachedInputPerM: 0.1, cacheWritePerM: 2.5, minCacheTokens: 512, stepDown: 'claude-haiku-5-5', toolPromptTokens: [285, null], estimated: true },
  { id: 'claude-haiku-5-5', name: 'Claude Haiku 5.5', provider: 'Anthropic', encoding: 'o200k', tokenizerLabel: 'proprietary', inputPerM: 0.1, outputPerM: 0.5, cachedInputPerM: 0.01, cacheWritePerM: 0.125, longContext: { above: 100_000, inputPerM: 0.5, outputPerM: 2.5, cachedInputPerM: 0.05, cacheWritePerM: 0.625 }, minCacheTokens: 512, toolPromptTokens: [286, 406], estimated: true, note: 'Rate for prompts up to 100K tokens; longer prompts cost $0.50 / $2.50.' },
  { id: 'claude-sonnet-4-6', name: 'Claude Sonnet 4.6', provider: 'Anthropic', encoding: 'o200k', tokenizerLabel: 'proprietary', inputPerM: 3, outputPerM: 15, cachedInputPerM: 0.3, cacheWritePerM: 3.75, minCacheTokens: 1024, stepDown: 'claude-sonnet-5-6', toolPromptTokens: [497, 589], estimated: true, legacy: true, note: 'Kept for comparison as the last Claude generation on the previous tokenizer.' },

  // Google: ESTIMATED (counted with the Gemma 4 tokenizer as a proxy).
  // Gemini 4 caches implicitly, recomputes the last 2,050 tokens of the
  // previous prompt when a turn adds fewer than that, and charges 1.25x
  // input for cache writes from 2027-01-12 (context caching page).
  { id: 'gemini-4-carbon', name: 'Gemini 4 Carbon', provider: 'Google', encoding: 'gemma4', tokenizerLabel: 'SentencePiece', inputPerM: 4, outputPerM: 20, cachedInputPerM: 0.2, cacheWriteFrom: { from: '2027-01-12', perM: 5 }, minCacheTokens: 4096, stepDown: 'gemini-4-neon', cacheHoldback: 2050, estimated: true, note: 'Cache reads cost 5% of the input rate.' },
  { id: 'gemini-4-neon', name: 'Gemini 4 Neon', provider: 'Google', encoding: 'gemma4', tokenizerLabel: 'SentencePiece', inputPerM: 3, outputPerM: 15, cachedInputPerM: 0.15, cacheWriteFrom: { from: '2027-01-12', perM: 3.75 }, minCacheTokens: 4096, stepDown: 'gemini-4-hydrogen', cacheHoldback: 2050, estimated: true },
  { id: 'gemini-helium', name: 'Gemini Helium', provider: 'Google', encoding: 'gemma4', tokenizerLabel: 'SentencePiece', inputPerM: 1.5, outputPerM: 7.5, cachedInputPerM: 0.075, cacheWriteFrom: { from: '2027-01-12', perM: 1.875 }, minCacheTokens: 4096, stepDown: 'gemini-3.8-flash', cacheHoldback: 2050, estimated: true },
  { id: 'gemini-4-hydrogen', name: 'Gemini 4 Hydrogen', provider: 'Google', encoding: 'gemma4', tokenizerLabel: 'SentencePiece', inputPerM: 1.5, outputPerM: 7.5, cachedInputPerM: 0.075, cacheWriteFrom: { from: '2027-01-12', perM: 1.875 }, minCacheTokens: 4096, stepDown: 'gemini-3.8-flash', cacheHoldback: 2050, estimated: true },
  // Introductory rate through 2026-12-31 (the row shows the change while it is pending).
  { id: 'gemini-3.8-flash', name: 'Gemini 3.8 Flash', provider: 'Google', encoding: 'gemma4', tokenizerLabel: 'SentencePiece', inputPerM: 0.75, outputPerM: 3.75, cachedInputPerM: 0.075, priceChange: { from: '2027-01-01', inputPerM: 1.5, outputPerM: 7.5, cachedInputPerM: 0.15 }, minCacheTokens: 4096, stepDown: 'gemini-3.5-flash-lite', estimated: true },
  { id: 'gemini-3.5-flash-lite', name: 'Gemini 3.5 Flash-Lite', provider: 'Google', encoding: 'gemma4', tokenizerLabel: 'SentencePiece', inputPerM: 0.3, outputPerM: 2.5, cachedInputPerM: 0.03, minCacheTokens: 4096, estimated: true },

  // DeepSeek: EXACT (open tokenizer). Peak rates; off-peak hours cost half.
  // Caching is on by default with no stated minimum.
  { id: 'deepseek-flash', name: 'DeepSeek V4.1 Flash', provider: 'DeepSeek', encoding: 'deepseek4', tokenizerLabel: 'DeepSeek V4', inputPerM: 0.3, outputPerM: 1.2, cachedInputPerM: 0.006, minCacheTokens: 0, note: 'Peak rate, which applies 01:00 to 04:00 and 06:00 to 10:00 UTC on weekdays (35 hours a week) except Chinese public holidays. All other hours cost half.' },
]

/** The rows widgets open on or name. Change a model generation here. */
export const FEATURED = { opus: 'claude-opus-5-6' } as const

/** The viewer's local calendar date as YYYY-MM-DD. */
export function todayIso(now: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

/** The row as priced on `day`: a change in force by then becomes the price
 *  and its notice is dropped; an upcoming one stays pending. */
export function effectivePrice(row: ModelPrice, day: string): ModelPrice {
  let m = row
  const fee = m.cacheWriteFrom
  if (fee && fee.from <= day) {
    const { cacheWriteFrom: _charged, ...rest } = m
    m = { ...rest, cacheWritePerM: fee.perM }
  }
  const change = m.priceChange
  if (!change || change.from > day) return m
  const { priceChange: _applied, ...rest } = m
  return {
    ...rest,
    inputPerM: change.inputPerM,
    outputPerM: change.outputPerM,
    cachedInputPerM: change.cachedInputPerM ?? m.cachedInputPerM,
  }
}

/** The row's rates for one request whose whole prompt is `promptTokens`
 *  long: its long-context rates above the threshold, else the row itself. */
export function priceAt(m: ModelPrice, promptTokens: number): ModelPrice {
  const long = m.longContext
  if (!long || promptTokens <= long.above) return m
  const { above: _above, ...rates } = long
  return { ...m, ...rates }
}

/** How the page names the tokenizer a row is counted with. */
export function countLabel(m: ModelPrice): string {
  if (!m.estimated) return m.tokenizerLabel
  return m.encoding === 'gemma4' ? 'Gemma 4 estimate' : 'o200k estimate'
}

/** A model that is shut down leaves the table on its date. */
export const RETIRES: Record<string, string> = { 'gpt-4o': '2027-01-14' }

export function pricesOn(day: string): readonly ModelPrice[] {
  return PRICE_SNAPSHOT.filter((m) => !(RETIRES[m.id] <= day)).map((m) => effectivePrice(m, day))
}

/** The lineup in force when the page loaded. Components that must follow a
 *  pinned test clock call `pricesOn(todayIso())` when they mount instead. */
export const MODEL_PRICES: readonly ModelPrice[] = pricesOn(todayIso())

/** How many times output costs input on these rows, lowest and highest,
 *  rounded. The §8 figure and the Field Guide both state it. */
export function outputRange(rows: readonly ModelPrice[] = MODEL_PRICES): string {
  const ratios = rows.filter((m) => m.inputPerM > 0).map((m) => m.outputPerM / m.inputPerM)
  const lo = Math.round(Math.min(...ratios)), hi = Math.round(Math.max(...ratios))
  return lo === hi ? String(lo) : `${lo} to ${hi}`
}

/** How many times the dearest input rate exceeds the cheapest, rounded. The
 *  §8 lede and the Field Guide both state this spread; read it from here so
 *  the two cannot disagree. */
export function priceSpread(rows: readonly ModelPrice[] = MODEL_PRICES): number {
  // Only positive rates: one bad $0 row must not make the spread Infinity.
  const rates = rows.map((m) => m.inputPerM).filter((r) => r > 0)
  return Math.round(Math.max(...rates) / Math.min(...rates))
}

export const PRICE_SPREAD = priceSpread()
