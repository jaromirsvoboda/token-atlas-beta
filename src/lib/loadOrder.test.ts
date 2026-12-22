// One action can ask for all seven tokenizers: o200k loads first and alone,
// the rest once it is built.
import { describe, it, expect, vi } from 'vitest'
import type { Core } from './hfCore'
import { loadEncoding, preload } from './tokenize'
import { downloadSize, pendingVocabularies } from './loadState.svelte'

const asked = vi.hoisted(() => [] as { name: string; arrive: () => void; fail: () => void }[])
vi.mock('./hfCore', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./hfCore')>()
  const core: Core = { encode: (text) => [...text].map(() => 1), bytesOf: () => [97] }
  const later = (name: string) =>
    new Promise<Core>((resolve, reject) =>
      asked.push({ name, arrive: () => resolve(core), fail: () => reject(new Error('lost')) }),
    )
  return {
    ...actual,
    JS_CORES: Object.fromEntries(Object.keys(actual.JS_CORES).map((name) => [name, () => later(name)])),
    buildHfTokenizer: (name: string) => later(name),
  }
})

// The large vocabulary files are not read: only the order matters here.
vi.mock('./vocabNode', () => ({ readVocabJson: async () => ({}) }))

const names = () => asked.map((a) => a.name)
const tick = () => new Promise((resolve) => setTimeout(resolve, 100))
const settle = (name: string, how: 'arrive' | 'fail' = 'arrive') => asked.find((a) => a.name === name)![how]()

describe('the order of tokenizer downloads', () => {
  it('is o200k alone, then the rest, and a failure holds nothing back', async () => {
    preload('gemma4', 'o200k', 'qwen35', 'deepseek4', 'gpt2', 'cl100k', 'llama3')
    const first = loadEncoding('o200k')
    await tick()
    expect(names()).toEqual(['o200k'])
    expect(pendingVocabularies.size).toBe(7)

    settle('o200k', 'fail')
    await expect(first).rejects.toThrow('lost')
    await vi.waitFor(() => expect(asked).toHaveLength(7), { timeout: 15000 })
    for (const name of names().slice(1)) settle(name)
    await vi.waitFor(() => expect(pendingVocabularies.size).toBe(0))
  }, 30000)

  it('names sizes from the files', () => {
    expect(downloadSize('gemma4')).toBe('5 MB')
    expect(downloadSize('gpt2')).toBe('0.2 MB')
  })
})
