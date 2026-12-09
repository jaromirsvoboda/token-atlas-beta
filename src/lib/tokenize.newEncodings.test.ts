// Exactness of the three Hugging Face encodings (Gemma 4, Qwen 3.5, DeepSeek
// V4): ids must equal the Python `tokenizers` reference, and the per-token
// bytes must rebuild the source text. The reference ids are committed in
// data/vocab/reference-ids.json (made by scripts/genVocabFixture.py from the
// same pinned vocab files).
import { describe, it, expect } from 'vitest'
import { tokenize, countTokens, gunzipIfNeeded, type EncodingName } from './tokenize'
import reference from './data/vocab/reference-ids.json'

const NEW: EncodingName[] = ['gemma4', 'qwen35', 'deepseek4']
const texts: string[] = reference.texts
const utf8 = new TextEncoder()

// Strings typed with a literal '▁' cannot round-trip through Gemma (the
// piece for a space is the same character); none are in the sample set.
describe('reference sample set', () => {
  it('has at least 60 strings', () => {
    expect(texts.length).toBeGreaterThanOrEqual(60)
  })
  it('covers the scripts the essay uses', () => {
    const all = texts.join('')
    for (const script of ['Latin', 'Cyrillic', 'Greek', 'Han', 'Hiragana', 'Hangul', 'Arabic', 'Hebrew', 'Devanagari', 'Thai', 'Tamil', 'Bengali', 'Ethiopic']) {
      expect(all, script).toMatch(new RegExp(`\\p{Script=${script}}`, 'u'))
    }
    expect(all).toMatch(/\p{Extended_Pictographic}/u)
  })
})

describe('decomposed input', () => {
  it('only Qwen rewrites it (NFC), the other two keep every byte', async () => {
    const nfd = 'cafe\u0301'
    const bytesOf = async (n: EncodingName) =>
      (await tokenize(nfd, n)).flatMap((t) => t.bytes)
    expect(await bytesOf('qwen35')).toEqual([...utf8.encode('caf\u00e9')])
    expect(await bytesOf('deepseek4')).toEqual([...utf8.encode(nfd)])
    expect(await bytesOf('gemma4')).toEqual([...utf8.encode(nfd)])
  })
})

describe.each(NEW)('%s', (name) => {
  const expected = reference[name as 'gemma4'] as number[][]

  it('matches the Python reference ids on every sample', async () => {
    const bad: number[] = []
    for (let i = 0; i < texts.length; i++) {
      const ids = (await tokenize(texts[i], name)).map((t) => t.id)
      if (ids.length !== expected[i].length || ids.some((v, k) => v !== expected[i][k])) bad.push(i)
    }
    expect(bad).toEqual([])
  })

  // Qwen's tokenizer.json normalizes to NFC before splitting, so its tokens
  // spell the NFC form of a decomposed input (e.g. "cafe" + U+0301).
  const seen = (s: string) => (name === 'qwen35' ? s.normalize('NFC') : s)

  it('reproduces the UTF-8 bytes of every sample from the token bytes', async () => {
    const bad: number[] = []
    for (let i = 0; i < texts.length; i++) {
      const bytes = (await tokenize(texts[i], name)).flatMap((t) => t.bytes)
      const want = [...utf8.encode(seen(texts[i]))]
      if (bytes.length !== want.length || bytes.some((v, k) => v !== want[k])) bad.push(i)
    }
    expect(bad).toEqual([])
  })

  it('counts the same tokens that tokenize returns', async () => {
    for (const s of texts.slice(0, 10)) {
      expect(await countTokens(s, name)).toBe((await tokenize(s, name)).length)
    }
  })

  it('encodes empty text to no tokens and treats control-token text as text', async () => {
    expect(await tokenize('', name)).toEqual([])
    const bytes = (await tokenize('<|endoftext|>', name)).flatMap((t) => t.bytes)
    expect(bytes).toEqual([...utf8.encode('<|endoftext|>')])
  })
})

// Known answers, taken from the Python `tokenizers` reference (not from the
// fixture file above): a sentence with an accent, a space-led word and CJK.
describe('known answers for "Hello, world! Héllo 你好"', () => {
  const text = 'Hello, world! Héllo 你好'
  const cases: [EncodingName, number[], string[]][] = [
    ['gemma4', [9259, 236764, 1902, 236888, 640, 7869, 844, 43758, 237389], ['Hello', ',', ' world', '!', ' H', 'él', 'lo', ' 你', '好']],
    ['qwen35', [9419, 11, 1814, 0, 227924, 379, 220, 109266], ['Hello', ',', ' world', '!', ' Hél', 'lo', ' ', '你好']],
    ['deepseek4', [19923, 14, 2058, 3, 126685, 61547, 223, 30594], ['Hello', ',', ' world', '!', ' Hé', 'llo', ' ', '你好']],
  ]
  it.each(cases)('%s', async (name, ids, pieces) => {
    const tokens = await tokenize(text, name)
    expect(tokens.map((t) => t.id)).toEqual(ids)
    expect(tokens.map((t) => t.text)).toEqual(pieces)
  })
})

describe('added tokens with non-ASCII text', () => {
  it('DeepSeek control tokens keep their own UTF-8 bytes, not the byte-level remap', async () => {
    const text = '<\uff5cbegin\u2581of\u2581sentence\uff5c>'
    const tokens = await tokenize(text, 'deepseek4')
    expect(tokens).toHaveLength(1)
    expect(tokens[0].bytes).toEqual([...utf8.encode(text)])
  })
})

describe('byte-fallback pieces', () => {
  it('a lone UTF-8 byte of a byte-level piece has no text of its own', async () => {
    // U+1F600 (4 bytes) is split into fragments by at least one tokenizer.
    for (const name of NEW) {
      const tokens = await tokenize('\u{1F600}', name)
      const bytes = tokens.flatMap((t) => t.bytes)
      expect(bytes).toEqual([0xf0, 0x9f, 0x98, 0x80])
    }
  })
})

describe('gunzipIfNeeded', () => {
  // A server may decompress a .gz asset itself (Content-Encoding: gzip), so the
  // loader must accept both the gzipped bytes and the plain JSON.
  it('decompresses gzip bytes and passes plain text through', async () => {
    const { gzipSync } = await import('node:zlib')
    const json = '{"a":"é ▁ 🙏"}'
    expect(await gunzipIfNeeded(new Uint8Array(gzipSync(Buffer.from(json))))).toBe(json)
    expect(await gunzipIfNeeded(new TextEncoder().encode(json))).toBe(json)
  })
})
