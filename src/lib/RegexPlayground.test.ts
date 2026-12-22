import { describe, it, expect } from 'vitest'
import { render, fireEvent, waitFor } from '@testing-library/svelte'
import RegexPlayground from './RegexPlayground.svelte'
import { MAX_DRAWN } from './TokenizedText.svelte'

describe('RegexPlayground', () => {
  it('renders pre-token chunks for all three regexes', async () => {
    const { getByTestId } = render(RegexPlayground)
    for (const e of ['gpt2', 'cl100k', 'o200k']) {
      expect(getByTestId(`chunks-${e}`).querySelectorAll('.pchunk').length).toBeGreaterThan(0)
    }
  })

  it('shows GPT-2 chunking the default differently from o200k', () => {
    const { getByTestId } = render(RegexPlayground)
    const join = (e: string) =>
      [...getByTestId(`chunks-${e}`).querySelectorAll('.pchunk')]
        .map((c) => c.getAttribute('data-chunk'))
        .join('|')
    expect(join('gpt2')).not.toBe(join('o200k'))
  })

  it('re-splits when the text changes', async () => {
    const { getByTestId } = render(RegexPlayground)
    const before = getByTestId('chunks-o200k').querySelectorAll('.pchunk').length
    await fireEvent.input(getByTestId('regex-input'), { target: { value: 'a' } })
    await waitFor(() =>
      expect(getByTestId('chunks-o200k').querySelectorAll('.pchunk').length).not.toBe(before),
    )
  })

  // facts-delta P2-3: GPT-2 and cl100k split off 't while o200k keeps the
  // contraction whole; a reader who types it must see exactly that.
  it('splits a straight-apostrophe contraction per pattern', async () => {
    const { getByTestId } = render(RegexPlayground)
    await fireEvent.input(getByTestId('regex-input'), { target: { value: "isn't that" } })
    const chunks = (e: string) =>
      [...getByTestId(`chunks-${e}`).querySelectorAll('.pchunk')].map((c) => c.getAttribute('data-chunk'))
    await waitFor(() => expect(chunks('o200k')).toEqual(["isn't", ' that']))
    expect(chunks('gpt2')).toEqual(['isn', "'t", ' that'])
    expect(chunks('cl100k')).toEqual(['isn', "'t", ' that'])
  })

  // The digit cap and CamelCase are stated once each in §5's body; the note
  // adds only what this widget shows on its own (editor, 2026-12-09).
  it('keeps the note to GPT-2’s digit runs and chunk count as a floor', () => {
    const { getByTestId } = render(RegexPlayground)
    const note = getByTestId('regex-note').textContent ?? ''
    expect(note).toMatch(/GPT-2 keeps a run of digits whole/)
    expect(note).toMatch(/floor/)
    expect(note).not.toMatch(/LotOfMoney|cap digits/)
    expect(note.split(/[.?!]\s/).length).toBeLessThanOrEqual(2)
  })

  it('says where GPT-4o’s regex differs from GPT-4’s, without restating the digit cap', () => {
    const { container } = render(RegexPlayground)
    const text = (container.textContent ?? '').replace(/\s+/g, ' ')
    expect(text).toContain('GPT-4o’s differs from GPT-4’s mostly on letters: it starts a new chunk at a capital that follows a lowercase letter (CamelCase becomes Camel and Case)')
    expect(text).toContain("keeps don't in one chunk")
    expect(text).not.toMatch(/at most three|digit runs at three/)
  })

  it('draws at most MAX_DRAWN chunks per tokenizer for a long paste, and says so', async () => {
    const { getByTestId, queryByTestId } = render(RegexPlayground)
    expect(queryByTestId('capped-o200k')).toBeNull()
    await fireEvent.input(getByTestId('regex-input'), { target: { value: 'a '.repeat(MAX_DRAWN + 500) } })
    await waitFor(() => expect(getByTestId('capped-o200k')).toBeInTheDocument())
    expect(getByTestId('chunks-o200k').querySelectorAll('.pchunk')).toHaveLength(MAX_DRAWN)
    expect(getByTestId('capped-o200k').textContent).toContain('Showing the first 2,000 of 2,501 chunks.')
  })

  it('announces the chunk counts after an edit', async () => {
    const { getByTestId, getByRole } = render(RegexPlayground)
    expect(getByRole('status').textContent).toBe('')
    await fireEvent.input(getByTestId('regex-input'), { target: { value: "isn't that" } })
    await waitFor(
      () => expect(getByRole('status').textContent).toBe('GPT-2 3 chunks, GPT-4 3 chunks, GPT-4o 2 chunks'),
      { timeout: 4000 },
    )
  })

  it('explains that the chunk count is a floor on the token count', () => {
    const { getByTestId } = render(RegexPlayground)
    expect(getByTestId('regex-note').textContent ?? '').toMatch(/at\s+least\s+one\s+token[\s\S]*floor/i)
  })

  // The boxes are height-capped and hold nothing focusable, so each must take
  // focus itself or a keyboard cannot scroll it.
  it('lets the keyboard reach each scrolling chunk box, by name', () => {
    const { getByRole } = render(RegexPlayground)
    for (const name of ['GPT-2 chunks', 'GPT-4 chunks', 'GPT-4o chunks']) {
      expect(getByRole('region', { name })).toHaveAttribute('tabindex', '0')
    }
  })
})
