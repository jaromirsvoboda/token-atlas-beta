import { describe, it, expect, vi } from 'vitest'
import { render, fireEvent, waitFor } from '@testing-library/svelte'
import MultilingualTax from './MultilingualTax.svelte'
import { tick } from 'svelte'
import { countTokens, tokenize } from './tokenize'
import { UDHR_ARTICLE1 } from './data/udhr'
import { allStats, taxAxisPosition, TAX_AXIS_MIN, scriptFamily, SCRIPT_FAMILIES } from './taxStats'

const zhText = UDHR_ARTICLE1.find((l) => l.code === 'zh-Hans')!.text
vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} })

describe('MultilingualTax (§7)', () => {
  it('renders the passage tokenized and shows a token count', async () => {
    const { container, findByTestId } = render(MultilingualTax)
    expect(container.querySelector('.passage [data-testid="tokenized"]')).toBeInTheDocument()
    const tokensEl = await findByTestId('tax-tokens')
    expect(Number(tokensEl.textContent)).toBeGreaterThan(0)
  })

  it('writes the default language multiplier as "N times" in its sentence', async () => {
    const { findByTestId } = render(MultilingualTax)
    expect((await findByTestId('tax-ratio')).textContent).toMatch(/^[\d.]+ times$/)
  })

  it('updates the stats when the language changes', async () => {
    const { getByTestId, findByTestId } = render(MultilingualTax)
    const before = (await findByTestId('tax-tokens')).textContent
    await fireEvent.click(getByTestId('lang-zh-Hans'))
    await fireEvent.click(getByTestId('enc-cl100k'))
    await waitFor(() =>
      expect(getByTestId('tax-tokens').textContent).not.toBe(before),
    )
  })

  it('orders the language buttons by token cost vs English (costliest first)', async () => {
    const { container } = render(MultilingualTax)
    // Wait until the ranking has been computed (buttons gain a data-ratio).
    await waitFor(() => {
      const rated = container.querySelectorAll('button[data-testid^="lang-"][data-ratio]')
      expect(rated.length).toBeGreaterThanOrEqual(40)
    })
    const ratios = [...container.querySelectorAll('button[data-testid^="lang-"]')].map(
      (b) => Number(b.getAttribute('data-ratio')),
    )
    const sorted = [...ratios].sort((a, b) => b - a)
    expect(ratios).toEqual(sorted)
    expect(container.querySelector('button[data-testid^="lang-"]')).toHaveAttribute('data-testid', 'lang-am')
  })

  // Pass 13 (R47): the box opens at the top of the ranking and only moves to
  // the selected row once the reader has chosen a language or tokenizer.
  it('leaves the ledger at the top until the reader chooses', async () => {
    const tops = new WeakMap<Element, number>()
    const stubs: [string, PropertyDescriptor][] = [
      ['offsetTop', { get(this: HTMLElement) { return this.classList.contains('row') ? 900 : 0 } }],
      ['offsetHeight', { get: () => 24 }],
      ['clientHeight', { get: () => 300 }],
      ['scrollTop', { get(this: Element) { return tops.get(this) ?? 0 }, set(this: Element, v: number) { tops.set(this, v) } }],
    ]
    for (const [key, d] of stubs) Object.defineProperty(HTMLElement.prototype, key, { configurable: true, ...d })
    try {
      const { container, getByLabelText, findByTestId } = render(MultilingualTax)
      await findByTestId('tax-ratio')
      await waitFor(() => expect(container.querySelectorAll('[role="radio"][data-ratio]')).toHaveLength(40))
      await tick()
      const box = container.querySelector('.box')!
      expect(box.scrollTop).toBe(0)
      await fireEvent.change(getByLabelText('Find your language'), { target: { value: 'en' } })
      expect(box.scrollTop).toBeGreaterThan(0)
      // A later tokenizer change still brings the row back.
      await waitFor(() => expect(container.querySelectorAll('.mark')).toHaveLength(80))
      box.scrollTop = 0
      await fireEvent.change(getByLabelText('Tokenizer', { selector: 'select' }), { target: { value: 'cl100k' } })
      expect(box.scrollTop).toBeGreaterThan(0)
    } finally {
      for (const [key] of stubs) delete (HTMLElement.prototype as unknown as Record<string, unknown>)[key]
    }
  })

  it('lets you pick one of the newly-added languages (Czech)', async () => {
    const { getByTestId, findByTestId } = render(MultilingualTax)
    const before = (await findByTestId('tax-tokens')).textContent
    await fireEvent.click(getByTestId('lang-cs'))
    await waitFor(() =>
      expect(getByTestId('tax-tokens').textContent).not.toBe(before),
    )
  })

  it('shows a context-window readout for a non-English language', async () => {
    const { getByTestId, findByTestId } = render(MultilingualTax)
    await findByTestId('tax-tokens')
    await fireEvent.click(getByTestId('lang-cs')) // Czech (space-delimited)
    const win = await findByTestId('tax-window')
    expect(win.textContent).toMatch(/%/)
  })

  // Pass 12, item 3: the read-out has no bare script name or undefined
  // "tokens/word".
  it('keeps the read-out free of tokens/word and bare script names', async () => {
    const { container, findByTestId } = render(MultilingualTax)
    await findByTestId('tax-ratio')
    const text = container.textContent!
    expect(text).not.toMatch(/tokens\/word/)
    expect(text).not.toMatch(/\bDevanagari\b/)
  })

  // Review P2-3: §10's field guide quotes §7 for about 5 characters per
  // GPT-4o token in English, 3.5 in Hindi and half a character in Amharic.
  it('gives characters per token for the selected language and for English', async () => {
    const { getByTestId, findByTestId } = render(MultilingualTax)
    await findByTestId('tax-cpt')
    await waitFor(() => {
      const p = getByTestId('tax-ratio').closest('p')!.textContent!.replace(/\s+/g, ' ')
      expect(p).toContain('Each Hindi token carries 3.5 characters on average.')
      expect(p).not.toMatch(/each English token/)
    })
    // Ethiopic writes a syllable per character: no comparison there either.
    await fireEvent.click(getByTestId('lang-am'))
    await waitFor(() => expect(getByTestId('tax-ratio').closest('p')!.textContent).toMatch(/Amharic/))
    expect(getByTestId('tax-ratio').closest('p')!.textContent).not.toMatch(/characters on average/)
    // A Han character carries a syllable or a word: no characters-per-token
    // comparison with English there (editor, 2026-12-09).
    await fireEvent.click(getByTestId('lang-zh-Hans'))
    await waitFor(() => expect(getByTestId('tax-ratio').closest('p')!.textContent).toMatch(/Chinese/))
    expect(getByTestId('tax-ratio').closest('p')!.textContent).not.toMatch(/characters on average/)
    await fireEvent.click(getByTestId('lang-en'))
    await waitFor(() => expect(getByTestId('tax-cpt').textContent).toBe('5.2'))
  })

  // Re-grade 6 P3-3/P3-4: "only" is dropped near parity, and the token
  // counts behind the percentage are shown so 61% beside "1.6 times" checks.
  // Pass 12, item 4: the counts sit in the ratio sentence, once; the window
  // sentence has no parenthetical restating them.
  it('words the context-window share by its size and shows the counts behind it once', async () => {
    const { getByTestId, findByTestId } = render(MultilingualTax)
    await findByTestId('tax-tokens')
    await fireEvent.click(getByTestId('lang-zh-Hans'))
    await waitFor(() => expect(getByTestId('tax-window').textContent).toMatch(/would hold about 9\d%/))
    await fireEvent.click(getByTestId('lang-hi'))
    await waitFor(() => {
      const window = getByTestId('tax-window').textContent!.replace(/\s+/g, ' ')
      expect(window).toContain('would hold about 61%')
      expect(window).not.toMatch(/[()]|\b54\b|\b33\b/)
      const ratio = getByTestId('tax-ratio').closest('p')!.textContent!.replace(/\s+/g, ' ')
      expect(ratio).toContain('54 tokens to English’s 33')
    })
  })

  it('shows English as the baseline, without a 1.0× ratio', async () => {
    const { getByTestId, findByTestId, queryByTestId } = render(MultilingualTax)
    await findByTestId('tax-ratio')
    await fireEvent.click(getByTestId('lang-en'))
    await waitFor(() =>
      expect(getByTestId('tax-tokens').closest('p')!.textContent!.replace(/\s+/g, ' ')).toContain('English is the baseline: 33 tokens, 5.2 characters per token.'),
    )
    expect(queryByTestId('tax-ratio')).toBeNull()
  })

  it('switching to GPT-4o (o200k) lowers the Chinese token cost — the headline improvement', async () => {
    const cl100kCount = await countTokens(zhText, 'cl100k')
    const o200kCount = await countTokens(zhText, 'o200k')
    expect(o200kCount).toBeLessThan(cl100kCount) // sanity: the improvement is real

    const { getByTestId, findByTestId } = render(MultilingualTax)
    await findByTestId('tax-tokens')
    await fireEvent.click(getByTestId('lang-zh-Hans'))
    await fireEvent.click(getByTestId('enc-cl100k'))
    await waitFor(() =>
      expect(getByTestId('tax-tokens').textContent).toBe(String(cl100kCount)),
    )
    await fireEvent.click(getByTestId('enc-o200k'))
    await waitFor(() =>
      expect(getByTestId('tax-tokens').textContent).toBe(String(o200kCount)),
    )
  })

  it('sets the passage direction from the selected script', async () => {
    const { container, getByTestId } = render(MultilingualTax)
    const passage = container.querySelector('.passage')!
    for (const code of ['ar', 'he', 'fa', 'ur']) {
      await fireEvent.click(getByTestId(`lang-${code}`))
      expect(passage).toHaveAttribute('dir', 'rtl')
    }
    await fireEvent.click(getByTestId('lang-en'))
    expect(passage).toHaveAttribute('dir', 'ltr')
  })

  // The intro quotes Hindi on all three tokenizers and tells the reader that
  // GPT-4o is the one selected (pass-11: the old text sent readers "forward"
  // to GPT-4 from a GPT-4o default). Each quoted figure must equal the
  // widget's own readout for that tokenizer.
  // Final editor: the intro no longer repeats Hindi's ratios (the chart row
  // and the stats line give them); it says Hindi is selected and points to
  // the key for the marks, which must sit above the chart.
  it('intro names the passage and the sample size, and the key sits above the chart', async () => {
    const { getByTestId, findByTestId, getByRole } = render(MultilingualTax)
    expect(getByTestId('enc-o200k')).toHaveAttribute('aria-pressed', 'true')
    expect(getByTestId('lang-hi')).toHaveAttribute('aria-checked', 'true')
    await findByTestId('tax-ratio')
    const intro = getByTestId('tax-intro').textContent!.replace(/\s+/g, ' ').trim()
    expect(intro).toContain('Choose a tokenizer, then select a row to see its passage cut into tokens.')
    expect(intro).not.toMatch(/small sample/)
    expect(intro).not.toMatch(/Hindi is selected first/)
    expect(intro).not.toMatch(/\d\.\d times/)
    const legend = getByTestId('tax-legend')
    const group = getByRole('radiogroup', { name: 'Language' })
    expect(legend.compareDocumentPosition(group) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(legend.querySelectorAll('.glyph')).toHaveLength(2)
  })

  // a11y P1-2: the passage carries its language so a screen reader switches
  // voice; the English inspector readout must sit outside it.
  it('tags the passage with the language code and keeps the inspector outside it', async () => {
    const { container, getByTestId } = render(MultilingualTax)
    const passage = container.querySelector('.passage')!
    expect(passage).toHaveAttribute('lang', 'hi')
    for (const code of ['ar', 'zh-Hans', 'am']) {
      await fireEvent.click(getByTestId(`lang-${code}`))
      expect(passage).toHaveAttribute('lang', code)
    }
    expect(passage.querySelector('[data-testid="tokenized"]')).not.toBeNull()
    expect(passage.querySelector('.inspector')).toBeNull()
    expect(container.querySelector('.inspector')).not.toBeNull()
  })

  // a11y P3-2 / design P3-15: the 40 languages are one radio group with a
  // single tab stop; arrows move the choice. The tokenizers are a named group.
  it('offers the languages as one radio group with a single tab stop', async () => {
    const { getByRole, getByTestId } = render(MultilingualTax)
    const group = getByRole('radiogroup', { name: 'Language' })
    // Re-sorting when the ranking arrives would move the row under focus.
    await waitFor(() => expect(group.querySelectorAll('[role="radio"][data-ratio]')).toHaveLength(40))
    const radios = [...group.querySelectorAll<HTMLElement>('[role="radio"]')]
    expect(radios.length).toBe(UDHR_ARTICLE1.length)
    expect(radios.filter((r) => r.tabIndex === 0)).toHaveLength(1)
    expect(getByTestId('lang-hi')).toHaveAttribute('tabindex', '0')
    expect(getByRole('group', { name: 'Tokenizer' })).toContainElement(getByTestId('enc-gpt2'))
    getByTestId('lang-hi').focus()
    await fireEvent.keyDown(getByTestId('lang-hi'), { key: 'Home' })
    const first = group.querySelector<HTMLElement>('[role="radio"]')!
    await waitFor(() => expect(first).toHaveAttribute('aria-checked', 'true'))
    expect(document.activeElement).toBe(first)
    await fireEvent.keyDown(first, { key: 'ArrowRight' })
    const checked = group.querySelectorAll('[aria-checked="true"]')
    expect(checked).toHaveLength(1)
    expect(checked[0]).not.toBe(first)
    expect(checked[0]).toHaveAttribute('tabindex', '0')
  })

  // a11y P2-4: the result is announced politely after a change.
  it('announces the new ratio after the language changes', async () => {
    const { getByRole, getByTestId, findByTestId } = render(MultilingualTax)
    await findByTestId('tax-ratio')
    await fireEvent.click(getByTestId('lang-cs'))
    await waitFor(
      () => expect(getByRole('status').textContent).toMatch(/^Czech, GPT-4o\/GPT-5 \(since 2024\): \d+ tokens, [\d.]+ times as many as English$/),
      { timeout: 4000 },
    )
  })

  // a11y P2-2: the chip row is named with language, tokenizer and count, in
  // an English group outside the passage's own language.
  it('names the passage group with language, tokenizer and token count', async () => {
    const { getByRole, getByTestId, container } = render(MultilingualTax)
    await fireEvent.click(getByTestId('lang-cs'))
    await waitFor(() => {
      const n = getByTestId('tax-tokens').textContent
      expect(getByRole('group', { name: `Czech, GPT-4o/GPT-5 (since 2024): ${n} tokens` })).toContainElement(
        container.querySelector('.passage') as HTMLElement,
      )
    })
    expect(getByRole('group', { name: /^Czech/ }).hasAttribute('lang')).toBe(false)
  })
})

// Pass 12: the ranked bar chart is the language picker.
describe('MultilingualTax chart (§7)', () => {
  const pct = (el: Element, prop: 'width' | 'left') =>
    parseFloat((el as HTMLElement).style[prop])
  const row = (container: HTMLElement, code: string) =>
    container.querySelector<HTMLElement>(`[data-testid="lang-${code}"]`)!

  it('sits in a figure with a caption, the language radio group inside it', () => {
    const { getByRole } = render(MultilingualTax)
    const group = getByRole('radiogroup', { name: 'Language' })
    const figure = group.closest('figure')!
    expect(figure).not.toBeNull()
    expect(figure.querySelector('figcaption')).not.toBeNull()
    expect(figure.textContent).toMatch(/relative to English/)
  })

  it('draws each language as a bar on the doubling axis, the older tokenizers as marks', async () => {
    const { container } = render(MultilingualTax)
    await waitFor(() => {
      expect(container.querySelectorAll('[role="radio"][data-ratio]')).toHaveLength(40)
      expect(row(container, 'hi').querySelectorAll('.mark')).toHaveLength(2)
    })
    for (const r of container.querySelectorAll('[role="radio"]')) {
      // The bar is the tax: it starts at the English line and runs to the
      // row's ratio, leftwards when the passage is cheaper than English.
      const bar = r.querySelector('.bar')!
      const at = taxAxisPosition(Number(r.getAttribute('data-ratio')))
      expect(pct(bar, 'left')).toBeCloseTo(Math.min(at, taxAxisPosition(1)), 1)
      expect(pct(bar, 'width')).toBeCloseTo(Math.abs(at - taxAxisPosition(1)), 1)
    }
    const [gpt2, cl100k] = await Promise.all([allStats('gpt2'), allStats('cl100k')])
    const hi = row(container, 'hi')
    const mark = (enc: string) => hi.querySelector(`.mark[data-enc="${enc}"]`)!
    expect(Number(mark('gpt2').getAttribute('data-ratio'))).toBe(
      gpt2.find((s) => s.code === 'hi')!.ratioVsEnglish,
    )
    expect(Number(mark('cl100k').getAttribute('data-ratio'))).toBe(
      cl100k.find((s) => s.code === 'hi')!.ratioVsEnglish,
    )
    // The shrink: GPT-2 furthest right, then GPT-4, then the GPT-4o bar.
    expect(pct(mark('gpt2'), 'left')).toBeGreaterThan(pct(mark('cl100k'), 'left'))
    const bar = hi.querySelector('.bar')!
    expect(pct(mark('cl100k'), 'left')).toBeGreaterThan(pct(bar, 'left') + pct(bar, 'width'))
    expect(pct(row(container, 'en').querySelector('.bar')!, 'width')).toBe(0)
  })

  it('shows and pins the ratios for every tokenizer plotted on a language row', async () => {
    const { container, getByTestId, queryByTestId } = render(MultilingualTax)
    const hit = getByTestId('multilingual-hit-hi')
    const figure = hit.closest('figure')!
    const language = row(container, 'hi')
    await waitFor(() => {
      expect(language).toHaveAttribute('data-ratio')
      expect(language.querySelectorAll('.mark')).toHaveLength(2)
    })
    const ratio = (value: string | null) =>
      Number(value).toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 2 })

    await fireEvent.pointerEnter(hit)
    const tip = getByTestId('multilingual-tip')
    expect(tip).toHaveTextContent('Hindi · tokens vs. English')
    expect(tip).toHaveTextContent(`GPT-2 (2019): ${ratio(language.querySelector('[data-enc="gpt2"]')!.getAttribute('data-ratio'))}×`)
    expect(tip).toHaveTextContent(`GPT-4 (2023): ${ratio(language.querySelector('[data-enc="cl100k"]')!.getAttribute('data-ratio'))}×`)
    expect(tip).toHaveTextContent(`GPT-4o/GPT-5 (since 2024): ${ratio(language.getAttribute('data-ratio'))}×`)
    await fireEvent.pointerLeave(container.querySelector('.ledger')!)
    expect(queryByTestId('multilingual-tip')).toBeNull()

    await fireEvent.click(hit)
    await fireEvent.pointerLeave(container.querySelector('.ledger')!)
    expect(getByTestId('multilingual-tip')).toHaveTextContent('Hindi')
    expect(language).toHaveAttribute('aria-checked', 'true')
    await fireEvent.click(hit)
    expect(queryByTestId('multilingual-tip')).toBeNull()
  })

  it('moves the bar to the chosen tokenizer and marks the other two', async () => {
    const { container, getByTestId } = render(MultilingualTax)
    await fireEvent.click(getByTestId('enc-gpt2'))
    await waitFor(() => {
      const hi = row(container, 'hi')
      expect(hi.querySelector('.badge')!.textContent).toBe('9.0×')
      const encs = [...hi.querySelectorAll('.mark')].map((m) => m.getAttribute('data-enc')).sort()
      expect(encs).toEqual(['cl100k', 'o200k'])
    })
  })

  it('offers six tokenizer buttons and marks only the GPT tokenizers other than the selected one', async () => {
    const { container, getByTestId } = render(MultilingualTax)
    const group = getByTestId('enc-gpt2').closest('[role="group"]')!
    expect([...group.querySelectorAll('button')].map((b) => b.textContent!.trim())).toEqual([
      'GPT-2 (2019)', 'GPT-4 (2023)', 'GPT-4o/GPT-5 (since 2024)', 'Gemma 4 (2026)', 'Qwen 3.5+ (2026)', 'DeepSeek V4 (2026)',
    ])
    await fireEvent.click(getByTestId('enc-gemma4'))
    await waitFor(() => {
      const encs = [...row(container, 'hi').querySelectorAll('.mark')].map((m) => m.getAttribute('data-enc')).sort()
      expect(encs).toEqual(['cl100k', 'gpt2', 'o200k'])
    })
    expect(taxAxisPosition(TAX_AXIS_MIN)).toBe(0)
  })

  // Review P2-1: the family is in the name, not only in the colour.
  it('names each row with its script family and its ratio on all three tokenizers', async () => {
    const { container, getByRole } = render(MultilingualTax)
    await waitFor(() => expect(row(container, 'hi').querySelectorAll('.mark')).toHaveLength(2))
    const radio = getByRole('radio', {
      name: /^Hindi, script family Indic, Thai, Khmer; GPT-4o\/GPT-5 \(since 2024\): 1\.6×/,
    })
    expect(radio).toBe(row(container, 'hi'))
    const name = radio.textContent!.replace(/\s+/g, ' ')
    expect(name).toContain('GPT-4 (2023): 5.5×')
    expect(name).toContain('GPT-2 (2019): 9.0×')
  })

  it('shows the first letter of each passage, so the script reads without colour', () => {
    const { container } = render(MultilingualTax)
    const letter = (code: string) => row(container, code).querySelector('.letter')!
    expect(letter('hi').textContent).toBe('स')
    expect(letter('hi')).toHaveAttribute('lang', 'hi')
    expect(letter('zh-Hans').textContent).toBe('人')
    expect(letter('en').textContent).toBe('A')
    for (const l of UDHR_ARTICLE1) expect(letter(l.code).textContent, l.name).not.toBe('')
  })

  it('moves the choice with ArrowRight, wraps ArrowUp from the first row, and jumps with End', async () => {
    const { container, getByRole } = render(MultilingualTax)
    await waitFor(() =>
      expect(container.querySelectorAll('[role="radio"][data-ratio]')).toHaveLength(40),
    )
    const radios = () => [...getByRole('radiogroup').querySelectorAll<HTMLElement>('[role="radio"]')]
    const checked = () => radios().findIndex((r) => r.getAttribute('aria-checked') === 'true')
    await fireEvent.click(radios()[0])
    await fireEvent.keyDown(radios()[0], { key: 'ArrowRight' })
    await waitFor(() => expect(checked()).toBe(1))
    expect(document.activeElement).toBe(radios()[1])
    await fireEvent.click(radios()[0])
    await fireEvent.keyDown(radios()[0], { key: 'ArrowUp' })
    await waitFor(() => expect(checked()).toBe(39))
    await fireEvent.keyDown(radios()[39], { key: 'Home' })
    await waitFor(() => expect(checked()).toBe(0))
    await fireEvent.keyDown(radios()[0], { key: 'End' })
    await waitFor(() => expect(checked()).toBe(39))
    expect(document.activeElement).toBe(radios()[39])
  })

  it('colours each row by script family and keys every family in the legend', () => {
    const { container } = render(MultilingualTax)
    for (const l of UDHR_ARTICLE1) {
      expect(row(container, l.code)).toHaveAttribute('data-family', scriptFamily(l.script))
    }
    const keys = [...container.querySelectorAll('[data-testid="tax-legend"] [data-family]')]
    expect(keys.map((k) => k.getAttribute('data-family'))).toEqual(SCRIPT_FAMILIES.map((f) => f.id))
    for (const [i, k] of keys.entries()) expect(k.textContent).toContain(SCRIPT_FAMILIES[i].label)
  })
})

