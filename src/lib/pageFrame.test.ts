import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, waitFor } from '@testing-library/svelte'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import App from '../App.svelte'
import { SECTIONS } from './AtlasNav.svelte'

const CSS = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'app.css'), 'utf8')

afterEach(() => {
  vi.unstubAllGlobals()
  history.replaceState(null, '', '/')
})

/** WCAG contrast of two #rrggbb colours. */
function contrast(a: string, b: string): number {
  const luminance = (hex: string) => {
    const [r, g, bl] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
    })
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl
  }
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

describe('page frame', () => {
  it('field borders reach 3:1 on both papers in both themes', () => {
    const value = (name: string) =>
      [...CSS.matchAll(new RegExp(`--${name}: (#[0-9a-f]{6})`, 'g'))].map((m) => m[1])
    // [light, dark, print]
    for (const theme of [0, 1]) {
      const line = value('control-line')[theme]
      for (const paper of ['parchment', 'parchment-light']) {
        expect(contrast(line, value(paper)[theme]), `${theme} ${paper}`).toBeGreaterThanOrEqual(3)
      }
    }
  })

  it('every section heading copies a link to its section, without the query', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } })
    history.replaceState(null, '', '/?text=private')
    const { getByTestId } = render(App)
    for (const { id } of SECTIONS) expect(getByTestId(`copy-link-${id}`)).toBeInTheDocument()
    await fireEvent.click(getByTestId('copy-link-cost'))
    expect(writeText).toHaveBeenCalledWith(`${location.origin}/#cost`)
    await waitFor(() => expect(getByTestId('copy-link-status').textContent).toBe('link copied'))
  })

  it('puts the section id in the address bar when the clipboard is refused', async () => {
    vi.stubGlobal('navigator', { ...navigator, clipboard: undefined })
    history.replaceState(null, '', '/?text=private')
    const { getByTestId } = render(App)
    await fireEvent.click(getByTestId('copy-link-bpe'))
    await waitFor(() => expect(location.hash).toBe('#bpe'))
    expect(location.search).toBe('')
    expect(getByTestId('copy-link-status').textContent).toBe('link is in the address bar')
  })

  // Pass 13 regrade R71: the chip borders are the token boundaries.
  it('draws token chips with the control line, not the faint hairline', () => {
    const chips = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'TokenChips.svelte'), 'utf8')
    expect(chips.match(/\n  \.token \{[\s\S]*?\}/)?.[0]).toContain('border: 1px solid var(--control-line)')
  })

  // Pass 13 regrade R58: inverted, the woodcut read as a negative.
  it('dims the dark-mode woodcut without inverting it', () => {
    const plate = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'Plate.svelte'), 'utf8')
    expect(plate).toContain('filter: brightness(0.72) sepia(0.45);')
    expect(plate).not.toMatch(/invert\(|#f3ead9/)
  })

  // Pass 13 regrade R2, R5, R6, R13, R51.
  it('words the ledes and the woodcut caption as the regrade settled them', () => {
    const { getByTestId } = render(App)
    const text = (id: string) => (getByTestId(id).textContent ?? '').replace(/\s+/g, ' ')
    expect(text('section-comparison')).toContain('(Gemma 4, Qwen, DeepSeek and OpenAI’s o200k, used by GPT-4o and GPT-5)')
    expect(text('section-comparison')).toContain('GPT-6, Claude and the newest Gemini models are missing')
    expect(text('section-what')).toContain('Every entry has an ID, which picks out one row in a table of learned numbers.')
    expect(text('section-bpe')).toContain('came from the type founder as one piece (a ligature): a merge cast in lead.')
    expect(text('section-anomalous')).toContain('Of the seven specimens collected below, only two lie near that center')
  })

  it('lists the §8 figures with the cost levers before images and formats', () => {
    const { getByTestId } = render(App)
    const headings = [...getByTestId('section-cost').querySelectorAll('h3')].map((h) => h.textContent)
    const at = (title: string) => headings.indexOf(title)
    const order = [
      'What a request contains',
      'Prompt caching',
      'The chat meter',
      'Long contexts lose accuracy',
      'What your data format costs',
      'A picture is tokens too',
    ]
    expect(order.map(at)).toEqual([...order.map(at)].sort((a, b) => a - b))
    expect(order.map(at)).not.toContain(-1)
  })
})
