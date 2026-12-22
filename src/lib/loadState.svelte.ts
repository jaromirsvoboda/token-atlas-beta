// Which tokenizer downloads are under way (queued or loading), and what each
// one is called and weighs, for the "Loading …" lines.
import { SvelteSet } from 'svelte/reactivity'
import sizes from './data/baked/sizes.json'
import type { EncodingName } from './tokenize'

export const pendingVocabularies = new SvelteSet<EncodingName>()

export const TOKENIZER_NAMES: Record<EncodingName, string> = {
  gpt2: 'GPT-2',
  cl100k: 'GPT-4',
  o200k: 'GPT-4o',
  llama3: 'Llama 3',
  gemma4: 'Gemma 4',
  qwen35: 'Qwen 3.5+',
  deepseek4: 'DeepSeek V4',
}

/** "0.4 MB" below 1 MB, whole megabytes above. */
export function formatMegabytes(bytes: number): string {
  const mb = bytes / 1e6
  return `${mb < 0.95 ? mb.toFixed(1) : Math.round(mb)} MB`
}

export const downloadBytes = (name: EncodingName) => sizes[name]
export const downloadSize = (name: EncodingName) => formatMegabytes(sizes[name])
