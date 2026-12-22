import { describe, it, expect } from 'vitest'
import { render, fireEvent, waitFor, within } from '@testing-library/svelte'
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

  // Pass 13: the whole block is a closed side expedition; one computed line
  // stays on the path and nothing else does.
  it('keeps one visible line and folds the rest into a closed expedition', () => {
    const { getByTestId, container } = render(VocabTradeoff)
    const line = getByTestId('vocab-payoff')
    expect((line.textContent ?? '').replace(/\s+/g, ' ').trim()).toBe(
      'A bigger vocabulary means fewer tokens but a bigger model, because the model stores a row of numbers for every token. Give GPT-2 small o200k’s vocabulary, and those rows would be 64% of all the numbers in the resulting model; in Llama 3.1 405B they would be only 1.6%, so a large model can afford them.',
    )
    const box = getByTestId('vocab-expedition') as HTMLDetailsElement
    expect(box.open).toBe(false)
    expect(box.contains(line)).toBe(false)
    for (const el of container.querySelectorAll('figure, table, button')) expect(box.contains(el)).toBe(true)
    // The table is one disclosure further down.
    expect(container.querySelector('table')!.closest('details')).not.toBe(box)
  })

  it('cites the scaling law, the undertrained tokens and the swap experiments, by name and link', () => {
    const { getByTestId, container } = render(VocabTradeoff)
    const note = getByTestId('vocab-note').textContent ?? ''
    expect(note).toMatch(/scaling law/)
    expect(note).toMatch(/undertrained/)
    const links = [...container.querySelectorAll('a[href^="https://arxiv.org/abs/"]')].map((a) => a.getAttribute('href')!.split('/').pop())
    expect(links).toEqual(['2407.13623', '2402.18376', '2610.21679'])
    const swaps = getByTestId('vocab-swaps').textContent ?? ''
    expect(swaps).toMatch(/does not predict which way/)
    expect(container.textContent).not.toMatch(/TokSuite|TokenMonster|159 models|arXiv:/)
  })

  it('prints share and parameter count on each bar', async () => {
    const { findByTestId, getByTestId } = render(VocabTradeoff)
    expect((await findByTestId('sharelabel-llama3')).textContent).toBe('13% · 1.05 B')
    await fireEvent.click(getByTestId('arch-gpt2-small'))
    await waitFor(() => expect(getByTestId('sharelabel-gpt2').textContent).toBe('31% · 39 M'))
  })

  it('puts each control inside the figure it drives', () => {
    const { getByRole, getByTestId } = render(VocabTradeoff)
    expect(getByTestId('share-fig').contains(getByRole('group', { name: 'Model', hidden: true }))).toBe(true)
    expect(getByTestId('fert-fig').contains(getByRole('group', { name: 'Sample text', hidden: true }))).toBe(true)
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

  it('draws a share-of-model bar for each tokenizer, sized by its share', async () => {
    const { findByTestId } = render(VocabTradeoff)
    // Default model is Llama 3 8B: o200k (200k vocab) is a bigger share than
    // gpt2 (50k vocab), so its bar is wider.
    const gpt2Bar = await findByTestId('sharebar-gpt2')
    const o200kBar = await findByTestId('sharebar-o200k')
    const w = (el: Element) => Number(el.getAttribute('width'))
    expect(w(o200kBar)).toBeGreaterThan(w(gpt2Bar))
    // The share figure is present and labelled.
    expect((await findByTestId('share-fig')).textContent).toMatch(/Share of Llama 3 8B/)
  })

  it('draws one fertility dot per tokenizer on a fixed 0–10 scale, without a connecting line', async () => {
    const { findByTestId, getByRole } = render(VocabTradeoff)
    const o200k = await findByTestId('fertdot-o200k')
    const fig = await findByTestId('fert-fig')
    for (const e of ['gpt2', 'cl100k', 'llama3', 'o200k']) {
      expect(fig.querySelector(`[data-testid="fertdot-${e}"]`)).not.toBeNull()
    }
    // Four different tokenizers, not one curve: no line joins the dots.
    expect(fig.querySelector('path')).toBeNull()
    // The ticks are the fixed scale, placed at their values (a 2026-12-10
    // draft drew the tick labels at the data values used as pixels).
    const ticks = [...fig.querySelectorAll('text.fig-tick')].map((t) => t.textContent)
    expect(ticks).toEqual(expect.arrayContaining(['0', '5', '10']))
    const cy = (el: Element) => Number(el.getAttribute('cy'))
    // Korean: r50k (8.80) sits far above o200k (2.40).
    const gpt2 = fig.querySelector('[data-testid="fertdot-gpt2"]')!
    expect(cy(o200k) - cy(gpt2)).toBeGreaterThan(50)
    // English sits at about one token per word on every tokenizer: a flat row.
    await fireEvent.click(within(getByRole('group', { name: 'Sample text' })).getByText('English'))
    await waitFor(() => expect(fig.textContent).toContain('English sample'))
    const en = await findByTestId('fertdot-gpt2')
    const enO = await findByTestId('fertdot-o200k')
    await waitFor(() => expect(Math.abs(cy(en) - cy(enO))).toBeLessThan(1))
  })

  it('re-draws the share bars when the model changes', async () => {
    const { getByTestId, findByTestId } = render(VocabTradeoff)
    await findByTestId('sharebar-gpt2')
    // In GPT-2 small (tied matrices, 768 wide) gpt2's own vocab is a large
    // share; in Llama 3.1 405B it is a sliver. The bar width must shrink.
    const before = Number((await findByTestId('sharebar-gpt2')).getAttribute('width'))
    await fireEvent.click(getByTestId('arch-llama31-405b'))
    const fig = await findByTestId('share-fig')
    const after = Number(fig.querySelector('[data-testid="sharebar-gpt2"]')!.getAttribute('width'))
    expect(after).toBeLessThan(before)
  })
})
