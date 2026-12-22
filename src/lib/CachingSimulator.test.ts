import { describe, it, expect, afterEach, vi, beforeEach } from 'vitest'
import { render, fireEvent, waitFor } from '@testing-library/svelte'
import CachingSimulator from './CachingSimulator.svelte'
import { MODEL_PRICES } from './data/pricing'
import { cacheEstimate, formatUsd } from './cost'
import { liveOverlay } from './data/livePrices.svelte'

const usd = (el: HTMLElement) => Number(el.getAttribute('data-usd'))

// jsdom has no ResizeObserver; the chart binds its width with one.
vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} })

import { bill } from './billState.svelte'

// The model and reply length are shared by the figures, so reset them.
beforeEach(() => {
  bill.modelId = null
  bill.replyTokens = 200
})

describe('CachingSimulator (§8 companion)', () => {
  it('shows a naive and a cached cost, with caching cheaper by default', () => {
    const { getByTestId } = render(CachingSimulator)
    const dollars = (id: string) => Number(getByTestId(id).textContent!.replace(/[^0-9.]/g, ''))
    expect(dollars('cache-cached')).toBeLessThan(dollars('cache-naive'))
    expect(getByTestId('cache-saved').textContent).toMatch(/\d+%/)
  })

  it('savings collapse toward zero when the prompt is used only once', async () => {
    const { getByTestId } = render(CachingSimulator)
    const pct = () => Number(getByTestId('cache-saved').textContent!.replace(/[^0-9]/g, ''))
    const many = pct() // default 200 requests → large savings
    await fireEvent.input(getByTestId('cache-requests'), { target: { value: '1' } })
    await waitFor(() => expect(pct()).toBeLessThan(many))
  })

  it('treats cleared numeric inputs as zero without showing an invalid cost', async () => {
    const { getByTestId, container } = render(CachingSimulator)
    const inputs = container.querySelectorAll<HTMLInputElement>('input[type="number"]')
    await fireEvent.input(inputs[0], { target: { value: '' } })
    await fireEvent.input(inputs[1], { target: { value: '' } })
    await waitFor(() => {
      expect(getByTestId('cache-naive')).toHaveTextContent('$0.00')
      expect(getByTestId('cache-cached')).toHaveTextContent('$0.00')
      expect(getByTestId('cache-saved')).toHaveTextContent('0%')
    })
  })

  it('explains the cache-read discount and the tokenization-defines-cache point', () => {
    const { container, getByTestId } = render(CachingSimulator)
    const allText = container.textContent ?? ''
    // Cache reads are percentages in the reference panel, never "0.1 times".
    expect(allText).not.toMatch(/0\.\d+ times/)
    // Pass 12: the note says only what the figure cannot show.
    expect(getByTestId('cache-note').textContent?.trim()).toBe('A miss pays the cache-write price again. Each provider’s write price is under “How to count exactly, and each provider’s cache rules” below.')
    expect(allText).toMatch(/exact token sequence/i)
  })

  // Pass 12: "a fraction of the input price" made concrete from the rates.
  // Cached/input ratios do not change under the live overlay (priced()
  // scales cache rates with the input rate), so the snapshot decides.
  it('states the cache-read discount the price data gives', () => {
    const lede = render(CachingSimulator).container.querySelector('h3 + p')?.textContent ?? ''
    const ratio = (m: (typeof MODEL_PRICES)[number]) => m.cachedInputPerM! / m.inputPerM
    const cached = MODEL_PRICES.filter((m) => m.cachedInputPerM != null)
    expect(Math.max(...cached.filter((m) => !m.legacy).map(ratio))).toBeCloseTo(0.1, 9)
    expect(ratio(cached.find((m) => m.id === 'gpt-4o')!)).toBeCloseTo(0.5, 9)
    expect(lede).toContain('at a tenth of the input price or less on every current model, and at half of it on the older GPT-4o.')
    expect(lede).not.toMatch(/fraction/)
  })

  it('uses explicit model rates and the default 80% hit rate', async () => {
    const { getByTestId } = render(CachingSimulator)
    expect((getByTestId('cache-hit-rate') as HTMLInputElement).value).toBe('80')
    const before = usd(getByTestId('cache-cached'))
    const claude = MODEL_PRICES.find((m) => m.id === 'claude-sonnet-4-6')!
    await fireEvent.change(getByTestId('cache-model'), { target: { value: claude.id } })
    await waitFor(() => expect(usd(getByTestId('cache-cached'))).not.toBe(before))
  })

  it('loses the discount below the model minimum', async () => {
    const { getByTestId } = render(CachingSimulator)
    await fireEvent.input(getByTestId('cache-prefix'), { target: { value: '100' } })
    await waitFor(() => expect(usd(getByTestId('cache-cached'))).toBe(usd(getByTestId('cache-naive'))))
    expect(getByTestId('cache-eligibility')).toHaveTextContent('nothing is cached')
  })

  // Pass 11: rules follow the 2026-12-08 lineup (pricing.md P2-4, P3-1; facts F4).
  // The provider rules moved to the §8 reference panel (CostReference.test.ts);
  // the simulator points there and no longer repeats them.
  it('points to the reference panel instead of repeating the provider rules', () => {
    const text = render(CachingSimulator).container.textContent ?? ''
    expect(text).toContain('each provider’s cache rules” below')
    expect(text).not.toContain('512 tokens on')
    expect(text).not.toMatch(/Argon|Fable 5\.1/)
  })

  it('offers every row with a cache price, the new Gemini rows included', () => {
    const { getByTestId } = render(CachingSimulator)
    const options = [...getByTestId('cache-model').querySelectorAll('option')].map((o) => o.value)
    expect(options).toEqual(MODEL_PRICES.filter((m) => m.cachedInputPerM != null).map((m) => m.id))
    expect(options).toContain('gemini-4-hydrogen')
  })

  // Technical review P1-3: the simulator ignored the live rates.
  it('prices through the same live overlay as the table', async () => {
    const { getByTestId } = render(CachingSimulator)
    await fireEvent.change(getByTestId('cache-model'), { target: { value: 'gpt-4o' } })
    const snapshotNaive = usd(getByTestId('cache-naive'))
    liveOverlay.prices = { 'gpt-4o': { inputPerM: 5, outputPerM: 20 } }
    try {
      await waitFor(() => expect(usd(getByTestId('cache-naive'))).toBeCloseTo(snapshotNaive * 2))
    } finally {
      liveOverlay.prices = null
    }
  })

  // technical P3-4: when caching costs more, the result says so instead of
  // "Saved -25%" (Sonnet 4.6: writes cost 1.25x input and nothing is reused).
  it('says "Costs more" rather than a negative saving', async () => {
    const { getByTestId } = render(CachingSimulator)
    await fireEvent.change(getByTestId('cache-model'), { target: { value: 'claude-sonnet-4-6' } })
    await fireEvent.input(getByTestId('cache-prefix'), { target: { value: '10000' } })
    await fireEvent.input(getByTestId('cache-unique'), { target: { value: '100' } })
    await fireEvent.input(getByTestId('cache-requests'), { target: { value: '2' } })
    await fireEvent.input(getByTestId('cache-hit-rate'), { target: { value: '0' } })
    await waitFor(() => expect(usd(getByTestId('cache-cached'))).toBeGreaterThan(usd(getByTestId('cache-naive'))))
    expect(getByTestId('cache-saved-label')).toHaveTextContent('Costs more')
    expect(getByTestId('cache-saved').textContent).toMatch(/^\d+%$/)
  })

  // a11y P2-4: the result is announced after an edit.
  it('announces both costs and the saving after an edit', async () => {
    const { getByTestId, getByRole } = render(CachingSimulator)
    await fireEvent.input(getByTestId('cache-requests'), { target: { value: '50' } })
    await waitFor(
      () => expect(getByRole('status').textContent).toMatch(/^Without caching \$[\d.,]+, with caching \$[\d.,]+, saved \d+%$/),
      { timeout: 4000 },
    )
  })

  // Pass 11 final QA P3-3: impossible entries are clamped, in the result and
  // in the field once the reader leaves it.
  it('clamps the hit rate to 100% and the requests to at least 1', async () => {
    const { getByTestId } = render(CachingSimulator)
    const saved = () => getByTestId('cache-saved').textContent
    const hit = getByTestId('cache-hit-rate') as HTMLInputElement
    await fireEvent.input(hit, { target: { value: '100' } })
    const atFull = saved()
    await fireEvent.input(hit, { target: { value: '150' } })
    await fireEvent.change(hit)
    expect(saved()).toBe(atFull)
    expect(hit.value).toBe('100')

    const req = getByTestId('cache-requests') as HTMLInputElement
    await fireEvent.input(req, { target: { value: '0' } })
    expect(getByTestId('cache-eligibility').textContent).toMatch(/long enough/)
    await fireEvent.change(req)
    expect(req.value).toBe('1')
  })

  // Pass 11 code review P3-5: the overlay landing is not the reader's doing,
  // so the polite region does not speak the re-priced figures.
  it('does not announce when the live overlay lands', async () => {
    const { getByRole } = render(CachingSimulator)
    const region = getByRole('status')
    liveOverlay.prices = { [MODEL_PRICES.find((m) => m.cachedInputPerM != null)!.id]: { inputPerM: 50, outputPerM: 100 } }
    try {
      await new Promise((r) => setTimeout(r, 900))
      expect(region.textContent).toBe('')
    } finally {
      liveOverlay.prices = null
    }
  })

  // The curve: break-even is the first request at which caching is costs no more,
  // checked here against the estimator itself, request by request.
  it('draws cumulative cost and marks the break-even request the estimator gives', () => {
    const { getByTestId, container } = render(CachingSimulator)
    const svg = getByTestId('cache-curve').querySelector('svg')!
    expect(svg.getAttribute('role')).toBe('img')
    expect(container.querySelectorAll('polyline')).toHaveLength(2)
    const model = MODEL_PRICES.find((m) => m.id === 'claude-opus-5-6')!
    let k = 1
    while (cacheEstimate(model, 1500, 120, k, 0.8).cachedUsd > cacheEstimate(model, 1500, 120, k, 0.8).naiveUsd) k++
    expect(container.querySelector('.even')).not.toBeNull()
    expect(svg.getAttribute('aria-label')).toContain(`Caching pays for itself from request ${k}.`)
    expect(getByTestId('cache-curve').querySelector('figcaption')?.textContent).toContain(`Caching pays for itself from request ${k}.`)
    expect(container.querySelector('.even-label')?.textContent).toContain(`break-even: ${k}`)
  })

  it('snaps across a scaled plot and pins both cumulative costs at the chosen request', async () => {
    const { getByTestId, queryByTestId } = render(CachingSimulator)
    const plot = getByTestId('caching-hit-plot')
    vi.spyOn(plot, 'getBoundingClientRect').mockReturnValue(new DOMRect(20, 0, 156, 142))
    const model = MODEL_PRICES.find((m) => m.id === 'claude-opus-5-6')!
    const { naiveUsd, cachedUsd } = cacheEstimate(model, 1500, 120, 40, 0.8)
    const usd = (n: number) => (n > 0 && n < 0.01 ? formatUsd(n).slice(1) : n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 4 }))
    const figure = getByTestId('cache-curve')

    await fireEvent.pointerEnter(plot, { clientX: 51 })
    const tip = getByTestId('caching-tip')
    expect(tip).toHaveTextContent('After 40 requests')
    expect(tip).toHaveTextContent(`No caching: $${usd(naiveUsd)}`)
    expect(tip).toHaveTextContent(`With caching: $${usd(cachedUsd)}`)
    expect(figure.querySelector('.guide')).toBeInTheDocument()
    await fireEvent.pointerMove(plot, { clientX: 20 })
    expect(tip).toHaveTextContent('After 0 requests')
    expect(tip).toHaveTextContent('No caching: $0.00')
    expect(tip).toHaveTextContent('With caching: $0.00')
    await fireEvent.pointerLeave(figure)
    expect(queryByTestId('caching-tip')).toBeNull()

    await fireEvent.click(plot, { clientX: 51 })
    await fireEvent.pointerLeave(figure)
    expect(getByTestId('caching-tip')).toHaveTextContent('After 40 requests')
    await fireEvent.click(plot, { clientX: 51 })
    expect(queryByTestId('caching-tip')).toBeNull()
    expect(figure.querySelector('.guide')).toBeNull()
  })

  it('shows no break-even mark when nothing is cached', async () => {
    const { getByTestId, container } = render(CachingSimulator)
    await fireEvent.input(getByTestId('cache-prefix'), { target: { value: '100' } })
    await waitFor(() => expect(container.querySelector('.even')).toBeNull())
    expect(getByTestId('cache-curve').querySelector('svg')!.getAttribute('aria-label')).toContain('lines coincide')
    expect(getByTestId('cache-curve').querySelector('figcaption')?.textContent).toContain('Nothing is cached, so the lines coincide.')
  })

  it('says plainly when caching never pays for itself', async () => {
    const { getByTestId, container } = render(CachingSimulator)
    await fireEvent.input(getByTestId('cache-hit-rate'), { target: { value: '0' } })
    await fireEvent.input(getByTestId('cache-requests'), { target: { value: '20' } })
    await waitFor(() => expect(container.querySelector('.even')).toBeNull())
    expect(getByTestId('cache-curve').querySelector('figcaption')?.textContent).toContain('Over these 20 requests, caching never pays for itself.')
  })

  // An exact tie (here at request 6) is a break-even request, not the next one.
  it('puts break-even on the request where the costs tie', async () => {
    const { getByTestId, container } = render(CachingSimulator)
    await fireEvent.change(getByTestId('cache-model'), { target: { value: 'gpt-6.3-astra' } })
    await fireEvent.input(getByTestId('cache-prefix'), { target: { value: '1024' } })
    await fireEvent.input(getByTestId('cache-unique'), { target: { value: '120' } })
    await fireEvent.input(getByTestId('cache-hit-rate'), { target: { value: '25' } })
    await waitFor(() => expect(container.querySelector('.even-label')?.textContent).toContain('break-even: 6'))
  })
})

