import { describe, it, expect, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  completeOverlay,
  freshnessNote,
  parseLiteLlm,
  fetchLivePrices,
  LITELLM_ALIASES,
  LITELLM_URL,
  LIVE_PRICE_DEADLINE_MS,
  MAX_PRICE_BYTES,
  refreshedModelIds,
} from './livePricing'
import { MODEL_PRICES, PRICE_SNAPSHOT, PRICING_VERIFIED, priceSpread, pricesOn, todayIso } from './pricing'
import { liveOverlay, priced } from './livePrices.svelte'

// Verbatim entries for every table model, copied from the real LiteLLM map
// downloaded on 2026-12-22. The Gemini 4 models exist there only under a
// `gemini/` prefix.
const REAL_MAP: Record<string, unknown> = JSON.parse(
  readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'litellm-2026-12-22.fixture.json'), 'utf8'),
)

// Shape mirrors the real LiteLLM cost map: USD per TOKEN, 0 = unknown.
const FIXTURE = {
  'gpt-5.5': { input_cost_per_token: 0.000005, output_cost_per_token: 0.00003 },
  'claude-haiku-5-5': {
    input_cost_per_token: 1e-7,
    output_cost_per_token: 5e-7,
  },
  'gemini/gemini-4-carbon': {
    input_cost_per_token: 0.000004,
    output_cost_per_token: 0.00002,
  },
  'zero-priced': { input_cost_per_token: 0, output_cost_per_token: 0 },
  'absurd-priced': { input_cost_per_token: 5, output_cost_per_token: 5 },
  'half-priced': { input_cost_per_token: 0.000001 }, // missing output
  'wrong-type': { input_cost_per_token: '0.000001', output_cost_per_token: 1e-6 },
}

describe('parseLiteLlm', () => {
  it('converts per-token USD to per-1M without float noise', () => {
    const p = parseLiteLlm(FIXTURE, ['gpt-5.5', 'claude-haiku-5-5'])
    expect(p['gpt-5.5']).toEqual({ inputPerM: 5, outputPerM: 30 })
    expect(p['claude-haiku-5-5']).toEqual({ inputPerM: 0.1, outputPerM: 0.5 })
  })

  it('resolves aliased ids through LITELLM_ALIASES', () => {
    const p = parseLiteLlm(FIXTURE, ['gemini-4-carbon'])
    expect(p['gemini-4-carbon']).toEqual({ inputPerM: 4, outputPerM: 20 })
  })

  it('rejects 0 (LiteLLM "unknown"), absurd, partial and mistyped entries', () => {
    const p = parseLiteLlm(FIXTURE, [
      'zero-priced',
      'absurd-priced',
      'half-priced',
      'wrong-type',
      'not-in-map',
    ])
    expect(p).toEqual({})
  })

  it('tolerates garbage payloads', () => {
    expect(parseLiteLlm(null, ['gpt-5.5'])).toEqual({})
    expect(parseLiteLlm('html error page', ['gpt-5.5'])).toEqual({})
    expect(parseLiteLlm({ 'gpt-5.5': 42 }, ['gpt-5.5'])).toEqual({})
  })

  it('every alias key is a real model id in the pricing table', () => {
    const ids = new Set(MODEL_PRICES.map((m) => m.id))
    for (const alias of Object.keys(LITELLM_ALIASES)) {
      expect(ids.has(alias), `alias '${alias}' has no MODEL_PRICES row`).toBe(true)
    }
  })
})

// The table applies the overlay only when every row resolved, so one
// unresolved id switches the live refresh off for every reader.
describe('the overlay against the real LiteLLM map', () => {
  const ids = MODEL_PRICES.map((m) => m.id)

  it('resolves every table id, the Gemini 4 rows through their aliases', () => {
    const p = parseLiteLlm(REAL_MAP, ids)
    expect(Object.keys(p).sort()).toEqual([...ids].sort())
    expect(completeOverlay(p, ids)).toBe(p)
    for (const id of ['gemini-4-carbon', 'gemini-4-neon', 'gemini-4-hydrogen']) {
      expect(REAL_MAP[id], `${id} has no bare key in LiteLLM`).toBeUndefined()
    }
  })

  it('matches the snapshot rates on the verification date', () => {
    const p = parseLiteLlm(REAL_MAP, ids)
    for (const m of pricesOn(PRICING_VERIFIED)) {
      expect(p[m.id], m.id).toEqual({ inputPerM: m.inputPerM, outputPerM: m.outputPerM })
    }
  })

  it('is withheld when a single id fails to resolve', () => {
    const { 'gemini/gemini-4-neon': _dropped, ...partial } = REAL_MAP
    const p = parseLiteLlm(partial, ids)
    expect(Object.keys(p)).toHaveLength(ids.length - 1)
    expect(completeOverlay(p, ids)).toBeNull()
    expect(completeOverlay(null, ids)).toBeNull()
  })
})

