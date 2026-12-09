import { describe, it, expect } from 'vitest'
import { pretokenize } from './pretokenize'
import { countTokens } from './tokenize'

const SAMPLES = [
  'The answer is 1234567.89 — hello world!',
  "Don't stop, they're running 99 miles",
  'Cómo estás? 訂閱\n  if x:',
]

describe('pretokenize', () => {
  it('chunks always concatenate back to the original text (lossless)', () => {
    for (const enc of ['gpt2', 'cl100k', 'o200k'] as const) {
      for (const s of SAMPLES) {
        expect(pretokenize(s, enc).join(''), `${enc} / ${s}`).toBe(s)
      }
    }
  })

  it('matches the real tokenizer: sum of per-chunk token counts == whole-text count', async () => {
    // BPE never merges across pre-token boundaries, so this must hold exactly.
    for (const enc of ['gpt2', 'cl100k', 'o200k'] as const) {
      for (const s of SAMPLES) {
        const chunks = pretokenize(s, enc)
        const summed = (await Promise.all(chunks.map((c) => countTokens(c, enc)))).reduce(
          (a, b) => a + b,
          0,
        )
        expect(summed, `${enc} / ${s}`).toBe(await countTokens(s, enc))
      }
    }
  })

  it('caps digit runs at 3 for cl100k/o200k but not for GPT-2', () => {
    const longestRun = (chunks: string[]) =>
      Math.max(...chunks.filter((c) => /^\d+$/.test(c)).map((c) => c.length), 0)
    expect(longestRun(pretokenize('1234567', 'cl100k'))).toBeLessThanOrEqual(3)
    expect(longestRun(pretokenize('1234567', 'o200k'))).toBeLessThanOrEqual(3)
    expect(longestRun(pretokenize('1234567', 'gpt2'))).toBeGreaterThan(3)
  })
})
