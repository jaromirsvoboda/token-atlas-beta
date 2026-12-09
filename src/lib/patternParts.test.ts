import { describe, it, expect } from 'vitest'
import { CL100K_JOINED, CL100K_PARTS, kindedChunks } from './patternParts'
import { PRETOKENIZE_REGEX, pretokenize } from './pretokenize'

describe('patternParts (cl100k regex, taken apart)', () => {
  it('joins back into the shipped cl100k regex', () => {
    expect(new RegExp(CL100K_JOINED, 'gu').source).toBe(PRETOKENIZE_REGEX.cl100k.source)
  })

  it('cuts the same chunks as the shipped pre-tokenizer', () => {
    const text = "It's 2024: don't pay $12345.\n  Ok\t\t"
    expect(kindedChunks(text).map((c) => c.text)).toEqual(pretokenize(text, 'cl100k'))
  })

  it('names the alternative that cut each chunk', () => {
    const chunks = kindedChunks("don't 1234 ok!\n  x")
    const kind = (t: string) => chunks.find((c) => c.text === t)?.kind
    expect(kind('don')).toBe('letters')
    expect(kind("'t")).toBe('contraction')
    expect(kind('123')).toBe('digits')
    expect(kind('4')).toBe('digits')
    expect(kind('!\n')).toBe('punctuation')
    expect(kind(' ')).toBe('whitespace')
  })

  it('cuts tricky input exactly like the shipped pre-tokenizer', () => {
    const tricky = [
      "I'M WE'LL You'Ve THEY'RE don't DON'T",
      '日本語のテキスト 購読を解約',
      '👍🏽 🇨🇿 👨‍👩‍👧‍👦',
      'a\r\nb\r\n\r\nc\td\t\t e',
      'one  two   three    ',
      '١٢٣٤٥٦٧ 1234567 ²³',
      'isn’t it’s ‘quoted’',
      'e\u0301 n\u0303 a\u0308\u0301x',
      'a\u200bb \u200b\u200b c',
      '',
      '   ',
      '\n\n  \n',
    ]
    for (const t of tricky) {
      expect(kindedChunks(t).map((c) => c.text), JSON.stringify(t)).toEqual(pretokenize(t, 'cl100k'))
      expect(kindedChunks(t).map((c) => c.text).join('')).toBe(t)
    }
  })

  it('uses every kind in the list', () => {
    expect(new Set(CL100K_PARTS.map((p) => p.kind)).size).toBe(5)
  })
})
