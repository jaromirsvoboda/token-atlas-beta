import { cacheEstimate } from './cost'
import { describe, it, expect, afterEach, beforeEach } from 'vitest'
import { render, fireEvent, waitFor } from '@testing-library/svelte'
import RequestLedger from './RequestLedger.svelte'
import CostCalculator from './CostCalculator.svelte'
import CachingSimulator from './CachingSimulator.svelte'
import CostReference from './CostReference.svelte'
import { liveOverlay } from './data/livePrices.svelte'
import { MODEL_PRICES } from './data/pricing'
import { formatUsd, MAX_COUNT } from './cost'

import { bill } from './billState.svelte'
import { isEncodingLoaded } from './tokenize'

// The model and reply length are shared by the figures, so reset them.
beforeEach(() => {
  bill.modelId = null
  bill.replyTokens = 200
})

describe('RequestLedger: live prices landing', () => {
  afterEach(() => {
    liveOverlay.prices = null
  })

  // The default text's count is precomputed, so no tokenizer is loaded: new
  // prices must not set off a recount, which would blank the totals and speak.
  it('keeps the count and stays silent when the live prices arrive', async () => {
    const { getByTestId, getByRole } = render(RequestLedger)
    const total = getByTestId('ledger-total-tokens')
    await waitFor(() => expect(total.textContent).toBe('5,525'))
    expect(isEncodingLoaded('o200k')).toBe(false)
    getByTestId('ledger-system').focus()
    const seen: string[] = []
    const observer = new MutationObserver(() => seen.push(total.textContent ?? ''))
    observer.observe(total, { characterData: true, childList: true, subtree: true })
    const opus = MODEL_PRICES.find((m) => m.id === 'claude-opus-5-6')!
    liveOverlay.prices = { [opus.id]: { inputPerM: opus.inputPerM, outputPerM: opus.outputPerM } }
    await new Promise((r) => setTimeout(r, 900))
    observer.disconnect()
    expect(seen).not.toContain('…')
    expect(getByRole('status').textContent).toBe('')
  })
})

describe('RequestLedger', () => {
  afterEach(() => {
    liveOverlay.prices = null
  })

  it('prices the complete editable request and follows calculator text', async () => {
    const { getByTestId } = render(RequestLedger)
    await waitFor(() => expect(Number(getByTestId('ledger-user-tokens').textContent)).toBeGreaterThan(0))
    const before = getByTestId('ledger-total-tokens').textContent
    await fireEvent.input(getByTestId('ledger-tools'), { target: { value: '2200' } })
    await waitFor(() => expect(getByTestId('ledger-total-tokens').textContent).not.toBe(before))
    window.dispatchEvent(new CustomEvent('atlas-cost-text', { detail: 'hello' }))
    await waitFor(() => expect(getByTestId('ledger-user-tokens')).toHaveTextContent('1'))
  })

  it('uses verified Sonnet tool prompt counts only while tools are supplied', async () => {
    const { getByTestId, container } = render(RequestLedger)
    await fireEvent.change(getByTestId('ledger-model'), { target: { value: 'claude-sonnet-4-6' } })
    await waitFor(() => expect(container.querySelector('.stack .slice-2')?.getAttribute('title')).toContain('497 tokens'))
    await fireEvent.change(getByTestId('ledger-tool-choice'), { target: { value: 'any' } })
    await waitFor(() => expect(container.querySelector('.stack .slice-2')?.getAttribute('title')).toContain('589 tokens'))
    await fireEvent.input(getByTestId('ledger-tools'), { target: { value: '0' } })
    await waitFor(() => expect(container.querySelector('.stack .slice-2')?.getAttribute('title')).toContain('0 tokens'))
  })

  // Technical review P2-2: the ledger agreed with the table for o200k models only.
  it('counts the message with the selected model’s own tokenizer', async () => {
    const { getByTestId, container } = render(RequestLedger)
    await fireEvent.change(getByTestId('ledger-model'), { target: { value: 'gpt-5.5' } })
    // Default text: 30 cl100k tokens against 20 o200k (facts.md #52; technical P2-2).
    await waitFor(() => expect(getByTestId('ledger-user-tokens')).toHaveTextContent('20'))
    expect(container.textContent).toContain('User message (o200k_base)')
    await fireEvent.change(getByTestId('ledger-model'), { target: { value: 'claude-opus-5-6' } })
    await waitFor(() => expect(getByTestId('ledger-user-tokens')).toHaveTextContent('20'))
    expect(container.textContent).toContain('User message (o200k estimate)')
  })

  // Technical review P1-3: the ledger priced from the snapshot while the
  // table above used the live rates.
  it('prices through the same live overlay as the table', async () => {
    const opus = MODEL_PRICES.find((m) => m.id === 'claude-opus-5-6')!
    liveOverlay.prices = { [opus.id]: { inputPerM: opus.inputPerM * 2, outputPerM: opus.outputPerM * 2 } }
    const { getByTestId } = render(RequestLedger)
    await fireEvent.change(getByTestId('ledger-model'), { target: { value: opus.id } })
    await waitFor(() => expect(Number(getByTestId('ledger-user-tokens').textContent)).toBeGreaterThan(0))
    const input = Number(getByTestId('ledger-total-usd').getAttribute('data-input-tokens'))
    // Defaults: 1,500 reserved output tokens.
    expect(Number(getByTestId('ledger-total-usd').getAttribute('data-usd'))).toBeCloseTo(
      (input * opus.inputPerM * 2 + 200 * opus.outputPerM * 2) / 1e6,
    )
  })

  it('gives an exact count route for each provider, OpenAI included', () => {
    const text = render(CostReference).container.textContent ?? ''
    expect(text).toContain('POST /v1/responses/input_tokens')
    expect(text).toContain('POST /v1/messages/count_tokens')
    expect(text).toContain('count_tokens call')
    // Editor-in-chief P2-2: say whether the ~30% is applied to the Claude rows.
    expect(text).toMatch(/approximately 30%[^.]*so the counts here do not add it/)
  })
})

