import { describe, it, expect } from 'vitest'
import {
  tokenize,
  countTokens,
  loadEncoding,
  isEncodingLoaded,
  type EncodingName,
} from './tokenize'

const ENCODINGS: EncodingName[] = ['gpt2', 'cl100k', 'o200k', 'llama3']

describe('lazy loading', () => {
  it('loadEncoding makes an encoding available and is idempotent', async () => {
    await loadEncoding('cl100k')
    expect(isEncodingLoaded('cl100k')).toBe(true)
    await loadEncoding('cl100k') // second call must not throw or reload
    expect(isEncodingLoaded('cl100k')).toBe(true)
  })

  it('tokenize loads its encoding on demand without an explicit preload', async () => {
    const tokens = await tokenize('hello', 'o200k')
    expect(tokens.length).toBeGreaterThan(0)
    expect(isEncodingLoaded('o200k')).toBe(true)
  })
})

describe('countTokens', () => {
  it('returns a positive integer for non-empty text', async () => {
    for (const enc of ENCODINGS) {
      const n = await countTokens('The quick brown fox jumps over the lazy dog.', enc)
      expect(n).toBeGreaterThan(0)
      expect(Number.isInteger(n)).toBe(true)
    }
  })

  it('returns 0 for empty text', async () => {
    for (const enc of ENCODINGS) {
      expect(await countTokens('', enc)).toBe(0)
    }
  })
})

describe('tokenize', () => {
  it('round-trips: joined token text equals the input (ASCII)', async () => {
    const input = 'The quick brown fox jumps over the lazy dog.'
    for (const enc of ENCODINGS) {
      const tokens = await tokenize(input, enc)
      expect(tokens.map((t) => t.text).join('')).toBe(input)
    }
  })

  it('round-trips multibyte unicode through the token bytes', async () => {
    const input = 'café 🍓 こんにちは'
    for (const enc of ENCODINGS) {
      const tokens = await tokenize(input, enc)
      expect(new TextDecoder().decode(Uint8Array.from(tokens.flatMap((t) => t.bytes)))).toBe(input)
    }
  })

  it('keeps every fragment of split Unicode hatched, including the final byte', async () => {
    for (const [input, encoding] of [
      ['𠜎', 'o200k'],
      ['🙏', 'cl100k'],
      ['訂', 'cl100k'],
    ] as const) {
      const tokens = await tokenize(input, encoding)
      expect(tokens.length, `${input} / ${encoding}`).toBeGreaterThan(1)
      expect(tokens.every((t) => t.text === ''), `${input} / ${encoding}`).toBe(true)
    }
  })

  it('shows a whole-character token normally', async () => {
    expect(await tokenize('🙏', 'o200k')).toEqual([
      { id: 110062, text: '🙏', bytes: [240, 159, 153, 143] },
    ])
  })

  it('attaches exact UTF-8 bytes to each token (ASCII)', async () => {
    const [t] = await tokenize('hello', 'cl100k')
    expect(t.bytes).toEqual([104, 101, 108, 108, 111])
  })

  it('gives every token of a split multibyte char its REAL bytes (not 0)', async () => {
    // 🍓 is one grapheme spread across 3 cl100k tokens. The naive
    // "bytes of the decoded text" approach would wrongly assign 0 bytes
    // to the leading partial tokens. Exact bytes must be non-empty.
    const tokens = await tokenize('🍓', 'cl100k')
    expect(tokens.length).toBeGreaterThan(1)
    for (const t of tokens) expect(t.bytes.length).toBeGreaterThan(0)
    expect(tokens.flatMap((t) => t.bytes)).toEqual([240, 159, 141, 147])
  })

  it('per-token bytes concatenate to the input UTF-8 bytes (all encodings)', async () => {
    const input = 'café 🍓 世界 — test'
    const expected = [...new TextEncoder().encode(input)]
    for (const enc of ENCODINGS) {
      const bytes = (await tokenize(input, enc)).flatMap((t) => t.bytes)
      expect(bytes).toEqual(expected)
    }
  })

  it('produces one token per id, each with a numeric id', async () => {
    const tokens = await tokenize('hello world', 'cl100k')
    expect(tokens.length).toBe(await countTokens('hello world', 'cl100k'))
    for (const t of tokens) {
      expect(typeof t.id).toBe('number')
      expect(Number.isInteger(t.id)).toBe(true)
    }
  })

  it('returns an empty array for empty input', async () => {
    expect(await tokenize('', 'o200k')).toEqual([])
  })
})

