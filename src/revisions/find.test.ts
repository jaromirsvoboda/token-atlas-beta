import { describe, expect, it, beforeEach } from 'vitest'
import { findTarget, openEnclosing } from './find'

beforeEach(() => {
  document.body.innerHTML = `
    <h1>Token Atlas</h1>
    <section id="cost"><h2>8 · The bill</h2>
      <p class="sr-only">hidden needle</p>
      <div id="wrap"><p id="p">The <em>hidden</em> needle, it’s here.</p></div>
      <details id="outer"><summary>More</summary><details id="inner"><pre class="s">one</pre><pre class="s">two</pre></details></details>
    </section>
    <section id="field-guide"><h2>10</h2><p id="moved">A passage that moved.</p></section>`
})
const at = (section: string, locator?: { selector?: string; text?: string }) => findTarget(document, section, locator)

describe('findTarget', () => {
  it('passes over the superseded-version banner', () => {
    document.body.insertAdjacentHTML('afterbegin', '<div data-version-banner><p>A passage that moved.</p></div>')
    expect(at('global', { text: 'a passage that moved' }).el?.id).toBe('moved')
  })

  it('matches the innermost element holding the text, ignoring markup, case, quotes and sr-only copies', () => {
    const hit = at('cost', { text: "hidden needle, it's" })
    expect(hit.how).toBe('exact')
    expect(hit.el?.id).toBe('p')
  })

  it('matches a selector, narrowed by text', () => {
    expect(at('cost', { selector: 'pre.s' }).el?.textContent).toBe('one')
    expect(at('cost', { selector: 'pre.s', text: 'two' }).el?.textContent).toBe('two')
  })

  it('looks beyond the section for a passage that moved', () => {
    expect(at('cost', { text: 'a passage that moved' }).el?.id).toBe('moved')
  })

  it('falls back to the section heading and says so', () => {
    for (const locator of [{ text: 'absent' }, { selector: '.absent' }, { selector: ':::' }, undefined]) {
      const miss = at('cost', locator)
      expect(miss.how).toBe('section')
      expect(miss.el?.textContent).toBe('8 · The bill')
    }
    expect(at('global').el?.tagName).toBe('H1')
  })

  it('reports a section the version does not have', () => {
    expect(at('frontier', { text: 'absent' })).toEqual({ el: null, how: 'missing' })
  })

  it('opens every enclosing details', () => {
    openEnclosing(document.querySelector('pre')!)
    expect([...document.querySelectorAll('details')].map((d) => d.open)).toEqual([true, true])
  })
})
