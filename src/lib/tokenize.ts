// Core tokenization: a thin, encoding-agnostic wrapper over the local,
// open tokenizer lookup tables. NO API calls — tokenizers are not models;
// this is a pure local function (see DESIGN.md §2).
//
// Lazy-loaded: each tokenizer's tables are pulled in via dynamic import() the
// first time it is used, so Vite code-splits them into separate chunks and the
// initial page load only pays for the encodings it touches (cached after load).
//
// Unified shape: every loader exposes encode() + bytesOf(id) (exact bytes for a
// token). Each token is decoded on its own so byte fragments stay visible.

import { UNICODE_TO_BYTE } from './byteLevel'
import { fetchVocabJson, type HfEncoding, type HfReply, type HfRequest } from './hfCore'
export { gunzipIfNeeded } from './hfCore'

/**
 * The tokenizers shipped. `gpt2` is tiktoken's `r50k_base`. `gemma4` (Google
 * Gemma 4, which Google's SDK also uses to count Gemini 3.1 and 3.5), `qwen35` (Qwen 3.5+) and
 * `deepseek4` (DeepSeek V4) are Hugging Face `tokenizer.json` files, see
 * `src/lib/data/vocab/LICENSES.md` for the pinned revisions.
 */
export type EncodingName =
  | 'gpt2'
  | 'cl100k'
  | 'o200k'
  | 'llama3'
  | 'gemma4'
  | 'qwen35'
  | 'deepseek4'

/** A loaded tokenizer: how to encode text and how to get a token's exact bytes. */
type Loaded =
  | { encode(text: string): number[]; bytesOf(id: number): number[] }
  // A tokenizer running in a Web Worker answers asynchronously, ids and bytes at once.
  | { encodeWithBytes(text: string): Promise<{ ids: number[]; bytes: number[][] }> }

const utf8 = new TextEncoder()

// --- tiktoken family (gpt-tokenizer): id -> bytes via the rank table, whose
// entries are either the token's text or a raw byte array. ---
type RankTable = readonly (string | number[])[]

// Text a reader types is never a control sequence: "<|endoftext|>" is encoded
// as the characters it is made of, as tiktoken does with disallowed_special=().
// gpt-tokenizer's default throws on it instead.
const AS_PLAIN_TEXT = { disallowedSpecial: new Set<string>() }

async function tiktokenLoaded(
  importEncoder: () => Promise<{
    default: { encode(t: string, o?: { disallowedSpecial?: Set<string> }): number[] }
  }>,
  importRanks: () => Promise<{ default: RankTable }>,
): Promise<Loaded> {
  const [{ default: encoder }, { default: ranks }] = await Promise.all([
    importEncoder(),
    importRanks(),
  ])
  return {
    encode: (text) => encoder.encode(text, AS_PLAIN_TEXT),
    bytesOf: (id) => {
      const entry = ranks[id]
      if (entry === undefined) return [] // special tokens are outside the table
      return typeof entry === 'string' ? [...utf8.encode(entry)] : entry.slice()
    },
  }
}

// --- LLaMA-3 (llama3-tokenizer-js): vocabById holds the GPT-2-style
// byte->unicode-remapped string; invert that mapping to recover real bytes. ---

async function llamaLoaded(): Promise<Loaded> {
  const llama = (await import('llama3-tokenizer-js')).default
  return {
    // bos/eos are sentinels, not part of the text — exclude them.
    encode: (text) => llama.encode(text, { bos: false, eos: false }),
    bytesOf: (id) => {
      const remapped = llama.vocabById[id]
      if (remapped === undefined) return []
      return [...remapped].map((ch) => UNICODE_TO_BYTE.get(ch) ?? 0)
    },
  }
}

// --- Hugging Face tokenizer.json family (@huggingface/tokenizers). The vocab is
// a gzipped asset fetched on first use (never part of the entry bundle).
// Building one of these tokenizers takes seconds of CPU, so in the browser it
// is built and run in a Web Worker (hfWorker.ts) and the page stays
// responsive; under vitest (no Worker) the same code runs in-thread. ---
const VOCAB_URL: Record<HfEncoding, () => Promise<string>> = {
  gemma4: () => import('./data/vocab/gemma4.tokenizer.json.gz?url').then((m) => m.default),
  qwen35: () => import('./data/vocab/qwen35.tokenizer.json.gz?url').then((m) => m.default),
  deepseek4: () => import('./data/vocab/deepseek4.tokenizer.json.gz?url').then((m) => m.default),
}
const VOCAB_CONFIG: Record<HfEncoding, () => Promise<{ default: object }>> = {
  gemma4: () => import('./data/vocab/gemma4.config.json'),
  qwen35: () => import('./data/vocab/qwen35.config.json'),
  deepseek4: () => import('./data/vocab/deepseek4.config.json'),
}

