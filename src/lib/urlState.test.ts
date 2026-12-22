import { describe, it, expect, beforeEach, vi } from 'vitest'
import { MAX_SHARE_LENGTH, MAX_TEXT_PARAM_LENGTH, parseShareHash, readTextParam } from './urlState'

beforeEach(() => {
  history.replaceState(null, '', '/')
})

describe('urlState', () => {
  it('readTextParam returns the param when present, null when absent', () => {
    expect(readTextParam('text')).toBeNull()
    history.replaceState(null, '', '/?text=h%C3%A9llo%20world')
    expect(readTextParam('text')).toBe('héllo world')
  })

  // 5,000 CJK characters percent-encode to 45 kB, far past the 8 KB URL limit
  // of the CDN in front of GitHub Pages (pass 11, technical P2-5). The cap is
  // on the encoded size, so short non-Latin text is fine and long is dropped.
  it('caps an imported query by percent-encoded size, not by characters', () => {
    const cjk = '購'.repeat(300) // 300 characters, 2,700 encoded
    expect(cjk.length).toBeLessThan(MAX_TEXT_PARAM_LENGTH)
    history.replaceState(null, '', `/?text=${encodeURIComponent(cjk)}`)
    expect(readTextParam('text')).toBeNull()

    history.replaceState(null, '', '/')
    const short = '購'.repeat(100) // 900 encoded
    history.replaceState(null, '', `/?text=${encodeURIComponent(short)}`)
    expect(readTextParam('text')).toBe(short)
  })

  it('takes imported text at the encoded limit and drops it one past', () => {
    const atLimit = 'x'.repeat(MAX_TEXT_PARAM_LENGTH)
    history.replaceState(null, '', `/?text=${atLimit}`)
    expect(readTextParam('text')).toBe(atLimit)
    history.replaceState(null, '', `/?text=${atLimit}x`)
    expect(readTextParam('text')).toBeNull()
  })

  it('still reads an old query link when history writes are rejected', () => {
    history.replaceState(null, '', '/?cost=ok')
    const replace = vi.spyOn(history, 'replaceState').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError')
    })
    expect(readTextParam('cost')).toBe('ok')
    replace.mockRestore()
  })
})

// Pass 13 F161: shared text travels in the fragment, and old query links are
// read once and stripped so no later request carries them in its Referer.
describe('share links', () => {
  it('reads a fragment link and leaves the address as it is', () => {
    history.replaceState(null, '', '/#comparison&text=a+b%26c')
    expect(readTextParam('text')).toBe('a b&c')
    expect(readTextParam('cost')).toBeNull()
    expect(window.location.hash).toBe('#comparison&text=a+b%26c')
  })

  it('strips an old query link from the address but keeps the text and the anchor', () => {
    history.replaceState(null, '', '/?cost=secret&utm=1#bpe')
    expect(readTextParam('cost')).toBe('secret')
    expect(window.location.search).toBe('?utm=1')
    expect(window.location.hash).toBe('#bpe')
    // Still there on the next read, and after a reload (history.state).
    expect(readTextParam('cost')).toBe('secret')
  })

  it('takes plain anchors and junk for no shared text', () => {
    for (const hash of ['', '#cost', '#cost&x=1', `#c&text=${'x'.repeat(MAX_SHARE_LENGTH + 1)}`]) {
      expect(parseShareHash(hash)).toBeNull()
    }
  })

  it('takes longer text in a fragment than the old query cap', () => {
    const long = 'x'.repeat(MAX_TEXT_PARAM_LENGTH + 1)
    history.replaceState(null, '', `/#comparison&text=${long}`)
    expect(readTextParam('text')).toBe(long)
  })
})
