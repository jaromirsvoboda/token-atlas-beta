// Precomputed answers for the texts the page tokenizes on its own (see
// data/defaultTexts.ts). Loaded lazily; a miss means the real tokenizer runs.
import type { EncodingName } from './tokenize'

/** Token ids with each token's byte length, or its bytes in hex where the
 *  tokens do not simply cut up the UTF-8 of the text. */
export type BakedTokens = { i: number[]; n: number[] } | { i: number[]; b: string[] }

/** text -> encoding -> the tokens, or just their number. */
export type BakedTexts = Record<string, Partial<Record<EncodingName, BakedTokens | number>>>

export interface BakedCore {
  texts: BakedTexts
  /** Vocabulary entries decoded by id: encoding -> id -> bytes in hex. */
  entries: Partial<Record<EncodingName, Record<string, string>>>
}

const passageFiles = import.meta.glob<{ default: unknown }>('./data/baked/passages-*.json')

let core: BakedCore | undefined
const passages = new Map<EncodingName, BakedTexts>()

/** null when the file cannot be fetched: the caller then runs the tokenizer. */
async function loadCore(): Promise<BakedCore | null> {
  try {
    return (core ??= (await import('./data/baked/core.json')).default as unknown as BakedCore)
  } catch {
    return null
  }
}

async function loadPassages(encoding: EncodingName): Promise<BakedTexts | null> {
  const loaded = passages.get(encoding)
  if (loaded) return loaded
  const file = passageFiles[`./data/baked/passages-${encoding}.json`]
  if (!file) return null
  try {
    const texts = (await file()).default as BakedTexts
    passages.set(encoding, texts)
    return texts
  } catch {
    return null
  }
}

const hex = (s: string) => Array.from({ length: s.length / 2 }, (_, i) => parseInt(s.slice(2 * i, 2 * i + 2), 16))

function unpack(text: string, t: BakedTokens): { ids: number[]; bytes: number[][] } {
  if ('b' in t) return { ids: t.i, bytes: t.b.map(hex) }
  const utf8 = new TextEncoder().encode(text)
  let at = 0
  return { ids: t.i, bytes: t.n.map((n) => Array.from(utf8.subarray(at, (at += n)))) }
}

/** Whether the answer for this text is already in memory. */
export function hasBaked(encoding: EncodingName, text: string): boolean {
  const entry = core?.texts[text]?.[encoding]
  return typeof entry === 'object' || typeof passages.get(encoding)?.[text]?.[encoding] === 'object'
}

export async function bakedCount(encoding: EncodingName, text: string): Promise<number | undefined> {
  const entry = (await loadCore())?.texts[text]?.[encoding]
  return typeof entry === 'object' ? entry.i.length : entry
}

export async function bakedTokens(encoding: EncodingName, text: string) {
  const entry = (await loadCore())?.texts[text]?.[encoding]
  if (typeof entry === 'object') return unpack(text, entry)
  // A bare count: a §7 passage, whose tokens wait in a file per tokenizer.
  if (entry === undefined) return undefined
  const full = (await loadPassages(encoding))?.[text]?.[encoding]
  return typeof full === 'object' ? unpack(text, full) : undefined
}

export async function bakedEntries(encoding: EncodingName, ids: number[]): Promise<number[][] | undefined> {
  const table = (await loadCore())?.entries[encoding]
  if (!table || !ids.every((id) => table[id] !== undefined)) return undefined
  return ids.map((id) => hex(table[id]))
}
