// Offline precompute for §7 (the multilingual "tokenization tax"): download a
// verbatim parallel passage — UDHR Article 1 — for a curated set of languages
// spanning every major writing system, and write it as static JSON. Nothing is
// typed from memory: every passage comes straight from the authoritative
// Unicode UDHR dataset, and each entry records the exact source file URL.
// Two mechanical steps sit between the source and the JSON, both below:
// Unicode NFC normalization of every passage, and two corrections (the Thai
// source's own bracketed one, and a stray full stop in the Hungarian).
//
// Regenerate with:  npm run gen:udhr   (needs network access)
//
// Source: Universal Declaration of Human Rights, Article 1 (body paragraph).
// Dataset: Unicode UDHR project — github.com/unicode-org/udhr — which mirrors
// the official OHCHR / United Nations translations. The UN permits free
// reproduction of UDHR text provided it is unaltered and the UN is credited.
import { writeFileSync } from 'node:fs'

const RAW_BASE =
  'https://raw.githubusercontent.com/unicode-org/udhr/main/data/udhr'

// Curated ~40 languages. `code` is the stable app key (the original seven keep
// their historical codes so existing wiring/tests are untouched); `f` is the
// dataset file key. Ordered English-first, then grouped by writing system.
const LANGUAGES: { code: string; f: string; name: string }[] = [
  // — Latin —
  { code: 'en', f: 'eng', name: 'English' },
  { code: 'cs', f: 'ces', name: 'Czech' },
  { code: 'pl', f: 'pol', name: 'Polish' },
  { code: 'de', f: 'deu_1996', name: 'German' },
  { code: 'fr', f: 'fra', name: 'French' },
  { code: 'es', f: 'spa', name: 'Spanish' },
  { code: 'it', f: 'ita', name: 'Italian' },
  { code: 'pt', f: 'por_PT', name: 'Portuguese' },
  { code: 'nl', f: 'nld', name: 'Dutch' },
  { code: 'sv', f: 'swe', name: 'Swedish' },
  { code: 'da', f: 'dan', name: 'Danish' },
  { code: 'is', f: 'isl', name: 'Icelandic' },
  { code: 'fi', f: 'fin', name: 'Finnish' },
  { code: 'hu', f: 'hun', name: 'Hungarian' },
  { code: 'tr', f: 'tur', name: 'Turkish' },
  { code: 'ro', f: 'ron_2006', name: 'Romanian' },
  { code: 'hr', f: 'hrv', name: 'Croatian' },
  { code: 'vi', f: 'vie', name: 'Vietnamese' },
  { code: 'id', f: 'ind', name: 'Indonesian' },
  { code: 'sw', f: 'swh', name: 'Swahili' },
  // — Greek —
  { code: 'el', f: 'ell_monotonic', name: 'Greek' },
  // — Cyrillic —
  { code: 'ru', f: 'rus', name: 'Russian' },
  { code: 'uk', f: 'ukr', name: 'Ukrainian' },
  { code: 'bg', f: 'bul', name: 'Bulgarian' },
  { code: 'sr', f: 'srp_cyrl', name: 'Serbian' },
  // — Arabic —
  { code: 'ar', f: 'arb', name: 'Arabic' },
  { code: 'fa', f: 'pes_1', name: 'Persian' },
  { code: 'ur', f: 'urd', name: 'Urdu' },
  // — Hebrew —
  { code: 'he', f: 'heb', name: 'Hebrew' },
  // — Han / CJK —
  { code: 'zh-Hans', f: 'cmn_hans', name: 'Chinese (Simplified)' },
  { code: 'ja', f: 'jpn', name: 'Japanese' },
  { code: 'ko', f: 'kor', name: 'Korean' },
  // — Brahmic & SE-Asian —
  { code: 'hi', f: 'hin', name: 'Hindi' },
  { code: 'bn', f: 'ben', name: 'Bengali' },
  { code: 'ta', f: 'tam', name: 'Tamil' },
  { code: 'th', f: 'tha', name: 'Thai' },
  { code: 'km', f: 'khm', name: 'Khmer' },
  // — Other —
  { code: 'hy', f: 'hye', name: 'Armenian' },
  { code: 'ka', f: 'kat', name: 'Georgian' },
  { code: 'am', f: 'amh', name: 'Amharic' },
]

