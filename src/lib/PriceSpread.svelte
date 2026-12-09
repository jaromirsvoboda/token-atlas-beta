<script lang="ts">
  // §8 figure: every model's input and output price on one log axis, grouped
  // by provider. Rates are the table's own (live once the refresh loaded).
  import { livePriceRows } from './data/livePrices.svelte'
  import type { Provider } from './data/pricing'

  const rows = $derived(livePriceRows())
  const groups = $derived(
    (['OpenAI', 'Anthropic', 'Google', 'DeepSeek', 'Meta'] as Provider[])
      .map((provider) => ({ provider, models: rows.filter((m) => m.provider === provider) }))
      .filter((g) => g.models.length > 0),
  )
  const fmt = (usd: number) => `$${usd < 1 ? String(Number(usd.toPrecision(2))) : usd.toLocaleString('en-US', { maximumFractionDigits: 2 })}`

  // Measured width, as in CentroidChart: text stays a fixed 12 px on any screen.
  let width = $state(0)
  let figure = $state<HTMLElement>()
  // Guarded: where ResizeObserver is missing (jsdom) the width is read once.
  $effect(() => {
    const el = figure
    if (!el) return
    width = el.clientWidth
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(() => (width = el.clientWidth))
    ro.observe(el)
    return () => ro.disconnect()
  })
  const W = $derived(Math.max(300, Math.round(width)))
  const L = 132, R = 22, PAD = 12, ROW = 21, HEAD = 22, TOP = 6, AXIS = 40
  const layout = $derived.by(() => {
    const all = rows.flatMap((m) => [m.inputPerM, m.outputPerM]).filter((v) => v > 0)
    const lo = Math.floor(Math.log10(Math.min(...all)))
    const hi = Math.max(lo + 1, Math.ceil(Math.log10(Math.max(...all))))
    const x = (usd: number) => L + PAD + ((Math.log10(usd) - lo) / (hi - lo)) * (W - L - R - PAD)
    const ticks = Array.from({ length: hi - lo + 1 }, (_, i) => 10 ** (lo + i))
    let y = TOP
    const placed = groups.map((g) => {
      const head = y + 14
      y += HEAD
      const models = g.models.map((m) => ({ m, y: (y += ROW) - ROW / 2 }))
      return { provider: g.provider, head, models }
    })
    return { x, ticks, placed, height: y + AXIS }
  })
  // What the lines show: on every model, output costs a few times as much as
  // input. The Field Guide's second rule cites §8 for it.
  const ratios = $derived(rows.filter((m) => m.inputPerM > 0).map((m) => m.outputPerM / m.inputPerM))
  const ratioLow = $derived(Math.round(Math.min(...ratios)))
  const ratioHigh = $derived(Math.round(Math.max(...ratios)))
  const label = $derived(
    `Input and output price per million tokens for ${rows.length} models on a log axis, from ${fmt(Math.min(...rows.map((m) => m.inputPerM)))} to ${fmt(Math.max(...rows.map((m) => m.outputPerM)))}. A table follows with every figure.`,
  )
</script>

<figure class="spread" data-testid="price-spread" bind:this={figure}>
  <svg viewBox={`0 0 ${W} ${layout.height}`} width={W} height={layout.height} role="img" aria-label={label}>
    {#each layout.ticks as t}
      <line class="grid" x1={layout.x(t)} y1={TOP} x2={layout.x(t)} y2={layout.height - AXIS} />
      <text class="tick" x={layout.x(t)} y={layout.height - AXIS + 14} text-anchor="middle">{fmt(t)}</text>
    {/each}
    {#each layout.placed as g}
      <text class="group" x="2" y={g.head}>{g.provider}</text>
      {#each g.models as { m, y }}
        <text class="name" x={L - 6} y={y + 4} text-anchor="end">{m.name}</text>
        <line class="link" x1={layout.x(m.inputPerM)} y1={y} x2={layout.x(m.outputPerM)} y2={y} />
        <circle class="in" cx={layout.x(m.inputPerM)} cy={y} r="4"><title>{m.name}: input {fmt(m.inputPerM)} per million tokens</title></circle>
        <circle class="out" cx={layout.x(m.outputPerM)} cy={y} r="4"><title>{m.name}: output {fmt(m.outputPerM)} per million tokens</title></circle>
      {/each}
    {/each}
    <text class="tick" x={(L + W - R) / 2} y={layout.height - 6} text-anchor="middle">USD per million tokens (log scale)</text>
  </svg>
  <table class="sr-only">
    <caption>Price per million tokens, USD</caption>
    <thead><tr><th scope="col">Model</th><th scope="col">Input</th><th scope="col">Output</th></tr></thead>
    <tbody>{#each rows as m}<tr><th scope="row">{m.name} ({m.provider})</th><td>{fmt(m.inputPerM)}</td><td>{fmt(m.outputPerM)}</td></tr>{/each}</tbody>
  </table>
  <figcaption>
    <span class="key"><svg width="10" height="10" aria-hidden="true"><circle cx="5" cy="5" r="3.5" class="in" /></svg> input</span>
    <span class="key"><svg width="10" height="10" aria-hidden="true"><circle cx="5" cy="5" r="3.5" class="out" /></svg> output</span>
    Each line joins a model’s input price to its output price: output costs {ratioLow === ratioHigh ? ratioLow : `${ratioLow} to ${ratioHigh}`} times as much as input on every model.
  </figcaption>
</figure>

<style>
  .spread { margin: 1.5rem 0; }
  .spread > svg { display: block; max-width: 100%; }
  .grid { stroke: var(--line); stroke-width: 1; }
  .link { stroke: var(--ink-soft); stroke-width: 1; }
  .tick, .name { font-family: var(--serif); font-size: 12px; fill: var(--ink-soft); }
  .name { fill: var(--ink); }
  .group { font-family: var(--display, var(--serif)); font-size: 13px; fill: var(--rust); letter-spacing: 0.02em; }
  circle.in { fill: var(--ink); }
  circle.out { fill: var(--parchment-light); stroke: var(--rust); stroke-width: 1.8; }
  figcaption { font-size: 0.8rem; color: var(--ink-soft); line-height: 1.5; }
  .key { display: inline-flex; align-items: center; gap: 0.25rem; margin-right: 0.6rem; white-space: nowrap; }
</style>
