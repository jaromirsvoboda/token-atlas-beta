import { countTokens } from './tokenize'
import { priceAt, type ModelPrice } from './data/pricing'

export interface CostEstimate {
  tokens: number
  inputUsd: number
  outputUsd: number
  totalUsd: number
}

/** Largest count any §8 input accepts. Typed extremes (1e30 requests) would
 *  otherwise print exponents or overflow to Infinity. */
export const MAX_COUNT = 100_000_000

/** A typed count as a whole, bounded, non-negative number (blank reads 0). */
export function clampCount(value: unknown): number {
  const n = Number(value)
  return Number.isFinite(n) ? Math.min(MAX_COUNT, Math.max(0, Math.round(n))) : n > 0 ? MAX_COUNT : 0
}

export async function estimateCost(
  text: string,
  model: ModelPrice,
  outputTokens = 0,
): Promise<CostEstimate> {
  const tokens = await countTokens(text, model.encoding)
  const rates = priceAt(model, tokens)
  const inputUsd = (tokens / 1e6) * rates.inputPerM
  const outputUsd = (clampCount(outputTokens) / 1e6) * rates.outputPerM
  return { tokens, inputUsd, outputUsd, totalUsd: inputUsd + outputUsd }
}

export function minimumCacheTokens(model: ModelPrice): number {
  return model.minCacheTokens
}

export function cacheEstimate(model: ModelPrice, prefix: number, unique: number, requests: number, hitRate: number) {
  const p = clampCount(prefix)
  const u = clampCount(unique)
  const n = clampCount(requests)
  const h = Math.min(1, Math.max(0, Number(hitRate) || 0))
  const m = priceAt(model, p + u)
  const naiveUsd = (n * (p + u) * m.inputPerM) / 1e6
  if (n === 0) return { naiveUsd: 0, cachedUsd: 0, eligible: false }
  // What a later call can read back: the prefix, less whatever the provider
  // holds back at the end of the previous prompt.
  const hit = Math.min(p, Math.max(0, p + u - (m.cacheHoldback ?? 0)))
  if (p < minimumCacheTokens(m) || m.cachedInputPerM == null || (m.cacheHoldback !== undefined && hit === 0)) return { naiveUsd, cachedUsd: naiveUsd, eligible: false }
  // Each miss buys another write; models without a write fee pay the input rate.
  const write = m.cacheWritePerM ?? m.inputPerM
  const cachedUsd = (p * write + u * m.inputPerM + Math.max(0, n - 1) *
    (u * m.inputPerM + h * (hit * m.cachedInputPerM + (p - hit) * m.inputPerM) + (1 - h) * p * write)) / 1e6
  return { naiveUsd, cachedUsd, eligible: true }
}

/** Format USD so tiny per-request costs stay legible (not rounded to $0.00). */
export function formatUsd(usd: number): string {
  if (usd === 0) return '$0.00'
  if (usd >= 0.01) return usd.toLocaleString('en-US', { style: 'currency', currency: 'USD' })
  // sub-cent: two significant figures so it isn't shown as $0.00,
  // expanded to plain decimal (toPrecision can emit "1.2e-7").
  const sig = usd.toPrecision(2)
  if (!sig.includes('e')) return `$${sig}`
  return `$${usd.toFixed(20).replace(/0+$/, '')}`
}
