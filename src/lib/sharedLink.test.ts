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

  it('opens a fragment link at the section of the text it carries', () => {
    expect(sharedLinkSection('#comparison&text=hello')).toBe('comparison')
    expect(sharedLinkSection('#cost&cost=hello')).toBe('cost')
  })

  // Pass 13 F139: the jump lands on the input, not on the section heading.
  it('scrolls to the input that holds the shared text', async () => {
    window.history.replaceState({}, '', '/#cost&cost=hello')
    const section = document.createElement('section')
    section.id = 'cost'
    section.innerHTML = '<h2>The bill</h2><label><textarea data-testid="cost-input"></textarea></label>'
    document.body.append(section)
    const label = section.querySelector('label')!
    const seen: Element[] = []
    Element.prototype.scrollIntoView = function (this: Element) {
      seen.push(this)
    }
    try {
      const stop = scrollToSharedSection()
      await new Promise((r) => setTimeout(r, 50))
      stop()
      expect(seen[0]).toBe(label)
      expect(label.style.scrollMarginTop).toBe('1rem')
    } finally {
      delete (Element.prototype as Partial<Element>).scrollIntoView
      section.remove()
    }
  })

  it('reloads for a newly pasted link, not on Back to the one it opened with', () => {
    const go = (hash: string) => {
      window.history.replaceState({}, '', `/${hash}`)
      window.dispatchEvent(new Event('hashchange'))
    }
    window.history.replaceState({}, '', '/#comparison&text=shared')
    let reloads = 0
    const stop = scrollToSharedSection(() => (reloads += 1))
    go('#field-guide')
    go('#comparison&text=shared')
    expect(reloads).toBe(0)
    go('#comparison&text=another')
    expect(reloads).toBe(1)
    stop()
    go('#comparison&text=third')
    expect(reloads).toBe(1)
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
