import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, waitFor, fireEvent } from '@testing-library/svelte'
import EmbeddingCloud from './EmbeddingCloud.svelte'
import GlitchTokens from './GlitchTokens.svelte'
import { glitchSelection } from './glitchSelection.svelte'
import CentroidChart from './CentroidChart.svelte'
import { GLITCH_TOKENS } from './data/glitchTokens'
import { readFileSync } from 'node:fs'

// Tiny synthetic stand-in for the precomputed artifacts: 50,257 interleaved
// x,y float32 pairs (all zero except the ids we exercise), plus a meta file
// with two glitch specimens. jsdom has no real canvas 2D context, so the
// drawing path no-ops; we assert the data/interaction layer.
const VOCAB = 50_257

function fixtureMeta() {
  return {
    vocab_size: VOCAB,
    bounds: { xmin: -10, xmax: 10, ymin: -10, ymax: 10 },
    glitch_tokens: [
      {
        id: 43453,
        token: ' SolidGoldMagikarp',
        l2norm: 1.0,
        dist_to_centroid: 0.5,
        centroid_percentile: 0.0042,
        neighbors_768d: [37444, 42090, 36174, 32437, 46600, 183, 178, 23282, 202, 30905],
      },
      {
        id: 37444,
        token: ' petertodd',
        l2norm: 1.1,
        dist_to_centroid: 0.6,
        centroid_percentile: 0.0107,
        neighbors_768d: [43453],
      },
    ],
  }
}

let withFigures = false
function fixtureFigures() {
  const tok = (id: number, token: string, d: number, rank: number) => ({
    id, token, embedding: Array.from({ length: 768 }, (_, i) => Math.sin(i + id) / 4),
    pca50: Array.from({ length: 50 }, (_, i) => Math.cos(i + id)), xy: [1, 2], dist_to_centroid: d, centroid_rank: rank,
  })
  return {
    vocab_size: VOCAB,
    pca_explained_variance: 0.2165,
    centroid_hist: { edges: [1.5, 2.5, 3.5, 4.5, 5.5], counts: [10, 300, 900, 40] },
    tokens: [tok(43453, ' SolidGoldMagikarp', 3.17, 14357), tok(37444, ' petertodd', 3.24, 17841), tok(262, ' the', 3.14, 12685)],
  }
}

