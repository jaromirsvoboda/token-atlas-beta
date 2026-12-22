import { describe, it, expect, vi } from 'vitest'
import { render, waitFor } from '@testing-library/svelte'

// A tokenizer chunk that fails to load (a redeploy replaced its hashed name,
// or the connection dropped) used to leave the row empty or showing the
// previous text's chips forever (pass 11, technical P2-1).
vi.mock('./tokenize', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./tokenize')>()
  return {
    ...actual,
    tokenize: (text: string, encoding: Parameters<typeof actual.tokenize>[1]) =>
      text.includes('FAIL')
        ? Promise.reject(new TypeError('Failed to fetch dynamically imported module'))
        : text.includes('SLOW')
          ? new Promise<never>(() => {}) // a chunk still on its way
          : actual.tokenize(text, encoding),
  }
})

const { default: TokenizedText } = await import('./TokenizedText.svelte')

describe('TokenizedText when the tokenizer cannot be loaded', () => {
  it('says so instead of showing nothing', async () => {
    const { getByTestId, container } = render(TokenizedText, { text: 'FAIL', encoding: 'cl100k' })
    await waitFor(() => expect(getByTestId('tokenizer-status').textContent).toMatch(/could not be loaded/))
    expect(container.querySelectorAll('.token').length).toBe(0)
  })

  it('clears the chips of the previous text rather than leaving them on screen', async () => {
    const { getByTestId, container, rerender } = render(TokenizedText, {
      text: 'hello world',
      encoding: 'cl100k',
    })
    await waitFor(() => expect(container.querySelectorAll('.token').length).toBe(2))
    await rerender({ text: 'hello FAIL', encoding: 'cl100k' })
    await waitFor(() => expect(getByTestId('tokenizer-status').textContent).toMatch(/could not be loaded/))
    expect(container.querySelectorAll('.token').length).toBe(0)
  })

  it('drops the chips of another tokenizer while a new one is still loading', async () => {
    const { getByTestId, container, rerender } = render(TokenizedText, {
      text: 'hello world',
      encoding: 'cl100k',
    })
    await waitFor(() => expect(container.querySelectorAll('.token').length).toBe(2))
    await rerender({ text: 'hello SLOW', encoding: 'gpt2' })
    expect(getByTestId('tokenizer-status').textContent).toMatch(/loading/i)
    expect(container.querySelectorAll('.token').length).toBe(0)
  })

  it('recovers when a later text tokenizes again', async () => {
    const { queryByTestId, container, rerender } = render(TokenizedText, {
      text: 'FAIL',
      encoding: 'cl100k',
    })
    await waitFor(() => expect(queryByTestId('tokenizer-status')).not.toBeNull())
    await rerender({ text: 'hello', encoding: 'cl100k' })
    await waitFor(() => expect(container.querySelectorAll('.token').length).toBe(1))
    expect(queryByTestId('tokenizer-status')).toBeNull()
  })
})

describe('TokenizedText with no chips to show', () => {
  // Pass 13 regrade R77: the empty list announced itself as "0 tokens".
  it('hides the chip box from screen readers while loading and after a failure', async () => {
    const { getByTestId, rerender } = render(TokenizedText, { text: 'SLOW', encoding: 'gpt2' })
    expect(getByTestId('chips-box')).toHaveAttribute('aria-hidden', 'true')
    await rerender({ text: 'FAIL', encoding: 'cl100k' })
    await waitFor(() => expect(getByTestId('tokenizer-status').textContent).toMatch(/could not be loaded/))
    expect(getByTestId('chips-box')).toHaveAttribute('aria-hidden', 'true')
    await rerender({ text: 'hello', encoding: 'cl100k' })
    await waitFor(() => expect(getByTestId('chips-box')).not.toHaveAttribute('aria-hidden'))
  })
})
