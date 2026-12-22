import { describe, it, expect, afterEach, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  MODEL_PRICES,
  PRICE_SNAPSHOT,
  PRICE_SPREAD,
  PRICING_VERIFIED,
  countLabel,
  priceAt,
  pricesOn,
  PRICING_SOURCES,
  PRICING_DISCLAIMER,
  effectivePrice,
  priceSpread,
  todayIso,
  type ModelPrice,
} from './pricing'
import { freshnessNote } from './livePricing'

const HERE = dirname(fileURLToPath(import.meta.url))
const byId = (id: string) => MODEL_PRICES.find((m) => m.id === id)
const snapshotRow = (id: string) => PRICE_SNAPSHOT.find((m) => m.id === id)!

describe('MODEL_PRICES dataset', () => {
  it('was re-verified on 2026-12-22', () => {
    expect(PRICING_VERIFIED).toBe('2026-12-22')
  })

  // Regression guard: a 2026-06 edit bumped PRICING_VERIFIED without touching
  // PRICING_SOURCES, leaving the file claiming two different verification
  // dates at once. Since pass 11 (re-grade P2) the date is stated once, in the
  // freshness line, so neither the sources line nor the disclaimer may carry
  // a date of its own to disagree with it.
  it('states the verification date only in the freshness line', () => {
    expect(PRICING_SOURCES).not.toMatch(/\d{4}-\d{2}-\d{2}/)
    expect(PRICING_DISCLAIMER).not.toMatch(/\d{4}-\d{2}-\d{2}/)
    expect(freshnessNote(null, 18, PRICING_VERIFIED)).toContain(PRICING_VERIFIED)
  })

  it('spans the three providers people ask about', () => {
    const providers = new Set(MODEL_PRICES.map((m) => m.provider))
    for (const p of ['OpenAI', 'Anthropic', 'Google'] as const) {
      expect(providers, `missing ${p}`).toContain(p)
    }
  })

  // The 19-row lineup as published on 2026-12-22, standard tier, short prompts:
  // [input, output, cache read, cache write].
  // Pinned so a transcription slip in pricing.ts cannot pass silently.
  it('carries the published rates for all 19 rows', () => {
    const published: Record<string, [number, number, number?, number?]> = {
      'gpt-6.3-astra': [8, 40, 0.4, 10],
      'gpt-6.2-sol': [2, 10, 0.1, 2.5],
      'gpt-6.1-terra': [1, 5, 0.05, 1.25],
      'gpt-6-luna': [0.1, 0.5, 0.01, 0.125],
      'gpt-5.5': [5, 30, 0.5],
      'gpt-5.4-mini': [0.75, 4.5, 0.075],
      'gpt-4o': [2.5, 10, 1.25],
      'claude-fable-5-2': [8, 40, 0.2, 10],
      'claude-opus-5-6': [4, 20, 0.2, 5],
      'claude-sonnet-5-6': [2, 10, 0.1, 2.5],
      'claude-haiku-5-5': [0.1, 0.5, 0.01, 0.125],
      'claude-sonnet-4-6': [3, 15, 0.3, 3.75],
      'gemini-4-carbon': [4, 20, 0.2],
      'gemini-4-neon': [3, 15, 0.15],
      'gemini-helium': [1.5, 7.5, 0.075],
      'gemini-4-hydrogen': [1.5, 7.5, 0.075],
      'gemini-3.8-flash': [0.75, 3.75, 0.075],
      'gemini-3.5-flash-lite': [0.3, 2.5, 0.03],
      'deepseek-flash': [0.3, 1.2, 0.006],
    }
    expect(PRICE_SNAPSHOT.map((m) => m.id).sort()).toEqual(Object.keys(published).sort())
    for (const [id, [input, output, read, write]] of Object.entries(published)) {
      const m = snapshotRow(id)
      expect([m.inputPerM, m.outputPerM, m.cachedInputPerM, m.cacheWritePerM], id).toEqual([
        input,
        output,
        read,
        write,
      ])
    }
  })

  it('drops the superseded and deprecated rows', () => {
    for (const id of ['gpt-6-astra', 'gpt-6.1-sol', 'claude-fable-5-1', 'gemini-4-argon']) {
      expect(byId(id), id).toBeUndefined()
    }
  })

  it('no longer lists GPT-3.5 Turbo, shut down on 2026-10-23', () => {
    expect(byId('gpt-3.5-turbo')).toBeUndefined()
  })

  it('drops GPT-4o on the day OpenAI shuts it down', () => {
    const has = (day: string) => pricesOn(day).some((m) => m.id === 'gpt-4o')
    expect(has('2027-01-13')).toBe(true)
    expect(has('2027-01-14')).toBe(false)
  })

  it('marks Claude and Gemini as ESTIMATED (no public client-side tokenizer)', () => {
    for (const m of MODEL_PRICES.filter(
      (m) => m.provider === 'Anthropic' || m.provider === 'Google',
    )) {
      expect(m.estimated, `${m.id} should be estimated`).toBe(true)
    }
  })

  it('counts estimated models with a real shipped encoding (o200k proxy; Gemma 4 for Gemini)', () => {
    for (const m of MODEL_PRICES.filter((m) => m.estimated)) {
      expect(['gpt2', 'cl100k', 'o200k', 'llama3', 'gemma4', 'qwen35', 'deepseek4']).toContain(m.encoding)
      // Gemini rows use the Gemma 4 tokenizer; Claude and GPT-6 rows keep o200k.
      expect(m.encoding, m.id).toBe(m.provider === 'Google' ? 'gemma4' : 'o200k')
    }
  })

  // DeepSeek serves an open-weight model whose tokenizer ships here, so its
  // row is counted exactly, not by proxy.
  it('prices DeepSeek V4.1 Flash as an exact row on the DeepSeek V4 tokenizer', () => {
    const m = byId('deepseek-flash')!
    expect(m.provider).toBe('DeepSeek')
    expect(m.encoding).toBe('deepseek4')
    expect(m.estimated ?? false).toBe(false)
  })

  it('treats OpenAI models with a published tokenizer as EXACT', () => {
    for (const m of MODEL_PRICES.filter(
      (m) => m.provider === 'OpenAI' && m.tokenizerLabel !== 'unpublished',
    )) {
      expect(m.estimated ?? false, `${m.id} should be exact`).toBe(false)
    }
  })

  // GPT-6's tokenizer is undocumented (tiktoken maps only gpt-5* to
  // o200k_base), so its rows must not be presented as exact.
  it('marks models with an unpublished tokenizer as ESTIMATED', () => {
    for (const m of MODEL_PRICES.filter((m) => m.tokenizerLabel === 'unpublished')) {
      expect(m.estimated, `${m.id} should be estimated`).toBe(true)
    }
  })

  it('current (non-legacy) OpenAI models use o200k_base', () => {
    for (const m of MODEL_PRICES.filter((m) => m.provider === 'OpenAI' && !m.legacy)) {
      expect(m.encoding, `${m.id}`).toBe('o200k')
    }
  })

  it('every model names its real tokenizer for the count column', () => {
    for (const m of MODEL_PRICES) {
      expect(m.tokenizerLabel?.length, `${m.id} missing tokenizerLabel`).toBeGreaterThan(0)
    }
    // estimated models name their unshipped tokenizer, not the o200k proxy
    expect(MODEL_PRICES.find((m) => m.id === 'claude-opus-5-6')!.tokenizerLabel).not.toBe(
      'o200k_base',
    )
  })

  it('has positive input and output prices and unique ids', () => {
    const ids = MODEL_PRICES.map((m) => m.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const m of MODEL_PRICES as ModelPrice[]) {
      expect(m.inputPerM, m.id).toBeGreaterThan(0)
      expect(m.outputPerM, m.id).toBeGreaterThan(0)
    }
  })
  it('cache prices, when present, are below the input rate', () => {
    for (const m of PRICE_SNAPSHOT) {
      if (m.cachedInputPerM !== undefined) {
        expect(m.cachedInputPerM, m.id).toBeLessThan(m.inputPerM)
      }
      const c = m.priceChange
      if (c?.cachedInputPerM !== undefined) expect(c.cachedInputPerM, m.id).toBeLessThan(c.inputPerM)
    }
  })

  // §8 caching intro: "10% of the input price or less on every current model".
  it('current models read cached input at 10% of the input rate or less', () => {
    for (const m of MODEL_PRICES.filter((m) => !m.legacy && m.cachedInputPerM !== undefined)) {
      expect(m.cachedInputPerM! / m.inputPerM, m.id).toBeLessThanOrEqual(0.1 + 1e-9)
    }
  })

  // A change dated on or before the verification day should already be the
  // snapshot price, not a pending change (the Gemini 4 Argon bug, pass 11).
  it('dated price changes in the snapshot lie after the verification date', () => {
    for (const m of PRICE_SNAPSHOT.filter((m) => m.priceChange)) {
      expect(m.priceChange!.from > PRICING_VERIFIED, m.id).toBe(true)
    }
  })

  // The §8 lede states the per-token price spread; it must come from the
  // data (input rate, dearest over cheapest), never a typed number.
  it('the §8 lede reads the price spread from the data', () => {
    const app = readFileSync(join(HERE, '../../App.svelte'), 'utf8')
    const section = app.slice(app.indexOf('id="cost"'), app.indexOf('id="frontier"'))
    // Pass 11 wave 3: multipliers in prose are written "N times", never "-fold".
    expect(section.replace(/\s+/g, ' ')).toContain('{PRICE_SPREAD} times as much')
    expect(section).not.toMatch(/-fold/)
    expect(section).not.toMatch(/\d+ times as much per input token/)
    const rates = MODEL_PRICES.map((m) => m.inputPerM)
    expect(PRICE_SPREAD).toBe(Math.round(Math.max(...rates) / Math.min(...rates)))
    // 2026-12-08 lineup: $8 (Fable 5.2, GPT-6.3 Astra) over $0.10 (Haiku 5.5, GPT-6 Luna).
    expect(priceSpread(pricesOn('2026-12-08'))).toBe(80)
  })
})

