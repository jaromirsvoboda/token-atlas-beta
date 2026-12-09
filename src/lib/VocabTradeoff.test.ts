import { describe, it, expect } from 'vitest'
import { render, fireEvent, waitFor } from '@testing-library/svelte'
import VocabTradeoff from './VocabTradeoff.svelte'

const fert = (row: Element) => Number(row.getAttribute('data-fertility'))

describe('VocabTradeoff', () => {
  it('lists the four real tokenizers with vocab + fertility', async () => {
    const { findByTestId } = render(VocabTradeoff)
    for (const e of ['gpt2', 'cl100k', 'llama3', 'o200k']) {
      const row = await findByTestId(`vrow-${e}`)
      await waitFor(() => expect(fert(row)).toBeGreaterThan(0))
    }
  })

  it('fertility falls as vocabulary grows (gpt2 worse than o200k) on the default sample', async () => {
    const { findByTestId, getByTestId } = render(VocabTradeoff)
    await findByTestId('vrow-o200k')
    await waitFor(() =>
      expect(fert(getByTestId('vrow-gpt2'))).toBeGreaterThan(fert(getByTestId('vrow-o200k'))),
    )
  })

  it('puts each vocabulary into a real model: parameters and share of the model', async () => {
    const { getByTestId, findByTestId } = render(VocabTradeoff)
    // Default Llama 3 8B: its own vocabulary as shipped, 2 × 128,256 × 4,096.
    expect((await findByTestId('params-llama3')).textContent).toBe('1.05 B')
    expect(getByTestId('share-llama3').textContent).toBe('13%')
    expect(getByTestId('vrow-llama3').textContent).toMatch(/shipped with/)
    // GPT-2 small ties its matrices: r50k is 50,257 × 768 of 124,439,808.
    await fireEvent.click(getByTestId('arch-gpt2-small'))
    await waitFor(() => expect(getByTestId('share-gpt2').textContent).toBe('31%'))
    expect(getByTestId('params-gpt2').textContent).toBe('39 M')
    expect(getByTestId('vrow-gpt2').textContent).toMatch(/shipped with/)
    // The same vocabulary is a small share of a very large model.
    await fireEvent.click(getByTestId('arch-llama31-405b'))
    await waitFor(() => expect(getByTestId('share-llama3').textContent).toBe('1.0%'))
  })

  it('states the trade-off for the current sample in one computed line', async () => {
    const { findByTestId } = render(VocabTradeoff)
    const line = await findByTestId('vocab-payoff')
    expect(line).toHaveTextContent(
      'On the Korean sample, GPT-4o (o200k) needs 2.40 tokens per word and GPT-2 (r50k) needs 8.80. In GPT-2 small, o200k’s vocabulary would be 64% of the model; in Llama 3.1 405B, just 1.6%. A big vocabulary is expensive only in a small model.',
    )
  })

  it('cites the vocabulary scaling law and the glitch-token link', () => {
    const { getByTestId } = render(VocabTradeoff)
    const note = getByTestId('vocab-note').textContent ?? ''
    expect(note).toMatch(/arXiv|scaling/i)
    expect(note).toMatch(/glitch|undertrained|rare/i)
  })

  it('offers the four models as a named group of pressed-state buttons', async () => {
    const { getByRole } = render(VocabTradeoff)
    const group = getByRole('group', { name: 'Model' })
    const buttons = [...group.querySelectorAll('button')]
    expect(buttons.map((b) => b.textContent)).toEqual(['GPT-2 small', 'Llama 3 8B', 'Llama 3 70B', 'Llama 3.1 405B'])
    expect(buttons[1]).toHaveAttribute('aria-pressed', 'true')
    await fireEvent.click(buttons[3])
    await waitFor(() => expect(buttons[3]).toHaveAttribute('aria-pressed', 'true'))
    expect(buttons[1]).toHaveAttribute('aria-pressed', 'false')
  })

  // a11y P2-7 / P3-2 / P3-10: the table scrolls in its own focusable region
  // instead of widening the page at 320 px, has a caption, and the sample
  // buttons are a named group.
  it('wraps the table in a named, focusable scroll region with a caption', () => {
    const { getByRole } = render(VocabTradeoff)
    const region = getByRole('region', { name: 'Vocabulary size trade-off' })
    expect(region).toHaveAttribute('tabindex', '0')
    const table = region.querySelector('table')!
    expect(table.querySelector('caption')?.textContent).toMatch(/vocabulary/i)
    expect(getByRole('group', { name: 'Sample text' }).querySelectorAll('button')).toHaveLength(4)
  })
})
