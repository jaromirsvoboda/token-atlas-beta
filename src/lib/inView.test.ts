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
