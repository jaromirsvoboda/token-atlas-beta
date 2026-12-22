// A vocabulary starts loading when the reader reaches for an input, not when
// the figure is shown.
import { describe, it, expect, vi } from 'vitest'
import { render, fireEvent, waitFor } from '@testing-library/svelte'
import { isEncodingLoaded } from './tokenize'
import StrawberryHook from './StrawberryHook.svelte'
import TokenizerInternals from './TokenizerInternals.svelte'

describe('vocabulary loading', () => {
  it('waits for the input to be focused', async () => {
    const hook = render(StrawberryHook)
    const internals = render(TokenizerInternals)
    await waitFor(() => expect(hook.container.querySelectorAll('.token').length).toBeGreaterThan(5))
    await waitFor(() => expect(internals.container.querySelectorAll('.token').length).toBeGreaterThan(5))
    expect(isEncodingLoaded('cl100k')).toBe(false)
    expect(isEncodingLoaded('o200k')).toBe(false)
    await fireEvent.focusIn(internals.getByTestId('internals-input'))
    await waitFor(() => expect(isEncodingLoaded('cl100k') && isEncodingLoaded('o200k')).toBe(true))
  })
})
