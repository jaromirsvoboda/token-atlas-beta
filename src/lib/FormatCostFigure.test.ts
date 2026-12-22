import { describe, it, expect, vi } from 'vitest'
import { render, waitFor } from '@testing-library/svelte'

// Real counting unless a test flips this to simulate a tokenizer chunk that never arrives.
const mode = vi.hoisted(() => ({ fail: false }))
vi.mock('./tokenize', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./tokenize')>()
  return {
    ...actual,
    countTokens: (text: string, enc: Parameters<typeof actual.countTokens>[1]) =>
      mode.fail ? Promise.reject(new Error('chunk 404')) : actual.countTokens(text, enc),
  }
})
import FormatCost from './FormatCost.svelte'

const EXPECTED: Record<string, string> = { csv: '551', markdown: '669', json: '857', yaml: '1,038', pretty: '1,336', xml: '1,552' }

describe('FormatCost figure', () => {
  it('shows the measured count for every format', async () => {
    const { getByTestId } = render(FormatCost)
    for (const [id, n] of Object.entries(EXPECTED)) {
      await waitFor(() => expect(getByTestId(`format-count-${id}`).textContent).toBe(n))
    }
  })

  it('makes CSV the cheapest bar and labels the multiple', async () => {
    const { getByTestId } = render(FormatCost)
    await waitFor(() => expect(getByTestId('format-ratio').textContent).toBe('2.8× CSV'))
    const w = (id: string) => Number(getByTestId(`format-bar-${id}`).getAttribute('width'))
    for (const id of ['markdown', 'json', 'yaml', 'pretty', 'xml']) expect(w('csv')).toBeLessThan(w(id))
    expect(getByTestId('format-bar-csv').getAttribute('class')).toContain('cheap')
  })

  it('shows the HTML panel', () => {
    const { getByTestId } = render(FormatCost)
    const t = getByTestId('format-html').textContent!
    expect(t).toContain('363,302')
    expect(t).toContain('30,494')
    expect(t).toContain('11.9×')
  })

  it('lists every format in the accessible label', async () => {
    const { getByTestId } = render(FormatCost)
    await waitFor(() => expect(getByTestId('format-bars').querySelector('svg')!.getAttribute('aria-label')).toContain('XML 1,552'))
  })

  it('puts the HTML multiple with the big bar, not the small one', () => {
    const { getByTestId } = render(FormatCost)
    const text = getByTestId('html-ratio').closest('text')!
    expect(text.textContent).toContain('363,302')
    expect(text.textContent).toContain('11.9×')
    expect(getByTestId('html-count-text').closest('text')!.textContent).not.toContain('×')
  })

  it('makes every sample reachable and named for the keyboard', () => {
    const { getByTestId } = render(FormatCost)
    for (const id of Object.keys(EXPECTED)) {
      const pre = getByTestId(`format-sample-${id}`)
      expect(pre.getAttribute('tabindex')).toBe('0')
      expect(pre.getAttribute('role')).toBe('group')
      expect(pre.getAttribute('aria-label')).toMatch(/sample$/)
    }
  })

  it('says so when counting fails, instead of "counting"', async () => {
    mode.fail = true
    try {
      const { getByTestId } = render(FormatCost)
      await waitFor(() => expect(getByTestId('format-count-csv').textContent).toBe('?'))
      const label = getByTestId('format-bars').querySelector('svg')!.getAttribute('aria-label')!
      expect(label).toContain('could not be counted')
      expect(label).not.toContain('counting')
    } finally {
      mode.fail = false
    }
  })
})
