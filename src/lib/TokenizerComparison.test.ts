import { describe, it, expect, afterEach } from 'vitest'
import { render, fireEvent, waitFor } from '@testing-library/svelte'
import TokenizerComparison from './TokenizerComparison.svelte'

const IDS = ['o200k', 'gemma4', 'qwen35', 'deepseek4', 'gpt2', 'cl100k', 'llama3'] as const
const TODAY = ['o200k', 'gemma4', 'qwen35', 'deepseek4'] as const
const LABELS = ['GPT-4o/GPT-5', 'Gemma 4', 'Qwen 3.5+', 'DeepSeek V4', 'GPT-2', 'GPT-4', 'Llama 3']
const PRESETS = ['Three languages', 'Python code', 'IDs and Base64', 'Emoji sequences', 'Strawberry', 'JSON']

afterEach(() => window.history.replaceState({}, '', '/'))

describe('TokenizerComparison (§4)', () => {
  // The §4 lede (App.svelte) says that on the default text "today's four are
  // within two tokens of each other, and GPT-2, the oldest, needs more than
  // twice as many" (22 to 24 against 52), and that today's four part ways on
  // emoji sequences and IDs full of digits.
  it('backs the figures the §4 lede quotes', async () => {
    const { getByTestId } = render(TokenizerComparison)
    const count = (id: string) => Number(getByTestId(`count-${id}`).textContent)
    await waitFor(() => {
      for (const id of IDS) expect(count(id)).toBeGreaterThan(0)
    }, { timeout: 25000 })
    const today = TODAY.map(count)
    expect(Math.max(...today) - Math.min(...today)).toBeLessThanOrEqual(2)
    for (const n of today) expect(count('gpt2')).toBeGreaterThan(2 * n)

    // Emoji sequences and IDs full of digits spread today's four apart.
    for (const [preset, atLeast] of [['Emoji sequences', 1.5], ['IDs and Base64', 1.4]] as const) {
      await fireEvent.click(getByTestId(`preset-${preset}`))
      await waitFor(() => {
        const t = TODAY.map(count)
        expect(Math.max(...t) / Math.min(...t)).toBeGreaterThanOrEqual(atLeast)
      }, { timeout: 25000 })
    }
}, 30000)

  it('renders a column for each of the seven tokenizers', () => {
    const { getByTestId } = render(TokenizerComparison)
    for (const id of IDS) expect(getByTestId(`col-${id}`)).toBeInTheDocument()
  })

  it('shows a positive token count for every tokenizer', async () => {
    const { getByTestId } = render(TokenizerComparison)
    await waitFor(() => {
      for (const id of IDS) {
        expect(Number(getByTestId(`count-${id}`).textContent)).toBeGreaterThan(0)
      }
    })
  })

  it('uses a mixed default that strongly separates the seven counts', async () => {
    const { getByTestId } = render(TokenizerComparison)
    await waitFor(() => {
      expect(getByTestId('count-gpt2')).toHaveTextContent('52')
      expect(getByTestId('count-cl100k')).toHaveTextContent('29')
      expect(getByTestId('count-o200k')).toHaveTextContent('23')
      expect(getByTestId('count-llama3')).toHaveTextContent('27')
      expect(getByTestId('count-gemma4')).toHaveTextContent('22')
      expect(getByTestId('count-qwen35')).toHaveTextContent('22')
      expect(getByTestId('count-deepseek4')).toHaveTextContent('24')
    })
    expect(getByTestId('preset-Three languages')).toHaveAttribute('aria-pressed', 'true')
  })

  it('draws a bar per tokenizer, sized against the largest count', async () => {
    const { getByTestId } = render(TokenizerComparison)
    await waitFor(() => expect(getByTestId('compare-bars')).toBeInTheDocument())
    expect(getByTestId('bar-gpt2').style.width).toBe('100%')
    expect(parseFloat(getByTestId('bar-o200k').style.width)).toBeCloseTo((23 / 52) * 100, 3)
    expect(getByTestId('compare-bars').querySelector('[role="img"]')?.getAttribute('aria-label')).toMatch(
      /GPT-4o\/GPT-5 23 tokens, Gemma 4 22 tokens, Qwen 3\.5\+ 22 tokens, DeepSeek V4 24 tokens, GPT-2 52 tokens, GPT-4 29 tokens, Llama 3 27 tokens/,
    )
  })

  // Pass 12 editor feedback: each count is printed once, in its column's
  // header. The bars show proportions and the summary, as their caption,
  // says what to notice (the ratio) without repeating the numbers.
  it('prints each count once and captions the bars with the summary', async () => {
    const { getByTestId } = render(TokenizerComparison)
    await waitFor(() => expect(getByTestId('compare-summary')).toBeInTheDocument())
    expect(getByTestId('compare-summary').tagName).toBe('FIGCAPTION')
    expect(getByTestId('compare-bars').contains(getByTestId('compare-summary'))).toBe(true)
    expect(getByTestId('compare-summary').textContent).not.toMatch(/52|23/)
    const visible = getByTestId('compare-bars').querySelector('[role="img"]')!.textContent ?? ''
    expect(visible.replace(/\s+/g, ' ').trim()).toBe(LABELS.join(' '))
  })

  it('offers six presets and updates the input and pressed state', async () => {
    const { getByTestId } = render(TokenizerComparison)
    for (const name of PRESETS) expect(getByTestId(`preset-${name}`)).toBeInTheDocument()
    await fireEvent.click(getByTestId('preset-Python code'))
    expect(getByTestId('compare-input')).toHaveValue('def normalize(name):\n    if name == "":\n        return None\n    return name.strip().lower()')
    expect(getByTestId('preset-Python code')).toHaveAttribute('aria-pressed', 'true')
    await waitFor(() => expect(getByTestId('count-gpt2')).toHaveTextContent('36'))
  })

  it('states the spread in one computed sentence under the columns', async () => {
    const { getByTestId } = render(TokenizerComparison)
    await waitFor(() =>
      expect(getByTestId('compare-summary')).toHaveTextContent(
        'GPT-2 needs 2.4 times as many tokens as Gemma 4 and Qwen 3.5+ for this text.',
      ),
    )
    await fireEvent.click(getByTestId('preset-Python code'))
    await waitFor(() =>
      expect(getByTestId('compare-summary')).toHaveTextContent(
        'GPT-2 needs 1.8 times as many tokens as GPT-4o/GPT-5, GPT-4 and Llama 3 for this text.',
      ),
    )
    // Re-grade 5 P3-17: the preset now matches §1's question, curly
    // apostrophe included, which GPT-2 alone splits into byte fragments.
    await fireEvent.click(getByTestId('preset-Strawberry'))
    await waitFor(() =>
      expect(getByTestId('compare-summary')).toHaveTextContent(
        'GPT-2 needs 1.2 times as many tokens as GPT-4o/GPT-5, Qwen 3.5+, GPT-4 and Llama 3 for this text.',
      ),
    )
    await fireEvent.input(getByTestId('compare-input'), { target: { value: 'hello world' } })
    await waitFor(() =>
      expect(getByTestId('compare-summary')).toHaveTextContent('All seven tokenizers need the same number of tokens for this text.'),
    )
  })

  // Re-grade 4 P3-5: an empty box printed "All four tokenizers need 0 tokens".
  it('prints no summary for empty text', async () => {
    const { getByTestId, queryByTestId } = render(TokenizerComparison)
    await waitFor(() => expect(getByTestId('compare-summary')).toBeInTheDocument())
    await fireEvent.input(getByTestId('compare-input'), { target: { value: '' } })
    await waitFor(() => expect(getByTestId('count-gpt2').textContent).toBe('0'))
    expect(queryByTestId('compare-summary')).toBeNull()
  })

  it('lets a text query parameter override the default preset', () => {
    window.history.replaceState({}, '', '/?text=custom%20sample')
    const { getByTestId } = render(TokenizerComparison)
    expect(getByTestId('compare-input')).toHaveValue('custom sample')
    expect(getByTestId('preset-Three languages')).toHaveAttribute('aria-pressed', 'false')
  })

  it('re-tokenizes every column when the input changes', async () => {
    const { getByTestId, findByTestId } = render(TokenizerComparison)
    await findByTestId('count-cl100k')
    const before = getByTestId('count-cl100k').textContent
    await fireEvent.input(getByTestId('compare-input'), { target: { value: 'hi' } })
    await waitFor(() =>
      expect(getByTestId('count-cl100k').textContent).not.toBe(before),
    )
  })

  // a11y P2-2: each chip row is named after its tokenizer and count, so the
  // four rows are no longer four anonymous "Tokens" lists.
  it('names each chip row with its tokenizer and token count', async () => {
    const { getByTestId, getByRole } = render(TokenizerComparison)
    await fireEvent.input(getByTestId('compare-input'), { target: { value: 'hi' } })
    await waitFor(() => {
      for (const label of LABELS) {
        expect(getByRole('listbox', { name: `${label}: 1 token` })).toBeInTheDocument()
      }
    })
  })

  // Re-grade 6 P3-1: a one-token input was announced as "… Llama 3 1 tokens".
  it('announces a count of one in the singular', async () => {
    const { getByTestId, getByRole } = render(TokenizerComparison)
    await waitFor(() => expect(Number(getByTestId('count-llama3').textContent)).toBeGreaterThan(0))
    await fireEvent.input(getByTestId('compare-input'), { target: { value: 'hi' } })
    await waitFor(
      () => expect(getByRole('status').textContent).toBe(LABELS.map((l) => `${l} 1 token`).join(', ')),
      { timeout: 4000 },
    )
  })

  // a11y P2-4: the four counts are announced after typing stops.
  it('announces the four counts after an edit', async () => {
    const { getByTestId, getByRole } = render(TokenizerComparison)
    await waitFor(() => expect(Number(getByTestId('count-llama3').textContent)).toBeGreaterThan(0))
    await fireEvent.input(getByTestId('compare-input'), { target: { value: 'hi there' } })
    await waitFor(
      () => expect(getByRole('status').textContent).toBe(LABELS.map((l) => `${l} 2 tokens`).join(', ')),
      { timeout: 4000 },
    )
  })

  // Pass 11 code review P2-3: four rows share one inspector, so they share
  // one pin. A hover elsewhere falls back to the pin, a new pin replaces the
  // old one, and unpinning leaves nothing drawn as selected.
  it('keeps one pin across the four columns', async () => {
    const { getByTestId, queryByTestId, container } = render(TokenizerComparison)
    const chips = (id: string) =>
      getByTestId(`col-${id}`).querySelectorAll<HTMLElement>('[role="option"]')
    await waitFor(() => {
      expect(chips('gpt2').length).toBeGreaterThan(1)
      expect(chips('cl100k').length).toBeGreaterThan(1)
    })
    const selected = () => [...container.querySelectorAll('[role="option"][aria-selected="true"]')]
    const shown = () => queryByTestId('token-tooltip')?.textContent ?? null

    // 1. Pin chip A in the GPT-2 column.
    const a = chips('gpt2')[0]
    await fireEvent.click(a)
    expect(selected()).toEqual([a])
    const pinnedReadout = shown()
    expect(pinnedReadout).toContain(a.dataset.tokenId!)

    // 2. Hover a chip in the GPT-4 column, then move off: the readout
    //    returns to A, which is still the one pin.
    const other = chips('cl100k')[1]
    await fireEvent.mouseEnter(other)
    expect(shown()).toContain(other.dataset.tokenId!)
    await fireEvent.mouseLeave(other)
    expect(shown()).toBe(pinnedReadout)
    expect(selected()).toEqual([a])

    // 3. Pin chip B in the GPT-4 column: B replaces A.
    const b = chips('cl100k')[0]
    await fireEvent.click(b)
    expect(selected()).toEqual([b])
    expect(shown()).toContain(b.dataset.tokenId!)

    // 4. Unpin B: nothing is pinned or shown.
    await fireEvent.click(b)
    expect(selected()).toEqual([])
    expect(shown()).toBeNull()
  })
})
