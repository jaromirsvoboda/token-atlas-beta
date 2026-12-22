// What a hand near a control, focus, and an idle page each start.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { intent, preloadOnScreen } from './intent'
import { preload } from './tokenize'

vi.mock('./tokenize', () => ({ preload: vi.fn() }))

let notify: (visible: boolean) => void
class Observer {
  constructor(callback: IntersectionObserverCallback) {
    notify = (isIntersecting) => callback([{ isIntersecting } as IntersectionObserverEntry], this as never)
  }
  observe() {}
  disconnect() {}
}

beforeEach(() => {
  vi.mocked(preload).mockClear()
  vi.useFakeTimers()
  vi.stubGlobal('IntersectionObserver', Observer)
  vi.stubGlobal('requestIdleCallback', undefined)
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('starting a download ahead of the keystroke', () => {
  it('fetches the first table on a touch or a mouse over, all of them on focus', () => {
    const node = document.createElement('textarea')
    intent(node, ['o200k', 'gemma4'])
    for (const type of ['pointermove', 'pointerdown', 'touchstart']) {
      node.dispatchEvent(new Event(type))
      expect(preload).toHaveBeenLastCalledWith('o200k')
    }
    node.dispatchEvent(new Event('focusin'))
    expect(preload).toHaveBeenLastCalledWith('o200k', 'gemma4')
  })

  it('fetches one table once the control has stayed on screen', () => {
    preloadOnScreen(document.createElement('div'), 'o200k')
    notify(true)
    notify(false) // scrolled past
    vi.advanceTimersByTime(2000)
    expect(preload).not.toHaveBeenCalled()
    notify(true)
    vi.advanceTimersByTime(2000)
    expect(preload).toHaveBeenCalledWith('o200k')
  })

  it('leaves it alone when the reader saves data', () => {
    vi.stubGlobal('navigator', { connection: { saveData: true } })
    expect(preloadOnScreen(document.createElement('div'), 'o200k')).toBeUndefined()
  })
})
