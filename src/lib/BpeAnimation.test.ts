import { describe, it, expect } from 'vitest'
import { render, fireEvent, waitFor } from '@testing-library/svelte'
import BpeAnimation from './BpeAnimation.svelte'
import bpe from './data/bpe-merges.json'

const charCount = [...bpe.corpus].length

describe('BpeAnimation (§3)', () => {
  it('starts at step 0 with the raw character sequence', () => {
    const { getByTestId } = render(BpeAnimation)
    expect(Number(getByTestId('bpe-tokencount').textContent)).toBe(charCount)
    expect(Number(getByTestId('bpe-vocabsize').textContent)).toBe(
      bpe.initialVocab.length,
    )
  })

  it('breaks the rendered corpus into lines at newline tokens', () => {
    const { container } = render(BpeAnimation)
    const newlines = [...bpe.corpus].filter((c) => c === '\n').length
    expect(newlines).toBeGreaterThan(0)
    expect(container.querySelectorAll('.tokens br').length).toBe(newlines)
  })

  it('scrubber spans all merges', () => {
    const { getByTestId } = render(BpeAnimation)
    expect(getByTestId('bpe-scrubber').getAttribute('max')).toBe(
      String(bpe.steps.length),
    )
  })

  it('scrubbing to step k shows that merge and the recorded token count', async () => {
    const { getByTestId } = render(BpeAnimation)
    const k = 3
    await fireEvent.input(getByTestId('bpe-scrubber'), { target: { value: String(k) } })
    await waitFor(() => {
      expect(Number(getByTestId('bpe-tokencount').textContent)).toBe(
        bpe.steps[k - 1].tokensRemaining,
      )
    })
    expect(getByTestId('bpe-merge')).toHaveTextContent(bpe.steps[k - 1].merged.trim() || '␣')
    expect(Number(getByTestId('bpe-vocabsize').textContent)).toBe(
      bpe.initialVocab.length + k,
    )
  })

  // Pass 11 (editor-in-chief P2-7, fresh-reader P1-5): the widget states its
  // payoff in prose. Pass 12 moved the step-by-step numbers into the figure;
  // the one remaining sentence must still state figures the widget itself
  // shows at step 0 and at the last step, not ones typed by hand.
  it('payoff sentence states the start and end figures the widget shows', async () => {
    const { getByTestId } = render(BpeAnimation)
    const payoff = () => getByTestId('bpe-payoff').textContent ?? ''
    const numbers = () => (payoff().match(/\d+/g) ?? []).map(Number)
    const startTokens = Number(getByTestId('bpe-tokencount').textContent)
    expect(numbers()).toContain(startTokens)
    expect(numbers()).toContain(bpe.steps.length)
    await fireEvent.input(getByTestId('bpe-scrubber'), {
      target: { value: String(bpe.steps.length) },
    })
    await waitFor(() =>
      expect(Number(getByTestId('bpe-tokencount').textContent)).toBe(
        bpe.steps[bpe.steps.length - 1].tokensRemaining,
      ),
    )
    const endTokens = Number(getByTestId('bpe-tokencount').textContent)
    expect(numbers()).toContain(endTokens)
    // "N% shorter": the saving, not the remaining share.
    expect(numbers()).toContain(Math.round(100 - (100 * endTokens) / startTokens))
  })

  // Pass 12 editor feedback: the per-merge savings live in the chart's
  // caption (BpeChart.test.ts); the payoff says them once, there, not twice.
  it('payoff leaves the per-merge savings to the chart caption', () => {
    const { getByTestId } = render(BpeAnimation)
    const text = (getByTestId('bpe-payoff').textContent ?? '').replace(/\s+/g, ' ')
    expect(text).not.toMatch(/for the first|each for the last/)
    expect(getByTestId('bpe-chart').querySelector('figcaption')).toHaveTextContent('the first saves')
  })

  // Pass 12 review P3: the toy note says what training across the whole
  // text does. Merge 1 really is "e" + space; the real tokenizers' " the"
  // is checked against cl100k/o200k in the claims ledger.
  it('toy note names the toy’s first merge', () => {
    const { getByTestId } = render(BpeAnimation)
    expect(bpe.steps[0].merged).toBe('e ')
    expect(getByTestId('bpe-toy-note')).toHaveTextContent('first merge glues a space to the end of a word (e␣)')
  })

  // Pass 12 (Lane A): the figure next to the slider marks the current step.
  it('moves the figure’s marker with the slider', async () => {
    const { getByTestId } = render(BpeAnimation)
    const markerX = () =>
      getByTestId('bpe-chart-marker').querySelector('line')!.getAttribute('x1')
    const x0 = markerX()
    await fireEvent.input(getByTestId('bpe-scrubber'), {
      target: { value: String(bpe.steps.length) },
    })
    await waitFor(() => expect(markerX()).not.toBe(x0))
  })

  it('play/pause button toggles its label', async () => {
    const { getByTestId } = render(BpeAnimation)
    const btn = getByTestId('bpe-playpause')
    expect(btn).toHaveTextContent(/play/i)
    await fireEvent.click(btn)
    expect(btn).toHaveTextContent(/pause/i)
  })

  it('pressing play at the end replays from step 0', async () => {
    const { getByTestId } = render(BpeAnimation)
    await fireEvent.input(getByTestId('bpe-scrubber'), {
      target: { value: String(bpe.steps.length) },
    })
    expect(getByTestId('bpe-step')).toHaveTextContent(`${bpe.steps.length} /`)
    await fireEvent.click(getByTestId('bpe-playpause'))
    expect(getByTestId('bpe-step')).toHaveTextContent('0 /')
  })

  // a11y P2-9: the slider speaks the merge, with spaces in words.
  it('gives the slider a value text that names the merge and spells out spaces', async () => {
    const { getByRole } = render(BpeAnimation)
    const slider = getByRole('slider', { name: 'Merge step' })
    expect(slider).toHaveAttribute('aria-valuetext', `Step 0 of ${bpe.steps.length}, no merges yet`)
    await fireEvent.input(slider, { target: { value: '1' } })
    // Merge 1 of the toy is "e" + " " (a space).
    await waitFor(() =>
      expect(slider).toHaveAttribute('aria-valuetext', `Merge 1 of ${bpe.steps.length}: e plus space becomes e space`),
    )
    await fireEvent.input(slider, { target: { value: '6' } })
    await waitFor(() =>
      expect(slider).toHaveAttribute('aria-valuetext', `Merge 6 of ${bpe.steps.length}: e space plus t becomes e space t`),
    )
  })

  // a11y P2-4: the counts are announced while paused, not during playback.
  it('announces vocabulary size and token count after scrubbing', async () => {
    const { getByRole } = render(BpeAnimation)
    await fireEvent.input(getByRole('slider'), { target: { value: '3' } })
    await waitFor(
      () => expect(getByRole('status').textContent).toBe(
        `${bpe.initialVocab.length + 3} pieces in the vocabulary, ${bpe.steps[2].tokensRemaining} tokens in the sonnet`,
      ),
      { timeout: 4000 },
    )
  })
})
