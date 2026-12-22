import { describe, it, expect } from 'vitest'
import { estimateCost, formatUsd, cacheEstimate, minimumCacheTokens, clampCount, MAX_COUNT } from './cost'
import { countTokens } from './tokenize'
import { MODEL_PRICES } from './data/pricing'

const gpt4o = MODEL_PRICES.find((m) => m.id === 'gpt-4o')!
const luna = MODEL_PRICES.find((m) => m.id === 'gpt-6-luna')!
const claude = MODEL_PRICES.find((m) => m.id === 'claude-opus-5-6')!

describe('estimateCost', () => {
  it('tokens match the model encoding and input cost = tokens/1e6 × rate', async () => {
    const text = 'The quick brown fox jumps over the lazy dog.'
    const est = await estimateCost(text, gpt4o)
    const tokens = await countTokens(text, 'o200k')
    expect(est.tokens).toBe(tokens)
    expect(est.inputUsd).toBeCloseTo((tokens / 1e6) * gpt4o.inputPerM, 12)
  })

  it('is zero cost for empty text', async () => {
    const est = await estimateCost('', gpt4o)
    expect(est.tokens).toBe(0)
    expect(est.inputUsd).toBe(0)
  })

  it('estimated models (Claude) still compute via their o200k proxy encoding', async () => {
    const text = 'All human beings are born free and equal in dignity and rights.'
    expect(claude.estimated).toBe(true)
    const est = await estimateCost(text, claude)
    expect(est.tokens).toBe(await countTokens(text, 'o200k'))
    expect(est.inputUsd).toBeCloseTo((est.tokens / 1e6) * claude.inputPerM, 12)
  })

  it('a cheaper model costs less than a pricier one for the same text', async () => {
    const text = 'All human beings are born free and equal in dignity and rights.'
    const cheap = await estimateCost(text, luna)
    const dear = await estimateCost(text, gpt4o)
    expect(cheap.inputUsd).toBeLessThan(dear.inputUsd)
  })
})

describe('formatUsd', () => {
  it('shows sub-cent costs with enough precision, not $0.00', () => {
    expect(formatUsd(0.0000123)).not.toBe('$0.00')
    expect(formatUsd(0)).toBe('$0.00')
  })

  it('formats dollar amounts with two decimals', () => {
    expect(formatUsd(2.5)).toBe('$2.50')
    expect(formatUsd(12.3456)).toBe('$12.35')
  })

  it('never falls back to exponential notation for very small costs', () => {
    const s = formatUsd(0.00000012)
    expect(s).not.toContain('e')
    expect(s).toContain('12')
  })
  // Technical review P2-3: $120100.00 was reachable from the dropdowns alone.
  it('groups thousands and never prints an exponent for large costs', () => {
    expect(formatUsd(120100)).toBe('$120,100.00')
    expect(formatUsd(6015)).toBe('$6,015.00')
    expect(formatUsd(30_000_000_000.1)).toBe('$30,000,000,000.10')
    expect(formatUsd(3e54)).not.toMatch(/e/i)
  })
})

describe('clampCount', () => {
  it('reads blank, negative and absurd inputs as a bounded count', () => {
    expect(clampCount('')).toBe(0)
    expect(clampCount(-5)).toBe(0)
    expect(clampCount('1500')).toBe(1500)
    expect(clampCount(1e30)).toBe(MAX_COUNT)
  })

  it('keeps the caching estimate finite for typed extremes', () => {
    const e = cacheEstimate(gpt4o, 1e30, 1e30, 1e30, 1)
    expect(Number.isFinite(e.naiveUsd)).toBe(true)
    expect(formatUsd(e.naiveUsd)).not.toMatch(/e/i)
  })
})


