// Every text a figure tokenizes without the reader typing: defaults, presets and
// fixed examples. Components and scripts/genBaked.ts both read them from here,
// so their tokens can be computed offline (src/lib/data/baked) and no
// vocabulary is downloaded until the reader types. After changing anything
// here, in formats.ts or in udhr.json, run `npm run gen:baked`.
import { UDHR_ARTICLE1 } from './udhr'
import type { EncodingName } from '../tokenize'

// §1. "strawberry" appears mid-sentence (preceded by a space) so it is the
// single cl100k token #73700 — see DESIGN.md §1.
export const STRAWBERRY_PROMPT = 'How many R’s are in the word strawberry?'

// §2
export const WHAT_DEFAULT = 'café 🍓 𠜎'
export const WHAT_EXAMPLES = [WHAT_DEFAULT, 'the', 'strawberry', '価格', '🇺🇦', '\t  if x:']

export const SPELL_DEFAULT = ' strawberry\n"strawberry"\n,strawberry\ns t r a w b e r r y'

export const COMPARE_PRESETS = [
  { name: 'Three languages', text: '¿Cómo cancelo mi suscripción? 購読を解約したい。Отменить подписку 🙏' },
  { name: 'Python code', text: 'def normalize(name):\n    if name == "":\n        return None\n    return name.strip().lower()' },
  { name: 'IDs and Base64', text: 'request_id=550e8400-e29b-41d4-a716-446655440000 payload=SGVsbG8sIHdvcmxkIQ==' },
  { name: 'Emoji sequences', text: 'Family: 👨‍👩‍👧‍👦; coder: 👩🏽‍💻' },
  { name: 'Strawberry', text: STRAWBERRY_PROMPT },
  { name: 'JSON', text: '{"user_id":42,"active":true,"tags":["atlas","tokens"],"note":"hello world"}' },
] as const

export const NUMBER_DEFAULT = '1234567'
export const withCommas = (digits: string) => digits.replace(/\B(?=(\d{3})+(?!\d))/g, ',')

export const INTERNALS_DEFAULT = 'Спасибо! 🙏 購読を解約'
export const WHOLE_DEFAULT = 'Yes.\n\nNo'
export const PARTS_DEFAULT = ['Yes.', '\n\nNo']

export const FERTILITY_SAMPLES: Record<string, string> = {
  English: 'All human beings are born free and equal in dignity and rights.',
  German: 'Alle Menschen sind frei und gleich an Würde und Rechten geboren.',
  Arabic: 'يولد جميع الناس أحرارًا متساوين في الكرامة والحقوق.',
  Korean: '모든 인간은 태어날 때부터 자유로우며 그 존엄과 권리에 있어 동등하다.',
}

// §7: the tokenizers that price the UDHR passages.
export const PASSAGE_ENCODINGS = ['gpt2', 'cl100k', 'o200k', 'gemma4', 'qwen35', 'deepseek4'] as const satisfies readonly EncodingName[]

const TONE = /[\u0300\u0301\u0303\u0309\u0323]/g
/** The same Vietnamese text with each tone mark as a separate character. */
export function splitTones(s: string): string {
  return [...s]
    .map((c) => {
      const d = c.normalize('NFD')
      const tones = (d.match(TONE) ?? []).join('')
      return d.replace(TONE, '').normalize('NFC') + tones
    })
    .join('')
}
// Ten words keep both rows of the figure short enough for a phone.
export const NFC_TEXT = (UDHR_ARTICLE1.find((l) => l.code === 'vi')?.text ?? '').split(' ').slice(0, 10).join(' ')
export const NFC_STORED = splitTones(NFC_TEXT)

// §8: the calculator and the request ledger price this message.
export const COST_DEFAULT = '¿Cómo cancelo mi suscripción? 購読を解約したい。Спасибо! 🙏'
