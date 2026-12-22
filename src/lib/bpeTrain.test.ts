import { describe, it, expect } from 'vitest'
import { trainBpe, applyMerges, pretokenize } from './bpeTrain'

describe('applyMerges', () => {
  it('returns the bare characters when no merges are applied', () => {
    expect(applyMerges('abc', [])).toEqual(['a', 'b', 'c'])
  })

  it('reconstructs the exact token sequence after the first N merges', () => {
    const { corpus, steps } = trainBpe('ababab', 5)
    expect(applyMerges(corpus, steps.slice(0, 1))).toEqual(['ab', 'ab', 'ab'])
    expect(applyMerges(corpus, steps.slice(0, 2))).toEqual(['abab', 'ab'])
  })

  it('token sequence length matches the recorded tokensRemaining at each step', () => {
    const { corpus, steps } = trainBpe('the cat sat on the mat', 10)
    for (const step of steps) {
      expect(applyMerges(corpus, steps.slice(0, step.step)).length).toBe(
        step.tokensRemaining,
      )
    }
  })
})

describe('trainBpe', () => {
  it('builds the initial vocab from unique characters in first-appearance order', () => {
    const r = trainBpe('abc', 0)
    expect(r.initialVocab).toEqual(['a', 'b', 'c'])
    expect(r.steps).toEqual([])
  })

  it('merges the most frequent adjacent pair first', () => {
    const r = trainBpe('ababab', 5)
    expect(r.steps[0]).toMatchObject({ a: 'a', b: 'b', merged: 'ab', count: 3 })
  })

  it('continues merging the freshly-created tokens (ab + ab -> abab)', () => {
    const r = trainBpe('ababab', 5)
    expect(r.steps[1]).toMatchObject({ merged: 'abab', count: 2 })
  })

  it('stops early when no pair repeats (frequency would be 1)', () => {
    const r = trainBpe('ababab', 50)
    expect(r.steps).toHaveLength(2)
  })

  it('respects the maxMerges cap', () => {
    const r = trainBpe('aaaaaaaa', 2)
    expect(r.steps).toHaveLength(2)
  })

  it('assigns new token ids sequentially after the base vocab', () => {
    const r = trainBpe('ababab', 5)
    const base = r.initialVocab.length // 2
    expect(r.steps[0].id).toBe(base)
    expect(r.steps[1].id).toBe(base + 1)
  })

  it('shrinks the token sequence with each merge', () => {
    const r = trainBpe('ababab', 5)
    expect(r.steps[0].tokensRemaining).toBe(3)
    expect(r.steps[1].tokensRemaining).toBe(2)
  })

  it('is deterministic', () => {
    expect(trainBpe('the cat sat on the mat', 20)).toEqual(
      trainBpe('the cat sat on the mat', 20),
    )
  })
})

// Pass 13 (F30): like the real tokenizers, the toy cuts its text before every
// space and at every line break, and no merge crosses a cut.
describe('pre-splitting', () => {
  it('keeps the space on the front of the next word and a newline alone', () => {
    expect(pretokenize('to be,\nor  not')).toEqual(['to', ' be,', '\n', 'or', ' ', ' not'])
    expect(pretokenize('to be').join('')).toBe('to be')
  })

  it('never counts or merges a pair across a cut', () => {
    // Without the cut, "e " would be the most frequent pair here.
    const { corpus, steps } = trainBpe('the the the', 50)
    expect(steps.some((s) => /.[ \n]/.test(s.merged))).toBe(false)
    expect(applyMerges(corpus, steps)).toEqual(['the', ' the', ' the'])
    // A merge learned inside a word does nothing across a space.
    expect(applyMerges('a b', [{ a: 'a', b: ' ', merged: 'a ' }])).toEqual(['a', ' ', 'b'])
  })
})