// One freshness line, never two dates that contradict each other (pass 11,
// editor-in-chief P1-2).
// Pass 11 Codex review P3-5: a malformed tiny rate rounded to $0 and made
// the §8 spread "Infinity times".
describe('implausible live rates', () => {
  it('rejects a rate that rounds to nothing', () => {
    const map = { 'gpt-5.5': { input_cost_per_token: 1e-12, output_cost_per_token: 3e-5 } }
    expect(parseLiteLlm(map, ['gpt-5.5'])).toEqual({})
  })

  it('keeps the price spread finite when a row has a zero rate', () => {
    const rows = pricesOn('2026-12-08').map((m, i) => (i === 0 ? { ...m, inputPerM: 0 } : m))
    expect(Number.isFinite(priceSpread(rows))).toBe(true)
  })
})

describe('freshnessNote', () => {
  it('without a live refresh, dates the snapshot', () => {
    const note = freshnessNote(null, 17, '2026-12-08')
    expect(note).toContain('2026-12-08')
    expect(note).not.toMatch(/refreshed/i)
  })

  // Pass 12: the live note ran to ~120 words of plumbing. Now: what was
  // refreshed, from where, which rows were held back and why, and that the
  // cache rates are estimates from verified ratios (C-144).
  it('with a live refresh, says in one sentence what was refreshed, from where and when', () => {
    const note = freshnessNote(17, 17, '2026-12-08')
    expect(note).toBe(
      'Rates for all 17 of our models were refreshed just now from the community-maintained LiteLLM cost map, with cache rates estimated from the ratios checked on 2026-12-08.',
    )
    expect(note).not.toMatch(/as of/i)
  })

  // Pass 11 Codex review P3-4: a row the refresh leaves alone is named.
  // Re-grade 5 P2-5: say plainly that the row is not refreshed, and why.
  // Re-grade 6 P2-5: the count must not call a held-back row refreshed.
  it('counts only refreshed rows and names the ones held back, and why', () => {
    const note = freshnessNote(17, 17, '2026-12-08', ['Gemini 3.8 Flash'])
    expect(note).toBe(
      'Rates for 16 of our 17 models were refreshed just now from the community-maintained LiteLLM cost map, with cache rates estimated from the ratios checked on 2026-12-08. Gemini 3.8 Flash keeps its verified rate, because a live rate could undo the dated price change its row shows.',
    )
    expect(freshnessNote(17, 17, '2026-12-08', ['A', 'B'])).toContain('A and B keep their verified rates, because a live rate could undo the dated price changes their rows show.')
    expect(note.split(/(?<=\.) /)).toHaveLength(2)
  })

  it('says which rows the map did not list', () => {
    expect(freshnessNote(15, 17, '2026-12-08')).toContain('15 of our 17 models were refreshed')
    expect(freshnessNote(15, 17, '2026-12-08')).toContain('; the 2 models the map does not list keep their verified rates.')
    expect(freshnessNote(16, 17, '2026-12-08')).toContain('; the one model the map does not list keeps its verified rate.')
  })
})

// Technical review P1-3: one overlay for the whole section.
describe('priced (shared overlay)', () => {
  const carbon = MODEL_PRICES.find((m) => m.id === 'gemini-4-carbon')!

  it('returns the dated row while no overlay has loaded', () => {
    liveOverlay.prices = null
    expect(priced(carbon)).toBe(carbon)
  })

  it('applies the live rates and keeps cache rates in their published ratio', () => {
    liveOverlay.prices = { 'gemini-4-carbon': { inputPerM: 8, outputPerM: 40 } }
    try {
      const p = priced(carbon)
      expect([p.inputPerM, p.outputPerM]).toEqual([8, 40])
      expect(p.cachedInputPerM).toBeCloseTo(0.4)
      expect(p.cacheWritePerM).toBeUndefined()
      const sonnet = MODEL_PRICES.find((m) => m.id === 'claude-sonnet-5-6')!
      expect(priced(sonnet)).toBe(sonnet)
    } finally {
      liveOverlay.prices = null
    }
  })
})

