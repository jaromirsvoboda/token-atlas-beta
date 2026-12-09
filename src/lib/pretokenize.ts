// Pre-tokenization split regexes — the FIRST stage of byte-level BPE. The text
// is chopped into chunks by this regex *before* any merging, and BPE merges
// never cross a chunk boundary. Patterns copied verbatim from `gpt-tokenizer`
// (encodingParams/constants.js), which mirrors tiktoken's `pat_str`.
//
// Correctness invariant (see pretokenize.test.ts): because merges never cross
// boundaries, tokenizing each chunk in isolation and summing the counts equals
// tokenizing the whole string. That ties this module to the real tokenizer.

/**
 * The encodings whose pre-tokenization is one regex split (so it can be shown
 * as chunks). The newer encodings (Gemma 4, Qwen 3.5, DeepSeek V4) split with
 * rule sets the library applies internally and are not reproduced here.
 */
export type RegexEncoding = 'gpt2' | 'cl100k' | 'o200k' | 'llama3'

// (?i:'s|'t|…) rendered case-insensitively without inline flags.
const CONTRACTION = String.raw`'(?:[sS]|[dD]|[mM]|[tT]|[lL][lL]|[vV][eE]|[rR][eE])`

export const PRETOKENIZE_REGEX: Record<string, RegExp> = {
  // r50k_base (GPT-2): unbounded letter and digit runs.
  gpt2: /'s|'t|'re|'ve|'m|'ll|'d| ?\p{L}+| ?\p{N}+| ?[^\s\p{L}\p{N}]+|\s+(?!\S)|\s+/gu,
  // cl100k_base (GPT-3.5 / GPT-4): digit runs capped at 3.
  cl100k: new RegExp(
    `${CONTRACTION}|[^\\r\\n\\p{L}\\p{N}]?\\p{L}+|\\p{N}{1,3}| ?[^\\s\\p{L}\\p{N}]+[\\r\\n]*|\\s+$|\\s*[\\r\\n]|\\s+(?!\\S)|\\s`,
    'gu',
  ),
  // o200k_base (GPT-4o+): case-aware letter runs + more Unicode letter classes.
  o200k: new RegExp(
    `[^\\r\\n\\p{L}\\p{N}]?[\\p{Lu}\\p{Lt}\\p{Lm}\\p{Lo}\\p{M}]*[\\p{Ll}\\p{Lm}\\p{Lo}\\p{M}]+(?:${CONTRACTION})?|[^\\r\\n\\p{L}\\p{N}]?[\\p{Lu}\\p{Lt}\\p{Lm}\\p{Lo}\\p{M}]+[\\p{Ll}\\p{Lm}\\p{Lo}\\p{M}]*(?:${CONTRACTION})?|\\p{N}{1,3}| ?[^\\s\\p{L}\\p{N}]+[\\r\\n/]*|\\s*[\\r\\n]+|\\s+(?!\\S)|\\s+`,
    'gu',
  ),
}

/** Split text into pre-token chunks (before BPE) for the given encoding. */
export function pretokenize(text: string, encoding: RegexEncoding): string[] {
  const re = PRETOKENIZE_REGEX[encoding] ?? PRETOKENIZE_REGEX.o200k
  return text.match(re) ?? []
}
