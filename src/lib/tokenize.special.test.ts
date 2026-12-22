// Typed special-token strings are ordinary text on every tokenizer: none of
// those a tokenizer marks as special may come out as a single control token, and
// the bytes must be the typed characters. Qwen and DeepSeek also add tokens they
// do not mark special (<think>, <｜User｜>); those stay whole, as in their own
// tokenizers.
import { describe, it, expect } from 'vitest'
import { countTokens, tokenize, tokenTexts, type EncodingName } from './tokenize'

const utf8 = new TextEncoder()

const CASES: [EncodingName, string[]][] = [
  ['gpt2', ['<|endoftext|>']],
  ['cl100k', ['<|endoftext|>', '<|fim_prefix|>']],
  ['o200k', ['<|endoftext|>']],
  ['llama3', ['<|eot_id|>', '<|begin_of_text|>']],
  ['gemma4', ['<bos>', '<eos>', '<|think|>']],
  ['qwen35', ['<|endoftext|>', '<|im_start|>']],
  ['deepseek4', ['<｜begin▁of▁sentence｜>', '<｜end▁of▁sentence｜>']],
]

describe.each(CASES)('%s: typed special-token strings', (name, strings) => {
  it.each(strings)('%s is plain text', async (text) => {
    const tokens = await tokenize(text, name)
    expect(tokens.length).toBeGreaterThan(1)
    expect(tokens.flatMap((t) => t.bytes)).toEqual([...utf8.encode(text)])
    expect(await countTokens(text, name)).toBe(tokens.length)
  })
})

describe('added tokens not marked special', () => {
  it.each([
    ['qwen35', '<think>'],
    ['qwen35', '<tool_call>'],
    ['deepseek4', '<｜User｜>'],
    ['deepseek4', '<think>'],
  ] as const)('%s keeps %s as one token', async (name, text) => {
    const tokens = await tokenize(text, name)
    expect(tokens.map((t) => t.text)).toEqual([text])
    expect(tokens[0].bytes).toEqual([...utf8.encode(text)])
  })
})

describe('tokenTexts', () => {
  it('decodes vocabulary ids one by one, marking a lone byte', async () => {
    const tokens = await tokenize('Hello 𠜎', 'gpt2')
    const texts = await tokenTexts(tokens.map((t) => t.id), 'gpt2')
    expect(texts[0]).toBe('Hello')
    expect(texts.join('')).toContain('\uFFFD')
  })
})