// Pass 11 code review P3-2: the overlay must not undo a dated price change
// (LiteLLM may still list the introductory rate) nor show the new rate early
// next to a "rises to … on" notice.
describe('priced with a dated price change', () => {
  const ids = PRICE_SNAPSHOT.map((m) => m.id)
  function flashOn(year: number, monthIndex: number, day: number) {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(year, monthIndex, day, 12))
    try {
      return pricesOn(todayIso()).find((m) => m.id === 'gemini-3.8-flash')!
    } finally {
      vi.useRealTimers()
    }
  }

  it('keeps the new rate after the change date with the 2026-12-22 map', () => {
    liveOverlay.prices = completeOverlay(parseLiteLlm(REAL_MAP, ids), ids)
    try {
      expect(liveOverlay.prices?.['gemini-3.8-flash']).toEqual({ inputPerM: 0.75, outputPerM: 3.75 })
      const p = priced(flashOn(2027, 0, 2))
      expect([p.inputPerM, p.outputPerM, p.cachedInputPerM]).toEqual([1.5, 7.5, 0.15])
    } finally {
      liveOverlay.prices = null
    }
  })

  it('does not show the new rate before its date while the notice is up', () => {
    liveOverlay.prices = { 'gemini-3.8-flash': { inputPerM: 1.5, outputPerM: 7.5 } }
    try {
      const p = priced(flashOn(2026, 11, 20))
      expect([p.inputPerM, p.outputPerM]).toEqual([0.75, 3.75])
      expect(p.priceChange?.from).toBe('2027-01-01')
    } finally {
      liveOverlay.prices = null
    }
  })
})

describe('fetchLivePrices', () => {
  const ids = ['gpt-5.5']

  it('returns the parsed overlay on success', async () => {
    const fetchFn = (async (url: RequestInfo | URL) => {
      expect(String(url)).toBe(LITELLM_URL)
      return new Response(JSON.stringify(FIXTURE), { status: 200 })
    }) as typeof fetch
    expect(await fetchLivePrices(ids, fetchFn)).toEqual({
      'gpt-5.5': { inputPerM: 5, outputPerM: 30 },
    })
  })

  it('returns null on HTTP error, network throw, and empty match', async () => {
    const err = (async () => new Response('', { status: 503 })) as typeof fetch
    expect(await fetchLivePrices(ids, err)).toBeNull()

    const boom = (async () => {
      throw new TypeError('network down')
    }) as typeof fetch
    expect(await fetchLivePrices(ids, boom)).toBeNull()

    const empty = (async () => new Response('{}', { status: 200 })) as typeof fetch
    expect(await fetchLivePrices(ids, empty)).toBeNull()
  })

  it('reports the exact ids updated by a partial match', async () => {
    const fetchFn = (async () => new Response(JSON.stringify(FIXTURE))) as typeof fetch
    const prices = await fetchLivePrices(['gpt-5.5', 'not-in-map'], fetchFn)
    expect(refreshedModelIds(prices)).toEqual(['gpt-5.5'])
  })

  it('aborts a fetch that misses the deadline', async () => {
    vi.useFakeTimers()
    let signal: AbortSignal | undefined
    const fetchFn = ((_url: RequestInfo | URL, init?: RequestInit) => {
      signal = init?.signal ?? undefined
      return new Promise<Response>(() => {})
    }) as typeof fetch
    try {
      const pending = fetchLivePrices(ids, fetchFn)
      await vi.advanceTimersByTimeAsync(LIVE_PRICE_DEADLINE_MS)
      expect(await pending).toBeNull()
      expect(signal?.aborted).toBe(true)
    } finally {
      vi.useRealTimers()
    }
  })

  it('rejects advertised and streamed oversized responses', async () => {
    const advertised = (async () => new Response('{}', {
      headers: { 'content-length': String(MAX_PRICE_BYTES + 1) },
    })) as typeof fetch
    expect(await fetchLivePrices(ids, advertised)).toBeNull()
    const streamed = (async () => new Response(new Uint8Array(MAX_PRICE_BYTES + 1))) as typeof fetch
    expect(await fetchLivePrices(ids, streamed)).toBeNull()
  })
})

describe('priced: long-prompt rates follow the live base rates', () => {
  it('scales the long tier with the refreshed input and output rates', () => {
    const haiku = MODEL_PRICES.find((m) => m.id === 'claude-haiku-5-5')!
    liveOverlay.prices = { [haiku.id]: { inputPerM: 0.2, outputPerM: 1.5 } }
    try {
      const long = priced(haiku).longContext!
      expect([long.above, long.inputPerM, long.outputPerM]).toEqual([100_000, 1, 7.5])
      expect(long.cachedInputPerM).toBeCloseTo(0.1, 9)
      expect(long.cacheWritePerM).toBeCloseTo(1.25, 9)
    } finally {
      liveOverlay.prices = null
    }
  })
})
