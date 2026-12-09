import { describe, it, expect } from 'vitest'
import { render, fireEvent, waitFor } from '@testing-library/svelte'
import TokenizedText from './TokenizedText.svelte'
import { tokenize } from './tokenize'
import { MAX_DRAWN } from './TokenizedText.svelte'

describe('TokenizedText label', () => {
  it('names the chip row with the label and token count', async () => {
    const { findByRole } = render(TokenizedText, { text: 'hi', encoding: 'cl100k', label: 'GPT-4' })
    expect(await findByRole('listbox', { name: 'GPT-4: 1 token' })).toBeInTheDocument()
  })
})

// Tokens load asynchronously (lazy encodings), so wait for them to appear.
const firstToken = (container: HTMLElement) =>
  waitFor(() => {
    const span = container.querySelector('.token')
    expect(span).not.toBeNull()
    return span as Element
  })

describe('TokenizedText', () => {
  it('renders one .token span per token', async () => {
    const input = 'The quick brown fox jumps over the lazy dog.'
    const expected = (await tokenize(input, 'cl100k')).length
    const { container } = render(TokenizedText, { text: input, encoding: 'cl100k' })
    await waitFor(() =>
      expect(container.querySelectorAll('.token').length).toBe(expected),
    )
  })

  it('renders complete tokens across the spans (whitespace shown as glyphs)', async () => {
    const input = 'Hello, world!'
    const shown = input.replaceAll(' ', '␣').replaceAll('\n', '⏎')
    const { getByTestId } = render(TokenizedText, { text: input, encoding: 'cl100k' })
    await waitFor(() => expect(getByTestId('tokenized').textContent).toBe(shown))
  })

  it('tags each span with its vocabulary id', async () => {
    const { container } = render(TokenizedText, { text: ' strawberry', encoding: 'cl100k' })
    const span = await firstToken(container)
    expect(span.getAttribute('data-token-id')).toBe('73700')
  })

  it('alternates a class on adjacent tokens so boundaries are visible', async () => {
    const { container } = render(TokenizedText, { text: 'a b c d', encoding: 'cl100k' })
    await waitFor(() =>
      expect(container.querySelectorAll('.token').length).toBeGreaterThan(1),
    )
    const spans = [...container.querySelectorAll('.token')]
    expect(spans[0].classList.contains('token--alt')).toBe(false)
    expect(spans[1].classList.contains('token--alt')).toBe(true)
  })

  it('re-tokenizes reactively when props change', async () => {
    const { container, rerender } = render(TokenizedText, { text: 'hello', encoding: 'cl100k' })
    await waitFor(() =>
      expect(container.querySelectorAll('.token').length).toBeGreaterThan(0),
    )
    const before = container.querySelectorAll('.token').length
    await rerender({ text: 'hello world, this is longer', encoding: 'cl100k' })
    await waitFor(() =>
      expect(container.querySelectorAll('.token').length).toBeGreaterThan(before),
    )
  })

  it('shows no tooltip until a token is hovered', async () => {
    const { container, queryByTestId } = render(TokenizedText, {
      text: 'hello',
      encoding: 'cl100k',
    })
    await firstToken(container)
    expect(queryByTestId('token-tooltip')).toBeNull()
  })

  it('shows a tooltip with the token id and hex bytes on hover', async () => {
    const { container, findByTestId } = render(TokenizedText, {
      text: ' strawberry',
      encoding: 'cl100k',
    })
    await fireEvent.mouseEnter(await firstToken(container))
    const tip = await findByTestId('token-tooltip')
    expect(tip).toHaveTextContent('73700') // the verified single-token id
    expect(tip).toHaveTextContent('20') // leading-space byte (0x20) in hex
  })

  it('reveals the tooltip on keyboard focus too (a11y)', async () => {
    const { container, findByTestId } = render(TokenizedText, {
      text: ' strawberry',
      encoding: 'cl100k',
    })
    const span = await firstToken(container)
    expect(span.getAttribute('tabindex')).toBe('0') // reachable by keyboard
    await fireEvent.focus(span)
    expect(await findByTestId('token-tooltip')).toHaveTextContent('73700')
  })

  it('hides the tooltip again on mouse leave', async () => {
    const { container, findByTestId, queryByTestId } = render(TokenizedText, {
      text: 'hello',
      encoding: 'cl100k',
    })
    const span = await firstToken(container)
    await fireEvent.mouseEnter(span)
    await findByTestId('token-tooltip')
    await fireEvent.mouseLeave(span)
    expect(queryByTestId('token-tooltip')).toBeNull()
  })

  // A 300,000-character paste used to become 516,175 DOM chips and freeze the
  // tab (pass 11, technical P2-4). The row draws a capped prefix and says so.
  it('draws at most MAX_DRAWN chips and says how many tokens there are', async () => {
    const input = 'a '.repeat(2_600)
    const total = (await tokenize(input, 'cl100k')).length
    expect(total).toBeGreaterThan(MAX_DRAWN)
    const { container, getByTestId } = render(TokenizedText, { text: input, encoding: 'cl100k' })
    await waitFor(() => expect(getByTestId('chips-capped')).toBeInTheDocument())
    expect(container.querySelectorAll('.token').length).toBe(MAX_DRAWN)
    expect(getByTestId('chips-capped').textContent).toContain(
      `first ${MAX_DRAWN.toLocaleString('en-US')} of ${total.toLocaleString('en-US')} tokens`,
    )
     // Pass 11 P3-6/P3-7: the row's name states the full count, not the
    // drawn one, and the truncated row scrolls inside its own box.
    expect(getByTestId('tokenized').getAttribute('aria-label')).toBe(
      `${total.toLocaleString('en-US')} tokens`,
    )
    expect(getByTestId('chips-box').classList.contains('chips--capped')).toBe(true)
  })

  it('draws every chip and no cap note for ordinary text', async () => {
    const { container, queryByTestId } = render(TokenizedText, { text: 'a b c', encoding: 'cl100k' })
    await waitFor(() => expect(container.querySelectorAll('.token').length).toBe(3))
    expect(queryByTestId('chips-capped')).toBeNull()
    expect(container.querySelector('.chips--capped')).toBeNull()
  })

  it('says the tokenizer is loading until the first result arrives', async () => {
    const { getByTestId, queryByTestId, container } = render(TokenizedText, {
      text: 'hello',
      encoding: 'cl100k',
    })
    // Tokenizing always resolves asynchronously, so the first frame is the hint.
    expect(getByTestId('tokenizer-status').textContent).toMatch(/loading/i)
    await waitFor(() => expect(container.querySelectorAll('.token').length).toBe(1))
    expect(queryByTestId('tokenizer-status')).toBeNull()
  })
})