// Special-token text is the first thing a tokenizer-literate reader types.
// gpt-tokenizer throws on it by default; the page must encode it as plain
// text, as tiktoken does with disallowed_special=() (pass 11, technical P1-1).
describe('special-token text typed by a reader', () => {
  const GPT: EncodingName[] = ['gpt2', 'cl100k', 'o200k']

  it('encodes <|endoftext|> and friends as ordinary text in the GPT encodings', async () => {
    for (const enc of GPT) {
      for (const input of ['a<|endoftext|>b', '<|fim_prefix|>x<|endofprompt|>']) {
        const tokens = await tokenize(input, enc)
        const bytes = tokens.flatMap((t) => t.bytes)
        expect(new TextDecoder().decode(Uint8Array.from(bytes)), enc).toBe(input)
        expect(await countTokens(input, enc)).toBe(tokens.length)
      }
    }
  })

  it('matches tiktoken with disallowed_special=() (cl100k)', async () => {
    // tiktoken 0.14.0: get_encoding('cl100k_base').encode(..., disallowed_special=())
    const ids = (await tokenize('hi <|endoftext|> there', 'cl100k')).map((t) => t.id)
    expect(ids).toEqual([6151, 83739, 8862, 728, 428, 91, 29, 1070])
  })
})

// Characterization tests pinning the §1 "strawberry" hook to VERIFIED reality
// (gpt-tokenizer 3.4.0, checked 2026-05-20). The hook only holds for the
// in-sentence form " strawberry" (leading space), NOT the bare word.
describe('strawberry hook (§1) — verified token boundaries', () => {
  it('bare "strawberry" is THREE tokens in every encoding (not one)', async () => {
    expect(await countTokens('strawberry', 'gpt2')).toBe(3)
    expect(await countTokens('strawberry', 'cl100k')).toBe(3)
    expect(await countTokens('strawberry', 'o200k')).toBe(3)
  })

  it('in-sentence " strawberry" (leading space) is a SINGLE token', async () => {
    expect(await countTokens(' strawberry', 'gpt2')).toBe(1)
    expect(await countTokens(' strawberry', 'cl100k')).toBe(1)
    expect(await countTokens(' strawberry', 'o200k')).toBe(1)
  })

  it('the single " strawberry" token has the expected verified ids', async () => {
    expect((await tokenize(' strawberry', 'gpt2'))[0].id).toBe(41236)
    expect((await tokenize(' strawberry', 'cl100k'))[0].id).toBe(73700)
    expect((await tokenize(' strawberry', 'o200k'))[0].id).toBe(101830)
  })

  it('GPT-4 (cl100k) sees "strawberry" as one indivisible token in the demo prompt', async () => {
    const prompt = 'How many R’s are in the word strawberry?'
    const tokens = await tokenize(prompt, 'cl100k')
    // exactly one token whose text is the whole word (with its leading space)
    expect(tokens.filter((t) => t.text === ' strawberry')).toHaveLength(1)
  })
})

describe('agreement with tiktoken', () => {
  // gpt-tokenizer 3.4.0 split a byte-order mark into two tokens ([5416, 123]);
  // tiktoken's o200k_base gives one ([5574]). Fixed in gpt-tokenizer 4.x.
  it('encodes a byte-order mark as tiktoken does', async () => {
    const tokens = await tokenize('﻿Hello', 'o200k')
    expect(tokens.map((t) => t.id)).toEqual([5574, 13225])
  })
})
