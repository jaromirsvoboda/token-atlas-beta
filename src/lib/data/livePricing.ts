// Live price overlay for the §8 cost table.
//
// The baked MODEL_PRICES snapshot (pricing.ts) is the provenance of record
// and the offline fallback, but it goes stale between deploys. At view time
// the page overlays per-1M prices from the LiteLLM cost map: a public,
// CORS-open, continuously maintained static JSON on GitHub's raw CDN. This
// stays inside the no-backend / $0 rule — it is a keyless static-file fetch,
// not a model API call — and the table degrades to the snapshot whenever the
// fetch fails, is blocked, or returns nonsense.
//
// Caveats encoded here (from the 2026-06-11 source evaluation):
//  • LiteLLM uses 0 for "unknown", so 0-priced entries are REJECTED, not free.
//  • Some of our ids differ from LiteLLM keys (aliases below).
//  • Values are USD per token; convert to per-1M and round away float noise.

export interface LivePrice {
  inputPerM: number
  outputPerM: number
}

export const LITELLM_URL =
  'https://raw.githubusercontent.com/BerriAI/litellm/main/model_prices_and_context_window.json'
export const LIVE_PRICE_DEADLINE_MS = 8_000
export const MAX_PRICE_BYTES = 8_000_000

/** Our model id → LiteLLM key, where they differ. Every other id matches a
 *  LiteLLM key verbatim (verified 2026-12-09 for all 18 table models). A
 *  missing alias does not fail loudly: the id goes unresolved and
 *  `completeOverlay` then withholds the whole refresh. */
export const LITELLM_ALIASES: Record<string, string> = {
  'gemini-4-carbon': 'gemini/gemini-4-carbon',
  'gemini-4-neon': 'gemini/gemini-4-neon',
  'gemini-4-hydrogen': 'gemini/gemini-4-hydrogen',
}

function perM(perToken: unknown): number | null {
  if (typeof perToken !== 'number' || !Number.isFinite(perToken)) return null
  // 0 means "unknown" in LiteLLM; negative or absurd (> $10,000 per 1M)
  // means a data error or schema change. Reject all of them, and anything
  // under $0.001 per 1M (a hundred times below the cheapest table rate),
  // which would round to $0 and divide the §8 spread by zero.
  if (perToken <= 0 || perToken > 0.01) return null
  const rate = Math.round(perToken * 1e6 * 1e4) / 1e4
  return rate >= 0.001 ? rate : null
}

/** Pure parser, separated from fetch so tests can feed it fixtures. */
export function parseLiteLlm(
  data: unknown,
  ids: readonly string[],
): Record<string, LivePrice> {
  const prices: Record<string, LivePrice> = {}
  if (typeof data !== 'object' || data === null) return prices
  const map = data as Record<
    string,
    { input_cost_per_token?: unknown; output_cost_per_token?: unknown } | undefined
  >
  for (const id of ids) {
    const entry = map[LITELLM_ALIASES[id] ?? id]
    if (!entry || typeof entry !== 'object') continue
    const inputPerM = perM(entry.input_cost_per_token)
    const outputPerM = perM(entry.output_cost_per_token)
    if (inputPerM === null || outputPerM === null) continue
    prices[id] = { inputPerM, outputPerM }
  }
  return prices
}

/** IDs whose rates were actually replaced, not merely requested. */
export function refreshedModelIds(prices: Record<string, LivePrice> | null): string[] {
  return prices ? Object.keys(prices) : []
}

/** The overlay, but only if it covers every table id. A partial refresh
 *  would mix live and snapshot rates in one comparison, so it is dropped. */
export function completeOverlay(
  prices: Record<string, LivePrice> | null,
  ids: readonly string[],
): Record<string, LivePrice> | null {
  return prices && ids.every((id) => prices[id]) ? prices : null
}

/** The one freshness line under the §8 table: either the live refresh or the
 *  snapshot date, never two dates that seem to contradict each other.
 *  `kept` names the models the refresh leaves alone: their snapshot row has a
 *  dated priceChange, and a live rate could undo it or pre-empt it (see
 *  livePrices.svelte.ts). */
export function freshnessNote(
  matched: number | null,
  total: number,
  verified: string,
  kept: readonly string[] = [],
): string {
  if (matched === null) return `Rates verified against each provider’s pricing page on ${verified}.`
  // `kept` rows are listed in the map but not refreshed, so they do not count.
  const refreshed = matched - kept.length
  const which = refreshed === total ? `all ${total} of our models` : `${refreshed} of our ${total} models`
  const missing = total - matched
  const unlisted =
    missing === 0 ? '' : missing === 1 ? '; the one model the map does not list keeps its verified rate' : `; the ${missing} models the map does not list keep their verified rates`
  const held = kept.length
    ? ` ${new Intl.ListFormat('en', { type: 'conjunction' }).format(kept)} ${kept.length === 1 ? 'keeps its verified rate, because a live rate could undo the dated price change its row shows' : 'keep their verified rates, because a live rate could undo the dated price changes their rows show'}.`
    : ''
  return `Rates for ${which} were refreshed just now from the community-maintained LiteLLM cost map, with cache rates estimated from the ratios we verified on ${verified}${unlisted}.${held}`
}

async function boundedJson(res: Response): Promise<unknown> {
  const advertised = Number(res.headers.get('content-length'))
  if (Number.isFinite(advertised) && advertised > MAX_PRICE_BYTES) throw new Error('oversized prices')
  if (!res.body) throw new Error('missing price body')
  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  let size = 0
  let text = ''
  try {
    while (true) {
      const { value, done } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > MAX_PRICE_BYTES) throw new Error('oversized prices')
      text += decoder.decode(value, { stream: true })
    }
    text += decoder.decode()
    return JSON.parse(text)
  } finally {
    reader.releaseLock()
  }
}

/** Fetch the live overlay. Returns null on ANY failure (offline, CDN
 *  blocked, HTTP error, schema drift, nothing matched) — callers then keep
 *  showing the baked snapshot. */
export async function fetchLivePrices(
  ids: readonly string[],
  fetchFn: typeof fetch = fetch,
): Promise<Record<string, LivePrice> | null> {
  const controller = new AbortController()
  let timer: ReturnType<typeof setTimeout> | undefined
  try {
    const operation = async () => {
      const res = await fetchFn(LITELLM_URL, { signal: controller.signal })
      if (!res.ok) return null
      return boundedJson(res)
    }
    const data = await Promise.race([
      operation(),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          controller.abort()
          reject(new Error('price fetch deadline'))
        }, LIVE_PRICE_DEADLINE_MS)
      }),
    ])
    if (data === null) return null
    const prices = parseLiteLlm(data, ids)
    return Object.keys(prices).length > 0 ? prices : null
  } catch {
    controller.abort()
    return null
  } finally {
    clearTimeout(timer)
  }
}
