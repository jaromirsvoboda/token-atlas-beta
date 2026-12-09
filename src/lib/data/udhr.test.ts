import { describe, it, expect } from 'vitest'
import { UDHR_ARTICLE1 } from './udhr'

describe('UDHR_ARTICLE1 dataset', () => {
  it('leads with English as the ratio baseline', () => {
    expect(UDHR_ARTICLE1[0].code).toBe('en')
  })

  it('covers a broad curated set (>= 40 languages)', () => {
    expect(UDHR_ARTICLE1.length).toBeGreaterThanOrEqual(40)
  })

  it('includes the European languages that were requested', () => {
    const codes = new Set(UDHR_ARTICLE1.map((l) => l.code))
    for (const c of ['cs', 'pl', 'de', 'fr', 'es', 'it', 'pt', 'hu', 'fi', 'tr']) {
      expect(codes, `missing ${c}`).toContain(c)
    }
  })

  it('keeps the original seven codes so existing wiring still resolves', () => {
    const codes = new Set(UDHR_ARTICLE1.map((l) => l.code))
    for (const c of ['en', 'ko', 'zh-Hans', 'ar', 'ru', 'uk', 'ja']) {
      expect(codes, `missing ${c}`).toContain(c)
    }
  })

  it('spans many writing systems (>= 12 distinct scripts)', () => {
    const scripts = new Set(UDHR_ARTICLE1.map((l) => l.script))
    expect(scripts.size).toBeGreaterThanOrEqual(12)
    // a few representative scripts must be present
    for (const s of ['Latin', 'Cyrillic', 'Arabic', 'Han', 'Devanagari']) {
      expect(scripts, `missing script ${s}`).toContain(s)
    }
  })

  it('has unique codes', () => {
    const codes = UDHR_ARTICLE1.map((l) => l.code)
    expect(new Set(codes).size).toBe(codes.length)
  })

  // The Unicode UDHR file stores Vietnamese tone marks as combining marks. o200k
  // has whole-word tokens only for the precomposed (NFC) form, so the decomposed
  // passage cost 112 tokens instead of 50 and ranked Vietnamese 3.4x English
  // (pass-11 facts F1). NFC is canonically equivalent: no visible change.
  it('stores every passage in Unicode NFC', () => {
    for (const l of UDHR_ARTICLE1) {
      expect(l.text === l.text.normalize('NFC'), `${l.code} is not NFC`).toBe(true)
    }
  })

  // The Thai source marks a typo with an editorial correction in square
  // brackets; shipped as-is it showed the brackets and added 9 tokens (F5).
  it('carries no bracketed editorial corrections', () => {
    for (const l of UDHR_ARTICLE1) {
      expect(l.text, `${l.code} has a bracketed correction`).not.toMatch(/[[\]]/)
    }
  })

  it('every entry has verbatim text, a name, a script and a source URL', () => {
    for (const l of UDHR_ARTICLE1) {
      expect(l.text.trim().length, `empty text for ${l.code}`).toBeGreaterThan(0)
      expect(l.name.length, `empty name for ${l.code}`).toBeGreaterThan(0)
      expect(l.script.length, `empty script for ${l.code}`).toBeGreaterThan(0)
      expect(l.fileUrl, `bad source URL for ${l.code}`).toMatch(/^https:\/\/.*udhr/)
    }
  })
})
