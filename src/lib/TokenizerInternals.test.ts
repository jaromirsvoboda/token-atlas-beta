import { describe, it, expect } from 'vitest'
import { render, fireEvent, waitFor } from '@testing-library/svelte'
import TokenizerInternals from './TokenizerInternals.svelte'

const count = (el: HTMLElement) => Number(el.textContent)

describe('TokenizerInternals (cl100k vs o200k deep-dive)', () => {
  it('shows the token count for both encodings, o200k fewer on the multilingual default', async () => {
    const { findByTestId } = render(TokenizerInternals)
    const cl = await findByTestId('count-cl100k')
    const o = await findByTestId('count-o200k')
    await waitFor(() => {
      expect(count(cl)).toBeGreaterThan(0)
      expect(count(o)).toBeGreaterThan(0)
      expect(count(o)).toBeLessThan(count(cl))
    })
  })

  it('states both vocabulary sizes', () => {
    const { getByTestId } = render(TokenizerInternals)
    const vocab = getByTestId('vocab-sizes').textContent ?? ''
    expect(vocab).toContain('100,277')
    expect(vocab).toContain('200,019')
  })

  // The heading promises two stages and the opening line compares two
  // tokenizers: both halves of each must be on the page.
  it('names both sides of the comparison and both steps of the pipeline', () => {
    const { container } = render(TokenizerInternals)
    const text = (container.textContent ?? '').replace(/\s+/g, ' ')
    expect(text).toContain('GPT-4’s tokenizer needs almost twice as many tokens as GPT-4o’s')
    expect(text).toMatch(/First, a handwritten[^.]*regex[^.]*\. Then the merges[^.]*inside each chunk/)
  })

  it('shows more byte-fallback fragments in cl100k than o200k for the default', async () => {
    const { findByTestId } = render(TokenizerInternals)
    const clSplit = await findByTestId('split-cl100k')
    const oSplit = await findByTestId('split-o200k')
    await waitFor(() => {
      const clFrag = clSplit.querySelectorAll('.token--bytes').length
      const oFrag = oSplit.querySelectorAll('.token--bytes').length
      expect(clFrag).toBeGreaterThan(0) // cl100k falls back to raw bytes
      expect(clFrag).toBeGreaterThan(oFrag)
    })
  })

  it('re-tokenizes both sides when the text is edited', async () => {
    const { getByTestId, findByTestId } = render(TokenizerInternals)
    await findByTestId('count-o200k')
    const before = getByTestId('count-o200k').textContent
    await fireEvent.input(getByTestId('internals-input'), {
      target: { value: 'hello world' },
    })
    await waitFor(() =>
      expect(getByTestId('count-o200k').textContent).not.toBe(before),
    )
  })

  it('draws the pre-tokenizer pattern with the chunks the real regex cuts', async () => {
    const { findByTestId } = render(TokenizerInternals)
    const fig = await findByTestId('pattern-chunks')
    const chunks = [...fig.querySelectorAll('.chunk')]
    expect(chunks.length).toBeGreaterThan(8)
    expect(new Set(chunks.map((c) => c.getAttribute('data-kind')))).toEqual(
      new Set(['contraction', 'letters', 'digits', 'punctuation', 'whitespace']),
    )
  })

  // Pass 12 editor feedback: the legend names each rule in plain words (no
  // raw regex), and the caption's examples are chunks the figure really cuts.
  it('captions the pattern figure with chunks it really draws', async () => {
    const { findByTestId } = render(TokenizerInternals)
    const fig = await findByTestId('pattern-figure')
    expect(fig.querySelector('.legend code')).toBeNull()
    const vis = (c: Element) => (c.firstChild?.textContent ?? '').replaceAll('␣', ' ')
    const drawn = [...fig.querySelectorAll('.chunk')].map(vis)
    const cap = (fig.querySelector('figcaption')!.textContent ?? '').replace(/\s+/g, ' ')
    expect(cap).toMatch(/^How cl100k cuts/)
    expect(cap).toMatch(/^How cl100k cuts a sentence; the small number on each chunk is the rule that cut it\./)
    expect(cap).toContain('12345 becomes 123|45')
    for (const c of ['202', '4', '123', '45', ' don']) expect(drawn).toContain(c)
    // Final editor: the legend and the whole-vs-pieces lead-in already say
    // punctuation takes the line break after it.
    expect(cap).not.toMatch(/line break/)
  })

  // The figure shows only cl100k, so it illustrates the shared regex step
  // ("How both work"), after the paragraph on what the extra vocabulary holds.
  it('places the pattern figure under the shared regex step, after the vocabulary sizes', async () => {
    const { findByTestId, getByTestId, container } = render(TokenizerInternals)
    const fig = await findByTestId('pattern-figure')
    const how = [...container.querySelectorAll('h3')].find((h) => h.textContent!.startsWith('How both work'))!
    expect(how.compareDocumentPosition(fig) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(getByTestId('vocab-sizes').compareDocumentPosition(how) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  // Pass 13: each fact once. The column heads name the models, the chips are
  // explained in §2 and §4, the encoding rule lives at the §3 toy, the regex
  // differences in the side expedition, and the chat-widget samples are not
  // drawn a second time.
  it('states nothing the widget, §3 or the expedition already states', () => {
    const { container, queryByTestId } = render(TokenizerInternals)
    const text = (container.textContent ?? '').replace(/\s+/g, ' ')
    expect(queryByTestId('missing-tokens')).toBeNull()
    expect(text).not.toMatch(/family use/)
    expect(text).not.toMatch(/byte fragments/)
    expect(text).not.toMatch(/earliest-learned/)
    expect(text).not.toMatch(/CamelCase|at most three.*at most three|cap digit runs/i)
    expect(text).not.toMatch(/token IDs?\b|\bID 3914/i)
  })

  it('shows the same text counted whole and in pieces with different totals', async () => {
    const { getByTestId } = render(TokenizerInternals)
    await waitFor(() => {
      expect(getByTestId('wvp-whole').textContent).toBe('3 tokens')
      expect(getByTestId('wvp-sum').textContent).toBe('4 tokens')
    })
    // cl100k: whole, the breaks join the full stop; cut apart, they cannot.
    const chips = (el: Element) => [...el.querySelectorAll('.token')].map((c) => c.textContent)
    const rows = [...getByTestId('whole-vs-pieces').querySelectorAll('.line')]
    expect(chips(rows[0])).toEqual(['Yes', '.⏎⏎', 'No'])
    expect(chips(rows[1])).toEqual(['Yes', '.'])
    expect(chips(rows[2])).toEqual(['⏎⏎', 'No'])
  })

  it('announces the two counts after an edit, not on load', async () => {
    const { getByTestId, getByRole } = render(TokenizerInternals)
    await waitFor(() => expect(Number(getByTestId('count-o200k').textContent)).toBeGreaterThan(0))
    const live = () => getByRole('status').textContent
    expect(live()).toBe('')
    await fireEvent.input(getByTestId('internals-input'), { target: { value: 'hello world' } })
    await waitFor(() => expect(live()).toBe('GPT-4 2 tokens, GPT-4o 2 tokens'), { timeout: 4000 })
  })
})