// Pass 11 decision 1: §8 states each of these once, in "How to count exactly"
// (since wave 3 a table in the reference panel, CostReference).
// Rendered text only; tooltips may repeat a short form.
describe('§8 states each counting caveat once', () => {
  it('across the calculator, ledger, formatting and caching widgets and the reference panel', async () => {
    const text = [CostCalculator, RequestLedger, CachingSimulator]
      .map((c) => render(c).container.textContent ?? '')
      .concat(render(CostReference).container.textContent ?? '')
      .join('\n')
    const count = (re: RegExp) => text.match(re)?.length ?? 0
    expect(count(/approximately 30% more/g)).toBe(1)
    // The Gemma caveat (the open tokenizers do not cover priced Gemini models)
    // sits once, in the reference panel; the footer names the Gemma 4 stand-in
    // once, as the proxy's name, not as a caveat. No other prose says Gemma.
    expect(count(/open Gemma tokenizers/g)).toBe(1)
    expect(count(/Gemma 4 tokenizer/g)).toBe(1)
    // (The table's "Gemma 4 estimate" cell labels are labels, not prose.)
    expect(count(/Gemma(?! 4 estimate)/g)).toBe(2)
    expect(count(/\/v1\/messages\/count_tokens/g)).toBe(1)
    expect(count(/\/v1\/responses\/input_tokens/g)).toBe(1)
  })

  // a11y P2-10 / design P2-10: the bar is decoration; the table below is the
  // chart's key, one swatch per part, and the thin bar is named and spoken.
  it('keys the bar to the table and hides the bar itself from screen readers', () => {
    const { container, getByRole, getAllByRole } = render(RequestLedger)
    const stack = container.querySelector('.stack')!
    expect(stack).toHaveAttribute('aria-hidden', 'true')
    expect(stack).not.toHaveAttribute('role')
    const slices = stack.querySelectorAll('.slice')
    const table = getByRole('table')
    expect(table.querySelector('caption')?.textContent).toMatch(/request/i)
    const heads = getAllByRole('rowheader')
    expect(heads).toHaveLength(slices.length)
    heads.forEach((th, i) => {
      const swatch = th.querySelector('.swatch')
      expect(swatch, `row ${i} has no swatch`).not.toBeNull()
      expect(swatch).toHaveClass(`slice-${i}`)
      expect(swatch).toHaveAttribute('aria-hidden', 'true')
      expect(slices[i]).toHaveClass(`slice-${i}`)
    })
  })

  // The dollar bar: tokens times rate, so the reserved output's cost share
  // is larger than its token share.
  it('sizes the dollar bar by tokens times rate', async () => {
    const { getByTestId } = render(RequestLedger)
    await waitFor(() => expect(Number(getByTestId('ledger-user-tokens').textContent)).toBeGreaterThan(0))
    const usdEl = getByTestId('ledger-total-usd')
    const input = Number(usdEl.getAttribute('data-input-tokens'))
    const total = Number(usdEl.getAttribute('data-usd'))
    const opus = MODEL_PRICES.find((m) => m.id === 'claude-opus-5-6')!
    const outUsd = (200 * opus.outputPerM) / 1e6
    const width = parseFloat((getByTestId('ledger-usd-out') as HTMLElement).style.width)
    expect(width).toBeCloseTo((outUsd / total) * 100, 3)
    expect(width).toBeGreaterThan((200 / (input + 200)) * 100)
    // Ledger C-161: every number in the caption comes from the totals line's rates.
    const inUsd = (input * opus.inputPerM) / 1e6
    expect(inUsd + outUsd).toBeCloseTo(total, 9)
    const caption = getByTestId('ledger-bars').querySelector('figcaption')?.textContent ?? ''
    expect(caption).toContain(`input comes to $${inUsd.toFixed(4)} and the reply to ${formatUsd(outUsd)}`)
    const shares = [...getByTestId('ledger-bars').querySelectorAll('.bar-share')].map((e) => e.textContent)
    expect(shares).toEqual([`reply ${((200 / (input + 200)) * 100).toFixed(0)}%`, `reply ${((outUsd / total) * 100).toFixed(0)}%`])
    expect(getByTestId('ledger-dollars').querySelector('[aria-hidden="true"]')).not.toBeNull()
  })

  it('shows the exact provider tool-prompt figures as visible text in the row, not in the prose', async () => {
    const { getByTestId, container } = render(RequestLedger)
    await fireEvent.change(getByTestId('ledger-model'), { target: { value: 'claude-sonnet-4-6' } })
    await waitFor(() => expect(getByTestId('ledger-tool-note').textContent).toContain('497 tokens with tool choice auto or none; 589 with any or tool'))
    await fireEvent.change(getByTestId('ledger-model'), { target: { value: 'claude-opus-5-6' } })
    await fireEvent.change(getByTestId('ledger-tool-choice'), { target: { value: 'any' } })
    await waitFor(() => expect(getByTestId('ledger-tool-note').textContent).toMatch(/entered as zero.*real total can be higher/))
    expect(container.querySelector('.sources')?.previousElementSibling?.textContent).not.toMatch(/497|589|286/)
  })

  // Pass 12: only Anthropic publishes its tool-use prompt, so the choice
  // that selects between its figures shows only where a figure exists.
  it('offers the tool-choice control only for models with a published tool-prompt figure', async () => {
    const { getByTestId, queryByTestId } = render(RequestLedger)
    await fireEvent.change(getByTestId('ledger-model'), { target: { value: 'gpt-6.3-astra' } })
    await waitFor(() => expect(queryByTestId('ledger-tool-choice')).toBeNull())
    await fireEvent.change(getByTestId('ledger-model'), { target: { value: 'claude-haiku-5-5' } })
    await waitFor(() => expect(queryByTestId('ledger-tool-choice')).not.toBeNull())
    await fireEvent.change(getByTestId('ledger-model'), { target: { value: 'gemini-4-carbon' } })
    await waitFor(() => expect(queryByTestId('ledger-tool-choice')).toBeNull())
  })

  it('says whose tool-use prompt size is published, without claiming it for every provider', () => {
    const { container } = render(RequestLedger)
    const prose = container.querySelector('.sources')?.previousElementSibling?.textContent ?? ''
    expect(prose).toContain('Anthropic publishes the size of the tool-use prompt it adds when tools are present; the row shows it where Anthropic gives a figure.')
    expect(prose).not.toMatch(/a few hundred/)
  })

  it('hides the dollar bar when the request costs nothing', async () => {
    const { getByTestId, queryByTestId } = render(RequestLedger)
    await waitFor(() => expect(getByTestId('ledger-dollars')).toBeTruthy())
    for (const id of ['system', 'tools', 'framing', 'history', 'output']) await fireEvent.input(getByTestId(`ledger-${id}`), { target: { value: '0' } })
    window.dispatchEvent(new CustomEvent('atlas-cost-text', { detail: '' }))
    await waitFor(() => expect(queryByTestId('ledger-dollars')).toBeNull())
  })

  it('names the context-window bar and speaks its value in tokens', async () => {
    const { getByRole, getByTestId } = render(RequestLedger)
    const bar = getByRole('progressbar', { name: 'Share of the context window' })
    await fireEvent.change(getByTestId('ledger-window'), { target: { value: '200000' } })
    await waitFor(() => expect(bar.getAttribute('aria-valuetext')).toMatch(/^[\d,]+ of 200,000 tokens$/))
  })
})