describe('dated price changes', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  const flash = () => snapshotRow('gemini-3.8-flash')

  it('keeps an upcoming change pending and prices the row at today’s rate', () => {
    const m = effectivePrice(flash(), '2026-12-31')
    expect([m.inputPerM, m.outputPerM, m.cachedInputPerM]).toEqual([0.75, 3.75, 0.075])
    expect(m.priceChange?.from).toBe('2027-01-01')
  })

  it('applies a change from its first day and drops the pending notice', () => {
    const m = effectivePrice(flash(), '2027-01-01')
    expect([m.inputPerM, m.outputPerM, m.cachedInputPerM]).toEqual([1.5, 7.5, 0.15])
    expect(m.priceChange).toBeUndefined()
  })

  // The pass-11 bug: a "rises to $4 / $20 on 2026-12-01" row was still shown
  // at the old rate, in the future tense, on 2026-12-08.
  it('folds a past change into the current price', () => {
    const argonLike: ModelPrice = {
      ...flash(),
      id: 'past-change',
      inputPerM: 2,
      outputPerM: 10,
      cachedInputPerM: 0.1,
      priceChange: { from: '2026-12-01', inputPerM: 4, outputPerM: 20 },
    }
    const m = effectivePrice(argonLike, '2026-12-08')
    expect([m.inputPerM, m.outputPerM]).toEqual([4, 20])
    // No published cached rate for the change: the old one is kept.
    expect(m.cachedInputPerM).toBe(0.1)
    expect(m.priceChange).toBeUndefined()
  })

  it('pricesOn applies the date to every row and leaves the snapshot alone', () => {
    const later = pricesOn('2027-01-02')
    expect(later.find((m) => m.id === 'gemini-3.8-flash')!.inputPerM).toBe(1.5)
    expect(later.find((m) => m.id === 'gpt-5.5')).toEqual(snapshotRow('gpt-5.5'))
    expect(flash().inputPerM).toBe(0.75)
    expect(later.every((m) => !m.priceChange)).toBe(true)
  })

  it('todayIso is the viewer’s local calendar date', () => {
    expect(todayIso(new Date(2026, 11, 31, 23, 59))).toBe('2026-12-31')
    expect(todayIso(new Date(2027, 0, 1, 0, 1))).toBe('2027-01-01')
  })

  it('MODEL_PRICES is the lineup in force today (fixed clock)', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2027, 0, 2, 12))
    vi.resetModules()
    const fresh = await import('./pricing')
    const row = fresh.MODEL_PRICES.find((m) => m.id === 'gemini-3.8-flash')!
    expect(row.inputPerM).toBe(1.5)
    expect(row.priceChange).toBeUndefined()
  })
})

