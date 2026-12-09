import { describe, it, expect } from 'vitest'
import { render, fireEvent, waitFor } from '@testing-library/svelte'
import ByteVsSubword from './ByteVsSubword.svelte'

const n = (el: HTMLElement) => Number(el.textContent)

describe('ByteVsSubword', () => {
  it('shows characters, tokens and UTF-8 bytes', async () => {
    const { getByTestId, findByTestId } = render(ByteVsSubword)
    await findByTestId('bvs-tokens')
    await waitFor(() => {
      expect(n(getByTestId('bvs-chars'))).toBeGreaterThan(0)
      expect(n(getByTestId('bvs-tokens'))).toBeGreaterThan(0)
      expect(n(getByTestId('bvs-bytes'))).toBeGreaterThan(0)
    })
  })

  it('a byte model processes more units than a subword model (multiplier > 1)', async () => {
    const { getByTestId, findByTestId } = render(ByteVsSubword)
    await findByTestId('bvs-tokens')
    await waitFor(() => {
      expect(n(getByTestId('bvs-bytes'))).toBeGreaterThan(n(getByTestId('bvs-tokens')))
      expect(getByTestId('bvs-multiplier').textContent).toMatch(/ times$/)
    })
  })

  it('explains why tokenization persists, citing byte-level models', () => {
    const { getByTestId } = render(ByteVsSubword)
    expect(getByTestId('bvs-note').textContent ?? '').toMatch(/BLT|ByT5|byte/i)
  })

  it('gives the reasons once, without the "narrows the gap, but" ending', () => {
    // Pass-11 decision 2: "narrows the gap, but …" is §7's ending only, and
    // "every model priced in §8 bills by the token" is stated once, in the §9 lede.
    const { getByTestId } = render(ByteVsSubword)
    const note = (getByTestId('bvs-note').textContent ?? '').replace(/\s+/g, ' ').trim()
    expect(note).not.toMatch(/narrows the gap/)
    expect(note).not.toMatch(/bills? by the token/)
    expect(note).toMatch(/re-pricing whatever is now counted in tokens: bills, context windows, prompt caches\.$/)
    // Final editor: the multiplier line above already says what bytes cost;
    // the note does not repeat it.
    expect(note).not.toMatch(/positions/)
  })

  // Re-grade 5 P2-4: an empty box left "This text has … as many" for good.
  it('asks for text instead of a multiplier when the box is empty', async () => {
    const { getByTestId, queryByTestId, container } = render(ByteVsSubword)
    await fireEvent.input(getByTestId('bvs-input'), { target: { value: '' } })
    const mult = container.querySelector('.mult')!.textContent!.replace(/\s+/g, ' ').trim()
    expect(mult).toBe('Type some text to compare its bytes with its tokens.')
    expect(queryByTestId('bvs-multiplier')).toBeNull()
  })

  it('labels a count of one in the singular', async () => {
    const { getByTestId, container } = render(ByteVsSubword)
    await fireEvent.input(getByTestId('bvs-input'), { target: { value: 'a' } })
    await waitFor(() => expect(getByTestId('bvs-tokens').textContent).toBe('1'))
    const labels = [...container.querySelectorAll('.lane .lbl')].map((l) => l.textContent)
    expect(labels).toEqual(['character', 'token (o200k)', 'UTF-8 byte'])
  })

  // Pass 12, item 8: the three counts are bars drawn to one scale, and the
  // byte-architecture names live in the timeline only.
  it('draws the three counts as bars on one scale', async () => {
    const { getByTestId, container } = render(ByteVsSubword)
    await waitFor(() => expect(n(getByTestId('bvs-tokens'))).toBeGreaterThan(0))
    const figure = container.querySelector('figure')!
    expect(figure.querySelector('figcaption')!.textContent!.replace(/\s+/g, ' ')).toMatch(/^A byte-level model reads the bottom bar, which is never shorter than the other two\.$/)
    const counts = ['chars', 'tokens', 'bytes'].map((k) => n(getByTestId(`bvs-${k}`)))
    const max = Math.max(...counts)
    const widths = [...figure.querySelectorAll<HTMLElement>('.bar')].map((b) => parseFloat(b.style.width))
    expect(widths).toHaveLength(3)
    widths.forEach((w, i) => expect(w).toBeCloseTo((counts[i] / max) * 100, 5))
    expect(widths[2]).toBe(100) // bytes are the longest for this text
  })

  // Review P3: five-digit counts are grouped and fit their column.
  it('groups the digits of large counts', async () => {
    const { getByTestId } = render(ByteVsSubword)
    await fireEvent.input(getByTestId('bvs-input'), { target: { value: 'é'.repeat(12000) } })
    expect(getByTestId('bvs-chars').textContent).toBe('12,000')
    expect(getByTestId('bvs-bytes').textContent).toBe('24,000')
  })

  it('says which byte-level architectures are only a few years old', () => {
    const { getByTestId } = render(ByteVsSubword)
    expect(getByTestId('bvs-note').textContent!.replace(/\s+/g, ' ')).toContain(
      'The patch-based byte models on the timeline above shrink this cost by reading bytes in groups.',
    )
  })

  it('leaves MEGABYTE, BLT and H-Net to the timeline', () => {
    const { container } = render(ByteVsSubword)
    expect(container.textContent).not.toMatch(/MEGABYTE|\bBLT\b|H-Net/)
  })

  it('writes the multiplier as "times" inside its sentence', async () => {
    const { getByTestId } = render(ByteVsSubword)
    await waitFor(() => expect(getByTestId('bvs-multiplier').textContent).toMatch(/^\d+\.\d times$/))
  })

  it('recomputes when the text changes', async () => {
    const { getByTestId, findByTestId } = render(ByteVsSubword)
    await findByTestId('bvs-tokens')
    const before = getByTestId('bvs-bytes').textContent
    await fireEvent.input(getByTestId('bvs-input'), { target: { value: 'hi' } })
    await waitFor(() => expect(getByTestId('bvs-bytes').textContent).not.toBe(before))
  })

  // a11y P2-4: the three counts are announced after typing stops.
  it('announces the counts after an edit', async () => {
    const { getByTestId, getByRole, findByTestId } = render(ByteVsSubword)
    await findByTestId('bvs-tokens')
    await waitFor(() => expect(n(getByTestId('bvs-tokens'))).toBeGreaterThan(0))
    await fireEvent.input(getByTestId('bvs-input'), { target: { value: 'hello' } })
    await waitFor(
      () => expect(getByRole('status').textContent).toBe('5 characters, 1 token, 5 bytes: 5.0 bytes per token'),
      { timeout: 4000 },
    )
  })
})