// Ledger C-181: reasoning shares the output cap and can end a request empty.
describe('RequestLedger thinking paragraph', () => {
  it('quotes both providers on the shared output cap', () => {
    const { getByTestId } = render(RequestLedger)
    const text = getByTestId('ledger-thinking').textContent ?? ''
    expect(text).toContain('before any visible output tokens are produced')
    expect(text).toContain('25,000 tokens')
    expect(text).toContain('max_tokens')
  })
})

describe('RequestLedger: the month and what would cut it', () => {
  const usd = (el: HTMLElement) => Number(el.getAttribute('data-usd'))
  async function ready() {
    const view = render(RequestLedger)
    await waitFor(() => expect(Number(view.getByTestId('ledger-user-tokens').textContent)).toBeGreaterThan(0))
    return view
  }

  it('multiplies one request by the requests a month and works each remedy from it', async () => {
    const { getByTestId } = await ready()
    const one = usd(getByTestId('ledger-total-usd'))
    expect(usd(getByTestId('ledger-month-usd'))).toBeCloseTo(one * 10_000, 6)
    expect(usd(getByTestId('ledger-cut-batch'))).toBeCloseTo(one * 5_000, 6)
    // Half of the 200-token reply at Opus 5.6's $20.
    expect(usd(getByTestId('ledger-cut-reply'))).toBeCloseTo(100 * 10_000 * 20 / 1e6, 9)
    const opus = MODEL_PRICES.find((m) => m.id === 'claude-opus-5-6')!
    const input = Number(getByTestId('ledger-total-usd').getAttribute('data-input-tokens'))
    const prefix = 800 + 1200 + 285 + 3000
    const cache = cacheEstimate(opus, prefix, input - prefix, 10_000, 0.8)
    expect(usd(getByTestId('ledger-cut-cache'))).toBeCloseTo(cache.naiveUsd - cache.cachedUsd, 6)
    expect(getByTestId('ledger-cut-model').textContent).toContain('Claude Sonnet 5.6')
    // By hand at Opus 5.6: $213.00 uncached less $62.93 cached.
    expect(usd(getByTestId('ledger-cut-cache'))).toBeCloseTo(150.07, 2)
    const first = getByTestId('ledger-cuts').querySelector('li')!
    expect(first).toBe(getByTestId('ledger-cut-cache'))
    expect(first.querySelector('span')!.textContent).toBe('Cache everything before the new message (80% hits)')
    await fireEvent.input(getByTestId('ledger-monthly'), { target: { value: '100' } })
    expect(usd(getByTestId('ledger-month-usd'))).toBeCloseTo(one * 100, 6)
  })

  it('follows a model and reply length chosen in another figure', async () => {
    const { getByTestId } = await ready()
    bill.modelId = 'deepseek-flash'
    bill.replyTokens = 1000
    await waitFor(() => expect((getByTestId('ledger-model') as HTMLSelectElement).value).toBe('deepseek-flash'))
    expect((getByTestId('ledger-output') as HTMLInputElement).value).toBe('1000')
    await waitFor(() => expect(usd(getByTestId('ledger-cut-reply'))).toBeCloseTo(500 * 10_000 * 1.2 / 1e6, 9))
  })

  it('passes a model chosen here to the other figures', async () => {
    const { getByTestId } = await ready()
    await fireEvent.change(getByTestId('ledger-model'), { target: { value: 'gpt-6-luna' } })
    expect(bill.modelId).toBe('gpt-6-luna')
    await fireEvent.input(getByTestId('ledger-output'), { target: { value: '900' } })
    expect(bill.replyTokens).toBe(900)
  })

  it('lets the reply box be emptied and retyped', async () => {
    const { getByTestId } = await ready()
    const box = getByTestId('ledger-output') as HTMLInputElement
    await fireEvent.input(box, { target: { value: '' } })
    expect(box.value).toBe('')
    expect(bill.replyTokens).toBe(0)
    await fireEvent.input(box, { target: { value: '800' } })
    expect(box.value).toBe('800')
    expect(bill.replyTokens).toBe(800)
    // A length chosen in another figure still arrives in the box.
    bill.replyTokens = 350
    await waitFor(() => expect(box.value).toBe('350'))
  })

  it('puts the editable request table ahead of everything it changes', async () => {
    const { getByTestId } = await ready()
    for (const id of ['ledger-bars', 'ledger-total-usd', 'ledger-month-usd', 'ledger-cuts']) {
      expect(getByTestId('ledger-output').compareDocumentPosition(getByTestId(id)) & Node.DOCUMENT_POSITION_FOLLOWING, id).toBeTruthy()
    }
  })

  it('names a chosen next step down, not the nearest cheaper row', async () => {
    const { getByTestId, queryByTestId } = await ready()
    const step = async (id: string) => {
      await fireEvent.change(getByTestId('ledger-model'), { target: { value: id } })
      await waitFor(() => expect(Number(getByTestId('ledger-user-tokens').textContent)).toBeGreaterThan(0))
      return queryByTestId('ledger-cut-model')?.querySelector('span')?.textContent ?? null
    }
    expect(await step('gpt-6.3-astra')).toBe('Move to GPT-6.2 Sol, at the same token counts')
    expect(await step('gpt-6.2-sol')).toBe('Move to GPT-6 Luna, at the same token counts')
    expect(await step('claude-opus-5-6')).toBe('Move to Claude Sonnet 5.6, at the same token counts')
    expect(await step('gpt-6-luna')).toBeNull()
  })

  it('switches the whole request to the long rate and says so', async () => {
    const { getByTestId, queryByTestId } = await ready()
    await fireEvent.change(getByTestId('ledger-model'), { target: { value: 'claude-haiku-5-5' } })
    await waitFor(() => expect(Number(getByTestId('ledger-user-tokens').textContent)).toBeGreaterThan(0))
    expect(queryByTestId('ledger-long-note')).toBeNull()
    await fireEvent.input(getByTestId('ledger-history'), { target: { value: '150000' } })
    const input = Number(getByTestId('ledger-total-usd').getAttribute('data-input-tokens'))
    expect(usd(getByTestId('ledger-total-usd'))).toBeCloseTo((input * 0.5 + 200 * 2.5) / 1e6, 12)
    expect(getByTestId('ledger-long-note')).toHaveTextContent('100,000 input tokens')
    expect(getByTestId('ledger-long-note')).toHaveTextContent('$0.50 in and $2.50 out per million')
  })

  it('labels a Gemini row with the tokenizer it is counted with', async () => {
    const { getByTestId, container } = await ready()
    // A typed message: no precomputed count, so Gemma 4's table has to load.
    window.dispatchEvent(new CustomEvent('atlas-cost-text', { detail: 'typed by a reader, over and over' }))
    await waitFor(() => expect(getByTestId('ledger-user-tokens').textContent).toMatch(/^[1-9]/))
    await fireEvent.change(getByTestId('ledger-model'), { target: { value: 'gemini-4-neon' } })
    expect(container.textContent).toContain('User message (Gemma 4 estimate)')
    // The o200k count must not stand under the Gemma label while it loads.
    expect(getByTestId('ledger-user-tokens').textContent).not.toMatch(/^[1-9]/)
  })
})

