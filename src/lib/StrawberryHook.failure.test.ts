import { describe, it, expect, vi } from 'vitest'
import { render, fireEvent, waitFor } from '@testing-library/svelte'

// A failed cl100k load must not leave the callout describing the previous
// prompt (pass 11, technical P2-1).
// `cold` simulates a first visit: the cl100k chunk is still on its way.
const cold = vi.hoisted(() => ({ value: false }))
vi.mock('./tokenize', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./tokenize')>()
  return {
    ...actual,
    isEncodingLoaded: (e: Parameters<typeof actual.isEncodingLoaded>[0]) =>
      !cold.value && actual.isEncodingLoaded(e),
    tokenize: (text: string, encoding: Parameters<typeof actual.tokenize>[1]) =>
      cold.value
        ? new Promise<never>(() => {})
        : text.includes('FAIL')
          ? Promise.reject(new TypeError('Failed to fetch dynamically imported module'))
          : actual.tokenize(text, encoding),
  }
})

const { default: StrawberryHook } = await import('./StrawberryHook.svelte')

describe('StrawberryHook when the tokenizer cannot be loaded', () => {
  it('drops the single-token callout and shows the failure', async () => {
    const { getByTestId, queryByTestId } = render(StrawberryHook)
    await waitFor(() => expect(getByTestId('hook-callout')).toBeInTheDocument())
    await fireEvent.input(getByTestId('prompt-input'), {
      target: { value: 'FAIL: the word strawberry' },
    })
    await waitFor(() => expect(getByTestId('tokenizer-status').textContent).toMatch(/could not be loaded/))
    expect(queryByTestId('hook-callout')).toBeNull()
    expect(queryByTestId('hook-callout-split')).toBeNull()
  })

  it('makes no split claim while the tokenizer is still loading', async () => {
    // Pass 11 code review P2-1: before cl100k arrives there are no tokens,
    // and "strawberry splits into several pieces" would be a guess.
    cold.value = true
    const { getByTestId, queryByTestId } = render(StrawberryHook)
    await waitFor(() => expect(getByTestId('tokenizer-status').textContent).toMatch(/Loading/))
    expect(queryByTestId('hook-callout')).toBeNull()
    expect(queryByTestId('hook-callout-split')).toBeNull()
    cold.value = false
  })
})
