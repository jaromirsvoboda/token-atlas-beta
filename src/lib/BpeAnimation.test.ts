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
    expect(container.querySelectorAll('[data-testid="bpe-sonnet"] br').length).toBe(newlines)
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

  // Pass 13 (F30): the toy cuts before spaces like the real tokenizers, so no
  // learned piece reaches across a word, and the note says so.
  it('no merge crosses a word boundary, and the note says so', () => {
    for (const m of bpe.steps) expect(m.merged).not.toMatch(/.[ \n]|\n./)
    const { getByTestId } = render(BpeAnimation)
    const note = (getByTestId('bpe-toy-note').textContent ?? '').replace(/\s+/g, ' ')
    expect(note).toContain('no merge crosses from one word into the next')
    expect(note).not.toContain('e␣')
    // cl100k and o200k do merge punctuation with a newline, so the line-break
    // cut is stated as the toy's own, not as what real tokenizers do.
    expect(note).not.toMatch(/Like the real tokenizers[^.]*line break/)
  })

  // Pass 13 review: the box shares a screen with the slider and the sonnet, so
  // it holds no prose.
  it('keeps the try box to its controls, with the explanation below the sonnet', () => {
    const { getByTestId } = render(BpeAnimation)
    expect(getByTestId('bpe-try').textContent).not.toMatch(/replays/)
    const explain = getByTestId('bpe-try-explain')
    expect(explain.textContent).toMatch(/replays/)
    expect(
      getByTestId('bpe-sonnet').compareDocumentPosition(explain) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
  })

  it('marks characters the toy has no piece for, and says so only then', async () => {
    const { getByTestId, queryByTestId } = render(BpeAnimation)
    const unseen = () =>
      [...getByTestId('bpe-try-output').querySelectorAll('.tok--unseen')].map((c) => c.textContent)
    expect(unseen()).toEqual([])
    expect(queryByTestId('bpe-try-unseen')).toBeNull()
    await fireEvent.input(getByTestId('bpe-try-input'), { target: { value: 'ZEBRA Z' } })
    await waitFor(() => expect(unseen()).toEqual(['Z', 'E', 'Z']))
    expect(getByTestId('bpe-try-unseen').textContent?.replace(/\s+/g, ' ')).toContain(
      'never seen “Z” or “E”,',
    )
  })

  // Pass 13 review: a ⏎ chip must not wrap onto a row of its own.
  it('binds each newline chip to the chip before it', () => {
    const { getByTestId } = render(BpeAnimation)
    const marks = [...getByTestId('bpe-sonnet').querySelectorAll('.tok')].filter(
      (c) => c.textContent === '⏎',
    )
    expect(marks.length).toBeGreaterThan(0)
    for (const m of marks) {
      expect(m.parentElement!.classList.contains('keep')).toBe(true)
      expect(m.previousElementSibling?.classList.contains('tok')).toBe(true)
    }
  })

  // Pass 13 regrade (R56): a row may break before a word, never inside one.
  it('keeps each word of the sonnet in one unbreakable group', async () => {
    const { getByTestId } = render(BpeAnimation)
    for (const step of [0, 27, 54]) {
      await fireEvent.input(getByTestId('bpe-scrubber'), { target: { value: String(step) } })
      const groups = [...getByTestId('bpe-sonnet').children].filter((c) => c.tagName === 'SPAN')
      groups.forEach((g, i) => {
        const prev = groups[i - 1]?.textContent ?? '⏎'
        expect(g.textContent!.startsWith('␣') || prev.endsWith('⏎'), `step ${step}: ${g.textContent}`).toBe(true)
        if (g.querySelectorAll('.tok').length > 1) expect(g.classList.contains('keep')).toBe(true)
      })
    }
  })

  // Pass 13 regrade (R55, R63, R7). The thumb geometry itself needs a browser.
  it('gives the slider its own row and words the prompt and the explanation plainly', () => {
    const { getByTestId } = render(BpeAnimation)
    const range = getByTestId('bpe-scrubber')
    expect(range.parentElement!.contains(getByTestId('bpe-playpause'))).toBe(false)
    expect(getByTestId('bpe-merge').textContent?.trim()).toBe(
      'Drag the slider or press Play to merge the most frequent pair.',
    )
    expect(getByTestId('bpe-try-explain').textContent?.replace(/\s+/g, ' ')).toContain(
      'The sonnet says “summer’s” twice, often enough for the toy to build ␣summer, so summer in the box ends up as a single token. Strawberry, which the sonnet never uses, is still in ten pieces.',
    )
  })

  // Pass 13 regrade (R56): the try box breaks between words too, but input too
  // long for a row stays free to wrap.
  it('keeps short words of new text together and lets a long one wrap', async () => {
    const { getByTestId } = render(BpeAnimation)
    const kept = () =>
      [...getByTestId('bpe-try-output').querySelectorAll('.keep')].map((g) => g.textContent)
    expect(kept()).toEqual(['␣summer', '␣strawberry'])
    await fireEvent.input(getByTestId('bpe-try-input'), { target: { value: `a ${'x'.repeat(60)}` } })
    await waitFor(() => expect(kept()).toEqual([]))
    expect(getByTestId('bpe-try-output').querySelectorAll('.tok').length).toBe(62)
  })

  // Pass 13 (F29): the merges applied to text the toy did not train on.
  it('tokenizes new text with the merges learned so far', async () => {
    const { getByTestId } = render(BpeAnimation)
    const pieces = () =>
      [...getByTestId('bpe-try-output').querySelectorAll('.tok')].map((c) => c.textContent)
    const text = 'a summer strawberry'
    expect((getByTestId('bpe-try-input') as HTMLInputElement).value).toBe(text)
    expect(pieces()).toEqual([...text.replaceAll(' ', '␣')])
    await fireEvent.input(getByTestId('bpe-scrubber'), {
      target: { value: String(bpe.steps.length) },
    })
    // The lead-in's claim: ␣summer is one token, strawberry is in ten.
    await waitFor(() =>
      expect(pieces()).toEqual(['a', '␣summer', '␣s', 't', 'r', 'a', 'w', 'b', 'e', 'r', 'r', 'y']),
    )
    expect(getByTestId('bpe-try-count')).toHaveTextContent(`12 tokens at step ${bpe.steps.length}`)
    await fireEvent.input(getByTestId('bpe-try-input'), { target: { value: 'thee' } })
    await waitFor(() => expect(pieces()).toEqual(['t', 'he', 'e']))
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
    // Merge 1 of the toy is "m" + "e"; merge 2 is a space + "t".
    await waitFor(() =>
      expect(slider).toHaveAttribute('aria-valuetext', `Merge 1 of ${bpe.steps.length}: m plus e becomes me`),
    )
    await fireEvent.input(slider, { target: { value: '2' } })
    await waitFor(() =>
      expect(slider).toHaveAttribute('aria-valuetext', `Merge 2 of ${bpe.steps.length}: space plus t becomes space t`),
    )
  })

  // a11y P2-4: the counts are announced while paused, not during playback.
  it('announces vocabulary size and token count after scrubbing', async () => {
    const { getByRole } = render(BpeAnimation)
    await fireEvent.input(getByRole('slider'), { target: { value: '3' } })
    await waitFor(
      () => expect(getByRole('status').textContent).toBe(
        `${bpe.initialVocab.length + 3} pieces in the vocabulary, ${bpe.steps[2].tokensRemaining} tokens in the sonnet, 16 in your text`,
      ),
      { timeout: 4000 },
    )
  })
})
