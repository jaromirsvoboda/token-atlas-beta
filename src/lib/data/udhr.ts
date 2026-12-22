// Parallel multilingual passage for §7 (the "tokenization tax").
//
// Source: Universal Declaration of Human Rights, Article 1 (body paragraph).
// The strings live in udhr.json, generated offline by scripts/genUdhr.ts
// (`npm run gen:udhr`) straight from the authoritative Unicode UDHR dataset
// (github.com/unicode-org/udhr) — never typed from memory. Each entry records
// its exact source-file URL. The UN permits free reproduction of UDHR text
// provided it is unaltered and the UN is credited; these strings are verbatim
// apart from Unicode NFC normalization (canonically equivalent, no visible
// change), the bracketed correction the Thai source marks itself and a stray
// full stop removed from the Hungarian, all applied by the generator. Never hand-edit them (regenerate instead). The
// data carries its own provenance; the surrounding code stays MIT. See
// research/week0/demo-data.md.
import udhr from './udhr.json'

export interface UdhrLanguage {
  /** Stable app key. The original seven keep their historical codes. */
  code: string
  name: string
  /** Friendly writing-system name (e.g. "Latin", "Cyrillic", "Han"). */
  script: string
  /** ISO 15924 script code from the dataset (e.g. "Latn", "Cyrl", "Hans"). */
  scriptCode: string
  /** The Article-1 body paragraph in Unicode NFC (two corrections above). Title lines are
   *  excluded so the comparison is apples-to-apples. */
  text: string
  /** Exact source file the passage was extracted from. */
  fileUrl: string
}

export const UDHR_SOURCE = udhr.source
export const UDHR_PROVENANCE = udhr.provenance
export const UDHR_DATASET = udhr.dataset
export const UDHR_RETRIEVED = udhr.retrieved

// English first — it is the baseline every ratio is measured against; the rest
// are grouped by writing system (see scripts/genUdhr.ts for the curated order).
export const UDHR_ARTICLE1: readonly UdhrLanguage[] = udhr.languages