// Each threshold as the provider states it (pages fetched 2026-12-22): over
// the number, the whole request moves to the higher rates.
describe('long-prompt rates', () => {
  const cases: [string, number, number[]][] = [
    ['claude-haiku-5-5', 100_000, [0.5, 2.5, 0.05, 0.625]],
    ['gpt-6.3-astra', 272_000, [16, 60, 0.8, 20]],
    ['gpt-6.2-sol', 272_000, [4, 15, 0.2, 5]],
    ['gpt-6.1-terra', 272_000, [2, 7.5, 0.1, 2.5]],
    ['gpt-6-luna', 272_000, [0.2, 0.75, 0.02, 0.25]],
    ['gpt-5.5', 272_000, [10, 45, 1]],
  ]
  it.each(cases)('%s switches just above %i tokens', (id, above, [input, output, read, write]) => {
    const m = snapshotRow(id)
    expect(priceAt(m, above)).toBe(m)
    const long = priceAt(m, above + 1)
    expect([long.inputPerM, long.outputPerM, long.cachedInputPerM, long.cacheWritePerM]).toEqual([input, output, read, write])
  })

  it('leaves every other row flat', () => {
    const tiered = PRICE_SNAPSHOT.filter((m) => m.longContext).map((m) => m.id)
    expect(tiered).toEqual(cases.map(([id]) => id).sort((a, b) => PRICE_SNAPSHOT.findIndex((m) => m.id === a) - PRICE_SNAPSHOT.findIndex((m) => m.id === b)))
  })
})