describe('CachingSimulator: the note, the empty chart and the anchor', () => {
  const gpt6 = 'The estimate bills each call’s unique tokens as plain input. On GPT-6 that takes explicit cache mode, with the breakpoint at the end of the shared prefix; by default OpenAI writes them to the cache too, at 1.25× input.'

  it('states what it assumes about unique tokens on the GPT-6 rows only', async () => {
    const { getByTestId } = render(CachingSimulator)
    const note = () => getByTestId('cache-note').textContent ?? ''
    for (const m of MODEL_PRICES.filter((r) => r.cachedInputPerM != null)) {
      await fireEvent.change(getByTestId('cache-model'), { target: { value: m.id } })
      await waitFor(() => expect(note().includes(gpt6), m.id).toBe(m.id.startsWith('gpt-6')))
    }
  })

  it('labels the empty chart’s axis in cents', async () => {
    const { getByTestId } = render(CachingSimulator)
    await fireEvent.input(getByTestId('cache-prefix'), { target: { value: '0' } })
    await fireEvent.input(getByTestId('cache-unique'), { target: { value: '0' } })
    await waitFor(() => {
      const ticks = [...getByTestId('cache-curve').querySelectorAll('text.tick')].map((t) => t.textContent)
      expect(ticks[1]).toBe('$0.01')
    })
  })

  it('gives its heading the id the section contents link to', () => {
    const { container } = render(CachingSimulator)
    expect(container.querySelector('h3#cost-caching')?.textContent).toBe('Prompt caching')
  })
})