// Pass 12, items 2, 5 and 6: short prose, live numbers, citations as links.
describe('MultilingualTax prose (§7)', () => {
  const sentences = (text: string) =>
    text.replace(/\s+/g, ' ').replace(/et al\./g, 'et al').trim().split(/(?<=[.!?])\s/)

  it('states the NFC point with the live Vietnamese counts', async () => {
    const vi = UDHR_ARTICLE1.find((l) => l.code === 'vi')!.text
    const TONES = /[̣̀́̃̉]/g
    const tonesApart = vi.normalize('NFD').replace(/(\p{L})(\p{M}*)/gu, (_, b, marks) =>
      (b + marks.replace(TONES, '')).normalize('NFC') + (marks.match(TONES) ?? []).join(''),
    )
    const [nfc, apart] = await Promise.all([countTokens(vi, 'o200k'), countTokens(tonesApart, 'o200k')])
    const { getByTestId } = render(MultilingualTax)
    const text = getByTestId('tax-nfc').textContent!.replace(/\s+/g, ' ')
    expect(text).toContain(`Vietnamese passage drops from ${apart} GPT-4o tokens to ${nfc}.`)
    expect(text).toContain('Unicode normalization (NFC) merges each mark into its letter')
    expect(text).toMatch(/come from the Unicode UDHR project/)
    expect(text).toMatch(/NFC/)
  })

  it('sums up the studies with the Shan case and three linked citations', () => {
    const { getByTestId } = render(MultilingualTax)
    const p = getByTestId('tax-studies')
    const text = p.textContent!.replace(/\s+/g, ' ').trim()
    expect(text).toMatch(/^Larger studies also find that many languages need far more tokens than English\./)
    expect(text).toContain('With the tokenizer that GPT-4 and ChatGPT shared in 2023,')
    expect(text).toContain('Shan, a language of Myanmar, can need 15 times as many tokens as English for the same text')
    expect(sentences(text)).toHaveLength(3)
    const links = [...p.querySelectorAll('a')]
    expect(links.map((a) => a.getAttribute('href'))).toEqual([
      'https://arxiv.org/abs/2305.15425',
      'https://arxiv.org/abs/2305.13707',
      'https://arxiv.org/abs/2509.05486',
    ])
    expect(links.map((a) => a.textContent!.replace(/\s*\(opens in a new tab\)/, ''))).toEqual([
      'Petrov et al. 2023',
      'Ahia et al. 2023',
      'Lundin et al. 2025',
    ])
  })

  // The chart caption makes four claims; each is checked against the data.
  it('backs the chart caption: GPT-4o narrows the gap, Gemma 4 has the smallest worst case, Qwen and DeepSeek save on Chinese', async () => {
    const { getByTestId, getByRole } = render(MultilingualTax)
    // The essay's own finding sits in the chart caption, not after the citations.
    expect(getByTestId('tax-studies').textContent).not.toMatch(/Newer tokenizers/)
    const caption = getByRole('radiogroup', { name: 'Language' }).closest('figure')!.querySelector('figcaption')!
    const text = caption.textContent!.replace(/\s+/g, ' ')
    expect(text).toMatch(/GPT-4o narrows GPT-4’s gap for every language\./)
    // The reading key sits with the chart it explains, above it.
    const group = getByRole('radiogroup', { name: 'Language' })
    const key = getByTestId('tax-key')
    expect(key.textContent!.replace(/\s+/g, ' ').trim()).toBe(
      'Tokens for the passage relative to English, costliest first. Each bar starts at English, and each gridline doubles the count.',
    )
    expect(getByTestId('tax-legend').compareDocumentPosition(key) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(key.compareDocumentPosition(group) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(text).not.toMatch(/gridline/)
    expect(text).toMatch(/Gemma 4 has the mildest worst case, under three times English\./)
    expect(text).toMatch(/Qwen and DeepSeek, both from Chinese labs, need almost a fifth fewer tokens for Chinese than for English\./)

    const ENCS = ['gpt2', 'cl100k', 'o200k', 'gemma4', 'qwen35', 'deepseek4'] as const
    const [g, c, o, gemma, qwen, deepseek] = await Promise.all(ENCS.map((e) => allStats(e)))
    // Every tokenizer is measured on English plus 39 other passages.
    for (const stats of [g, c, o, gemma, qwen, deepseek]) expect(stats.filter((x) => x.code !== 'en')).toHaveLength(39)
    // (a) GPT-4o's ratio is at or below GPT-4's for every language.
    for (const s of o) {
      expect(s.ratioVsEnglish, `${s.name} o200k vs cl100k`).toBeLessThanOrEqual(c.find((x) => x.code === s.code)!.ratioVsEnglish)
    }
    // (b) Gemma 4's largest ratio is under 3 and the smallest maximum of the six.
    const maxRatio = (stats: typeof o) => Math.max(...stats.map((s) => s.ratioVsEnglish))
    expect(maxRatio(gemma)).toBeLessThan(3)
    for (const [name, stats] of [['gpt2', g], ['cl100k', c], ['o200k', o], ['qwen35', qwen], ['deepseek4', deepseek]] as const) {
      expect(maxRatio(gemma), `Gemma 4 against ${name}`).toBeLessThan(maxRatio(stats))
    }
    // (c) Chinese costs Qwen and DeepSeek between 0.75 and 0.85 of the English count.
    for (const [name, stats] of [['qwen35', qwen], ['deepseek4', deepseek]] as const) {
      const zh = stats.find((s) => s.code === 'zh-Hans')!.ratioVsEnglish
      expect(zh, `${name} zh-Hans`).toBeGreaterThan(0.75)
      expect(zh, `${name} zh-Hans`).toBeLessThan(0.85)
    }
  })

  // Pass 13 (G7): NFC advice that holds in all cases, and the Amharic word mark.
  it('gives the NFC advice and the Amharic count with ordinary spaces', async () => {
    const am = UDHR_ARTICLE1.find((l) => l.code === 'am')!.text
    const [marks, spaces] = await Promise.all([countTokens(am, 'o200k'), countTokens(am.replace(/\u1361/g, ' '), 'o200k')])
    const { getByTestId } = render(MultilingualTax)
    const text = getByTestId('tax-nfc').textContent!.replace(/\s+/g, ' ')
    expect(text).toContain(`its passage takes ${spaces} GPT-4o tokens instead of ${marks}.`)
    // The NFC statements stay together, ahead of the Amharic case.
    expect(text).toContain('Every passage here is normalized this way. Amharic allows a separate saving that NFC does not make:')
    // The advice to count your own text is the readout's, once.
    expect(text).toMatch(/instead of \d+\.$/)
  })

  // G1: a missing space in the headline sentence.
  it('spaces the input-bill clause', async () => {
    const { findByTestId, getByTestId } = render(MultilingualTax)
    await findByTestId('tax-ratio')
    const text = () => getByTestId('tax-ratio').closest('p')!.textContent!.replace(/\s+/g, ' ')
    expect(text()).toContain('as many. Text that ran at this ratio')
    await fireEvent.click(getByTestId('enc-gpt2'))
    await waitFor(() => expect(text()).toContain('as many: any context window'))
  })

  // Pass 13 (R52): one short passage, so the multiplier is stated as a case.
  it('states what the ratio would mean, and that one passage is a small sample', async () => {
    const [hi, en] = await Promise.all(['hi', 'en'].map((c) => countTokens(UDHR_ARTICLE1.find((l) => l.code === c)!.text, 'o200k')))
    const x = (hi / en).toFixed(1)
    const { findByTestId, getByTestId } = render(MultilingualTax)
    await findByTestId('tax-ratio')
    const text = getByTestId('tax-readout').textContent!.replace(/\s+/g, ' ').trim()
    expect(text).toContain(`Hindi needs ${hi} tokens to English’s ${en}, ${x} times as many. Text that ran at this ratio throughout would cost that many times as much to send, and a context window would hold about ${Math.round((en / hi) * 100)}% as much of it as of English.`)
    expect(text).toMatch(/One short passage is a small sample, so count your own text\.$/)
    expect(text).not.toMatch(/any context window|input bill/)
  })

  // Pass 13 (R48b): §10 cites §7 for the four-characters rule.
  it('tests the four-characters rule on five of the passages', async () => {
    const cpt = async (code: string) => {
      const text = UDHR_ARTICLE1.find((l) => l.code === code)!.text
      return ([...text].length / (await countTokens(text, 'o200k'))).toFixed(1)
    }
    const [en, zh, ja, th, am] = await Promise.all(['en', 'zh-Hans', 'ja', 'th', 'am'].map(cpt))
    expect(zh).toBe(ja)
    const { getByTestId } = render(MultilingualTax)
    const p = getByTestId('tax-rule')
    expect(p.textContent!.replace(/\s+/g, ' ').trim()).toBe(
      `A common rule of thumb says four characters to a token. On GPT-4o’s tokenizer the English version of the passage averages ${en}, the Chinese and Japanese versions only about ${zh}, the Thai ${th} and the Amharic ${am}.`,
    )
    expect(p.compareDocumentPosition(getByTestId('tax-studies')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  // Review: with the row out of the box, the chips still say their language.
  it('names the language above the passage, outside its own lang', async () => {
    const { getByTestId } = render(MultilingualTax)
    const label = getByTestId('tax-passage-name')
    expect(label.textContent).toBe('Hindi')
    expect(label.closest('[lang]')).toBeNull()
    // The group around the chips already carries the name for screen readers.
    expect(label).toHaveAttribute('aria-hidden', 'true')
    await fireEvent.click(getByTestId('lang-cs'))
    expect(label.textContent).toBe('Czech')
  })

  // A passage cheaper than English lowers the input bill; it must not say "grows".
  it.each(['gemma4', 'qwen35', 'deepseek4'] as const)('says the bill is smaller for Chinese on %s', async (enc) => {
    const zh = await countTokens(UDHR_ARTICLE1.find((l) => l.code === 'zh-Hans')!.text, enc)
    const { findByTestId, getByTestId } = render(MultilingualTax)
    await findByTestId('tax-ratio')
    await fireEvent.click(getByTestId('lang-zh-Hans'))
    await fireEvent.click(getByTestId(`enc-${enc}`))
    await waitFor(() => expect(getByTestId('tax-tokens').textContent).toBe(String(zh)), { timeout: 20000 })
    const text = getByTestId('tax-readout').textContent!.replace(/\s+/g, ' ')
    expect(text).toContain('as many: here the input bill is smaller than for English, and a context window holds about')
    expect(text).not.toMatch(/grows|any context window/)
  }, 30000)

  // G2: old numbers never sit under a newly chosen tokenizer or language.
  it('says it is counting instead of showing the previous tokenizer’s numbers', async () => {
    const { findByTestId, getByTestId, queryByTestId } = render(MultilingualTax)
    await findByTestId('tax-ratio')
    fireEvent.click(getByTestId('enc-gemma4'))
    await tick()
    expect(queryByTestId('tax-ratio')).toBeNull()
    expect(getByTestId('tax-readout').textContent).toContain('Counting with Gemma 4')
  })

  // G4: the older tokenizers' values are on the page, not only in a tooltip.
  it('prints the other GPT tokenizers’ values under the chart', async () => {
    const { findByTestId, getByTestId, queryByTestId } = render(MultilingualTax)
    await waitFor(async () => {
      const t = (await findByTestId('tax-others')).textContent!.replace(/\s+/g, ' ')
      expect(t).toContain('GPT-2 (2019) 9.0×')
      expect(t).toContain('GPT-4 (2023) 5.5×')
    })
    await fireEvent.click(getByTestId('lang-en'))
    await waitFor(() => expect(queryByTestId('tax-others')).toBeNull())
  })

  // G4: passage and read-out come before the long chart caption.
  it('puts the chart caption below the passage and read-out', async () => {
    const { container, findByTestId } = render(MultilingualTax)
    const readout = await findByTestId('tax-ratio')
    const caption = container.querySelector('figure.chart > figcaption')!
    for (const el of [container.querySelector('.passage')!, readout]) {
      expect(el.compareDocumentPosition(caption) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    }
  })

  // G5: forty rows in cost order need an alphabetical way in.
  it('finds a language from an alphabetical select, and offers the tokenizers as a select too', async () => {
    const { getByLabelText, getByTestId } = render(MultilingualTax)
    const find = getByLabelText('Find your language') as HTMLSelectElement
    const names = [...find.options].map((o) => o.textContent!.trim())
    expect(names).toHaveLength(UDHR_ARTICLE1.length)
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, 'en')))
    expect(find.value).toBe('hi')
    await fireEvent.change(find, { target: { value: 'cs' } })
    expect(getByTestId('lang-cs')).toHaveAttribute('aria-checked', 'true')
    await fireEvent.click(getByTestId('lang-de'))
    expect(find.value).toBe('de')
    const tok = getByLabelText('Tokenizer', { selector: 'select' }) as HTMLSelectElement
    expect(tok.options).toHaveLength(6)
    await fireEvent.change(tok, { target: { value: 'cl100k' } })
    expect(getByTestId('enc-cl100k')).toHaveAttribute('aria-pressed', 'true')
  })

  // G9: why the Amharic chips are fragments. Checked letter by letter.
  it('says GPT-4o gives no Amharic letter a token of its own, and it is so', async () => {
    const am = UDHR_ARTICLE1.find((l) => l.code === 'am')!.text
    const tokens = await tokenize(am, 'o200k')
    expect(tokens.filter((t) => /(?=\p{L})\p{Script=Ethiopic}/u.test(t.text))).toEqual([])
    const { getByTestId, queryByTestId } = render(MultilingualTax)
    await fireEvent.click(getByTestId('lang-am'))
    await waitFor(() => expect(getByTestId('tax-letters').textContent).toContain('GPT-4o gives no letter in this Amharic passage a token of its own.'))
    await fireEvent.click(getByTestId('enc-cl100k'))
    // Wait for the new numbers: the sentence also vanishes while counting.
    const cl100k = String(await countTokens(am, 'cl100k'))
    await waitFor(() => expect(getByTestId('tax-tokens').textContent).toBe(cl100k))
    expect(queryByTestId('tax-letters')).toBeNull()
  })

  // G8: the source's stray full stop after the first Hungarian word.
  it('ships the Hungarian passage without the stray full stop', async () => {
    const hu = UDHR_ARTICLE1.find((l) => l.code === 'hu')!.text
    expect(hu.startsWith('Minden emberi lény')).toBe(true)
    expect(await countTokens(hu, 'o200k')).toBe(62)
  })

  it('leaves the older tokenizers’ Hindi ratios to the chart', async () => {
    const { container, findByTestId } = render(MultilingualTax)
    await findByTestId('tax-ratio')
    const prose = [...container.querySelectorAll('p')].map((p) => p.textContent).join(' ')
    expect(prose).not.toMatch(/9\.0 times|5\.5 times/)
  })
})
