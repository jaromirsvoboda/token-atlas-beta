import type { Token } from './tokenize'

// One pin for several chip rows that report to one TokenInspector (the §4
// columns, the §5 splits, the number rows, the §1 spelling lines). Each
// TokenChips row keeps its own hover, but the pin lives here, so pinning in
// one row replaces a pin in another, and a hover that ends in any row hands
// the inspector back to the pinned token (pass 11 code review P2-3).
export interface SharedPin {
  /** The row holding the pin (a TokenChips instance's own key), or null. */
  owner: symbol | null
  index: number | null
  token: Token | null
}

export function sharedPin(): SharedPin {
  const pin = $state<SharedPin>({ owner: null, index: null, token: null })
  return pin
}
