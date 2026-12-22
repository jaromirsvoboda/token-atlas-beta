import { describe, it, expect, afterEach, vi } from 'vitest'
import { render, fireEvent, waitFor } from '@testing-library/svelte'
import CopyTextLink from './CopyTextLink.svelte'
import { MAX_SHARE_LENGTH, parseShareHash } from './urlState'

afterEach(() => {
  vi.unstubAllGlobals()
  window.history.replaceState(null, '', '/')
})

describe('CopyTextLink (pass 13 F161)', () => {
  it('copies a fragment link and leaves the address bar alone', async () => {
    const writeText = vi.fn(async (_: string) => {})
    vi.stubGlobal('navigator', { clipboard: { writeText } })
    window.history.replaceState(null, '', '/atlas/?text=old#bpe')
    const value = 'zebra & co #1\nčeština'
    const { getByRole, getByTestId } = render(CopyTextLink, { param: 'text', section: 'comparison', value })
    expect(window.location.href).toContain('?text=old#bpe')
    await fireEvent.click(getByRole('button'))
    await waitFor(() => expect(getByTestId('copy-text-status-text')).toHaveTextContent('Link copied.'))
    const link = new URL(writeText.mock.calls[0][0])
    expect(link.pathname).toBe('/atlas/')
    expect(link.search).toBe('')
    expect(parseShareHash(link.hash)).toEqual({ section: 'comparison', key: 'text', value })
    expect(window.location.href).toContain('?text=old#bpe')
  })

  it('shows the link to copy by hand when the clipboard is refused', async () => {
    vi.stubGlobal('navigator', { clipboard: { writeText: async () => { throw new Error('no') } } })
    const { getByRole, rerender, queryByRole } = render(CopyTextLink, { param: 'cost', section: 'cost', value: 'hi' })
    await fireEvent.click(getByRole('button'))
    await waitFor(() => expect((getByRole('textbox') as HTMLInputElement).value).toContain('#cost&cost=hi'))
    // An edit makes the shown link stale, so it goes.
    await rerender({ param: 'cost', section: 'cost', value: 'hi there' })
    expect(queryByRole('textbox')).toBeNull()
  })

  it('says the link holds the text, and refuses empty or oversized text', async () => {
    const { getByRole, getByText, rerender } = render(CopyTextLink, { param: 'text', section: 'comparison', value: 'hi' })
    getByText('The link contains your text.')
    expect(getByRole('button')).toBeEnabled()
    await rerender({ param: 'text', section: 'comparison', value: '' })
    expect(getByRole('button')).toBeDisabled()
    await rerender({ param: 'text', section: 'comparison', value: 'x'.repeat(MAX_SHARE_LENGTH + 1) })
    expect(getByRole('button')).toBeDisabled()
    getByText('This text is too long to fit in a link.')
  })
})
