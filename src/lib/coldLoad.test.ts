import { describe, it, expect, vi } from 'vitest'
import { render, waitFor } from '@testing-library/svelte'
import App from '../App.svelte'
import { isEncodingLoaded } from './tokenize'

// o200k is the largest table the page ships (about 1 MB gzipped). §2 sits a
// screen and a half below the fold, so fetching it at mount only competed
// with the first paint (pass 11, design P2-5). Record the moment its chunk
// is requested, not when it finishes, so a slow load cannot pass as "not
// requested".
const requested = vi.hoisted(() => ({ o200k: false }))
vi.mock('gpt-tokenizer/encoding/o200k_base', async (importOriginal) => {
  requested.o200k = true
  return importOriginal()
})

const observers: { callback: IntersectionObserverCallback; targets: Element[] }[] = []
class WaitingObserver {
  targets: Element[] = []
  constructor(callback: IntersectionObserverCallback) {
    observers.push({ callback, targets: this.targets })
  }
  observe(target: Element) {
    this.targets.push(target)
  }
  disconnect() {
    this.targets.length = 0
  }
  unobserve() {}
}

/** Pretend the reader scrolled near the section with this id. */
function approach(id: string) {
  for (const { callback, targets } of observers) {
    const target = targets.find((t) => t.id === id)
    if (target) {
      callback(
        [{ isIntersecting: true, target } as unknown as IntersectionObserverEntry],
        {} as IntersectionObserver,
      )
    }
  }
}

describe('top-of-page cold load', () => {
  it('loads only cl100k for §1 and defers o200k, GPT-2, Llama, cloud artifacts and prices', async () => {
    vi.stubGlobal('IntersectionObserver', WaitingObserver)
    const fetchFn = vi.fn()
    vi.stubGlobal('fetch', fetchFn)
    try {
      const { getByTestId } = render(App)
      await waitFor(() => expect(isEncodingLoaded('cl100k')).toBe(true))
      // Let any other mount-time work start before judging what it requested.
      await new Promise((resolve) => setTimeout(resolve, 300))
      expect(requested.o200k).toBe(false)
      expect(isEncodingLoaded('gpt2')).toBe(false)
      expect(isEncodingLoaded('llama3')).toBe(false)
      expect(fetchFn).not.toHaveBeenCalled()

      // §2 approaches: now its counts and chips arrive.
      approach('what-is-a-token')
      await waitFor(() => expect(isEncodingLoaded('o200k')).toBe(true))
      await waitFor(() => expect(Number(getByTestId('tokens-count').textContent)).toBe(9))
      expect(isEncodingLoaded('gpt2')).toBe(false)
      expect(isEncodingLoaded('llama3')).toBe(false)
    } finally {
      vi.unstubAllGlobals()
    }
  })
})
