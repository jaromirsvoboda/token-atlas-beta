import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, waitFor } from '@testing-library/svelte'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

// Rendering <App> mounts every section; see App.test.ts for the timeouts.
const SLOW = { timeout: 15_000 }
const TEST_OPTS = { timeout: 30_000 }

// Pass 11 code review P3-1: the §3 side expedition's chunk can fail to load.
vi.mock('./lib/FourAlgorithms.svelte', () => {
  throw new TypeError('Failed to fetch dynamically imported module')
})

const { default: App } = await import('./App.svelte')

afterEach(() => {
  window.history.replaceState({}, '', '/')
  // jsdom has no scrollIntoView; the scroll test installs one.
  delete (Element.prototype as Partial<Element>).scrollIntoView
})

describe('App edge cases', () => {
  it('says the side expedition could not be loaded, instead of loading forever', TEST_OPTS, async () => {
    const { getByTestId } = render(App)
    const details = getByTestId('algorithms-expedition') as HTMLDetailsElement
    details.open = true
    details.dispatchEvent(new Event('toggle'))
    await waitFor(
      () => expect(getByTestId('algorithms-status').textContent).toBe('The tokenizers could not be loaded. Reload the page to try again.'),
      SLOW,
    )
  })

  // Pass 11 final QA P3-12: a shared ?text= link opens at §4.
  it('scrolls a shared ?text= link to the comparison input', TEST_OPTS, async () => {
    window.history.replaceState({}, '', '/?text=hello')
    const seen: string[] = []
    Element.prototype.scrollIntoView = function (this: Element) {
      seen.push(`${this.closest('section')?.id} ${this.querySelector('textarea')?.dataset.testid}`)
    }
    render(App)
    await waitFor(() => expect(seen).toContain('comparison compare-input'), SLOW)
    expect(seen).not.toContain('cost cost-input')
  })

  // Codex review P3-8: the side expedition's styles travel in its JS chunk,
  // so a retry after a failed load cannot bring the widget up unstyled.
  it('keeps the side expedition styles inside its JS chunk', () => {
    const src = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'lib/FourAlgorithms.svelte'), 'utf8')
    expect(src).toMatch(/<svelte:options css="injected" \/>/)
  })
})
