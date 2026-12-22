// Core tokenization: a thin, encoding-agnostic wrapper over the local,
// open tokenizer lookup tables. NO API calls — tokenizers are not models;
// this is a pure local function (see DESIGN.md §2).
//
// Precomputed: the page's own default texts are answered from data/baked (see
// baked.ts), so a reader who types nothing downloads no tokenizer.
//
// Lazy-loaded: each tokenizer's tables are pulled in via dynamic import() the
// first time it is used, so Vite code-splits them into separate chunks and the
// initial page load only pays for the encodings it touches (cached after load).
//
// Off the main thread: in the browser every tokenizer is built and run in its
// own Web Worker (hfWorker.ts), so parsing its tables never freezes scrolling.
// Where there is no Worker (vitest) the same code (hfCore.ts) runs in-thread.
//
// Each token is decoded on its own so byte fragments stay visible.

import {
  JS_CORES,
  buildHfTokenizer,
  fetchVocabJson,
  type Core,
  type HfEncoding,
  type JsEncoding,
  type TokenizerReply,
  type TokenizerRequest,
  type TokenizerSpec,
} from './hfCore'
import { bakedCount, bakedEntries, bakedTokens, hasBaked } from './baked'
import { pendingVocabularies } from './loadState.svelte'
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

/** A loaded tokenizer, wherever it runs. */
interface Loaded {
  encode(text: string): Promise<{ ids: number[]; bytes: number[][] }>
  /** A plain number in-thread, a promise from a worker. */
  count(text: string): number | Promise<number>
  bytes(ids: number[]): Promise<number[][]>
}

// Hugging Face tokenizer.json family: the vocab is a gzipped asset fetched on
// first use (never part of the entry bundle).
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

const isHf = (name: EncodingName): name is HfEncoding => name in VOCAB_URL

async function inThread(name: EncodingName): Promise<Loaded> {
  let core: Core
  if (isHf(name)) {
    const { default: config } = await VOCAB_CONFIG[name]()
    const json =
      import.meta.env.MODE === 'test'
        ? await import('./vocabNode').then((m) => m.readVocabJson(`${name}.tokenizer.json.gz`))
        : await fetchVocabJson(await VOCAB_URL[name]())
    core = await buildHfTokenizer(name, json, config)
  } else {
    core = await JS_CORES[name]()
  }
  const bytes = (ids: number[]) => ids.map((i) => core.bytesOf(i))
  return {
    encode: async (text) => {
      const ids = core.encode(text)
      return { ids, bytes: bytes(ids) }
    },
    count: (text) => core.encode(text).length,
    bytes: async (ids) => bytes(ids),
  }
}

async function specFor(name: EncodingName): Promise<TokenizerSpec> {
  if (!isHf(name)) return { id: name satisfies JsEncoding }
  const { default: config } = await VOCAB_CONFIG[name]()
  return { id: name, url: new URL(await VOCAB_URL[name](), location.href).href, config }
}

// A redeploy renames the worker script and the chunks it imports. Vite only
// announces that for imports made on the page, so pass it on to chunkReload.
const IMPORT_FAILED = /dynamically imported module|module script failed/i
function announceStaleChunk() {
  window.dispatchEvent(new Event('vite:preloadError', { cancelable: true }))
}

async function inWorker(name: EncodingName): Promise<Loaded> {
  const spec = await specFor(name)
  const worker = new Worker(new URL('./hfWorker.ts', import.meta.url), { type: 'module' })
  let next = 0
  let ready = false
  const pending = new Map<
    number,
    { resolve: (v: TokenizerReply) => void; reject: (e: Error) => void }
  >()
  const call = (msg: TokenizerRequest) =>
    new Promise<TokenizerReply>((resolve, reject) => {
      const reqId = next++
      pending.set(reqId, { resolve, reject })
      worker.postMessage({ ...msg, reqId })
    })
  // A dead worker never answers: drop it, so the next call starts a fresh one.
  const discard = (e: Error) => {
    worker.terminate()
    cache.delete(name)
    for (const p of pending.values()) p.reject(e)
    pending.clear()
  }
  worker.onmessage = (ev: MessageEvent<TokenizerReply & { reqId: number }>) => {
    const p = pending.get(ev.data.reqId)
    if (!p) return
    pending.delete(ev.data.reqId)
    if (ev.data.error) p.reject(new Error(ev.data.error))
    else p.resolve(ev.data)
  }
  worker.onerror = (ev) => {
    // A script that could not be fetched fires an error event with no message.
    if (!ready && !ev.message) announceStaleChunk()
    discard(new Error(`tokenizer worker ${name}: ${ev.message || 'could not start'}`))
  }
  try {
    await call({ type: 'load', spec })
    ready = true
  } catch (e) {
    worker.terminate() // the next ensure() starts a fresh worker
    if (e instanceof Error && IMPORT_FAILED.test(e.message)) announceStaleChunk()
    throw e
  }
  return {
    encode: async (text) => {
      const r = await call({ type: 'encode', text })
      return { ids: r.ids!, bytes: r.bytes! }
    },
    count: async (text) => (await call({ type: 'count', text })).count!,
    // Copied: a caller's array may be a Svelte $state proxy, which cannot be posted.
    bytes: async (ids) => (await call({ type: 'bytes', ids: [...ids] })).bytes!,
  }
}

