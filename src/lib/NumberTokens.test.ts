import { describe, it, expect } from 'vitest'
import { render, fireEvent, waitFor } from '@testing-library/svelte'
import NumberTokens from './NumberTokens.svelte'
import { tokenize } from './tokenize'

describe('NumberTokens (§ arithmetic)', () => {
  const boundaries = (row: Element) =>
    [...row.querySelectorAll('.token')].map((c) => c.textContent).join('|')

  it('renders a digit-grouping row for all seven tokenizers', async () => {
    const { findByTestId } = render(NumberTokens)
    for (const e of ['o200k', 'gemma4', 'qwen35', 'deepseek4', 'gpt2', 'cl100k', 'llama3']) {
      const row = await findByTestId(`groups-${e}`)
      await waitFor(() => expect(row.querySelectorAll('.token').length).toBeGreaterThan(0), { timeout: 25000 })
    }
  }, 30000)

  it('shows GPT-2 grouping the default number differently from o200k', async () => {
    const { findByTestId, getByTestId } = render(NumberTokens)
    await findByTestId('groups-o200k')
    await waitFor(() => {
      // same digits, different boundaries: 123|45|67 vs 123|456|7
      expect(boundaries(getByTestId('groups-gpt2'))).not.toBe(
        boundaries(getByTestId('groups-o200k')),
      )
    })
  })

  // Pass 13 regrade (R4): the seventh row is explained too.
  it('says how GPT-2 cuts the default number, as its row shows', async () => {
    const { findByTestId, getByTestId, container } = render(NumberTokens)
    await findByTestId('groups-gpt2')
    await waitFor(() => expect(boundaries(getByTestId('groups-gpt2'))).toBe('123|45|67'))
    expect((await tokenize('1234567', 'gpt2')).map((t) => t.text)).toEqual(['123', '45', '67'])
    expect((container.querySelector('.expedition p')?.textContent ?? '').replace(/\s+/g, ' ')).toContain(
      'GPT-2 sets no limit on the length of a digit run; its merges joined whatever runs were common in its training text, so it cuts the same number 123|45|67.',
    )
  })

  it('adding thousands separators re-groups the number (place-value alignment)', async () => {
    const { getByTestId, findByTestId } = render(NumberTokens)
    const o = await findByTestId('groups-o200k')
    await waitFor(() => expect(o.querySelectorAll('.token').length).toBeGreaterThan(0))
    const before = getByTestId('groups-o200k').querySelectorAll('.token').length
    await fireEvent.click(getByTestId('commas-toggle'))
    await waitFor(() =>
      expect(getByTestId('groups-o200k').querySelectorAll('.token').length).toBeGreaterThan(
        before,
      ),
    )
  })

  // Pass 12 editor feedback: the intro's worked example must be the one the
  // place-value figure draws for the default number, and the note's comma
  // claim must be what the rows show once separators are on.
  it('intro states what the token 123 is worth, as the figure draws it', async () => {
    const { container, getByTestId, findByTestId } = render(NumberTokens)
    const intro = (container.querySelector('.numbers details p')!.textContent ?? '').replace(/\s+/g, ' ')
    expect(intro).toMatch(/123 is worth 123 on its own but 1,230,000 at the front of 1234567/)
    await findByTestId('pv-token')
    const first = getByTestId('pv-token').querySelector('.cell')!
    await waitFor(() => expect(first.querySelector('.chip')?.textContent).toBe('123'))
    expect(first.querySelector('.val')?.textContent).toBe('1,230,000')
  })

  it('note states the comma split and its two extra tokens, as the rows show', async () => {
    const { getByTestId, findByTestId } = render(NumberTokens)
    const note = (getByTestId('number-note').textContent ?? '').replace(/\s+/g, ' ')
    expect(note).toContain('1|,|234|,|567')
    expect(note).toMatch(/two extra tokens/)
    const o = await findByTestId('groups-o200k')
    await waitFor(() => expect(boundaries(o)).toBe('123|456|7'))
    await fireEvent.click(getByTestId('commas-toggle'))
    for (const e of ['cl100k', 'o200k', 'llama3'])
      await waitFor(() => expect(boundaries(getByTestId(`groups-${e}`))).toBe('1|,|234|,|567'))
  })

  // The intro says GPT-4, GPT-4o, DeepSeek V4 and Llama 3 cut digits into
  // threes and Gemma 4 and Qwen give each digit a token of its own.
  it('backs the intro: threes for GPT-4, GPT-4o, DeepSeek and Llama 3, one token per digit for Gemma 4 and Qwen', async () => {
    const { container, getByTestId, findByTestId } = render(NumberTokens)
    const intro = (container.querySelector('.numbers details p')!.textContent ?? '').replace(/\s+/g, ' ')
    expect(intro).toMatch(/GPT-4, GPT-4o, DeepSeek V4 and Llama 3 cut a run of digits into groups of up to three/)
    expect(intro).toMatch(/Gemma 4 and Qwen give every digit its own token, so long numbers cost more, but no cut depends on how many digits follow/)
    await findByTestId('groups-o200k')
    for (const e of ['o200k', 'cl100k', 'llama3', 'deepseek4'])
      await waitFor(() => expect(boundaries(getByTestId(`groups-${e}`)), e).toBe('123|456|7'))
    for (const e of ['gemma4', 'qwen35'])
      await waitFor(() => expect(boundaries(getByTestId(`groups-${e}`)), e).toBe('1|2|3|4|5|6|7'))
  })

  it('labels the input and shows discarded non-digits', async () => {
    const { getByRole, getByTestId } = render(NumberTokens)
    const input = getByRole('textbox', { name: 'Digits to tokenize' }) as HTMLInputElement
    expect(input.placeholder).toBe('Type digits (0-9)')
    await fireEvent.input(input, { target: { value: '-1.5' } })
    expect(getByTestId('number-ignored').textContent).toContain('-, .')
    expect(input.value).toBe('-1.5')
  })

  // a11y P3-10: the table says what it compares.
  it('gives the token table a caption and a row header per tokenizer', () => {
    const { getByRole, getAllByRole } = render(NumberTokens)
    expect(getByRole('table').querySelector('caption')?.textContent).toMatch(/tokenizer/)
    expect(getAllByRole('rowheader').length).toBeGreaterThanOrEqual(3)
  })

  // a11y P2-2: each chip row is named after its tokenizer and count.
  it('names each chip row with its tokenizer', async () => {
    const { getAllByRole } = render(NumberTokens)
    await waitFor(() => {
      const names = getAllByRole('listbox').map((l) => l.getAttribute('aria-label'))
      expect(names.length).toBeGreaterThanOrEqual(3)
      for (const n of names) expect(n).toMatch(/^.+: \d+ tokens?$/)
    })
  })

  it("draws tokenizer groups against place-value groups, with each group's worth", async () => {
    const { getByTestId, findByTestId } = render(NumberTokens)
    const tok = await findByTestId('pv-token')
    const cells = (el: Element) =>
      [...el.querySelectorAll('.cell')].map((c) => `${c.querySelector('.chip')?.textContent}=${c.querySelector('.val')?.textContent}`)
    await waitFor(() => expect(cells(tok)).toEqual(['123=1,230,000', '456=4,560', '7=7']))
    expect(cells(getByTestId('pv-place'))).toEqual(['1=1,000,000', '234=234,000', '567=567'])
  })

  it('redraws the figure for new digits, and hides it when none are left', async () => {
    const { getByTestId, findByTestId, queryByTestId } = render(NumberTokens)
    await findByTestId('pv-token')
    await fireEvent.input(getByTestId('number-input'), { target: { value: '123456' } })
    await waitFor(() => {
      const chips = [...getByTestId('pv-token').querySelectorAll('.chip')].map((c) => c.textContent)
      expect(chips).toEqual(['123', '456'])
    })
    await fireEvent.input(getByTestId('number-input'), { target: { value: '' } })
    await waitFor(() => expect(queryByTestId('place-value-figure')).toBeNull())
  })

  it('groups a 16+ digit number by place value on the digits it draws', async () => {
    const { getByTestId, findByTestId } = render(NumberTokens)
    await findByTestId('pv-token')
    await fireEvent.input(getByTestId('number-input'), { target: { value: '12345678901234567890' } })
    const cells = (el: Element) =>
      [...el.querySelectorAll('.cell')].map((c) => `${c.querySelector('.chip')?.textContent}=${c.querySelector('.val')?.textContent}`)
    await waitFor(() => expect(getByTestId('pv-token').querySelectorAll('.cell').length).toBe(5))
    expect(cells(getByTestId('pv-place'))).toEqual([
      '123=123,000,000,000,000',
      '456=456,000,000,000',
      '789=789,000,000',
      '012=12,000',
      '345=345',
    ])
    expect(cells(getByTestId('pv-token'))[0]).toBe('123=123,000,000,000,000')
    expect(getByTestId('place-value-figure').textContent).toMatch(/cut to its first 15 digits/)
  })

  it('links the arithmetic citation', () => {
    const { container } = render(NumberTokens)
    expect(container.querySelector('a[href="https://arxiv.org/abs/2402.14903"]')?.textContent).toBe('Singh & Strouse 2024')
  })

  // Pass 13 D3: one sentence on the path, the widget in a closed disclosure.
  it('keeps one sentence on the path and the rest in a closed side expedition', async () => {
    const { container, getByTestId } = render(NumberTokens)
    const box = container.querySelector('details')!
    expect(box.open).toBe(false)
    expect(box.querySelector('summary')!.textContent).toBe('Side expedition: how numbers are cut, and why sums suffer')
    for (const inside of [getByTestId('number-input'), getByTestId('number-note'), getByTestId('groups-o200k')])
      expect(box.contains(inside)).toBe(true)
    const path = [...container.querySelector('.numbers')!.children].filter((el) => el !== box)
    expect(path.map((el) => el.textContent!.replace(/\s+/g, ' ').trim())).toEqual([
      'Numbers are cut differently too: 1234567 is three tokens on most of these and seven on Gemma 4 and Qwen.',
    ])
    // "Most of these" and "seven", as the rows count the default number.
    const n = (id: string) => getByTestId(`groups-${id}`).querySelectorAll('.token').length
    await waitFor(() => {
      for (const id of ['o200k', 'deepseek4', 'gpt2', 'cl100k', 'llama3']) expect(n(id), id).toBe(3)
      for (const id of ['gemma4', 'qwen35']) expect(n(id), id).toBe(7)
    }, { timeout: 25000 })
  }, 30000)

  // D5: the counts are spoken after an edit.
  it('announces the counts after the number changes', async () => {
    const { container, getByTestId } = render(NumberTokens)
    const status = () => container.querySelector('span[role="status"][aria-live="polite"]')!.textContent
    await waitFor(() => expect(getByTestId('groups-count-gemma4').textContent).toMatch(/^7/), { timeout: 25000 })
    await fireEvent.input(getByTestId('number-input'), { target: { value: '12' } })
    await waitFor(
      () => expect(status()).toBe('GPT-4o/GPT-5 1 token, Gemma 4 2 tokens, Qwen 3.5+ 2 tokens, DeepSeek V4 1 token, GPT-2 1 token, GPT-4 1 token, Llama 3 1 token'),
      // The first typed number is what brings the seven vocabularies in.
      { timeout: 25000 },
    )
  }, 60000)
})
