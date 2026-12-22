// The precomputed tokens must be what the tokenizers give today, and a
// default figure must not need a vocabulary.
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { describe, it, expect, vi } from 'vitest'
import { buildBaked } from './bakedBuild'
import { JS_CORES } from './hfCore'
import { STRAWBERRY_PROMPT, COMPARE_PRESETS, COST_DEFAULT } from './data/defaultTexts'
import { UDHR_ARTICLE1 } from './data/udhr'

const dir = join(process.cwd(), 'src/lib/data/baked')
const read = (name: string) => JSON.parse(readFileSync(join(dir, name), 'utf8'))
const STALE = 'src/lib/data/baked is stale or incomplete: run `npm run gen:baked`'

async function fresh() {
  vi.resetModules()
  return import('./tokenize')
}

describe('baked tokens', () => {
  it('match what the tokenizers give for every default text and encoding', async () => {
    const built = await buildBaked()
    expect(readdirSync(dir).sort(), STALE).toEqual(Object.keys(built).sort())
    for (const [name, data] of Object.entries(built)) expect(read(name), `${STALE} (${name})`).toEqual(data)
  }, 120_000)

  it('are answered like the live tokenizer, without loading a vocabulary', async () => {
    const t = await fresh()
    const passage = UDHR_ARTICLE1.find((l) => l.code === 'hi')!.text
    // Llama 3 has byte-fragment tokens in the emoji preset.
    const cases = [
      [STRAWBERRY_PROMPT, 'cl100k'],
      [COMPARE_PRESETS[3].text, 'llama3'],
      [COMPARE_PRESETS[0].text, 'gpt2'],
      [passage, 'o200k'],
    ] as const
    const baked = []
    for (const [text, enc] of cases) {
      baked.push({ tokens: await t.tokenize(text, enc), count: await t.countTokens(text, enc) })
      expect(t.isEncodingLoaded(enc), `${enc} was loaded for a baked text`).toBe(false)
      expect(t.isEncodingLoaded(enc, text)).toBe(true)
    }
    expect(await t.countTokens(COST_DEFAULT, 'cl100k')).toBeGreaterThan(0)
    const ids = Object.keys(read('core.json').entries.gpt2).map(Number)
    const labels = await t.tokenTexts(ids, 'gpt2')
    expect(t.isEncodingLoaded('gpt2')).toBe(false)

    for (const [i, [text, enc]] of cases.entries()) {
      await t.loadEncoding(enc) // from here on the answers are live
      expect(await t.tokenize(text, enc)).toEqual(baked[i].tokens)
      expect(await t.countTokens(text, enc)).toBe(baked[i].count)
      expect(baked[i].count).toBe(baked[i].tokens.length)
    }
    await t.loadEncoding('gpt2')
    expect(await t.tokenTexts(ids, 'gpt2')).toEqual(labels)
  }, 60_000)

  it('leaves any other text, and a count where tokens are asked for, to the tokenizer', async () => {
    const t = await fresh()
    const text = `${STRAWBERRY_PROMPT} `
    expect(t.isEncodingLoaded('cl100k', text)).toBe(false)
    expect(await t.tokenize(text, 'cl100k')).toHaveLength((await JS_CORES.cl100k()).encode(text).length)
    expect(t.isEncodingLoaded('cl100k')).toBe(true)

    // The cost message is baked as counts only for these encodings.
    expect(t.isEncodingLoaded('o200k', COST_DEFAULT)).toBe(false)
    expect((await t.tokenize(COST_DEFAULT, 'o200k')).length).toBeGreaterThan(0)
    expect(t.isEncodingLoaded('o200k')).toBe(true)
  }, 60_000)
})
