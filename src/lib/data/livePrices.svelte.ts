// The live LiteLLM overlay, shared by every §8 widget. CostCalculator fetches
// it (livePricing.ts) and stores it here; the request ledger and the caching
// simulator price through `priced`, so all three show the same rates.
import { PRICE_SNAPSHOT, pricesOn, todayIso, type ModelPrice } from './pricing'
import type { LivePrice } from './livePricing'

export const liveOverlay = $state<{ prices: Record<string, LivePrice> | null }>({ prices: null })

// Models with a dated price change in the snapshot. The overlay skips them:
// before the date a live listing of the new rate would sit next to the
// "rises to … on" notice, and after it a map that still lists the
// introductory rate would undo the change (pass 11 code review P3-2).
const DATED_CHANGE = new Set(PRICE_SNAPSHOT.filter((m) => m.priceChange).map((m) => m.id))

/** Models in `prices` that `priced` leaves at their published rates. */
export function keptAtPublishedRate(prices: Record<string, LivePrice> | null): string[] {
  return prices ? Object.keys(prices).filter((id) => DATED_CHANGE.has(id)) : []
}

/** The row at live rates when an overlay is loaded, else unchanged. LiteLLM
 *  carries input and output rates only, so cache rates are scaled with the
 *  input rate: providers publish them as fixed multiples of it. */
export function priced(m: ModelPrice): ModelPrice {
  const live = liveOverlay.prices?.[m.id]
  if (!live || DATED_CHANGE.has(m.id)) return m
  const scale = live.inputPerM / m.inputPerM
  return {
    ...m,
    ...live,
    cachedInputPerM: m.cachedInputPerM === undefined ? undefined : m.cachedInputPerM * scale,
    cacheWritePerM: m.cacheWritePerM === undefined ? undefined : m.cacheWritePerM * scale,
    // Long-context rates are multiples of the base rates too.
    longContext: m.longContext && {
      above: m.longContext.above,
      inputPerM: m.longContext.inputPerM * scale,
      outputPerM: m.longContext.outputPerM * (live.outputPerM / m.outputPerM),
      cachedInputPerM: m.longContext.cachedInputPerM === undefined ? undefined : m.longContext.cachedInputPerM * scale,
      cacheWritePerM: m.longContext.cacheWritePerM === undefined ? undefined : m.longContext.cacheWritePerM * scale,
    },
  }
}

/** Today's lineup at the rates the §8 table shows: live once the overlay has
 *  loaded, the snapshot before. Read it inside `$derived` so prose that
 *  quotes a rate follows the table (pass 11 code review P3-3). */
export function livePriceRows(): ModelPrice[] {
  return pricesOn(todayIso()).map(priced)
}
