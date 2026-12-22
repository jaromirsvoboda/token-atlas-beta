import { describe, it, expect } from 'vitest'
import { render, fireEvent, waitFor } from '@testing-library/svelte'
import WhatIsAToken from './WhatIsAToken.svelte'
import { MODEL_PRICES } from './data/pricing'
import { liveOverlay } from './data/livePrices.svelte'
import { countTokens } from './tokenize'

const n = (el: HTMLElement) => Number(el.textContent)

describe('WhatIsAToken (§2)', () => {
  it('counts characters, UTF-8 bytes and tokens — bytes exceed chars on multibyte text', async () => {
    const { getByTestId, findByTestId } = render(WhatIsAToken)
    await findByTestId('tokens-count')
    await waitFor(() => {
      expect(n(getByTestId('chars-count'))).toBeGreaterThan(0)
      expect(n(getByTestId('bytes-count'))).toBeGreaterThan(n(getByTestId('chars-count')))
      expect(n(getByTestId('tokens-count'))).toBeGreaterThan(0)
    })
  })

  it('shows byte-fallback fragments for characters the tokenizer never learned', async () => {
    const { findByTestId } = render(WhatIsAToken)
    const split = await findByTestId('token-split')
    await waitFor(() =>
      expect(split.querySelectorAll('.token--bytes').length).toBeGreaterThan(0),
    )
  })

  it('explains the 256-byte floor', () => {
    const { getByTestId } = render(WhatIsAToken)
    expect(getByTestId('byte-floor').textContent).toMatch(/256/)
  })

  // Pass 13 regrade (R3, R1): the byte paragraphs are body prose, and the
  // emoji claim agrees with the §4 columns, where ␣🙏 is two tokens.
  it('sets the byte paragraphs as body prose and qualifies the emoji claim', async () => {
    const { getByTestId } = render(WhatIsAToken)
    for (const id of ['byte-floor', 'byte-fragments'])
      expect(getByTestId(id).classList.contains('muted'), id).toBe(false)
    const text = (getByTestId('byte-fragments').textContent ?? '').replace(/\s+/g, ' ')
    expect(text).toContain(
      'GPT-4o’s tokenizer gives a common emoji such as 🙏 a token of its own, though with a space in front it takes two (§4).',
    )
    expect(await countTokens(' 🙏', 'o200k')).toBe(2)
    expect(await countTokens('🙏', 'o200k')).toBe(1)
    // Not true of every tokenizer, hence the sentence names one.
    expect(await countTokens('🙏', 'cl100k')).toBe(3)
  })

  // Editor-in-chief P2-3 (pass 11): §2 prices the text, so the reader meets a
  // dollar figure long before §8. The rate must come from the pricing data
  // (never a number baked into the component), and the token count is exact
  // only while GPT-5.5's published tokenizer is the o200k the widget counts.
  it('prices the text as GPT-5.5 input, from the pricing data', async () => {
    const gpt55 = MODEL_PRICES.find((m) => m.id === 'gpt-5.5')
    expect(gpt55?.encoding).toBe('o200k')
    const rate = gpt55!.inputPerM
    const usd = (el: HTMLElement) => Number((el.textContent ?? '').replace(/[$,]/g, ''))
    const { getByTestId, findByTestId } = render(WhatIsAToken)
    await findByTestId('price-usd')
    // A million sends of N tokens at $rate per 1M tokens costs N × rate dollars.
    await waitFor(() => {
      const tokens = n(getByTestId('tokens-count'))
      expect(tokens).toBeGreaterThan(1)
      expect(usd(getByTestId('price-usd'))).toBeCloseTo(tokens * rate, 6)
    })
    expect(getByTestId('price-readout').textContent).toContain('GPT-5.5')
    await fireEvent.input(getByTestId('what-input'), { target: { value: 'the' } })
    await waitFor(() => {
      expect(n(getByTestId('tokens-count'))).toBe(1)
      expect(usd(getByTestId('price-usd'))).toBeCloseTo(rate, 6)
    })
  })

  // Pass 11 code review P3-3: §2 quotes the rate the §8 table shows, so a
  // live refresh that moves GPT-5.5 moves §2 with it.
  it('follows the live overlay once it lands', async () => {
    const usd = (el: HTMLElement) => Number((el.textContent ?? '').replace(/[$,]/g, ''))
    const { getByTestId } = render(WhatIsAToken)
    await fireEvent.input(getByTestId('what-input'), { target: { value: 'the' } })
    await waitFor(() => expect(n(getByTestId('tokens-count'))).toBe(1))
    liveOverlay.prices = { 'gpt-5.5': { inputPerM: 7, outputPerM: 42 } }
    try {
      await waitFor(() => expect(usd(getByTestId('price-usd'))).toBeCloseTo(7, 6))
      expect(getByTestId('price-readout').textContent).toContain('$7')
    } finally {
      liveOverlay.prices = null
    }
  })

  // Re-grade 4 P1-1: the "the" example, which the prose calls a single
  // token, printed "1 tokens".
  it('labels counts of one in the singular', async () => {
    const { getByTestId } = render(WhatIsAToken)
    await fireEvent.input(getByTestId('what-input'), { target: { value: 'a' } })
    const stat = (id: string) => getByTestId(id).parentElement!.textContent!.replace(/\s+/g, ' ').trim()
    await waitFor(() => expect(stat('tokens-count')).toMatch(/^1 token \(/))
    expect(stat('chars-count')).toBe('1 character')
    expect(stat('bytes-count')).toBe('1 UTF-8 byte')
  })

  it('re-counts when the text changes', async () => {
    const { getByTestId, findByTestId } = render(WhatIsAToken)
    await findByTestId('tokens-count')
    const before = getByTestId('bytes-count').textContent
    await fireEvent.input(getByTestId('what-input'), { target: { value: 'hi' } })
    await waitFor(() =>
      expect(getByTestId('bytes-count').textContent).not.toBe(before),
    )
  })

  // a11y P3-2 / P3-9 / P3-11: a named group of examples; the Japanese example
  // is tagged as Japanese; the tab example's name keeps its whitespace.
  it('names the example group, tags the Japanese example and voices the tab example', () => {
    const { getByRole } = render(WhatIsAToken)
    const group = getByRole('group', { name: 'Examples' })
    const ja = [...group.querySelectorAll('button')].find((b) => b.textContent === '価格')!
    expect(ja).toHaveAttribute('lang', 'ja')
    expect(getByRole('button', { name: 'Tab, two spaces, if x:' })).toBeInTheDocument()
  })

  // a11y P2-4: the three counts are announced after an edit.
  it('announces characters, bytes and tokens after an edit', async () => {
    const { getByTestId, getByRole } = render(WhatIsAToken)
    await waitFor(() => expect(Number(getByTestId('tokens-count').textContent)).toBeGreaterThan(0))
    await fireEvent.input(getByTestId('what-input'), { target: { value: 'the' } })
    await waitFor(
      () => expect(getByRole('status').textContent).toBe('3 characters, 3 bytes, 1 token'),
      { timeout: 4000 },
    )
  })
})
