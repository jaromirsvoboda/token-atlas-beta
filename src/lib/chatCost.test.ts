import { describe, it, expect } from 'vitest'
import { billedInput, chatLength, costNoCache, costWarmCache, compactTokens, DEFAULT_CHAT, prompt, turnCost, firstLongTurn } from './chatCost'
import { MODEL_PRICES } from './data/pricing'

// gpt-5.5 has a cache-read price but no write price; claude-opus-5-6 has both.
const noWrite = MODEL_PRICES.find((m) => m.id === 'gpt-5.5')!
const withWrite = MODEL_PRICES.find((m) => m.id === 'claude-opus-5-6')!

describe('the chat shape', () => {
  it('grows the prompt by one exchange per turn', () => {
    expect(prompt(DEFAULT_CHAT, 1)).toBe(1300)
    expect(prompt(DEFAULT_CHAT, 2)).toBe(2300)
    expect(prompt(DEFAULT_CHAT, 40)).toBe(40300)
  })

  it('reaches 41,000 chat tokens and bills 832,000 input tokens at the defaults', () => {
    expect(chatLength(DEFAULT_CHAT, 40)).toBe(41000)
    expect(billedInput(DEFAULT_CHAT, 40)).toBe(832000)
  })

  it('agrees with the turn-by-turn sum', () => {
    for (const T of [1, 7, 40]) {
      const sum = Array.from({ length: T }, (_, i) => prompt(DEFAULT_CHAT, i + 1)).reduce((a, b) => a + b, 0)
      expect(billedInput(DEFAULT_CHAT, T)).toBe(sum)
    }
  })

  it('at T = 1 the chat is one exchange long and only the first prompt is billed', () => {
    expect(chatLength(DEFAULT_CHAT, 1)).toBe(2000)
    expect(billedInput(DEFAULT_CHAT, 1)).toBe(1300)
  })
})

describe('costNoCache', () => {
  it('prices the billed input plus every reply', () => {
    // 832,000 input at $4/M and 28,000 output at $20/M.
    expect(costNoCache(withWrite, DEFAULT_CHAT, 40)).toBeCloseTo(3.888, 12)
    expect(costNoCache(noWrite, DEFAULT_CHAT, 1)).toBeCloseTo((1300 * 5 + 700 * 30) / 1e6, 12)
  })
})

describe('costWarmCache', () => {
  it('hand-computed for a model without a write price (GPT-5.5)', () => {
    // Turn 1 writes 1,300 at the input rate ($5); turns 2–3 read the previous
    // prompt at $0.5/M and write the new 1,000 at $5/M; replies at $30/M.
    const expected = (1300 * 5 + 1300 * 0.5 + 1000 * 5 + 2300 * 0.5 + 1000 * 5 + 3 * 700 * 30) / 1e6
    expect(costWarmCache(noWrite, DEFAULT_CHAT, 3)).toBeCloseTo(expected, 12)
    expect(costWarmCache(noWrite, DEFAULT_CHAT, 3)).toBeCloseTo(0.0813, 12)
  })

  it('hand-computed for a model with a write price (Claude Opus 5.5)', () => {
    // Writes at $5/M, reads at $0.2/M, replies at $20/M.
    const expected = (1300 * 5 + 1300 * 0.2 + 1000 * 5 + 2300 * 0.2 + 1000 * 5 + 3 * 700 * 20) / 1e6
    expect(costWarmCache(withWrite, DEFAULT_CHAT, 3)).toBeCloseTo(expected, 12)
    expect(costWarmCache(withWrite, DEFAULT_CHAT, 3)).toBeCloseTo(0.05922, 12)
  })

  it('equals the sum of the warm per-turn costs', () => {
    const sum = [1, 2, 3, 4, 5].reduce((a, t) => a + turnCost(withWrite, DEFAULT_CHAT, t, true), 0)
    expect(costWarmCache(withWrite, DEFAULT_CHAT, 5)).toBeCloseTo(sum, 12)
  })
})

