// Node only: what src/lib/data/baked should contain, computed by the real
// tokenizers. Used by scripts/genBaked.ts and by baked.test.ts.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'
import type { BakedCore, BakedTexts, BakedTokens } from './baked'
import { JS_CORES, buildHfTokenizer, type Core, type HfEncoding } from './hfCore'
import type { EncodingName } from './tokenize'
import { readVocabJson } from './vocabNode'
import * as T from './data/defaultTexts'
import { GLITCH_TOKENS } from './data/glitchTokens'
import { FORMAT_SAMPLES } from './formats'
import { UDHR_ARTICLE1 } from './data/udhr'
import meta from '../../public/cloud/cloud.meta.json'

const ALL: EncodingName[] = ['gpt2', 'cl100k', 'o200k', 'llama3', 'gemma4', 'qwen35', 'deepseek4']

/** [texts, encodings, whether a figure draws the tokens]. */
function wanted(): [readonly string[], readonly EncodingName[], boolean][] {
  return [
    [[T.STRAWBERRY_PROMPT, ...T.SPELL_DEFAULT.split('\n'), T.WHOLE_DEFAULT, ...T.PARTS_DEFAULT], ['cl100k'], true],
    [[...T.WHAT_EXAMPLES, T.NFC_STORED, T.NFC_TEXT], ['o200k'], true],
    // §6 shows the GPT-4 split of whichever specimen is picked.
    [GLITCH_TOKENS.map((g) => g.string), ['cl100k'], true],
    [[T.INTERNALS_DEFAULT], ['cl100k', 'o200k'], true],
    [[...T.COMPARE_PRESETS.map((p) => p.text), T.NUMBER_DEFAULT, T.withCommas(T.NUMBER_DEFAULT)], ALL, true],
    [[T.COST_DEFAULT], ALL, false],
    [FORMAT_SAMPLES.map((s) => s.text), ['o200k'], false],
    [Object.values(T.FERTILITY_SAMPLES), ['gpt2', 'cl100k', 'llama3', 'o200k'], false],
  ]
}

async function build(name: EncodingName): Promise<Core> {
  if (name in JS_CORES) return JS_CORES[name as keyof typeof JS_CORES]()
  const hf = name as HfEncoding
  const { default: config } = await import(`./data/vocab/${hf}.config.json`)
  return buildHfTokenizer(hf, await readVocabJson(`${hf}.tokenizer.json.gz`), config)
}

const toHex = (bytes: number[]) => bytes.map((b) => b.toString(16).padStart(2, '0')).join('')

function pack(core: Core, text: string): BakedTokens {
  const ids = core.encode(text)
  const bytes = ids.map((id) => core.bytesOf(id))
  const joined = bytes.flat()
  const utf8 = new TextEncoder().encode(text)
  return joined.length === utf8.length && joined.every((b, i) => b === utf8[i])
    ? { i: ids, n: bytes.map((b) => b.length) }
    : { i: ids, b: bytes.map(toHex) }
}

// What a reader downloads for each tokenizer: the vocabulary files as they are,
// the JavaScript tables as a server would gzip them.
const TABLES: Record<EncodingName, string> = {
  gpt2: 'node_modules/gpt-tokenizer/esm/bpeRanks/r50k_base.js',
  cl100k: 'node_modules/gpt-tokenizer/esm/bpeRanks/cl100k_base.js',
  o200k: 'node_modules/gpt-tokenizer/esm/bpeRanks/o200k_base.js',
  llama3: 'node_modules/llama3-tokenizer-js/bundle/llama3-tokenizer-with-baked-data.js',
  gemma4: 'src/lib/data/vocab/gemma4.tokenizer.json.gz',
  qwen35: 'src/lib/data/vocab/qwen35.tokenizer.json.gz',
  deepseek4: 'src/lib/data/vocab/deepseek4.tokenizer.json.gz',
}

/** Rounded to 0.1 MB, so another zlib build gives the same file. */
function downloadBytes(path: string): number {
  const raw = readFileSync(join(process.cwd(), path))
  const wire = path.endsWith('.gz') ? raw.length : gzipSync(raw).length
  return Math.round(wire / 1e5) * 1e5
}

export async function buildBaked(): Promise<Record<string, BakedCore | BakedTexts | Record<string, number>>> {
  const cores = new Map<EncodingName, Core>()
  for (const name of ALL) cores.set(name, await build(name))

  const out: BakedCore = { texts: {}, entries: {} }
  const set = (text: string, enc: EncodingName, value: BakedTokens | number) => {
    const row = (out.texts[text] ??= {})
    // Full tokens beat a count when two figures share a text.
    if (typeof row[enc] !== 'object') row[enc] = value
  }
  for (const [texts, encodings, drawn] of wanted())
    for (const text of texts)
      for (const enc of encodings) {
        const core = cores.get(enc)!
        set(text, enc, drawn ? pack(core, text) : core.encode(text).length)
      }

  // §6: the neighbours of the specimens on the embedding plate are GPT-2 ids.
  const ids: number[] = meta.glitch_tokens.flatMap((g) => g.neighbors_768d)
  out.entries.gpt2 = Object.fromEntries(ids.map((id) => [id, toHex(cores.get('gpt2')!.bytesOf(id))]))

  const files: Record<string, BakedCore | BakedTexts | Record<string, number>> = {
    'core.json': out,
    'sizes.json': Object.fromEntries(ALL.map((name) => [name, downloadBytes(TABLES[name])])),
  }
  for (const enc of T.PASSAGE_ENCODINGS) {
    const full: BakedTexts = {}
    for (const { text } of UDHR_ARTICLE1) {
      const tokens = pack(cores.get(enc)!, text)
      full[text] = { [enc]: tokens }
      set(text, enc, tokens.i.length)
    }
    files[`passages-${enc}.json`] = full
  }
  return files
}
