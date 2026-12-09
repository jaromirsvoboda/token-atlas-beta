// §7 "tokenization tax": how many tokens the SAME passage costs across
// languages, computed live from the local tokenizers. The ratio vs English
// is the cost/context multiplier a non-English user pays. Backed by the
// academic fertility evidence in research/week0/multilingual-tax.md.
import { countTokens, type EncodingName } from './tokenize'
import { UDHR_ARTICLE1, type UdhrLanguage } from './data/udhr'

// Scripts without spaces between words — "tokens per word" (fertility) is not
// well defined for these, so we report it as null and footnote the method.
const NON_SEGMENTED = new Set(['Han', 'Kana+Han', 'Thai', 'Khmer'])

// Word boundaries: whitespace, plus the Ethiopic wordspace (U+1361) that
// Amharic writes between words instead of a space.
const WORD_BREAK = /[\s\u1361]+/

export interface LangStats {
  code: string
  name: string
  script: string
  /** Unicode code-point count of the passage. */
  chars: number
  /** Word count at whitespace or the Ethiopic wordspace (informational;
   *  ill-defined for CJK/Thai/Khmer). */
  words: number
  /** Tokens the passage costs in the given encoding. */
  tokens: number
  /** tokens/word — the standard cross-lingual efficiency metric. null for
   *  non-space-delimited scripts where word count is undefined. */
  fertility: number | null
  /** tokens(lang) / tokens(English) — the cost multiplier vs English. */
  ratioVsEnglish: number
}

// The §7 lede quotes this band. It counts ratios as the chart rows (one
// button per language) show them, rounded to one decimal, so the sentence
// agrees with what a reader counts under it. taxBand.test.ts checks it
// against the rendered rows.
export const O200K_BAND = { count: 31, low: 1.2, high: 1.9 } as const

const find = (code: string): UdhrLanguage | undefined =>
  UDHR_ARTICLE1.find((l) => l.code === code)

export async function tokenStats(
  code: string,
  encoding: EncodingName,
): Promise<LangStats> {
  const lang = find(code)
  if (!lang) throw new Error(`Unknown language code: ${code}`)
  const english = find('en')! // present by construction
  const [tokens, englishTokens] = await Promise.all([
    countTokens(lang.text, encoding),
    countTokens(english.text, encoding),
  ])
  const words = lang.text.trim().split(WORD_BREAK).filter(Boolean).length
  const fertility = NON_SEGMENTED.has(lang.script) ? null : tokens / words
  return {
    code: lang.code,
    name: lang.name,
    script: lang.script,
    chars: [...lang.text].length,
    words,
    tokens,
    fertility,
    ratioVsEnglish: tokens / englishTokens,
  }
}

export async function allStats(encoding: EncodingName): Promise<LangStats[]> {
  return Promise.all(UDHR_ARTICLE1.map((l) => tokenStats(l.code, encoding)))
}

// The §7 chart puts every ratio, on every tokenizer, on one doubling axis
// from TAX_AXIS_MIN at the left edge to TAX_AXIS_MAX at the right. It starts
// below 1× (English) because Qwen and DeepSeek spend fewer tokens on Chinese
// than on English (about 0.8×). GPT-2's Tamil (about 20×) is the widest;
// taxStats.test.ts checks that all fit.
export const TAX_AXIS_MIN = 0.5
export const TAX_AXIS_MAX = 24

/** Position of a ratio along the chart's doubling axis, 0–100 (percent). */
export function taxAxisPosition(ratio: number): number {
  const p = (Math.log2(ratio / TAX_AXIS_MIN) / Math.log2(TAX_AXIS_MAX / TAX_AXIS_MIN)) * 100
  return Math.min(100, Math.max(0, p))
}

// The chart's colour key: writing systems grouped into six families, so a
// reader can see the cheap Latin rows and the costly South Asian ones apart.
// `sample` shows letters of each family in the legend; each chart row shows
// the first letter of its own passage, so the script reads without colour.
export const SCRIPT_FAMILIES = [
  { id: 'latin', label: 'Latin', sample: 'A' },
  { id: 'greek-cyrillic', label: 'Greek and Cyrillic', sample: 'Ω Ж' },
  { id: 'arabic-hebrew', label: 'Arabic and Hebrew', sample: 'ع א' },
  { id: 'east-asian', label: 'Chinese, Japanese, Korean', sample: '人 す 모' },
  { id: 'south-asian', label: 'Indic, Thai, Khmer', sample: 'स ม ក' },
  { id: 'other', label: 'Armenian, Georgian, Ethiopic', sample: 'Ա ა ሀ' },
] as const

export type ScriptFamily = (typeof SCRIPT_FAMILIES)[number]['id']

export const SCRIPT_FAMILY_OF: Record<string, ScriptFamily> = {
  Latin: 'latin',
  Greek: 'greek-cyrillic',
  Cyrillic: 'greek-cyrillic',
  Arabic: 'arabic-hebrew',
  Hebrew: 'arabic-hebrew',
  Han: 'east-asian',
  'Kana+Han': 'east-asian',
  Hangul: 'east-asian',
  Devanagari: 'south-asian',
  Bengali: 'south-asian',
  Tamil: 'south-asian',
  Thai: 'south-asian',
  Khmer: 'south-asian',
  Armenian: 'other',
  Georgian: 'other',
  Ethiopic: 'other',
}

/** The chart family of a UDHR `script` name; unknown scripts fall in "other". */
export function scriptFamily(script: string): ScriptFamily {
  return SCRIPT_FAMILY_OF[script] ?? 'other'
}