describe('the dated Gemini 4 cache-write charge', () => {
  it('is absent the day before and 1.25x input from 2027-01-12', () => {
    for (const id of ['gemini-4-carbon', 'gemini-4-neon', 'gemini-helium', 'gemini-4-hydrogen']) {
      expect(pricesOn('2027-01-11').find((m) => m.id === id)!.cacheWritePerM, id).toBeUndefined()
      const m = pricesOn('2027-01-12').find((m) => m.id === id)!
      expect(m.cacheWritePerM, id).toBeCloseTo(m.inputPerM * 1.25, 9)
      // No false "rises to" notice for the input and output rates.
      expect(m.priceChange, id).toBeUndefined()
    }
  })
})

describe('per-model facts carried on the rows', () => {
  it('gives every row its own minimum cacheable prefix', () => {
    expect(Object.fromEntries(PRICE_SNAPSHOT.map((m) => [m.id, m.minCacheTokens]))).toEqual({
      'gpt-6.3-astra': 1024, 'gpt-6.2-sol': 1024, 'gpt-6.1-terra': 1024, 'gpt-6-luna': 1024, 'gpt-5.5': 1024, 'gpt-5.4-mini': 1024, 'gpt-4o': 1024,
      'claude-fable-5-2': 512, 'claude-opus-5-6': 512, 'claude-sonnet-5-6': 512, 'claude-haiku-5-5': 512, 'claude-sonnet-4-6': 1024,
      'gemini-4-carbon': 4096, 'gemini-4-neon': 4096, 'gemini-helium': 4096, 'gemini-4-hydrogen': 4096, 'gemini-3.8-flash': 4096, 'gemini-3.5-flash-lite': 4096,
      'deepseek-flash': 0,
    })
  })

  it('steps down only to a cheaper current model from the same provider', () => {
    for (const m of PRICE_SNAPSHOT.filter((row) => row.stepDown)) {
      const to = snapshotRow(m.stepDown!)
      expect([to.provider, to.legacy ?? false], m.id).toEqual([m.provider, false])
      expect(to.inputPerM, m.id).toBeLessThan(m.inputPerM)
      expect(to.outputPerM, m.id).toBeLessThanOrEqual(m.outputPerM)
    }
    expect(snapshotRow('gpt-6.3-astra').stepDown).toBe('gpt-6.2-sol')
  })

  it('does not tag a row "on sale", which reads as a discount beside a price', () => {
    for (const m of PRICE_SNAPSHOT) expect(m.note ?? '', m.id).not.toMatch(/on sale/i)
  })

  it('carries the published tool-use prompt sizes', () => {
    expect(Object.fromEntries(PRICE_SNAPSHOT.filter((m) => m.toolPromptTokens).map((m) => [m.id, m.toolPromptTokens]))).toEqual({
      'claude-opus-5-6': [285, null], 'claude-sonnet-5-6': [285, null], 'claude-haiku-5-5': [286, 406], 'claude-sonnet-4-6': [497, 589],
    })
  })

  it('names the stand-in tokenizer an estimated row is counted with', () => {
    expect(countLabel(snapshotRow('gemini-4-neon'))).toBe('Gemma 4 estimate')
    expect(countLabel(snapshotRow('claude-opus-5-6'))).toBe('o200k estimate')
    expect(countLabel(snapshotRow('gpt-5.5'))).toBe('o200k_base')
  })
})