beforeEach(() => {
  withFigures = false
  glitchSelection.id = 43453
  const xy = new Float32Array(VOCAB * 2)
  xy[2 * 43453] = 1
  xy[2 * 43453 + 1] = 2
  xy[2 * 37444] = -3
  xy[2 * 37444 + 1] = -2
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) => {
      if (String(url).endsWith('cloud.meta.json')) {
        return new Response(JSON.stringify(fixtureMeta()), { status: 200 })
      }
      if (String(url).endsWith('figures.json') && withFigures) {
        return new Response(JSON.stringify(fixtureFigures()), { status: 200 })
      }
      if (String(url).endsWith('cloud.f32.bin')) {
        return new Response(xy.buffer.slice(0), { status: 200 })
      }
      return new Response('not found', { status: 404 })
    }),
  )
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('EmbeddingCloud (§6)', () => {
  it('loads the artifacts and keeps the canvas accessible', async () => {
    const { findByTestId, queryByTestId, getByRole } = render(EmbeddingCloud)
    await findByTestId('cloud-reading')
    expect(getByRole('img', { name: /^Map of all 50,257 GPT-2 small token embeddings/ })).toBeInTheDocument()
    expect(queryByTestId('cloud-specimen-43453')).toBeNull()
    expect(fetch).toHaveBeenCalledWith(`${import.meta.env.BASE_URL}cloud/cloud.meta.json`, expect.objectContaining({ signal: expect.any(AbortSignal) }))
    expect(fetch).toHaveBeenCalledWith(`${import.meta.env.BASE_URL}cloud/cloud.f32.bin`, expect.objectContaining({ signal: expect.any(AbortSignal) }))
  })

  it('introduces the map by embeddings and describes the neighbors it shows', () => {
    const { container } = render(EmbeddingCloud)
    const text = container.textContent!.replace(/\s+/g, ' ')
    expect(text).toContain('by their embeddings, the vectors the model learned for them')
    expect(text).toContain('␣SolidGoldMagikarp’s neighbors are mostly other usernames, control characters and byte fragments.')
    expect(text).not.toMatch(/how the model uses them|similar roles/)
  })

  it('selects the first specimen by default and words its distance plainly', async () => {
    const { findByTestId } = render(EmbeddingCloud)
    const reading = await findByTestId('cloud-reading')
    expect(reading.textContent).toContain('SolidGoldMagikarp')
    // 0.0042 of tokens closer → the "almost at the centroid" band.
    expect(reading).toHaveTextContent('sits almost at the centroid, measured in the full 768 dimensions.')
    // Pass 12 (owner): no percentiles, ranks or token IDs in the reading.
    expect(reading.textContent).not.toMatch(/%|rank|ID/)
  })

  it('words a middling distance without placing the ring in the drawn cloud', async () => {
    const meta = fixtureMeta()
    meta.glitch_tokens[0].centroid_percentile = 0.5
    const inner = fetch
    vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) =>
      String(url).endsWith('cloud.meta.json') ? new Response(JSON.stringify(meta), { status: 200 }) : inner(url, init)))
    const { findByTestId } = render(EmbeddingCloud)
    expect(await findByTestId('cloud-reading')).toHaveTextContent('SolidGoldMagikarp is at a middling distance from the centroid, measured')
  })

  it('syncs card selection into the cloud and canvas selection back to the cards', async () => {
    const gallery = render(GlitchTokens)
    const cloud = render(EmbeddingCloud)
    await cloud.findByTestId('cloud-reading')
    await fireEvent.click(gallery.getByTestId('specimen-37444'))
    await waitFor(() => {
      const reading = cloud.getByTestId('cloud-reading')
      expect(reading.textContent).toContain('petertodd')
      expect(reading).toHaveTextContent('is closer to the centroid than most tokens')
    })
    const canvas = cloud.getByTestId('cloud-canvas')
    vi.spyOn(canvas, 'getBoundingClientRect').mockReturnValue({ left: 0, top: 0, width: 680, height: 520, right: 680, bottom: 520, x: 0, y: 0, toJSON: () => ({}) })
    await fireEvent.click(canvas, { clientX: 372.6, clientY: 311.2 })
    await waitFor(() => expect(gallery.getByTestId('specimen-43453')).toHaveAttribute('aria-pressed', 'true'))
    expect(cloud.getByTestId('cloud-reading')).toHaveTextContent('SolidGoldMagikarp')
    await fireEvent.click(canvas, { clientX: 100, clientY: 100 })
    expect(gallery.getByTestId('specimen-43453')).toHaveAttribute('aria-pressed', 'true')
     // Final QA P3-11: the cursor says a ring can be clicked, and only there.
    await fireEvent.mouseMove(canvas, { clientX: 372.6, clientY: 311.2 })
    expect(canvas).toHaveClass('over-ring')
    await fireEvent.mouseMove(canvas, { clientX: 100, clientY: 100 })
    expect(canvas).not.toHaveClass('over-ring')
  })

  it('decodes and labels ten GPT-2 neighbours with visible leading spaces', async () => {
    const { findByTestId } = render(EmbeddingCloud)
    const row = await findByTestId('cloud-neighbors')
    await waitFor(() => expect(row.querySelectorAll('.neighbor')).toHaveLength(10))
    expect(row).toHaveTextContent('␣RandomRedditorWithNo')
  })

  it('explains the 768-dimensional percentile and GPT-2 XL qualification', async () => {
    const { findByTestId, getByText } = render(EmbeddingCloud)
    const reading = await findByTestId('cloud-reading')
    expect(reading).toHaveTextContent('full 768 dimensions')
    expect(getByText(/GPT-2 XL/)).toBeInTheDocument()
  })

  // Re-grade 4 P3-10: rank 1 read "0.0% of tokens are closer ... rank 1".
  it('words the closest token without a zero percentage', async () => {
    const meta = fixtureMeta()
    meta.glitch_tokens[0].centroid_percentile = 0
    vi.stubGlobal('fetch', vi.fn(async (url: string) =>
      String(url).endsWith('cloud.meta.json')
        ? new Response(JSON.stringify(meta), { status: 200 })
        : new Response(new Float32Array(VOCAB * 2).buffer, { status: 200 })))
    const reading = await render(EmbeddingCloud).findByTestId('cloud-reading')
    expect(reading).toHaveTextContent('is the closest of all 50,257 tokens to the centroid, measured in the full 768 dimensions.')
    expect(reading.textContent).not.toMatch(/0\.0%|rank 1 /)
  })

  it('degrades to an explanatory note when artifacts are missing', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('nope', { status: 404 })),
    )
    const { findByTestId, getByTestId } = render(EmbeddingCloud)
    expect(await findByTestId('cloud-missing')).toBeInTheDocument()
    // The measured result and the bridge to §7 do not depend on the plate.
    expect(getByTestId('cloud-result')).toHaveTextContent('many glitch tokens crowding it')
    expect(getByTestId('glitch-bridge')).toHaveTextContent('The same habit decides what your own text costs, most visibly outside English (§7).')
  })

  it('scales the backing canvas and exposes an image description', () => {
    vi.stubGlobal('devicePixelRatio', 2)
    const { getByTestId, getByRole } = render(EmbeddingCloud)
    const canvas = getByTestId('cloud-canvas') as HTMLCanvasElement
    expect(getByRole('img', { name: /^Map of all 50,257 GPT-2 small token embeddings/ })).toBeInTheDocument()
    return waitFor(() => {
      expect(canvas.width).toBe(1360)
      expect(canvas.height).toBe(1040)
    })
  })

  it('aborts artifact requests when unmounted', () => {
    const fetchFn = vi.fn((_url: string, _init: RequestInit) => new Promise<Response>(() => {}))
    vi.stubGlobal('fetch', fetchFn)
    const { unmount } = render(EmbeddingCloud)
    return waitFor(() => {
      expect(fetchFn).toHaveBeenCalledTimes(2)
      const signal = fetchFn.mock.calls[0][1].signal as AbortSignal
      unmount()
      expect(signal.aborted).toBe(true)
    })
  })

  it('repaints the cached base when the color scheme changes', async () => {
    let onChange: (() => void) | undefined
    vi.stubGlobal('matchMedia', vi.fn(() => ({
      addEventListener: (_event: string, listener: () => void) => { onChange = listener },
      removeEventListener: vi.fn(),
    })))
    let dots = 0
    const ctx = {
      setTransform: () => {}, clearRect: () => {}, drawImage: () => {},
      fillRect: () => { dots++ }, beginPath: () => {}, moveTo: () => {},
      lineTo: () => {}, stroke: () => {}, arc: () => {}, fill: () => {},
    }
    const context = vi.spyOn(HTMLCanvasElement.prototype, 'getContext')
      .mockReturnValue(ctx as unknown as CanvasRenderingContext2D)
    try {
      const { findByTestId } = render(EmbeddingCloud)
      await findByTestId('cloud-reading')
      await waitFor(() => expect(dots).toBeGreaterThanOrEqual(VOCAB))
      onChange?.()
      await waitFor(() => expect(dots).toBeGreaterThanOrEqual(VOCAB * 2))
    } finally {
      context.mockRestore()
    }
  })

  // a11y P3-7: the text alternative states the finding, not just the chart
  // type, and says plainly that the drawing does not show 768-d distances.
  it('states the finding in the image description', () => {
    const { getByRole } = render(EmbeddingCloud)
    const name = getByRole('img').getAttribute('aria-label')!
    expect(name).toContain('␣externalToEVA and ␣RandomRedditor')
    expect(name).toContain('rawdownloadcloneembedreportprint')
    expect(name).toContain('the map does not show those distances')
  })

  // design P2-13: a map legend says what a dot, a ring and a line mean.
  it('keys the drawing with a three-line legend', () => {
    const { getByTestId } = render(EmbeddingCloud)
    const legend = getByTestId('cloud-legend')
    expect(legend).toHaveClass('cartouche')
    const items = [...legend.querySelectorAll('li')].map((li) => li.textContent!.trim())
    expect(items).toEqual([
      'one GPT-2 token',
      'a glitch specimen',
      'to its nearest neighbors in 768 dimensions',
    ])
  })

  // a11y P3-7: picking a card changes the reading far below; it is announced.
  it('announces the reading when the selection changes', async () => {
    const { findByTestId } = render(EmbeddingCloud)
    expect(await findByTestId('cloud-reading')).toHaveAttribute('aria-live', 'polite')
  })

  // technical P3-15: a failed load can be retried without a reload.
  it('offers a retry after a failed load', async () => {
    const good = fetch
    let calls = 0
    vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) => {
      calls += 1
      return calls <= 2 ? new Response('nope', { status: 503 }) : (good as typeof fetch)(url, init)
    }))
    const { findByTestId, findByRole } = render(EmbeddingCloud)
    await findByTestId('cloud-missing')
    await fireEvent.click(await findByRole('button', { name: 'Try again' }))
    expect(await findByTestId('cloud-reading')).toBeInTheDocument()
  })

  it('marks its new-tab links for screen readers', () => {
    const { container } = render(EmbeddingCloud)
    const links = container.querySelectorAll('a[target="_blank"]')
    expect(links.length).toBe(1)
    for (const a of links) expect(a.textContent).toContain('(opens in a new tab)')
  })

  it('puts a specimen picker next to the map that drives the shared selection', async () => {
    const { findByTestId, getByTestId } = render(EmbeddingCloud)
    await findByTestId('cloud-reading')
    expect(getByTestId('cloud-pick-43453')).toHaveAttribute('aria-pressed', 'true')
    await fireEvent.click(getByTestId('cloud-pick-37444'))
    await waitFor(() => expect(getByTestId('cloud-reading')).toHaveTextContent('petertodd'))
    expect(glitchSelection.id).toBe(37444)
  })

  it('explains the map with the selected token’s own numbers and charts the centroid distances', async () => {
    withFigures = true
    // jsdom has no ResizeObserver; the chart binds its width with one.
    vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} })
    const { findByTestId, getByTestId } = render(EmbeddingCloud)
    const fig = await findByTestId('cloud-projection')
    expect(fig.querySelectorAll('rect')).toHaveLength(768 + 50)
    const how = fig.closest('details')!
    expect(how.open).toBe(false)
    expect(how.querySelector('summary')).toHaveTextContent('How the map was drawn')
    expect(fig.querySelector('[role="img"]')?.getAttribute('aria-label')).toMatch(/␣SolidGoldMagikarp.*768.*50/)
    expect(fig).toHaveTextContent('about 22% of their variation')
    const chart = await findByTestId('centroid-chart')
    expect(chart.querySelectorAll('rect.bar')).toHaveLength(4)
    // Only the glitch specimens are marked, not the reference token " the".
    expect(chart.querySelectorAll('line.mark')).toHaveLength(2)
    expect(chart.querySelector('desc')?.textContent).toMatch(/␣SolidGoldMagikarp rank 14,357/)
    // The caption names the two nearest specimens with their ranks, from the data.
    expect(chart.querySelector('figcaption')).toHaveTextContent(
      'Of all 50,257 tokens, ␣SolidGoldMagikarp is the 14,357th closest to the center and ␣petertodd the 17,841st closest. Bars count all tokens by distance.',
    )
    await fireEvent.click(getByTestId('cloud-pick-37444'))
    await waitFor(() => expect(chart.querySelector('text.label')?.textContent).toBe('␣petertodd'))
  })

  // Final editor: "two of seven" is stated once, in the cloud-result paragraph;
  // the chart caption names the two nearest specimens and their ranks from the
  // shipped figures, which must agree with that paragraph.
  it('captions the centroid chart with the two nearest specimens from the shipped data', () => {
    vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} })
    const figures = JSON.parse(readFileSync('public/cloud/figures.json', 'utf8'))
    const specimens = figures.tokens.filter((t: { id: number }) => GLITCH_TOKENS.some((g) => g.gpt2Id === t.id))
    expect(specimens).toHaveLength(7)
    const { getByTestId } = render(CentroidChart, {
      hist: figures.centroid_hist,
      specimens,
      selectedId: 43453,
      vocabSize: figures.vocab_size,
    })
    const caption = getByTestId('centroid-chart').querySelector('figcaption')!.textContent!.replace(/\s+/g, ' ').trim()
    expect(caption).toBe(
      'Of all 50,257 tokens, ␣externalToEVA is the closest to the center and ␣RandomRedditor the 51st closest; the other specimens (red lines) sit in the crowd or beyond it. Bars count all tokens by distance.',
    )
    // The chart shows its own finding: both groups named on the drawing.
    const groups = [...getByTestId('centroid-chart').querySelectorAll('text.group')].map((t) => t.textContent!.trim())
    expect(groups).toEqual(['␣externalToEVA, ␣RandomRedditor:', 'at the center', 'the other five'])
    // Both near-center lines stand clear of the left edge (which read as an axis).
    for (const line of [...getByTestId('centroid-chart').querySelectorAll('line.mark')]) {
      expect(Number(line.getAttribute('x1'))).toBeGreaterThan(30)
    }
    // The label of the far group is bracketed over all five of its lines, the
    // lone one on the right included.
    const chart = getByTestId('centroid-chart')
    const xs = [...chart.querySelectorAll('line.mark')].map((l) => Number(l.getAttribute('x1'))).sort((a, b) => a - b)
    const bracket = chart.querySelector('path.bracket')!
    const [, from, to] = bracket.getAttribute('d')!.match(/^M([\d.]+),[\d.]+V[\d.]+H([\d.]+)V[\d.]+$/)!
    expect(Number(from)).toBeCloseTo(xs[2])
    expect(Number(to)).toBeCloseTo(xs[xs.length - 1])
    const far = chart.querySelectorAll('text.group')[2]
    expect(Number(far.getAttribute('x'))).toBeCloseTo((xs[2] + xs[xs.length - 1]) / 2)
    // jsdom measures no width, so this is the narrow layout: the far group's
    // name has a row of its own, below the two-line name of the near group.
    expect(Number(far.getAttribute('y'))).toBeGreaterThanOrEqual(Number(chart.querySelectorAll('text.group')[1].getAttribute('y')) + 15)
    // Every bin is readable without a pointer.
    const rows = getByTestId('centroid-table').querySelectorAll('tbody tr')
    expect(rows).toHaveLength(figures.centroid_hist.counts.length)
    expect(getByTestId('centroid-table')).toHaveClass('sr-only')
    // Bin edges are read to two places, not as raw floats.
    expect(rows[0].querySelector('td')!.textContent).toBe('1.53 to 1.60')
    expect(caption).not.toMatch(/\btwo of\b|\bseven\b/)
    const result = render(EmbeddingCloud).getByTestId('cloud-result').textContent!.replace(/\s+/g, ' ')
    // The count is stated once, in the section lede; names and ranks live in the chart.
    expect(result).not.toMatch(/two of|seven sit|externalToEVA|51st/)
  })

  // Review: the one-row picker on phones must show the pressed button, and
  // show that more buttons are off to the side, without moving the page.
  it('scrolls the picker to the selected specimen and fades its edge while more follow', async () => {
    const WIDTH = 100
    const rect = vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
      const picker = this.closest<HTMLElement>('.picker')
      if (!picker) return new DOMRect()
      if (this === picker) return new DOMRect(0, 0, WIDTH, 30)
      const i = [...picker.children].indexOf(this)
      return new DOMRect(i * 80 - picker.scrollLeft, 0, 70, 30)
    })
    const client = vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(WIDTH)
    const scroll = vi.spyOn(Element.prototype, 'scrollWidth', 'get').mockReturnValue(GLITCH_TOKENS.length * 80 - 10)
    const page = vi.fn()
    Element.prototype.scrollIntoView = page
    try {
      glitchSelection.id = GLITCH_TOKENS[0].gpt2Id
      const { getByTestId } = render(EmbeddingCloud)
      const last = GLITCH_TOKENS.length - 1
      const picker = getByTestId(`cloud-pick-${GLITCH_TOKENS[0].gpt2Id}`).parentElement!
      await waitFor(() => expect(picker).toHaveClass('more'))
      expect(picker.scrollLeft).toBeLessThanOrEqual(0) // jsdom does not clamp
      glitchSelection.id = GLITCH_TOKENS[last].gpt2Id
      await waitFor(() => expect(picker.scrollLeft).toBeGreaterThanOrEqual(last * 80 + 70 - WIDTH))
      await fireEvent.scroll(picker)
      picker.scrollLeft = GLITCH_TOKENS.length * 80 - 10 - WIDTH
      await fireEvent.scroll(picker)
      await waitFor(() => expect(picker).not.toHaveClass('more'))
      glitchSelection.id = GLITCH_TOKENS[0].gpt2Id
      await waitFor(() => expect(picker.scrollLeft).toBeLessThanOrEqual(0))
      expect(page).not.toHaveBeenCalled()
    } finally {
      rect.mockRestore()
      client.mockRestore()
      scroll.mockRestore()
      delete (Element.prototype as Partial<Element>).scrollIntoView
    }
  })

  it('drops the "crowd" clause when another specimen is among the nearest 100', () => {
    vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} })
    const figures = JSON.parse(readFileSync('public/cloud/figures.json', 'utf8'))
    const specimens = figures.tokens
      .filter((t: { id: number }) => GLITCH_TOKENS.some((g) => g.gpt2Id === t.id))
      .map((t: { token: string; centroid_rank: number }) => (t.token === ' petertodd' ? { ...t, centroid_rank: 60 } : t))
    const { getByTestId } = render(CentroidChart, { hist: figures.centroid_hist, specimens, selectedId: 43453, vocabSize: figures.vocab_size })
    const caption = getByTestId('centroid-chart').querySelector('figcaption')!.textContent!.replace(/\s+/g, ' ').trim()
    expect(caption).toBe('Of all 50,257 tokens, ␣externalToEVA is the closest to the center and ␣RandomRedditor the 51st closest. Bars count all tokens by distance.')
    expect(getByTestId('centroid-chart').querySelectorAll('text.group')).toHaveLength(0)
  })
})
