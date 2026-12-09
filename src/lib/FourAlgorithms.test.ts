import { describe, it, expect } from 'vitest'
import { render, fireEvent, waitFor } from '@testing-library/svelte'
import FourAlgorithms from './FourAlgorithms.svelte'

describe('FourAlgorithms', () => {
  it('renders BPE, WordPiece and Unigram segmentations', () => {
    const { getByTestId } = render(FourAlgorithms)
    for (const a of ['bpe', 'wordpiece', 'unigram']) {
      expect(getByTestId(`algo-${a}`).querySelectorAll('.piece').length).toBeGreaterThan(0)
    }
  })

  it('the three algorithms differ on the default word', () => {
    const { getByTestId } = render(FourAlgorithms)
    const txt = (a: string) => getByTestId(`algo-${a}`).textContent
    // tokenization: BPE to|ken|i|z|ation, WP adds ##, Unigram to|ke|n|i|z|ation
    expect(new Set([txt('bpe'), txt('wordpiece'), txt('unigram')]).size).toBeGreaterThan(1)
  })

  // Pass 12 review P2-e / P1: the prose names a word they agree on and one
  // where no two agree, and says WordPiece drops the space (C-143, C-145).
  it('backs the prose’s agreement claims with the widget’s own output', async () => {
    const { getByTestId, container } = render(FourAlgorithms)
    const prose = (container.textContent ?? '').replace(/\s+/g, ' ')
    expect(prose).toMatch(/all three agree on lowering/)
    expect(prose).toMatch(/no two agree on unbelievable/)
    expect(prose).toMatch(/WordPiece drops it/)
    const cuts = (a: string) =>
      [...getByTestId(`algo-${a}`).querySelectorAll('.piece')].map((p) => p.textContent!.replace(/^##/, ''))
    await fireEvent.click(getByTestId('word-lowering'))
    await waitFor(() => expect(cuts('bpe')).toEqual(cuts('unigram')))
    expect(cuts('wordpiece')).toEqual(cuts('bpe'))
    await fireEvent.click(getByTestId('word-unbelievable'))
    await waitFor(() => expect(cuts('bpe')).not.toEqual(cuts('unigram')))
    expect(cuts('wordpiece')).not.toEqual(cuts('bpe'))
    expect(cuts('wordpiece')).not.toEqual(cuts('unigram'))
  })

  it('changing the word re-segments', async () => {
    const { getByTestId } = render(FourAlgorithms)
    const before = getByTestId('algo-unigram').textContent
    await fireEvent.click(getByTestId('word-lowering'))
    await waitFor(() =>
      expect(getByTestId('algo-unigram').textContent).not.toBe(before),
    )
  })

  it('names each algorithm’s decision rule in plain words', () => {
    const { container } = render(FourAlgorithms)
    const text = container.textContent ?? ''
    expect(text).toMatch(/merge/i)
    expect(text).toMatch(/longest/i)
    expect(text).toMatch(/probable/i)
    // Pass 12 (Lane A): unexplained jargon (Viterbi) no longer ships.
    expect(text).not.toMatch(/Viterbi/i)
  })

  it('shows the boundary-marker decoder ring (␣, Ġ, ▁, ##)', () => {
    const { getByTestId } = render(FourAlgorithms)
    const ring = getByTestId('decoder-ring').textContent ?? ''
    for (const mark of ['␣', 'Ġ', '▁', '##']) expect(ring).toContain(mark)
  })

  // a11y P2-7 / P3-10: the decoder ring has a caption, the marker heads each
  // row, and the table scrolls in its own focusable region at 320 px.
  it('gives the decoder ring a caption, row headers and a scroll region', () => {
    const { getByTestId, getByRole } = render(FourAlgorithms)
    const ring = getByTestId('decoder-ring')
    expect(ring.querySelector('caption')?.textContent).toMatch(/word boundary/)
    const heads = [...ring.querySelectorAll('tbody th[scope="row"]')].map((th) => th.textContent)
    expect(heads).toEqual(expect.arrayContaining(['␣', 'Ġ', '▁', '##']))
    const region = getByRole('region', { name: 'Word-boundary markers' })
    expect(region).toContainElement(ring)
    expect(region).toHaveAttribute('tabindex', '0')
  })
})
