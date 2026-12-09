// Builds a Hugging Face tokenizer.json tokenizer (@huggingface/tokenizers) and
// derives each token's exact UTF-8 bytes. Shared by the Web Worker that runs
// these tokenizers in the browser (hfWorker.ts) and by the in-thread path
// tokenize.ts uses under vitest.
import { UNICODE_TO_BYTE } from './byteLevel'

export type HfEncoding = 'gemma4' | 'qwen35' | 'deepseek4'

/** Messages to the worker (a reqId is added by the caller). */
export type HfRequest =
  | { type: 'load'; id: HfEncoding; url: string; config: object }
  | { type: 'encode'; text: string }

/** The worker's answers: nothing for `load`, ids and per-token bytes for `encode`. */
export interface HfReply {
  ids?: number[]
  bytes?: number[][]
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


export async function buildHfTokenizer(id: HfEncoding, tokenizerJson: object, config: object) {
  const { Tokenizer } = await import('@huggingface/tokenizers')
  const tok = new Tokenizer(tokenizerJson, config)
  // Added tokens (control tokens such as <|im_end|>) are literal text.
  const added = new Map<number, string>()
  for (const [tid, t] of tok.get_added_tokens_decoder()) added.set(tid, t.content)
  const byteLevel = id !== 'gemma4'
  return {
    encode: (text: string): number[] => tok.encode(text, { add_special_tokens: false }).ids,
    bytesOf: (tid: number): number[] => {
      const literal = added.get(tid)
      if (literal !== undefined) return [...utf8.encode(literal)]
      const piece = tok.id_to_token(tid)
      if (piece === undefined) return []
      if (byteLevel) return [...piece].map((ch) => UNICODE_TO_BYTE.get(ch) ?? 0)
      const fallback = BYTE_FALLBACK.exec(piece)
      if (fallback) return [parseInt(fallback[1], 16)]
      return [...utf8.encode(piece.replaceAll('▁', ' '))]
    },
  }
}
