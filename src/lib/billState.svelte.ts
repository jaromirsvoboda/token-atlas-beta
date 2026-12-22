// Contract (pass 13, package H owns it): the model and reply length shared by
// the figures of section 8, so changing one changes them all.
import { priced } from './data/livePrices.svelte'
import { FEATURED, type ModelPrice } from './data/pricing'

export const bill = $state<{ modelId: string | null; replyTokens: number }>({
  /** A row id from data/pricing.ts; null until the reader picks a model. */
  modelId: null,
  replyTokens: 200,
})

/** The row a figure shows, at live rates: the reader's pick, else the model
 *  every figure opens on. */
export function billModel(rows: readonly ModelPrice[]): ModelPrice {
  return priced(rows.find((m) => m.id === bill.modelId) ?? rows.find((m) => m.id === FEATURED.opus) ?? rows[0])
}
