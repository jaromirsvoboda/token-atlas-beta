import { describe, it, expect, vi } from 'vitest'
import { render, fireEvent, waitFor } from '@testing-library/svelte'

// With the o200k chunk unreachable the §2 count used to read a confident
// "0 tokens" and "$0.00", or keep the previous text's count (pass 11,
// technical P2-1).
vi.mock('./tokenize', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./tokenize')>()
  const failOn = <A extends unknown[], R>(fn: (text: string, ...rest: A) => Promise<R>) =>
    (text: string, ...rest: A): Promise<R> =>
      text.includes('FAIL')
        ? Promise.reject(new TypeError('Failed to fetch dynamically imported module'))
        : fn(text, ...rest)
  return { ...actual, tokenize: failOn(actual.tokenize), countTokens: failOn(actual.countTokens) }
})

const { default: WhatIsAToken } = await import('./WhatIsAToken.svelte')

describe('WhatIsAToken when o200k cannot be loaded', () => {
  it('shows no number for the tokens or the price, and says why', async () => {
    const { getByTestId } = render(WhatIsAToken)
    await fireEvent.input(getByTestId('what-input'), { target: { value: 'FAIL' } })
    await waitFor(() => expect(getByTestId('tokens-count').textContent).toBe('?'))
    expect(getByTestId('price-usd').textContent).toBe('?')
    await waitFor(() => expect(getByTestId('tokenizer-status').textContent).toMatch(/could not be loaded/))
  })

  it('drops the count of the previous text instead of showing it for the new one', async () => {
    const { getByTestId } = render(WhatIsAToken)
    await waitFor(() => expect(getByTestId('tokens-count').textContent).toBe('9'))
    await fireEvent.input(getByTestId('what-input'), { target: { value: 'FAIL here' } })
    await waitFor(() => expect(getByTestId('tokens-count').textContent).toBe('?'))
    expect(getByTestId('price-usd').textContent).toBe('?')
  })
})
