// If the precomputed file cannot be fetched, the tokenizer still answers.
import { describe, it, expect, vi } from 'vitest'
import { countTokens, isEncodingLoaded, tokenize } from './tokenize'
import { STRAWBERRY_PROMPT } from './data/defaultTexts'

vi.mock('./data/baked/core.json', () => {
  throw new TypeError('Failed to fetch dynamically imported module')
})

describe('when the precomputed tokens do not arrive', () => {
  it('runs the tokenizer instead', async () => {
    expect((await tokenize(STRAWBERRY_PROMPT, 'cl100k')).map((t) => t.text).join('')).toBe(STRAWBERRY_PROMPT)
    expect(await countTokens(STRAWBERRY_PROMPT, 'cl100k')).toBeGreaterThan(5)
    expect(isEncodingLoaded('cl100k')).toBe(true)
  })
})