describe('RequestLedger: notes, fields and what a screen reader hears', () => {
  async function ready() {
    const view = render(RequestLedger)
    await waitFor(() => expect(Number(view.getByTestId('ledger-user-tokens').textContent)).toBeGreaterThan(0))
    return view
  }

  it('says how to spend less on thinking', () => {
    const { getByTestId } = render(RequestLedger)
    expect(getByTestId('ledger-thinking').textContent).toContain('To spend less on thinking, lower the effort or thinking-level setting your provider offers, and check that the answers hold up.')
  })

  it('leaves the reply key to the swatches and bar labels', async () => {
    const { getByTestId } = await ready()
    const caption = getByTestId('ledger-bars').querySelector('figcaption')!.textContent!
    expect(caption).not.toContain('Rust')
    expect(caption.trim()).toMatch(/^In dollars the input comes to/)
  })

  it('announces the totals after a change, and nothing on load', async () => {
    const { getByTestId, getByRole } = await ready()
    const live = getByRole('status')
    // Past the announcer's delay: counting the message must not speak.
    await new Promise((r) => setTimeout(r, 900))
    expect(live.textContent).toBe('')
    getByTestId('ledger-system').focus()
    await fireEvent.input(getByTestId('ledger-system'), { target: { value: '1800' } })
    await waitFor(() => expect(live.textContent).toBe('6,525 tokens in all, $0.0293 for one request, $293.00 a month.'), { timeout: 2000 })
  })

  // The model and reply length are shared, and their figures announce their own.
  it('leaves changes made in another figure unannounced', async () => {
    const { getByTestId, getByRole } = await ready()
    const live = getByRole('status')
    const pause = () => new Promise((r) => setTimeout(r, 900))
    bill.modelId = 'claude-sonnet-5-6'
    await pause()
    expect(live.textContent).toBe('')
    // Coming into the ledger says nothing either; a change there does.
    getByTestId('ledger-system').focus()
    await pause()
    expect(live.textContent).toBe('')
    await fireEvent.input(getByTestId('ledger-system'), { target: { value: '1800' } })
    // Leaving before the delay is out does not drop the reader's own change.
    getByTestId('ledger-system').blur()
    await waitFor(() => expect(live.textContent).toContain('6,525 tokens in all'), { timeout: 2000 })
    const said = live.textContent
    bill.replyTokens = 900
    await pause()
    expect(live.textContent).toBe(said)
  })

  it('puts the tool-use note under the table and names its subject', async () => {
    const { getByTestId, getByRole } = await ready()
    const note = getByTestId('ledger-tool-note')
    expect(getByRole('table').contains(note)).toBe(false)
    expect(getByRole('table').compareDocumentPosition(note) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(note.textContent).toMatch(/^Tool-use prompt: 285 tokens/)
  })

  it('shows the clamped figure it bills once a field is left', async () => {
    const { getByTestId } = await ready()
    for (const id of ['system', 'tools', 'framing', 'history', 'monthly']) {
      const box = getByTestId(`ledger-${id}`) as HTMLInputElement
      expect(box.max, id).toBe(String(MAX_COUNT))
      for (const [typed, held] of [['1e15', String(MAX_COUNT)], ['-500000', '0']]) {
        await fireEvent.input(box, { target: { value: typed } })
        await fireEvent.change(box)
        await waitFor(() => expect(box.value, `${id} ${typed}`).toBe(held))
      }
    }
  })

  it('gives its heading the id the section contents link to', () => {
    const { container } = render(RequestLedger)
    expect(container.querySelector('h3#cost-request')?.textContent).toBe('What a request contains')
  })
})