describe('full request and cache math', () => {
  it('adds output at the model output rate', async () => {
    const est = await estimateCost('hello', gpt4o, 4000)
    expect(est.outputUsd).toBeCloseTo(4000 / 1e6 * gpt4o.outputPerM)
    expect(est.totalUsd).toBeCloseTo(est.inputUsd + est.outputUsd)
  })

  it('mixes priced writes, hits, and misses', () => {
    const row = { ...gpt4o, cachedInputPerM: 1, cacheWritePerM: 3 }
    const e = cacheEstimate(row, 2000, 100, 3, 0.5)
    const expected = (2000 * 3 + 100 * 2.5 + 2 * (100 * 2.5 + 2000 * (0.5 * 1 + 0.5 * 3))) / 1e6
    expect(e.cachedUsd).toBeCloseTo(expected)
    expect(cacheEstimate(row, 1023, 100, 3, 1).cachedUsd).toBe(cacheEstimate(row, 1023, 100, 3, 1).naiveUsd)
  })

  it('applies the 512 token minimum to the listed Claude models', () => {
    const fable = MODEL_PRICES.find((m) => m.id === 'claude-fable-5-2')!
    expect(minimumCacheTokens(fable)).toBe(512)
    expect(cacheEstimate(fable, 512, 0, 2, 1).eligible).toBe(true)
    expect(cacheEstimate(fable, 511, 0, 2, 1).eligible).toBe(false)
  })

  // Gemini context caching page, Limitations (2026-12-22): "at least 4,096
  // input tokens on Gemini 4 and Gemini 3 models".
  it('gates the Gemini 4 and Gemini 3 models at 4,096 tokens', () => {
    const find = (id: string) => MODEL_PRICES.find((m) => m.id === id)!
    for (const id of ['gemini-4-carbon', 'gemini-4-neon', 'gemini-4-hydrogen', 'gemini-3.8-flash', 'gemini-3.5-flash-lite']) {
      expect(minimumCacheTokens(find(id)), id).toBe(4096)
    }
    const carbon = find('gemini-4-carbon')
    expect(cacheEstimate(carbon, 1500, 120, 200, 0.8).eligible).toBe(false)
    expect(cacheEstimate(carbon, 1500, 120, 200, 0.8).cachedUsd).toBe(cacheEstimate(carbon, 1500, 120, 200, 0.8).naiveUsd)
  })

  // DeepSeek context caching page: on by default, no minimum prefix listed.
  it('lists no minimum cache prefix for DeepSeek', () => {
    expect(minimumCacheTokens(MODEL_PRICES.find((m) => m.id === 'deepseek-flash')!)).toBe(0)
  })

  // Anthropic prompt-caching page: 1,024 tokens for Sonnet 4.6.
  it('keeps the 1,024 token minimum for Claude Sonnet 4.6', () => {
    expect(minimumCacheTokens(MODEL_PRICES.find((m) => m.id === 'claude-sonnet-4-6')!)).toBe(1024)
  })
})

describe('long prompts and Gemini 4’s held-back window', () => {
  const find = (id: string) => MODEL_PRICES.find((m) => m.id === id)!

  it('bills the whole request at Haiku 5.5’s long rate above 100,000 tokens', async () => {
    const haiku = find('claude-haiku-5-5')
    const at = (n: number) => cacheEstimate(haiku, n, 0, 1, 0).naiveUsd
    expect(at(100_000)).toBeCloseTo(100_000 * 0.1 / 1e6, 12)
    expect(at(100_001)).toBeCloseTo(100_001 * 0.5 / 1e6, 12)
    // The calculator's estimate uses the same function.
    const text = 'a '.repeat(100_001)
    const e = await estimateCost(text, haiku, 1000)
    expect(e.tokens).toBeGreaterThan(100_000)
    expect(e.inputUsd).toBeCloseTo(e.tokens * 0.5 / 1e6, 12)
    expect(e.outputUsd).toBeCloseTo(1000 * 2.5 / 1e6, 12)
  }, 30_000)

  // Google's worked rows (context caching page, 2026-12-22): 10,000 then 400
  // more reads 7,950 from the cache; 3,200 more reads all 10,000.
  it('reads Google’s own examples from the cache', () => {
    const carbon = find('gemini-4-carbon')
    const usd = (read: number, fresh: number) => (read * 0.2 + fresh * 4) / 1e6
    const second = (prefix: number, unique: number) => {
      const two = cacheEstimate(carbon, prefix, unique, 2, 1).cachedUsd
      const one = cacheEstimate(carbon, prefix, unique, 1, 1).cachedUsd
      return two - one
    }
    expect(second(10_000, 400)).toBeCloseTo(usd(8_350, 2_050), 12)
    expect(second(10_000, 3_200)).toBeCloseTo(usd(10_000, 3_200), 12)
  })
})
