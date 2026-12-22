// While typed text waits for its tokenizers, each column says what is loading
// and how large it is, and one announcement covers them all.
import { describe, it, expect, vi } from 'vitest'
import { render, fireEvent, waitFor } from '@testing-library/svelte'
import TokenizerComparison from './TokenizerComparison.svelte'

// Only o200k can be let through; the others never arrive.
let arrive: () => void
vi.mock('./hfCore', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./hfCore')>()
  const never = () => new Promise<never>(() => {})
  return {
    ...actual,
    JS_CORES: {
      ...Object.fromEntries(Object.keys(actual.JS_CORES).map((name) => [name, never])),
      o200k: () =>
        new Promise((resolve) => (arrive = () => resolve({ encode: () => [1, 2, 3], bytesOf: () => [97] }))),
    },
    buildHfTokenizer: never,
  }
})

describe('§4 while the tokenizers load', () => {
  it('names each one and its size, and announces once', async () => {
    const { getByTestId, container } = render(TokenizerComparison)
    await waitFor(() => expect(getByTestId('count-gemma4').textContent).toMatch(/^\d+$/))
    const share = () => Number(getByTestId('bar-o200k').style.getPropertyValue('--share'))

    await fireEvent.input(getByTestId('compare-input'), { target: { value: 'typed by a reader' } })
    await waitFor(() =>
      expect(getByTestId('col-gemma4').textContent).toContain('Loading Gemma 4’s tokenizer, 5 MB, once'),
    )
    expect(getByTestId('col-o200k').textContent).toContain('Loading GPT-4o’s tokenizer, 1 MB, once')
    await waitFor(() =>
      expect(getByTestId('compare-loading').textContent).toBe('Loading the tokenizers for your text, 14 MB, once'),
    )
    expect(container.querySelectorAll('[data-testid="tokenizer-status"][role="status"]')).toHaveLength(0)

    // The first bar arrives on the scale of the last full chart, not as the longest.
    await waitFor(() => expect(arrive).toBeTypeOf('function'))
    arrive()
    await waitFor(() => expect(getByTestId('count-o200k').textContent).toBe('3'))
    expect(share()).toBeGreaterThan(0)
    expect(share()).toBeLessThan(0.2)
  })
})
