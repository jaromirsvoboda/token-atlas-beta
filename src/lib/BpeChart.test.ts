import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/svelte'
import BpeChart from './BpeChart.svelte'
import bpe from './data/bpe-merges.json'
import { applyMerges, type BpeTraining } from './bpeTrain'

// The chart is a pure figure: it must draw exactly what the training data
// says, so the tests feed it the real bpe-merges.json and check the data's
// own numbers come out on the other side.
const data = bpe as unknown as BpeTraining
const steps = data.steps
const n = steps.length
const initial = applyMerges(data.corpus, []).length
const final = steps[n - 1].tokensRemaining
const counts = steps.map((s) => s.count)

const num = (el: Element | null, attr: string) => Number(el!.getAttribute(attr))
const marker = (c: Element) => c.querySelector('[data-testid="bpe-chart-marker"]')!
const bars = (c: Element) => [...c.querySelectorAll('[data-testid="bpe-chart-bars"] rect')]

describe('BpeChart (§3 figure)', () => {
  it('draws the staircase with 2n+1 vertices and one bar per merge', () => {
    const { container } = render(BpeChart, { steps, initial, current: 0 })
    const d = container.querySelector('[data-testid="bpe-chart-line"]')!.getAttribute('d')!
    // M, then a horizontal and a vertical L per merge.
    expect(d).toMatch(/^M /)
    expect(d.match(/[ML]/g)!.length).toBe(2 * n + 1)
    expect(bars(container).length).toBe(n)
  })

  it('labels the axes with the data’s endpoints and names what they count', () => {
    const { container } = render(BpeChart, { steps, initial, current: 0 })
    const labels = [...container.querySelectorAll('text')].map((t) => t.textContent)
    for (const v of [initial, final, n, Math.max(...counts)]) expect(labels).toContain(String(v))
    const all = labels.join(' ')
    expect(all).toMatch(/tokens/)
    expect(all).toMatch(/merges/)
    expect(all).toMatch(/tokens saved/)
  })

  // The bars are titled "tokens saved"; the data stores pairs joined. The
  // title is only true if each merge saves exactly one token per pair.
  it('each merge saves one token for every pair it joins', () => {
    const left = [initial, ...steps.map((s) => s.tokensRemaining)]
    steps.forEach((s, k) => expect(left[k] - left[k + 1]).toBe(s.count))
  })

  // Pass 12 editor feedback: the caption says what to notice, with the
  // data's own first and last savings rather than numbers typed by hand.
  it('caption names what the first and the last merges save, from the data', () => {
    const { container } = render(BpeChart, { steps, initial, current: 0 })
    const text = (container.querySelector('figcaption')!.textContent ?? '').replace(/\s+/g, ' ')
    const last = counts[n - 1]
    let k = 0
    while (k < n && counts[n - 1 - k] === last) k++
    expect(counts[0]).toBeGreaterThan(last)
    expect(text).toContain(`the first saves ${counts[0]} tokens`)
    expect(text).toContain(`the last ${k} save ${last} each`)
    expect(text).toMatch(/follow the slider/)
  })

  // The caption says the early merges save the most; the bars only show that
  // if the data really falls.
  it('the data the bars draw never rises from one merge to the next', () => {
    for (let k = 1; k < n; k++) expect(counts[k]).toBeLessThanOrEqual(counts[k - 1])
  })

  it('makes each bar’s height proportional to its merge’s count', () => {
    const { container } = render(BpeChart, { steps, initial, current: 0 })
    const h = bars(container).map((b) => num(b, 'height'))
    const tallest = Math.max(...h)
    expect(h[counts.indexOf(Math.max(...counts))]).toBe(tallest)
    h.forEach((hk, k) => expect(hk / tallest).toBeCloseTo(counts[k] / Math.max(...counts), 2))
  })

  it('puts the marker at the left end at step 0 and the right end at the last step', () => {
    const atStart = render(BpeChart, { steps, initial, current: 0 }).container
    const atEnd = render(BpeChart, { steps, initial, current: n }).container
    // Query each container: two mounted charts would both match a
    // document-scoped query.
    const axis = atStart.querySelector('[data-testid="bpe-chart-xaxis"]')!
    expect(num(marker(atStart).querySelector('line'), 'x1')).toBe(num(axis, 'x1'))
    expect(num(marker(atEnd).querySelector('line'), 'x1')).toBe(num(axis, 'x2'))
  })

  it('drops the marker’s dot at every merge (the count only falls)', () => {
    const ys = Array.from({ length: n + 1 }, (_, k) =>
      num(marker(render(BpeChart, { steps, initial, current: k }).container).querySelector('circle'), 'cy'),
    )
    // SVG y grows downward: fewer tokens, lower on the page.
    for (let k = 1; k <= n; k++) expect(ys[k]).toBeGreaterThan(ys[k - 1])
  })

  it('highlights the bar of the current merge, and none before the first', () => {
    const lit = (current: number) =>
      bars(render(BpeChart, { steps, initial, current }).container)
        .map((b, i) => (b.classList.contains('on') ? i : -1))
        .filter((i) => i >= 0)
    expect(lit(0)).toEqual([])
    expect(lit(1)).toEqual([0])
    expect(lit(n)).toEqual([n - 1])
  })

  // Drawn at its own pixel size, so the 12 px labels are not shrunk by a
  // scaled viewBox on a phone; and short enough to share a screen with the
  // slider above it.
  it('draws at its own pixel size and stays compact', () => {
    const { container } = render(BpeChart, { steps, initial, current: 0 })
    const svg = container.querySelector('svg')!
    expect(svg.getAttribute('width')).toBe(svg.getAttribute('viewBox')!.split(' ')[2])
    expect(svg.getAttribute('height')).toBe(svg.getAttribute('viewBox')!.split(' ')[3])
    expect(Number(svg.getAttribute('height'))).toBeLessThanOrEqual(200)
  })

  it('gives the figure a text alternative that names the data', () => {
    const { getByRole } = render(BpeChart, { steps, initial, current: 0 })
    const label = getByRole('img').getAttribute('aria-label') ?? ''
    expect(label).toMatch(/^Chart: /)
    expect(label).toContain(String(initial))
    expect(label).toContain(String(final))
    expect(label).toContain(String(n))
  })
})
