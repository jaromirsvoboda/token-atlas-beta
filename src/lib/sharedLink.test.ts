import { describe, it, expect, afterEach } from 'vitest'
import { scrollToSharedSection, sharedLinkSection } from './sharedLink'

afterEach(() => window.history.replaceState({}, '', '/'))

describe('sharedLinkSection (final QA P3-12)', () => {
  it('opens a ?text= link at §4 and a ?cost= link at §8', () => {
    window.history.replaceState({}, '', '/?text=hello')
    expect(sharedLinkSection('')).toBe('comparison')
    window.history.replaceState({}, '', '/?cost=hello')
    expect(sharedLinkSection('')).toBe('cost')
  })

  it('stays put without a parameter, or when the link names a #section', () => {
    expect(sharedLinkSection('')).toBeNull()
    window.history.replaceState({}, '', '/?text=hello#bpe')
    expect(sharedLinkSection('#bpe')).toBeNull()
  })

  // Pass 11 Codex review P3-7: an unmount before the frame cancels the jump
  // and leaves no listener behind.
  it('returns a cleanup that cancels the pending jump', async () => {
    window.history.replaceState({}, '', '/?text=hello')
    const target = document.createElement('section')
    target.id = 'comparison'
    document.body.append(target)
    let jumps = 0
    target.scrollIntoView = () => {
      jumps += 1
    }
    try {
      const stop = scrollToSharedSection()
      stop()
      await new Promise((r) => setTimeout(r, 50))
      window.dispatchEvent(new Event('load'))
      expect(jumps).toBe(0)
    } finally {
      target.remove()
    }
  })
})