async function hfLoaded(id: HfEncoding): Promise<Loaded> {
  const { default: config } = await VOCAB_CONFIG[id]()
  if (import.meta.env.MODE === 'test' || typeof Worker === 'undefined') {
    const [{ buildHfTokenizer }, json] = await Promise.all([
      import('./hfCore'),
      import.meta.env.MODE === 'test'
        ? import('./vocabNode').then((m) => m.readVocabJson(`${id}.tokenizer.json.gz`))
        : fetchVocabJson(await VOCAB_URL[id]()),
    ])
    const core = await buildHfTokenizer(id, json, config)
    return { encode: core.encode, bytesOf: core.bytesOf }
  }
  const url = new URL(await VOCAB_URL[id](), location.href).href
  const worker = new Worker(new URL('./hfWorker.ts', import.meta.url), { type: 'module' })
  let next = 0
  const pending = new Map<number, { resolve: (v: HfReply) => void; reject: (e: Error) => void }>()
  const call = (msg: HfRequest) =>
    new Promise<HfReply>((resolve, reject) => {
      const reqId = next++
      pending.set(reqId, { resolve, reject })
      worker.postMessage({ ...msg, reqId })
    })
  const failAll = (e: Error) => {
    for (const p of pending.values()) p.reject(e)
    pending.clear()
  }
  worker.onmessage = (ev: MessageEvent<HfReply & { reqId: number; error?: string }>) => {
    const p = pending.get(ev.data.reqId)
    if (!p) return
    pending.delete(ev.data.reqId)
    if (ev.data.error) p.reject(new Error(ev.data.error))
    else p.resolve(ev.data)
  }
  worker.onerror = (ev) => failAll(new Error(`tokenizer worker ${id}: ${ev.message}`))
  try {
    await call({ type: 'load', id, url, config })
  } catch (e) {
    worker.terminate() // the next ensure() starts a fresh worker
    throw e
  }
  return {
    encodeWithBytes: async (text) => {
      const r = await call({ type: 'encode', text })
      return { ids: r.ids!, bytes: r.bytes! }
    },
  }
}

const loaders: Record<EncodingName, () => Promise<Loaded>> = {
  gpt2: () =>
    tiktokenLoaded(
      () => import('gpt-tokenizer/encoding/r50k_base'),
      () => import('gpt-tokenizer/bpeRanks/r50k_base'),
    ),
  cl100k: () =>
    tiktokenLoaded(
      () => import('gpt-tokenizer/encoding/cl100k_base'),
      () => import('gpt-tokenizer/bpeRanks/cl100k_base'),
    ),
  o200k: () =>
    tiktokenLoaded(
      () => import('gpt-tokenizer/encoding/o200k_base'),
      () => import('gpt-tokenizer/bpeRanks/o200k_base'),
    ),
  llama3: () => llamaLoaded(),
  gemma4: () => hfLoaded('gemma4'),
  qwen35: () => hfLoaded('qwen35'),
  deepseek4: () => hfLoaded('deepseek4'),
}

const cache = new Map<EncodingName, Loaded>()
const inflight = new Map<EncodingName, Promise<Loaded>>()

function ensure(name: EncodingName): Promise<Loaded> {
  const cached = cache.get(name)
  if (cached) return Promise.resolve(cached)
  let pending = inflight.get(name)
  if (!pending) {
    pending = loaders[name]().then((loaded) => {
      cache.set(name, loaded)
      return loaded
    }).finally(() => {
      inflight.delete(name)
    })
    inflight.set(name, pending)
  }
  return pending
}

/** Preload a tokenizer's tables (e.g. on tab hover) so later calls are instant. */
export function loadEncoding(name: EncodingName): Promise<void> {
  return ensure(name).then(() => undefined)
}

/** Whether a tokenizer's tables are already loaded (a call would be instant). */
export function isEncodingLoaded(name: EncodingName): boolean {
  return cache.has(name)
}

export interface Token {
  /** Vocabulary id of the token. */
  id: number
  /**
   * Decoded text for this token. Empty string when its own bytes are not a
   * complete UTF-8 sequence. Join the bytes to reconstruct the source text.
   */
  text: string
  /** Exact UTF-8 bytes this token contributes (non-empty even for partials). */
  bytes: number[]
}

/** Tokenize `text` with the given encoding, returning per-token id, text, bytes. */
export async function tokenize(
  text: string,
  encoding: EncodingName,
): Promise<Token[]> {
  const loaded = await ensure(encoding)
  let ids: number[]
  let bytesAt: (i: number) => number[]
  if ('encodeWithBytes' in loaded) {
    const r = await loaded.encodeWithBytes(text)
    ids = r.ids
    bytesAt = (i) => r.bytes[i]
  } else {
    ids = loaded.encode(text)
    bytesAt = (i) => loaded.bytesOf(ids[i])
  }
  const decoder = new TextDecoder('utf-8', { fatal: true })
  return ids.map((id, i) => {
    const bytes = bytesAt(i)
    let piece = ''
    try {
      piece = decoder.decode(Uint8Array.from(bytes))
    } catch {
      // A byte-fallback fragment cannot be displayed as a complete glyph.
    }
    return { id, text: piece, bytes }
  })
}

/** Count tokens without materializing per-token text. */
export async function countTokens(
  text: string,
  encoding: EncodingName,
): Promise<number> {
  const loaded = await ensure(encoding)
  if ('encodeWithBytes' in loaded) return (await loaded.encodeWithBytes(text)).ids.length
  return loaded.encode(text).length
}
