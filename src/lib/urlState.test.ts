import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest'
import { MAX_SHARE_LENGTH, MAX_TEXT_PARAM_LENGTH, parseShareHash, readTextParam, syncTextParam } from './urlState'

const DEFAULT = 'default text'

beforeEach(() => {
  vi.useFakeTimers()
  history.replaceState(null, '', '/')
})

afterEach(() => {
  vi.useRealTimers()
})

describe('urlState', () => {
  it('readTextParam returns the param when present, null when absent', () => {
    expect(readTextParam('text')).toBeNull()
    history.replaceState(null, '', '/?text=h%C3%A9llo%20world')
    expect(readTextParam('text')).toBe('héllo world')
  })

  it('syncTextParam writes a non-default value after the debounce', () => {
    syncTextParam('text', 'custom input', DEFAULT)
    expect(window.location.search).toBe('') // not yet — debounced
    vi.runAllTimers()
    expect(new URLSearchParams(window.location.search).get('text')).toBe('custom input')
  })

  it('removes the param when the value returns to the default (or empty)', () => {
    history.replaceState(null, '', '/?text=something')
    syncTextParam('text', DEFAULT, DEFAULT)
    vi.runAllTimers()
    expect(window.location.search).toBe('')

    history.replaceState(null, '', '/?text=something')
    syncTextParam('text', '', DEFAULT)
    vi.runAllTimers()
    expect(window.location.search).toBe('')
  })

  it('debounces: only the last value in a burst is written', () => {
    syncTextParam('text', 'a', DEFAULT)
    syncTextParam('text', 'ab', DEFAULT)
    syncTextParam('text', 'abc', DEFAULT)
    vi.runAllTimers()
    expect(new URLSearchParams(window.location.search).get('text')).toBe('abc')
  })

  it('keys are independent (?text= and ?cost= coexist)', () => {
    syncTextParam('text', 'compare me', DEFAULT)
    syncTextParam('cost', 'price me', DEFAULT)
    vi.runAllTimers()
    const params = new URLSearchParams(window.location.search)
    expect(params.get('text')).toBe('compare me')
    expect(params.get('cost')).toBe('price me')
  })

  it('preserves the hash anchor when writing', () => {
    history.replaceState(null, '', '/#cost')
    syncTextParam('cost', 'price me', DEFAULT)
    vi.runAllTimers()
    expect(window.location.hash).toBe('#cost')
    expect(new URLSearchParams(window.location.search).get('cost')).toBe('price me')
  })

  it('rejects oversized imported text and does not mirror oversized edits', () => {
    const huge = 'x'.repeat(MAX_TEXT_PARAM_LENGTH + 1)
    history.replaceState(null, '', `/?text=${huge}`)
    expect(readTextParam('text')).toBeNull()
    history.replaceState(null, '', '/')
    syncTextParam('text', huge, DEFAULT)
    vi.runAllTimers()
    expect(window.location.search).toBe('')
    history.replaceState(null, '', '/?text=old')
    syncTextParam('text', huge, DEFAULT)
    vi.runAllTimers()
    expect(window.location.search).toBe('')
  })

  // 5,000 CJK characters percent-encode to 45 kB, far past the 8 KB URL limit
  // of the CDN in front of GitHub Pages (pass 11, technical P2-5). The cap is
  // on the encoded size, so short non-Latin text is fine and long is dropped.
  it('caps by percent-encoded size, not by characters', () => {
    const cjk = '購'.repeat(300) // 300 characters, 2,700 encoded
    expect(cjk.length).toBeLessThan(MAX_TEXT_PARAM_LENGTH)
    history.replaceState(null, '', `/?text=${encodeURIComponent(cjk)}`)
    expect(readTextParam('text')).toBeNull()
    history.replaceState(null, '', '/?text=old')
    syncTextParam('text', cjk, DEFAULT)
    vi.runAllTimers()
    expect(window.location.search).toBe('')

    const short = '購'.repeat(100) // 900 encoded
    syncTextParam('text', short, DEFAULT)
    vi.runAllTimers()
    expect(readTextParam('text')).toBe(short)
    expect(window.location.search.length).toBeLessThanOrEqual(MAX_TEXT_PARAM_LENGTH + '?text='.length)
  })

  it('accepts text exactly at the encoded limit', () => {
    const atLimit = 'x'.repeat(MAX_TEXT_PARAM_LENGTH)
    syncTextParam('text', atLimit, DEFAULT)
    vi.runAllTimers()
    expect(readTextParam('text')).toBe(atLimit)
  })

  it('survives browsers that reject history writes', () => {
    const replace = vi.spyOn(history, 'replaceState').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError')
    })
    syncTextParam('cost', 'ok', DEFAULT)
    expect(() => vi.runAllTimers()).not.toThrow()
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
