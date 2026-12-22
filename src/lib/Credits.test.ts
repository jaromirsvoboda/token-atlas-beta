import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/svelte'
import Credits from './Credits.svelte'
import { asset } from './asset'

const URL_ = 'https://jaromirsvoboda.github.io/token-atlas/'

const withClipboard = (writeText: (text: string) => Promise<void>) =>
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } })

afterEach(() => {
  Reflect.deleteProperty(navigator, 'clipboard')
})

describe('Credits', () => {
  it('ends with one link to the revision log', () => {
    render(Credits)
    const link = screen.getByRole('link', { name: 'Revisions' })
    expect(link.getAttribute('href')).toBe(asset('revisions/'))
    const footer = screen.getByTestId('credits')
    expect(footer.lastElementChild).toBe(link.parentElement)
  })

  it('links the license file that ships with the site', () => {
    render(Credits)
    const link = screen.getByRole('link', { name: /licenses for the bundled code/i })
    expect(link.getAttribute('href')).toBe(asset('third-party-licenses.txt'))
  })

  // The Llama 3 license asks for this line where the materials are used.
  it('says Built with Meta Llama 3', () => {
    render(Credits)
    expect(screen.getByTestId('built-with-llama').textContent).toContain('Built with Meta Llama 3')
  })

  it('states when text leaves the browser and where prices come from', () => {
    render(Credits)
    const text = screen.getByTestId('colophon').textContent!.replace(/\s+/g, ' ')
    expect(text).toContain('Copy link to this text')
    expect(text).toContain('from GitHub')
    expect(text).not.toContain('nothing you type leaves it')
  })

  it('copies a BibTeX entry and says so in a live region', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    withClipboard(writeText)
    render(Credits)
    const status = screen.getByTestId('cite-status')
    expect(status.getAttribute('aria-live')).toBe('polite')
    expect(status.textContent).toBe('')
    await fireEvent.click(screen.getByRole('button', { name: 'Copy BibTeX' }))
    await waitFor(() => expect(status.textContent).toBe('BibTeX copied.'))
    const bibtex = writeText.mock.calls[0][0] as string
    expect(bibtex).toMatch(/^@misc\{/)
    expect(bibtex).toContain('author = {Svoboda, Jaromír and {Claude}}')
    expect(bibtex).toContain(`url    = {${URL_}}`)
    expect(screen.queryByRole('textbox')).toBeNull()
  })

  it('reports a refused clipboard and shows the entry to copy by hand', async () => {
    withClipboard(() => Promise.reject(new Error('denied')))
    render(Credits)
    await fireEvent.click(screen.getByRole('button', { name: 'Copy BibTeX' }))
    const status = screen.getByTestId('cite-status')
    await waitFor(() => expect(status.textContent).toMatch(/could not copy/i))
    const box = screen.getByRole('textbox') as HTMLTextAreaElement
    expect(box.value).toMatch(/^@misc\{/)
  })
})