// ISO 15924 script code → friendly name used in the UI / stat line.
const SCRIPT_NAMES: Record<string, string> = {
  Latn: 'Latin',
  Grek: 'Greek',
  Cyrl: 'Cyrillic',
  Arab: 'Arabic',
  Hebr: 'Hebrew',
  Hans: 'Han',
  Jpan: 'Kana+Han',
  Hang: 'Hangul',
  Deva: 'Devanagari',
  Beng: 'Bengali',
  Taml: 'Tamil',
  Thai: 'Thai',
  Khmr: 'Khmer',
  Armn: 'Armenian',
  Geor: 'Georgian',
  Ethi: 'Ethiopic',
}

function decodeEntities(s: string): string {
  return s
    .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(parseInt(d, 10)))
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&') // last, so we don't double-decode
}

/** Pull Article 1's body paragraph out of a UDHR XML file. */
function extractArticle1(xml: string): string {
  const article = xml.match(/<article number=['"]1['"]>([\s\S]*?)<\/article>/)
  if (!article) throw new Error('no <article number="1"> found')
  const para = article[1].match(/<para>([\s\S]*?)<\/para>/)
  if (!para) throw new Error('no <para> inside Article 1')
  const text = decodeEntities(para[1].replace(/<[^>]+>/g, ''))
    .replace(/\s+/g, ' ') // collapse source indentation/line wraps
    .trim()
  if (!text) throw new Error('Article 1 paragraph was empty')
  return text
}

// Corrections applied to the source text. Thai marks its own inline as
// `typo[correction]`. Shipped as-is, the brackets render in the token chips and add tokens (Thai: 72 o200k
// tokens instead of 63). We keep the corrected word, as the source intends.
// Hungarian has a stray full stop after its first word ("Minden. emberi"),
// which reads as this page's error. Keyed by dataset file; a bracket in any
// other passage, or a correction that no longer matches, fails the run.
const CORRECTIONS: Record<string, [from: string, to: string][]> = {
  tha: [['เกียรติศักด[เกียรติศักดิ์]', 'เกียรติศักดิ์']],
  hun: [['Minden. emberi', 'Minden emberi']],
}

/** NFC-normalize a passage and apply its file's corrections. The
 *  Vietnamese file stores tone marks as combining marks; o200k only has whole-word
 *  tokens for the precomposed (NFC) form, so the decomposed passage costs 112
 *  tokens instead of 50. NFC is canonically equivalent: no visible change. */
function cleanPassage(f: string, raw: string): string {
  let text = raw.normalize('NFC')
  for (const [from, to] of CORRECTIONS[f] ?? []) {
    const fromNfc = from.normalize('NFC')
    if (!text.includes(fromNfc)) throw new Error(`${f}: correction ${from} not found`)
    text = text.replace(fromNfc, to.normalize('NFC'))
  }
  if (/[[\]]/.test(text)) throw new Error(`${f}: unhandled bracketed correction in Article 1`)
  return text
}

/** Read the dataset's script code (iso15924) from the <udhr> root element. */
function extractScriptCode(xml: string): string {
  const m = xml.match(/iso15924=['"]([A-Za-z]+)['"]/)
  if (!m) throw new Error('no iso15924 attribute on <udhr>')
  return m[1]
}

const languages = []
for (const { code, f, name } of LANGUAGES) {
  const fileUrl = `${RAW_BASE}/udhr_${f}.xml`
  const res = await fetch(fileUrl)
  if (!res.ok) throw new Error(`${f}: HTTP ${res.status} for ${fileUrl}`)
  const xml = await res.text()
  const text = cleanPassage(f, extractArticle1(xml))
  const scriptCode = extractScriptCode(xml)
  const script = SCRIPT_NAMES[scriptCode] ?? scriptCode
  languages.push({ code, name, script, scriptCode, fileKey: f, text, fileUrl })
  console.log(`  ${code.padEnd(8)} ${script.padEnd(12)} ${[...text].length} chars  ${name}`)
}

const out = {
  generatedBy: 'scripts/genUdhr.ts (npm run gen:udhr)',
  source: 'Universal Declaration of Human Rights, Article 1',
  provenance:
    'Verbatim from the Unicode UDHR project (github.com/unicode-org/udhr), which mirrors the official OHCHR / United Nations translations. Reproduced with credit to the UN, as the UDHR terms require; the wording is unaltered. Passages are normalized to Unicode NFC, the Thai passage carries the correction its source marks in brackets, and a stray full stop after the first Hungarian word is removed.',
  dataset: 'https://github.com/unicode-org/udhr',
  retrieved: new Date().toISOString().slice(0, 10),
  languages,
}

const target = new URL('../src/lib/data/udhr.json', import.meta.url)
writeFileSync(target, JSON.stringify(out, null, 2) + '\n')

console.log(
  `\nwrote ${languages.length} languages across ${
    new Set(languages.map((l) => l.script)).size
  } scripts to src/lib/data/udhr.json`,
)
