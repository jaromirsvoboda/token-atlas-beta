import { describe, it, expect, afterEach, vi } from 'vitest'
import { render, waitFor, fireEvent } from '@testing-library/svelte'
import PriceSpread from './PriceSpread.svelte'
import { liveOverlay } from './data/livePrices.svelte'
import { pricesOn, todayIso } from './data/pricing'

// jsdom has no ResizeObserver; the figure binds its width with one.
vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} })
// The component's own list: the models on sale today.
const MODEL_PRICES = pricesOn(todayIso())

describe('PriceSpread (§8 figure)', () => {
  afterEach(() => {
    liveOverlay.prices = null
  })

  it('is a figure with a caption, an image role and a table of every figure', () => {
    const { getByTestId, container } = render(PriceSpread)
    const fig = getByTestId('price-spread')
    expect(fig.tagName).toBe('FIGURE')
    expect(fig.querySelector('figcaption')).not.toBeNull()
    expect(fig.querySelector('svg[role="img"]')?.getAttribute('aria-label')).toContain(`${MODEL_PRICES.length} models`)
    expect(container.querySelectorAll('table tbody tr')).toHaveLength(MODEL_PRICES.length)
  })

  it('plots one input and one output dot per model, in provider groups', () => {
    const { getByTestId } = render(PriceSpread)
    const svg = getByTestId('price-spread').querySelector('svg')!
    expect(svg.querySelectorAll('circle.in')).toHaveLength(MODEL_PRICES.length)
    expect(svg.querySelectorAll('circle.out')).toHaveLength(MODEL_PRICES.length)
    const groups = [...svg.querySelectorAll('.group')].map((t) => t.textContent)
    expect(groups).toEqual([...new Set(MODEL_PRICES.map((m) => m.provider))])
  })

  it('places output to the right of input on the log axis', () => {
    const svg = render(PriceSpread).getByTestId('price-spread').querySelector('svg')!
    const ins = [...svg.querySelectorAll('circle.in')].map((c) => Number(c.getAttribute('cx')))
    const outs = [...svg.querySelectorAll('circle.out')].map((c) => Number(c.getAttribute('cx')))
    ins.forEach((x, i) => expect(outs[i]).toBeGreaterThan(x))
  })

  it('positions dots on a log axis: equal price ratios are equal distances', () => {
    const svg = render(PriceSpread).getByTestId('price-spread').querySelector('svg')!
    const cx = (c: Element) => Number(c.getAttribute('cx'))
    const ins = [...svg.querySelectorAll('circle.in')]
    const outs = [...svg.querySelectorAll('circle.out')]
    const a = MODEL_PRICES.findIndex((m) => m.outputPerM / m.inputPerM > 1)
    const m = MODEL_PRICES[a]
    // cx is linear in log10(price): one decade is the same width anywhere.
    const decade = (cx(outs[a]) - cx(ins[a])) / Math.log10(m.outputPerM / m.inputPerM)
    const b = MODEL_PRICES.findIndex((n, i) => i !== a && n.outputPerM / n.inputPerM > 1)
    const n = MODEL_PRICES[b]
    expect((cx(outs[b]) - cx(ins[b])) / Math.log10(n.outputPerM / n.inputPerM)).toBeCloseTo(decade, 6)
    expect(decade).toBeGreaterThan(10)
  })

  // The finding the Field Guide's rule 2 cites §8 for ("output tokens cost
  // several times as much as input on every model"), computed from the rows.
  it('states the output-to-input range in the caption, from the plotted rates', () => {
    const ratios = MODEL_PRICES.map((m) => m.outputPerM / m.inputPerM)
    const lo = Math.round(Math.min(...ratios)), hi = Math.round(Math.max(...ratios))
    const caption = render(PriceSpread).getByTestId('price-spread').querySelector('figcaption')!.textContent!.replace(/\s+/g, ' ')
    expect(caption).toContain(`output costs about ${lo} to ${hi} times as much as input on every model`)
    // 2026-12-22 lineup: DeepSeek $0.30 / $1.20 and Gemini 3.5 Flash-Lite $0.30 / $2.50.
    expect([lo, hi]).toEqual([4, 8])
    // The input-price spread is the §8 lede's; the caption does not repeat it.
    expect(caption).not.toMatch(/\d+×|span/)
  })

  it('recomputes the range under the live overlay', async () => {
    const m = MODEL_PRICES.find((r) => r.id === 'gpt-5.5')!
    const { getByTestId } = render(PriceSpread)
    liveOverlay.prices = { [m.id]: { inputPerM: m.inputPerM, outputPerM: m.inputPerM * 12 } }
    await waitFor(() => expect(getByTestId('price-spread').querySelector('figcaption')!.textContent).toMatch(/to 12 times/))
  })

  it('follows the live overlay', async () => {
    const m = MODEL_PRICES[0]
    const { container } = render(PriceSpread)
    const before = container.querySelector('tbody tr td')?.textContent
    liveOverlay.prices = { [m.id]: { inputPerM: m.inputPerM * 3, outputPerM: m.outputPerM * 3 } }
    await waitFor(() => expect(container.querySelector('tbody tr td')?.textContent).not.toBe(before))
  })

  it('shows a model\'s exact prices while its row is hovered', async () => {
    const m = MODEL_PRICES.find((p) => p.inputPerM >= 1) ?? MODEL_PRICES[0]
    const { getByTestId, queryByTestId } = render(PriceSpread)
    expect(queryByTestId('spread-tip')).toBeNull()
    await fireEvent.pointerEnter(getByTestId(`spread-row-${m.name}`))
    const tip = getByTestId('spread-tip')
    expect(tip.textContent).toContain(m.name)
    expect(tip.textContent).toContain(`$${m.inputPerM.toFixed(2)}`)
    expect(tip.textContent).toContain(`$${m.outputPerM.toFixed(2)}`)
    expect(tip.textContent).toContain('per million tokens')
    await fireEvent.pointerLeave(getByTestId('price-spread'))
    expect(queryByTestId('spread-tip')).toBeNull()
  })

  it('keeps the readout after a tap until the row is tapped again', async () => {
    const m = MODEL_PRICES[0]
    const { getByTestId, queryByTestId } = render(PriceSpread)
    const row = getByTestId(`spread-row-${m.name}`)
    await fireEvent.click(row)
    await fireEvent.pointerLeave(getByTestId('price-spread'))
    expect(getByTestId('spread-tip').textContent).toContain(m.name)
    await fireEvent.click(row)
    expect(queryByTestId('spread-tip')).toBeNull()
  })
})

describe('PriceSpread contents line', () => {
  it('links the five parts of §8', () => {
    const links = [...render(PriceSpread).getByTestId('cost-contents').querySelectorAll('a')]
    expect(links.map((a) => a.getAttribute('href'))).toEqual(['#cost-request', '#cost-caching', '#cost-chat', '#cost-rot', '#cost-formats'])
  })
})
