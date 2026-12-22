import { afterEach, describe, expect, it, vi } from 'vitest'
import { render, waitFor } from '@testing-library/svelte'
import TokenizerComparison from './TokenizerComparison.svelte'
import { whenSectionNear } from './inView'
import { MAX_TEXT_PARAM_LENGTH } from './urlState'

class FakeObserver {
  static last: FakeObserver
  callback: IntersectionObserverCallback
  options: IntersectionObserverInit | undefined
  observe = vi.fn()
  disconnect = vi.fn()
  constructor(callback: IntersectionObserverCallback, options?: IntersectionObserverInit) {
    this.callback = callback
    this.options = options
    FakeObserver.last = this
  }
  enter() {
    this.callback([{ isIntersecting: true } as IntersectionObserverEntry], this as unknown as IntersectionObserver)
  }
}

afterEach(() => {
  vi.unstubAllGlobals()
  history.replaceState(null, '', '/')
  document.getElementById('comparison')?.remove()
})

describe('section visibility', () => {
  it('defers tokenizer work and chips until the comparison section approaches', async () => {
    vi.stubGlobal('IntersectionObserver', FakeObserver)
    const section = document.createElement('section')
    section.id = 'comparison'
    document.body.append(section)
    const { getByTestId, queryByRole } = render(TokenizerComparison, { target: section })
    expect(getByTestId('count-cl100k').textContent).toBe('…')
    expect(queryByRole('listbox')).toBeNull()
    expect(FakeObserver.last.options?.rootMargin).toBe('600px 0px')
    FakeObserver.last.enter()
    await waitFor(() => expect(Number(getByTestId('count-cl100k').textContent)).toBeGreaterThan(0))
    expect(FakeObserver.last.disconnect).toHaveBeenCalled()
  })

  it('reveals an anchored or query-seeded section immediately', () => {
    vi.stubGlobal('IntersectionObserver', FakeObserver)
    const section = document.createElement('section')
    section.id = 'comparison'
    document.body.append(section)
    const reveal = vi.fn()
    history.replaceState(null, '', '/#comparison')
    whenSectionNear('comparison', reveal)
    expect(reveal).toHaveBeenCalledTimes(1)
    history.replaceState(null, '', '/?text=hello')
    whenSectionNear('comparison', reveal, 'text')
    expect(reveal).toHaveBeenCalledTimes(2)
    history.replaceState(null, '', `/?text=${'x'.repeat(MAX_TEXT_PARAM_LENGTH + 1)}`)
    whenSectionNear('comparison', reveal, 'text')
    expect(reveal).toHaveBeenCalledTimes(2)
  })
})

describe('printing', () => {
  function article(html: string): HTMLElement {
    const el = document.createElement('article')
    el.innerHTML = html
    document.body.append(el)
    return el
  }
  afterEach(() => document.querySelector('article')?.remove())

  it('reveals a section the reader never reached, once', () => {
    vi.stubGlobal('IntersectionObserver', FakeObserver)
    article('<section id="comparison"></section>')
    const reveal = vi.fn()
    const stop = whenSectionNear('comparison', reveal)
    expect(reveal).not.toHaveBeenCalled()
    window.dispatchEvent(new Event('beforeprint'))
    expect(reveal).toHaveBeenCalledTimes(1)
    window.dispatchEvent(new Event('beforeprint'))
    FakeObserver.last.enter()
    expect(reveal).toHaveBeenCalledTimes(1)
    stop()
  })

  it('does not reveal for printing after the widget is gone', () => {
    vi.stubGlobal('IntersectionObserver', FakeObserver)
    article('<section id="comparison"></section>')
    const reveal = vi.fn()
    whenSectionNear('comparison', reveal)()
    window.dispatchEvent(new Event('beforeprint'))
    expect(reveal).not.toHaveBeenCalled()
  })

  it('marks figures still loading so print shows a note instead of "…"', () => {
    const el = article(`<section>
      <p class="lede">Prose may trail off…</p>
      <div id="pending"><table><tr><td>…</td></tr></table></div>
      <div id="counted"><span>… tokens</span></div>
      <div id="busy"><p>Loading the map…</p></div>
      <div id="ready"><span>12 tokens</span></div>
      <details id="closed"><summary>More</summary><p>…</p></details>
    </section>`)
    const marked = () => [...el.querySelectorAll('.print-pending')].map((n) => n.id)
    window.dispatchEvent(new Event('beforeprint'))
    expect(marked()).toEqual(['pending', 'counted', 'busy'])
    window.dispatchEvent(new Event('afterprint'))
    expect(marked()).toEqual([])
  })

  it('does not take a typed or tokenised "…" for a placeholder', () => {
    const el = article(`<section>
      <div id="chips"><span class="token"><span>…</span></span></div>
      <div id="field"><textarea>…</textarea></div>
    </section>`)
    window.dispatchEvent(new Event('beforeprint'))
    expect(el.querySelectorAll('.print-pending')).toHaveLength(0)
    window.dispatchEvent(new Event('afterprint'))
  })

  it('marks the box around a canvas nothing has been drawn on, until it is', async () => {
    const el = article(`<section><div><p>Intro</p><div class="plot"><div><canvas></canvas></div></div></div></section>`)
    const canvas = el.querySelector('canvas')!
    const pixels = new Uint8ClampedArray(16)
    canvas.getContext = (() => ({ getImageData: () => ({ data: pixels }) })) as never
    window.dispatchEvent(new Event('beforeprint'))
    const marked = () => [...el.querySelectorAll('.print-pending')].map((n) => n.className)
    expect(marked()).toEqual(['plot print-pending'])
    pixels[3] = 255
    el.querySelector('p')!.textContent = 'Drawn'
    await waitFor(() => expect(marked()).toEqual([]))
    window.dispatchEvent(new Event('afterprint'))
  })
})

describe('printing, late placeholders', () => {
  afterEach(() => document.querySelector('article')?.remove())

  it('marks a figure whose placeholder appears after beforeprint', async () => {
    const el = document.createElement('article')
    el.innerHTML = '<section><div id="late"></div></section>'
    document.body.append(el)
    const late = el.querySelector('#late')!
    window.dispatchEvent(new Event('beforeprint'))
    late.innerHTML = '<p>Loading the tokenizer…</p>'
    await waitFor(() => expect(late.classList.contains('print-pending')).toBe(true))
    window.dispatchEvent(new Event('afterprint'))
    late.innerHTML = '<p>…</p>'
    await new Promise((resolve) => setTimeout(resolve, 0))
    expect(late.classList.contains('print-pending')).toBe(false)
  })
})
