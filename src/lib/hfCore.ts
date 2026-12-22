// Builds the tokenizers and answers the worker protocol. Shared by the Web
// Worker that runs every tokenizer in the browser (hfWorker.ts) and by the
// in-thread path tokenize.ts uses where there is no Worker (vitest).
//
// Text a reader types is never a control sequence: "<|endoftext|>", "<bos>" and
// the other special tokens are encoded as the characters they are made of, on
// every tokenizer.
import { UNICODE_TO_BYTE } from './byteLevel'

export type JsEncoding = 'gpt2' | 'cl100k' | 'o200k' | 'llama3'
export type HfEncoding = 'gemma4' | 'qwen35' | 'deepseek4'

/** What a worker needs to build its tokenizer. */
export type TokenizerSpec = { id: JsEncoding } | { id: HfEncoding; url: string; config: object }

/** A built tokenizer: how to encode text and how to get a token's exact bytes. */
export interface Core {
  encode(text: string): number[]
  bytesOf(id: number): number[]
}

/** Messages to the worker (a reqId is added by the caller). */
export type TokenizerRequest =
  | { type: 'load'; spec: TokenizerSpec }
  | { type: 'encode'; text: string }
  | { type: 'count'; text: string }
  | { type: 'bytes'; ids: number[] }

/** The worker's answers: `ids` and per-token `bytes`, a `count`, or an `error`. */
export interface TokenizerReply {
  ids?: number[]
  bytes?: number[][]
  count?: number
  error?: string
}

// Gemma writes a space as '▁' and any byte it has no piece for as '<0xNN>'
// (SentencePiece byte fallback); everything else is the token's own text.
const BYTE_FALLBACK = /^<0x([0-9A-F]{2})>$/

const utf8 = new TextEncoder()

/** Fetch a vocabulary asset and parse it (see gunzipIfNeeded). */
export async function fetchVocabJson(url: string): Promise<object> {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`vocab ${url}: HTTP ${res.status}`)
  return JSON.parse(await gunzipIfNeeded(new Uint8Array(await res.arrayBuffer())))
}

/**
 * The vocabulary ships gzipped, but a server may send a `.gz` file with
 * `Content-Encoding: gzip` (vite preview does), and the browser then hands
 * over the already-decompressed JSON. Decompress only when the bytes still
 * start with the gzip magic number (1f 8b).
 */
export async function gunzipIfNeeded(bytes: Uint8Array<ArrayBuffer>): Promise<string> {
  if (bytes[0] !== 0x1f || bytes[1] !== 0x8b) return new TextDecoder().decode(bytes)
  const stream = new Response(bytes).body!.pipeThrough(new DecompressionStream('gzip'))
  return new Response(stream).text()
}

export async function buildHfTokenizer(
  id: HfEncoding,
  tokenizerJson: object,
  config: object,
): Promise<Core> {
  const { Tokenizer } = await import('@huggingface/tokenizers')
  // Drop the added tokens marked special (<bos>, <|im_end|> ...): left in, a typed
  // one would come out as one token. The rest (Qwen's <think>, DeepSeek's
  // <｜User｜>) stay, as these tokenizers read them in ordinary text.
  const { added_tokens } = tokenizerJson as {
    added_tokens: { id: number; content: string; special: boolean }[]
  }
  const kept = added_tokens.filter((t) => !t.special)
  const tok = new Tokenizer({ ...tokenizerJson, added_tokens: kept }, config)
  // An added token is stored as its literal text, not in the vocabulary's notation.
  const literal = new Map(kept.map((t) => [t.id, t.content]))
  const byteLevel = id !== 'gemma4'
  return {
    encode: (text) => tok.encode(text, { add_special_tokens: false }).ids,
    bytesOf: (tid) => {
      const added = literal.get(tid)
      if (added !== undefined) return [...utf8.encode(added)]
      const piece = tok.id_to_token(tid)
      if (piece === undefined) return []
      if (byteLevel) return [...piece].map((ch) => UNICODE_TO_BYTE.get(ch) ?? 0)
      const fallback = BYTE_FALLBACK.exec(piece)
      if (fallback) return [parseInt(fallback[1], 16)]
      return [...utf8.encode(piece.replaceAll('▁', ' '))]
    },
  }
}

// --- tiktoken family (gpt-tokenizer): id -> bytes via the rank table, whose
// entries are either the token's text or a raw byte array. ---
type RankTable = readonly (string | number[])[]

// The same rule as tiktoken's disallowed_special=(); gpt-tokenizer's default
// throws on a typed special string instead.
const AS_PLAIN_TEXT = { disallowedSpecial: new Set<string>() }

async function tiktokenCore(
  importEncoder: () => Promise<{
    default: { encode(t: string, o?: { disallowedSpecial?: Set<string> }): number[] }
  }>,
  importRanks: () => Promise<{ default: RankTable }>,
): Promise<Core> {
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

// A pattern that matches nothing, so no typed string is taken for a special token.
const NO_SPECIAL_TOKENS = /(?!)/g

async function llamaCore(): Promise<Core> {
  const llama = (await import('llama3-tokenizer-js')).default
  // bos/eos are sentinels, not part of the text. `specialTokenRegex` is missing
  // from the package's types; held in a variable it passes the excess check.
  const options = { bos: false, eos: false, specialTokenRegex: NO_SPECIAL_TOKENS }
  return {
    encode: (text) => llama.encode(text, options),
    bytesOf: (id) => {
      const remapped = llama.vocabById[id]
      if (remapped === undefined) return []
      return [...remapped].map((ch) => UNICODE_TO_BYTE.get(ch) ?? 0)
    },
  }
}

export const JS_CORES: Record<JsEncoding, () => Promise<Core>> = {
  gpt2: () =>
    tiktokenCore(
      () => import('gpt-tokenizer/encoding/r50k_base'),
      () => import('gpt-tokenizer/bpeRanks/r50k_base'),
    ),
  cl100k: () =>
    tiktokenCore(
      () => import('gpt-tokenizer/encoding/cl100k_base'),
      () => import('gpt-tokenizer/bpeRanks/cl100k_base'),
    ),
  o200k: () =>
    tiktokenCore(
      () => import('gpt-tokenizer/encoding/o200k_base'),
      () => import('gpt-tokenizer/bpeRanks/o200k_base'),
    ),
  llama3: llamaCore,
}

/** The worker's side of the protocol: one handler holds one tokenizer. */
export function createHandler(): (msg: TokenizerRequest) => Promise<TokenizerReply> {
  let core: Core | null = null
  return async (msg) => {
    try {
      if (msg.type === 'load') {
        const spec = msg.spec
        core =
          'url' in spec
            ? await buildHfTokenizer(spec.id, await fetchVocabJson(spec.url), spec.config)
            : await JS_CORES[spec.id]()
        return {}
      }
      if (!core) throw new Error('tokenizer not loaded')
      const c = core
      if (msg.type === 'bytes') return { bytes: msg.ids.map((i) => c.bytesOf(i)) }
      const ids = c.encode(msg.text)
      if (msg.type === 'count') return { count: ids.length }
      return { ids, bytes: ids.map((i) => c.bytesOf(i)) }
    } catch (e) {
      return { error: e instanceof Error ? e.message : String(e) }
    }
  }
}
