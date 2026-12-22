import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, fireEvent, waitFor } from '@testing-library/svelte'
import CostCalculator from './CostCalculator.svelte'
import { MODEL_PRICES, PRICING_VERIFIED } from './data/pricing'
import { pricesOn, todayIso } from './data/pricing'
import { keptAtPublishedRate, liveOverlay } from './data/livePrices.svelte'
import { bill } from './billState.svelte'
import { LITELLM_URL } from './data/livePricing'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const totalUsd = (el: HTMLElement) => Number(el.getAttribute('data-total-usd'))

// The table resolves dated price changes against the viewer's date when it
// mounts; pin the clock for the render only.
function renderOn(year: number, monthIndex: number, day: number) {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(year, monthIndex, day, 12))
  try {
    return render(CostCalculator)
  } finally {
    vi.useRealTimers()
  }
}

describe('CostCalculator (§8)', () => {
  afterEach(() => {
    vi.useRealTimers()
    liveOverlay.prices = null
    bill.modelId = null
    bill.replyTokens = 200
  })

  it('renders a row with a cost for every priced model', async () => {
    const { getByTestId } = render(CostCalculator)
    await waitFor(() => {
      for (const m of MODEL_PRICES) {
        expect(getByTestId(`cost-${m.id}`)).toBeInTheDocument()
        expect(totalUsd(getByTestId(`cost-${m.id}`))).toBeGreaterThan(0)
      }
      // The Gemini and DeepSeek rows wait for their vocabularies to be built
      // (seconds, not milliseconds), so the default 1 s wait is too short.
    }, { timeout: 15000 })
  }, 30000)

  it('a cheaper model shows a lower total than a pricier one', async () => {
    const { getByTestId } = render(CostCalculator)
    await waitFor(() => {
      expect(totalUsd(getByTestId('cost-gpt-4o'))).toBeGreaterThan(0)
      expect(totalUsd(getByTestId('cost-gpt-6-luna'))).toBeGreaterThan(0)
    })
    expect(totalUsd(getByTestId('cost-gpt-6-luna'))).toBeLessThan(
      totalUsd(getByTestId('cost-gpt-4o')),
    )
  })

  it('recomputes when the input text changes', async () => {
    const { getByTestId, findByTestId } = render(CostCalculator)
    await findByTestId('cost-gpt-4o')
    const before = totalUsd(getByTestId('cost-gpt-4o'))
    await fireEvent.input(getByTestId('cost-input'), { target: { value: 'hi' } })
    await waitFor(() => expect(totalUsd(getByTestId('cost-gpt-4o'))).not.toBe(before))
  })

  it('scales the cost by the number of requests', async () => {
    const { getByTestId, findByTestId } = render(CostCalculator)
    await findByTestId('cost-gpt-4o')
    const before = totalUsd(getByTestId('cost-gpt-4o'))
    await fireEvent.change(getByTestId('requests-select'), {
      target: { value: '1000000' },
    })
    await waitFor(() =>
      expect(totalUsd(getByTestId('cost-gpt-4o'))).toBeGreaterThan(before),
    )
  })

  it('says what the typed text costs out of the total', async () => {
    const { getByTestId } = render(CostCalculator)
    const line = () => getByTestId('cost-readout').textContent!.replace(/\s+/g, ' ')
    await waitFor(() => expect(line()).toMatch(/^Sent 1,000 times to .+, your text costs (≈ )?\$[\d.,]+ of the (≈ )?\$[\d.,]+\. The rest is the replies\./), { timeout: 15000 })
    // The two amounts are the picked row's own input cost and total.
    const row = getByTestId(`row-${MODEL_PRICES[0].id}`)
    const cells = () => [row.querySelector('td.split'), row.querySelector(`[data-testid^="cost-"]`)].map((c) => c!.textContent!.replace(/[^$\d.,]/g, ''))
    expect(line().match(/\$[\d.,]*\d/g)).toEqual(cells())
    // One request is named as such, so the price never reads as per 1,000.
    await fireEvent.change(getByTestId('requests-select'), { target: { value: '1' } })
    await waitFor(() => expect(line()).toMatch(/^Sent once to .+\. The rest is the reply\./))
    expect(line().match(/\$[\d.,]*\d/g)).toEqual(cells())
    const before = line()
    await fireEvent.input(getByTestId('cost-input'), { target: { value: 'hi' } })
    await waitFor(() => expect(line()).not.toBe(before))
  }, 30000)

  it('follows the model and reply length shared by §8', async () => {
    const other = MODEL_PRICES.find((m) => m.id === 'gpt-5.5') ?? MODEL_PRICES[1]
    const { getByTestId } = render(CostCalculator)
    bill.modelId = other.id
    bill.replyTokens = 1500
    await waitFor(() => expect(getByTestId('cost-readout').textContent).toContain(`to ${other.name},`))
    expect((getByTestId('output-select') as HTMLSelectElement).value).toBe('1500')
    await fireEvent.change(getByTestId('output-select'), { target: { value: '4000' } })
    expect(bill.replyTokens).toBe(4000)
    bill.replyTokens = 321
    await waitFor(() => expect((getByTestId('output-custom') as HTMLInputElement).value).toBe('321'))
  })

  it('falls back to the first row for a model id the table does not have', () => {
    bill.modelId = 'no-such-model'
    const { getByTestId } = render(CostCalculator)
    expect(getByTestId('cost-readout').textContent).toContain('your text costs')
  })

  it('warns beside the table that Claude counts run low, and folds the fine print', () => {
    const { getByTestId } = render(CostCalculator)
    const note = getByTestId('estimate-note')
    expect(note.textContent!.replace(/\s+/g, ' ')).toContain('Claude counts here run low')
    // Scoped to the models the September 2026 article measured (Opus 4.8 to Fable 5.1).
    expect(note.textContent!.replace(/\s+/g, ' ')).toContain('Claude models from Opus 4.8 to Fable 5.1 counted about 1.4 to 1.7 times as many tokens as o200k')
    expect(note.textContent).not.toContain('4.7')
    // o200k is not the stand-in for every other row (DeepSeek).
    expect(note.textContent!.replace(/\s+/g, ' ')).toContain('o200k stands in for the first two and the Gemma 4 tokenizer for Gemini')
    expect(note.querySelector('a')!.getAttribute('href')).toContain('playcode.io')
    const fine = getByTestId('cost-fine') as HTMLDetailsElement
    expect(fine.open).toBe(false)
    expect(fine.contains(getByTestId('cost-notes'))).toBe(true)
    expect(fine.contains(getByTestId('price-disclaimer'))).toBe(true)
    expect(fine.contains(note)).toBe(false)
  })

  it('announces the summary after the reader changes something, not on load', async () => {
    const { getByTestId, container } = render(CostCalculator)
    await waitFor(() => expect(getByTestId('cost-readout').textContent).toContain('replies'), { timeout: 15000 })
    const status = container.querySelector('[role="status"]')!
    await new Promise((r) => setTimeout(r, 1500))
    expect(status.textContent).toBe('')
    await fireEvent.input(getByTestId('cost-input'), { target: { value: 'hi' } })
    // Typed text is what brings the tokenizers in.
    await waitFor(() => expect(status.textContent).toMatch(/tokens; cheapest .+ dearest /), { timeout: 25000 })
  }, 60000)

  it('shows a dated price disclaimer', () => {
    const { getByTestId } = render(CostCalculator)
    // Derived from the dataset rather than pinned: pricing.test.ts pins the
    // actual date; this test only cares that the disclaimer renders it.
    expect(getByTestId('price-disclaimer')).toHaveTextContent(PRICING_VERIFIED)
  })

  it('flags Claude/Gemini token counts as estimated, but not the exact ones', () => {
    const { getByTestId, queryByTestId } = render(CostCalculator)
    // Claude has no client-side tokenizer → count is an o200k-proxy estimate.
    expect(getByTestId('estimated-claude-opus-5-6')).toBeInTheDocument()
    expect(getByTestId('estimated-gemini-4-carbon')).toBeInTheDocument()
    expect(getByTestId('estimated-gpt-6.3-astra')).toBeInTheDocument()
    // OpenAI models with a published tokenizer are exact → no estimate badge.
    expect(queryByTestId('estimated-gpt-4o')).toBeNull()
    expect(queryByTestId('estimated-gpt-5.5')).toBeNull()
  })

  it('marks the token cell of an estimated model with the ≈ sign', async () => {
    const { findByTestId } = render(CostCalculator)
    const cell = await findByTestId('tokens-claude-opus-5-6')
    expect(cell.textContent).toContain('≈')
  })

  it('names each model tokenizer in its own column', async () => {
    const { findByTestId, getByTestId } = render(CostCalculator)
    expect((await findByTestId('tokenizer-gpt-4o')).textContent).toContain('o200k')
    expect(getByTestId('tokenizer-deepseek-flash').textContent).toContain('DeepSeek V4')
  })

  it('the default text actually splits the tokenizers (not one repeated count)', async () => {
    const { findByTestId, getByTestId } = render(CostCalculator)
    await findByTestId('tokens-gpt-4o')
    await waitFor(() => {
      const o200k = getByTestId('tokens-gpt-4o').textContent // o200k
      const gemma = getByTestId('tokens-gemini-4-carbon').textContent // Gemma 4
      expect(new Set([o200k, gemma?.replace(/[^\d,]/g, '')]).size).toBeGreaterThan(1)
    })
  })

  it('adds output to the total and responds to the output presets', async () => {
    const { getByTestId } = render(CostCalculator)
    await waitFor(() => expect(totalUsd(getByTestId('cost-gpt-4o'))).toBeGreaterThan(0))
    const short = totalUsd(getByTestId('cost-gpt-4o'))
    await fireEvent.change(getByTestId('output-select'), { target: { value: '4000' } })
    await waitFor(() => expect(totalUsd(getByTestId('cost-gpt-4o'))).toBeGreaterThan(short))
    await fireEvent.change(getByTestId('output-select'), { target: { value: '-1' } })
    await fireEvent.input(getByTestId('output-custom'), { target: { value: '8000' } })
    await waitFor(() => expect(totalUsd(getByTestId('cost-gpt-4o'))).toBeGreaterThan(short))
  })

  it('announces an upcoming price change and explains each estimate', () => {
    const { getByTestId, container } = renderOn(2026, 11, 8)
    expect(getByTestId('row-gemini-3.8-flash')).toHaveTextContent('rises to $1.50 / $7.50 per 1M tokens on 2027-01-01')
    expect(getByTestId('tokenizer-gpt-6.3-astra').getAttribute('title')).toContain('unpublished')
    expect(getByTestId('tokenizer-gemini-4-carbon').getAttribute('title')).toContain('Gemma')
    expect(getByTestId('tokenizer-claude-opus-5-6').getAttribute('title')).toContain('Anthropic')
    expect(getByTestId('cost-notes')).toHaveTextContent('longer prompts')
    expect(container.textContent).not.toContain('Meta')
  })

  // Pass 11: on 2026-12-08 the page still said Gemini 4 Argon "rises to
  // $4 / $20 on 2026-12-01" and priced it at the old rate offline.
  it('prices a row at the risen rate once the change date has passed', async () => {
    const { getByTestId } = renderOn(2027, 0, 2)
    expect(getByTestId('row-gemini-3.8-flash')).not.toHaveTextContent('rises to')
    await waitFor(() => expect(getByTestId('tokens-gemini-3.8-flash').textContent).toMatch(/\d/))
    const tokens = Number(getByTestId('tokens-gemini-3.8-flash').textContent!.replace(/[^0-9]/g, ''))
    // Default: 200 output tokens, 1,000 requests, at $1.50 / $7.50 per 1M.
    await waitFor(() =>
      expect(totalUsd(getByTestId('cost-gemini-3.8-flash'))).toBeCloseTo(((tokens * 1.5 + 200 * 7.5) / 1e6) * 1000),
    )
  })

  it('labels estimated rows with the o200k stand-in and keeps the real tokenizer in the tooltip', () => {
    const { getByTestId } = render(CostCalculator)
    const cell = getByTestId('tokenizer-claude-opus-5-6')
    expect(cell.textContent).toContain('o200k estimate')
    expect(cell.getAttribute('title')).toContain('proprietary')
    expect(getByTestId('tokenizer-gpt-5.5').textContent).toContain('o200k_base')
    // Gemini rows are counted with Gemma 4, and the cell says so.
    const gemini = getByTestId('tokenizer-gemini-4-carbon')
    expect(gemini.textContent).toContain('Gemma 4 estimate')
    expect(gemini.textContent).not.toContain('o200k')
  })

  // The output-to-input multiple moved to the ledger's dollar bar; the
  // takeaway keeps price-per-task, thinking and Batch only.
  it('keeps the takeaway to price per task, thinking and Batch, outside any expander', () => {
    const takeaway = render(CostCalculator).getByTestId('cost-takeaway')
    expect(takeaway.closest('details')).toBeNull()
    const text = (takeaway.textContent ?? '').replace(/\s+/g, ' ').trim()
    expect(text).toBe('A price per token is not a price per task. A cheaper model that needs a second try, or writes a longer answer, can cost more for the same finished job, so compare models on your own requests. A reasoning model’s thinking is billed as part of the reply. OpenAI, Anthropic and Google halve the rate in a Batch API, for requests that can wait.')
  })

  // The line is built from the rows' longContext fields. The expected text is
  // literal on purpose: a changed tier in pricing.ts has to be read again here.
  it('states the long-prompt tiers of pricing.ts in view, under the table', () => {
    const line = render(CostCalculator).getByTestId('long-prompts')
    expect(line.closest('details')).toBeNull()
    expect(line.textContent!.replace(/\s+/g, ' ').trim()).toBe(
      'Long prompts can cost more per token, for the whole request: above 100,000 input tokens Claude Haiku 5.5 charges five times its usual rate, and above 272,000 input tokens the GPT-6 models and GPT-5.5 charge twice as much for input and half as much again for output.',
    )
    const tiered = pricesOn(todayIso()).filter((m) => m.longContext)
    for (const m of tiered) {
      expect(line.textContent).toContain(m.longContext!.above.toLocaleString('en-US'))
      if (!m.id.startsWith('gpt-6')) expect(line.textContent).toContain(m.name)
    }
    expect([...new Set(tiered.map((m) => m.longContext!.above))].sort()).toEqual([100_000, 272_000])
  })

  it('shows one freshness date and no live-refresh claim when nothing was refreshed', () => {
    const text = render(CostCalculator).getByTestId('price-disclaimer').textContent ?? ''
    expect(text).toContain(PRICING_VERIFIED)
    expect(text).not.toMatch(/refreshed/i)
    expect(document.querySelector('[data-testid=cost-fine] summary')!.textContent).toContain(`prices checked ${PRICING_VERIFIED}`)
  })

  it('prices every row through the shared live overlay and says so once', async () => {
    liveOverlay.prices = Object.fromEntries(
      MODEL_PRICES.map((m) => [m.id, { inputPerM: m.inputPerM, outputPerM: m.outputPerM }]),
    )
    liveOverlay.prices['gpt-4o'] = { inputPerM: 5, outputPerM: 20 }
    const { getByTestId } = render(CostCalculator)
    await waitFor(() => expect(getByTestId('tokens-gpt-4o').textContent).toMatch(/\d/))
    const tokens = Number(getByTestId('tokens-gpt-4o').textContent)
    await waitFor(() =>
      expect(totalUsd(getByTestId('cost-gpt-4o'))).toBeCloseTo(((tokens * 5 + 200 * 20) / 1e6) * 1000),
    )
    const note = getByTestId('price-disclaimer').textContent ?? ''
    const held = keptAtPublishedRate(liveOverlay.prices).length
    const n = MODEL_PRICES.length
    expect(note).toContain(`Rates for ${held ? `${n - held} of our ${n} models` : `all ${n} of our models`} were refreshed`)
    expect(getByTestId('live-prices-note').textContent).toMatch(/refreshed just now/)
    // The closed summary is the only provenance in view, so it follows.
    const summary = getByTestId('cost-fine').querySelector('summary')!.textContent
    expect(summary).toContain('prices refreshed just now from LiteLLM')
    expect(summary).not.toContain(PRICING_VERIFIED)
    // Pass 11 P1-2: no second, older-looking "Prices as of" date beside it.
    expect(note).not.toMatch(/as of/i)
  })

  // a11y P2-6: real table semantics. The model name heads its row, each
  // provider heads a row group, and the table has a caption.
  it('gives the cost table a caption, row headers and provider row groups', () => {
    const { container, getAllByRole, getByRole } = render(CostCalculator)
    const table = getByRole('table')
    expect(table.querySelector('caption')?.textContent).toMatch(/cost/i)
    const rowHeaders = getAllByRole('rowheader')
    const models = container.querySelectorAll('tr[data-testid^="row-"]')
    expect(models.length).toBeGreaterThan(0)
    for (const row of models) {
      const th = row.querySelector('th')
      expect(th).not.toBeNull()
      expect(th).toHaveAttribute('scope', 'row')
      expect(rowHeaders).toContain(th)
    }
    const groupHeads = container.querySelectorAll('tr.group th')
    for (const th of groupHeads) expect(th).toHaveAttribute('scope', 'rowgroup')
    // One tbody per provider, so "rowgroup" names a real group.
    expect(table.querySelectorAll('tbody').length).toBe(container.querySelectorAll('tr.group').length)
  })

  // a11y P2-6: pricing caveats are text, not hover-only titles.
  it('prints every pricing note as visible text under the table', () => {
    const { getByTestId, container } = render(CostCalculator)
    const notes = getByTestId('cost-notes')
    const noted = MODEL_PRICES.filter((m) => m.note && container.querySelector(`[data-testid="row-${m.id}"]`))
    expect(noted.length).toBeGreaterThan(5)
    for (const m of noted) {
      const words = m.note!.split(/\s+/).slice(0, 4).join(' ')
      expect(notes.textContent).toContain(words)
      expect(notes.textContent).toContain(m.name)
    }
    for (const el of container.querySelectorAll('[title]')) {
      for (const m of noted) expect(el.getAttribute('title')).not.toContain(m.note!.slice(0, 30))
    }
  })

  // design P2-12: "≈" must not wrap away from the number it qualifies.
  it('keeps the ≈ on the same line as the estimated number', async () => {
    // U+202F: a narrow space that does not break (it replaced a thin space).
    const { findByTestId } = render(CostCalculator)
    const cost = await findByTestId('cost-claude-opus-5-6')
    await waitFor(() => expect(cost.textContent).toMatch(/≈\u202f\$/))
    expect((await findByTestId('tokens-claude-opus-5-6')).textContent).toMatch(/≈\u202f\d/)
  })

  // Pass 11 final QA P3-6: counts carry the same separator as the chip rows.
  it('writes large token counts with a thousands separator', async () => {
    const { getByTestId } = render(CostCalculator)
    await fireEvent.input(getByTestId('cost-input'), { target: { value: 'a b '.repeat(800) } })
    await waitFor(() => expect(getByTestId('tokens-gpt-4o').textContent).toMatch(/^\s*1,\d{3}\s*$/))
  })

  // Pass 11 code review P3-7: the component's own refresh path (visibility
  // gate, complete-only assignment) runs with the 2026-12-08 LiteLLM map.
  it('loads the live overlay through the injected fetch', async () => {
    const fixture = readFileSync(
      join(dirname(fileURLToPath(import.meta.url)), 'data/litellm-2026-12-22.fixture.json'),
      'utf8',
    )
    const urls: string[] = []
    const fetchFn = (async (url: RequestInfo | URL) => {
      urls.push(String(url))
      return new Response(fixture, { status: 200 })
    }) as typeof fetch
    const { findByTestId } = render(CostCalculator, { props: { fetchFn } })
    const note = await findByTestId('live-prices-note')
    // The fixture lists them all; the dated-change row is held back, not refreshed.
    const listed = pricesOn(todayIso()).length
    expect(note.textContent).toContain(`Rates for ${listed - 1} of our ${listed} models were refreshed`)
    // Codex review P3-4: the dated-change row the overlay skips is named.
    expect(note.textContent).toContain('Gemini 3.8 Flash keeps its verified rate')
    expect(urls).toEqual([LITELLM_URL])
    expect(liveOverlay.prices?.['gpt-5.5']).toEqual({ inputPerM: 5, outputPerM: 30 })
  })

  it('keeps the snapshot when the injected fetch fails', async () => {
    const fetchFn = (async () => new Response('nope', { status: 503 })) as typeof fetch
    const { findByTestId, queryByTestId } = render(CostCalculator, { props: { fetchFn } })
    await findByTestId('cost-gpt-4o')
    await new Promise((r) => setTimeout(r, 50))
    expect(liveOverlay.prices).toBeNull()
    expect(queryByTestId('live-prices-note')).toBeNull()
  })
})