const cache = new Map<EncodingName, Loaded>()
const inflight = new Map<EncodingName, Promise<Loaded>>()

// The o200k table goes first and alone, so the count the reader is likeliest to
// look at has the connection to itself. Everything else waits until it is built
// and then loads together: the small tables finish first by their size.
let firstQueued: (() => Promise<unknown>) | undefined
let firstRunning = false
const held: (() => void)[] = []

function release() {
  if (firstQueued) {
    const start = firstQueued
    firstQueued = undefined
    firstRunning = true
    start().finally(() => {
      firstRunning = false
      // After the callers waiting on it have sent their text to it.
      setTimeout(release)
    })
  } else if (!firstRunning) {
    for (const start of held.splice(0)) start()
  }
}

function inOrder(name: EncodingName, load: () => Promise<Loaded>): Promise<Loaded> {
  return new Promise<Loaded>((resolve, reject) => {
    const start = () => load().then(resolve, reject)
    if (name === 'o200k') firstQueued = start
    else held.push(start)
    // Not at once: everything one action asks for is queued before any starts.
    setTimeout(release)
  })
}

function ensure(name: EncodingName): Promise<Loaded> {
  const cached = cache.get(name)
  if (cached) return Promise.resolve(cached)
  let pending = inflight.get(name)
  if (!pending) {
    pendingVocabularies.add(name)
    pending = inOrder(name, () => (typeof Worker === 'undefined' ? inThread(name) : inWorker(name))).then((loaded) => {
      cache.set(name, loaded)
      return loaded
    }).finally(() => {
      inflight.delete(name)
      pendingVocabularies.delete(name)
    })
    inflight.set(name, pending)
  }
  return pending
}

/** Preload a tokenizer's tables (e.g. on tab hover) so later calls are instant. */
export function loadEncoding(name: EncodingName): Promise<void> {
  return ensure(name).then(() => undefined)
}

/** Whether a tokenizer's tables are already loaded, or the answer for `text`
 *  is in memory without them (a call would be instant). */
export function isEncodingLoaded(name: EncodingName, text?: string): boolean {
  return cache.has(name) || (text !== undefined && hasBaked(name, text))
}

/** Start the download a figure's input will need, when the reader reaches for
 *  it. A failure is left to the call that needs the tokenizer. */
export function preload(...names: EncodingName[]): void {
  for (const name of names) loadEncoding(name).catch(() => {})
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
  const baked = cache.has(encoding) ? undefined : await bakedTokens(encoding, text)
  const { ids, bytes: all } = baked ?? (await (await ensure(encoding)).encode(text))
  const decoder = new TextDecoder('utf-8', { fatal: true })
  return ids.map((id, i) => {
    const bytes = all[i]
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
  const baked = cache.has(encoding) ? undefined : await bakedCount(encoding, text)
  return baked ?? (await ensure(encoding)).count(text)
}

/**
 * The text of each vocabulary entry in `ids`, as the tokenizer's own decode
 * gives it: an entry that is not complete UTF-8 shows U+FFFD.
 */
export async function tokenTexts(ids: number[], encoding: EncodingName): Promise<string[]> {
  const decoder = new TextDecoder()
  const baked = cache.has(encoding) ? undefined : await bakedEntries(encoding, ids)
  const all = baked ?? (await (await ensure(encoding)).bytes(ids))
  return all.map((bytes) => decoder.decode(Uint8Array.from(bytes)))
}
