import { describe, it, expect } from 'vitest'
import { render, fireEvent, waitFor } from '@testing-library/svelte'
import StrawberryHook from './StrawberryHook.svelte'

describe('StrawberryHook (§1)', () => {
  it('renders the default demo prompt, tokenized', async () => {
    const { getByTestId } = render(StrawberryHook)
    await waitFor(() =>
      expect(getByTestId('tokenized').textContent).toContain('strawberry'),
    )
  })

  it('exposes an editable prompt field seeded with the demo prompt', () => {
    const { getByTestId } = render(StrawberryHook)
    const input = getByTestId('prompt-input') as HTMLTextAreaElement
    expect(input.value).toContain('strawberry')
  })

  it('explains that GPT-4 sees strawberry as a single token (#73700)', async () => {
    const { findByTestId } = render(StrawberryHook)
    const callout = await findByTestId('hook-callout')
    expect(callout).toHaveTextContent('one token')
    expect(callout).toHaveTextContent('73700')
    expect(callout).toHaveTextContent('3') // the three R's it cannot see
  })

  it('re-tokenizes live when the prompt is edited', async () => {
    const { getByTestId } = render(StrawberryHook)
    const input = getByTestId('prompt-input') as HTMLTextAreaElement
    await fireEvent.input(input, { target: { value: 'blueberry pancakes' } })
    await waitFor(() =>
      expect(getByTestId('tokenized').textContent).toBe('blueberry␣pancakes'),
    )
  })

  it('drops the single-token claim when the prompt has no "strawberry"', async () => {
    const { getByTestId, findByTestId, queryByTestId } = render(StrawberryHook)
    await findByTestId('hook-callout') // present initially
    const input = getByTestId('prompt-input') as HTMLTextAreaElement
    await fireEvent.input(input, { target: { value: 'blueberry pancakes' } })
    await waitFor(() => expect(queryByTestId('hook-callout')).toBeNull())
    expect(queryByTestId('hook-callout-split')).toBeNull()
  })

  it('explains the split when "strawberry" is not a single token', async () => {
    const { getByTestId, findByTestId, queryByTestId } = render(StrawberryHook)
    const input = getByTestId('prompt-input') as HTMLTextAreaElement
    await fireEvent.input(input, { target: { value: 'strawberry?' } })
    const split = await findByTestId('hook-callout-split')
    expect(split).toHaveTextContent('splits')
    expect(queryByTestId('hook-callout')).toBeNull()
  })

  // a11y P2-4: the count and the strawberry fact are announced after typing.
  it('announces the token count and the strawberry token after an edit', async () => {
    const { getByTestId, getByRole, findByTestId } = render(StrawberryHook)
    await findByTestId('hook-callout')
    await fireEvent.input(getByTestId('prompt-input'), { target: { value: 'I like strawberry' } })
    await waitFor(
      () => expect(getByRole('status').textContent).toBe('3 tokens. Strawberry, with its leading space, is one token, number 73700.'),
      { timeout: 4000 },
    )
  })
})
