import { describe, it, expect, vi } from 'vitest'

vi.mock('gpt-tokenizer/encoding/r50k_base', async (importOriginal) => {
  const actual = await importOriginal<{ default: { encode(text: string): number[] } }>()
  let attempts = 0
  return {
    get default() {
      if (attempts++ === 0) throw new Error('transient import failure')
      return actual.default
    },
  }
})

describe('failed tokenizer import', () => {
  it('can be retried after its in-flight promise rejects', async () => {
    const { loadEncoding, isEncodingLoaded } = await import('./tokenize')
    await expect(loadEncoding('gpt2')).rejects.toThrow('transient import failure')
    expect(isEncodingLoaded('gpt2')).toBe(false)
    await expect(loadEncoding('gpt2')).resolves.toBeUndefined()
    expect(isEncodingLoaded('gpt2')).toBe(true)
  })
})