describe('the minimum-cache rule', () => {
  it('denies the read while the previous prompt is below the minimum', () => {
    // 100 system tokens: prompt(1) = 400 < 512, so turn 1 caches nothing and
    // pays plain input, and turn 2 reads nothing; its 1,400-token prompt is
    // long enough to cache, so it is written at the write price.
    const c = { S: 100, U: 300, R: 700 }
    expect(turnCost(withWrite, c, 1, true)).toBeCloseTo((400 * 4 + 700 * 20) / 1e6, 12)
    expect(turnCost(withWrite, c, 2, true)).toBeCloseTo((1400 * 5 + 700 * 20) / 1e6, 12)
    // prompt(2) = 1,400 ≥ 512, so turn 3 reads again.
    expect(turnCost(withWrite, c, 3, true)).toBeCloseTo((1400 * 0.2 + 1000 * 5 + 700 * 20) / 1e6, 12)
    expect(costWarmCache(withWrite, c, 3)).toBeCloseTo(0.05588, 12)
  })
})

describe('turnCost', () => {
  it('cold rewrites the whole prompt at the write price', () => {
    expect(turnCost(withWrite, DEFAULT_CHAT, 40, false)).toBeCloseTo((40300 * 5 + 700 * 20) / 1e6, 12)
    expect(turnCost(withWrite, DEFAULT_CHAT, 40, false)).toBeCloseTo(0.2155, 12)
  })

  it('warm, turn 1 is the first write and equals the cold turn 1', () => {
    expect(turnCost(withWrite, DEFAULT_CHAT, 1, true)).toBeCloseTo((1300 * 5 + 700 * 20) / 1e6, 12)
    expect(turnCost(withWrite, DEFAULT_CHAT, 1, true)).toBe(turnCost(withWrite, DEFAULT_CHAT, 1, false))
  })

  it('warm, a later turn reads the previous prompt and writes the new exchange', () => {
    expect(turnCost(withWrite, DEFAULT_CHAT, 40, true)).toBeCloseTo((39300 * 0.2 + 1000 * 5 + 700 * 20) / 1e6, 12)
    expect(turnCost(withWrite, DEFAULT_CHAT, 40, true)).toBeCloseTo(0.02686, 12)
  })

  it('at T = 1 the warm cache is the one write plus the reply', () => {
    expect(costWarmCache(withWrite, DEFAULT_CHAT, 1)).toBeCloseTo((1300 * 5 + 700 * 20) / 1e6, 12)
    expect(costNoCache(withWrite, DEFAULT_CHAT, 1)).toBeCloseTo((1300 * 4 + 700 * 20) / 1e6, 12)
  })
})

describe('compactTokens', () => {
  it('abbreviates for axis labels', () => {
    expect(compactTokens(832000)).toBe('832K')
    expect(compactTokens(20160000)).toBe('20.2M')
    expect(compactTokens(41500)).toBe('41.5K')
    expect(compactTokens(950)).toBe('950')
  })
})

describe('tiers and holdback in the chat', () => {
  const find = (id: string) => MODEL_PRICES.find((m) => m.id === id)!

  it('moves the whole turn to Haiku 5.5’s long rate, cache read and write too', () => {
    const haiku = find('claude-haiku-5-5')
    const c = { S: 99_000, U: 500, R: 500 }
    // Turn 1 sends 99,500 tokens, turn 2 sends 100,500.
    expect(turnCost(haiku, c, 1, false)).toBeCloseTo((99_500 * 0.125 + 500 * 0.5) / 1e6, 12)
    expect(turnCost(haiku, c, 2, true)).toBeCloseTo((99_500 * 0.05 + 1_000 * 0.625 + 500 * 2.5) / 1e6, 12)
    expect(costNoCache(haiku, c, 2)).toBeCloseTo((99_500 * 0.1 + 500 * 0.5 + 100_500 * 0.5 + 500 * 2.5) / 1e6, 12)
    expect(firstLongTurn(haiku, c, 40)).toBe(2)
    expect(firstLongTurn(find('claude-opus-5-6'), c, 40)).toBeNull()
  })

  it('holds back the last 2,050 tokens on Gemini 4 when a turn adds fewer', () => {
    const carbon = find('gemini-4-carbon')
    // Google's rows: a 10,000-token turn, then 400 more, or 3,200 more.
    const short = { S: 9_600, U: 400, R: 0 }
    expect(turnCost(carbon, short, 2, true)).toBeCloseTo((7_950 * 0.2 + 2_450 * 4) / 1e6, 12)
    const long = { S: 6_800, U: 3_200, R: 0 }
    expect(turnCost(carbon, long, 2, true)).toBeCloseTo((10_000 * 0.2 + 3_200 * 4) / 1e6, 12)
  })
})
