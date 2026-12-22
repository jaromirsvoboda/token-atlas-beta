<script lang="ts">
  // §8 figure: every model's input and output price on one log axis, grouped
  // by provider. Rates are the table's own (live once the refresh loaded).
  import { livePriceRows } from './data/livePrices.svelte'
  import { outputRange, type Provider } from './data/pricing'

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
  const ratios = $derived(outputRange(rows))
  // Hover (or tap, on a phone) anywhere on a model's row to read its exact
  // prices; the 4 px dots are too small a target on their own. A tap pins the
  // readout until the next tap; the hidden table below serves screen readers.
  let hovered = $state<string | null>(null)
  let pinned = $state<string | null>(null)
  const shown = $derived.by(() => {
    const name = hovered ?? pinned
    for (const g of layout.placed) for (const r of g.models) if (r.m.name === name) return r
    return null
  })
  // Exact, not rounded to two significant digits as the axis ticks are:
  // cents always shown, and more places when a price has them ($0.075).
  const exact = (usd: number) =>
    `$${usd.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 4 })}`
  let tipWidth = $state(0)
  const tip = $derived.by(() => {
    if (!shown) return null
    const mid = (layout.x(shown.m.inputPerM) + layout.x(shown.m.outputPerM)) / 2
    const half = tipWidth / 2
    // The figure's own width, not W: W is rounded and never below 300 px.
    const room = Math.min(W, width) - 1
    const left = Math.min(Math.max(mid - half, 0), Math.max(room - tipWidth, 0))
    // Above the row, or below it for the first rows where there is no room.
    const above = shown.y - ROW / 2 > 46
    return { left, top: above ? shown.y - ROW / 2 - 4 : shown.y + ROW / 2 + 4, above }
  })
  const label = $derived(
    `Input and output price per million tokens for ${rows.length} models on a log axis, from ${fmt(Math.min(...rows.map((m) => m.inputPerM)))} to ${fmt(Math.max(...rows.map((m) => m.outputPerM)))}. A table follows with every figure.`,
  )
</script>

<!-- §8 runs many screens, so its first line lists what is further down. -->
<p class="contents" data-testid="cost-contents">
  In this section: <a href="#cost-request">a whole request</a> · <a href="#cost-caching">caching</a> ·
  <a href="#cost-chat">long chats</a> · <a href="#cost-rot">long contexts</a> ·
  <a href="#cost-formats">data formats</a>
</p>

<figure class="spread" data-testid="price-spread" bind:this={figure} onpointerleave={() => (hovered = null)}>
  <svg viewBox={`0 0 ${W} ${layout.height}`} width={W} height={layout.height} role="img" aria-label={label}>
    {#each layout.ticks as t}
      <line class="grid" x1={layout.x(t)} y1={TOP} x2={layout.x(t)} y2={layout.height - AXIS} />
      <text class="tick" x={layout.x(t)} y={layout.height - AXIS + 14} text-anchor="middle">{fmt(t)}</text>
    {/each}
    {#each layout.placed as g}
      <text class="group" x="2" y={g.head}>{g.provider}</text>
      {#each g.models as { m, y }}
        {@const on = shown?.m.name === m.name}
        {#if on}<rect class="band" x="0" y={y - ROW / 2} width={W} height={ROW} />{/if}
        <text class="name" class:on x={L - 6} y={y + 4} text-anchor="end">{m.name}</text>
        <line class="link" x1={layout.x(m.inputPerM)} y1={y} x2={layout.x(m.outputPerM)} y2={y} />
        <circle class="in" cx={layout.x(m.inputPerM)} cy={y} r={on ? 5.5 : 4} />
        <circle class="out" cx={layout.x(m.outputPerM)} cy={y} r={on ? 5.5 : 4} />
        <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
        <rect
          class="hit"
          data-testid={`spread-row-${m.name}`}
          x="0"
          y={y - ROW / 2}
          width={W}
          height={ROW}
          onpointerenter={() => (hovered = m.name)}
          onclick={() => (pinned = pinned === m.name ? null : m.name)}
        />
      {/each}
    {/each}
    <text class="tick" x={(L + W - R) / 2} y={layout.height - 6} text-anchor="middle">USD per million tokens (log scale)</text>
  </svg>
  {#if shown && tip}
    <div
      class="tip"
      class:above={tip.above}
      data-testid="spread-tip"
      aria-hidden="true"
      bind:offsetWidth={tipWidth}
      style:left={`${tip.left}px`}
      style:top={`${tip.top}px`}
    >
      <strong>{shown.m.name}</strong>
      <span><span class="k">input</span> {exact(shown.m.inputPerM)} · <span class="k">output</span> {exact(shown.m.outputPerM)}</span>
      <span class="unit">per million tokens</span>
    </div>
  {/if}
  <div class="sr-only">
    <table>
      <caption>Price per million tokens, USD</caption>
      <thead><tr><th scope="col">Model</th><th scope="col">Input</th><th scope="col">Output</th></tr></thead>
      <tbody>{#each rows as m}<tr><th scope="row">{m.name} ({m.provider})</th><td>{exact(m.inputPerM)}</td><td>{exact(m.outputPerM)}</td></tr>{/each}</tbody>
    </table>
  </div>
  <figcaption>
    <span class="key"><svg width="10" height="10" aria-hidden="true"><circle cx="5" cy="5" r="3.5" class="in" /></svg> input</span>
    <span class="key"><svg width="10" height="10" aria-hidden="true"><circle cx="5" cy="5" r="3.5" class="out" /></svg> output</span>
    Each line joins a model’s input price to its output price: output costs about {ratios} times as much as input on every model.
  </figcaption>
</figure>

<style>
  .contents { font-size: 0.9rem; line-height: 1.8; }
  /* The targets, kept clear of the fixed contents button. */
  :global(#cost-request), :global(#cost-caching), :global(#cost-chat), :global(#cost-rot), :global(#cost-formats) { scroll-margin-top: 3.5rem; }
  .spread { margin: 1.5rem 0; position: relative; }
  .spread > svg { display: block; max-width: 100%; }
  .grid { stroke: var(--line); stroke-width: 1; }
  .link { stroke: var(--ink-soft); stroke-width: 1; }
  .tick, .name { font-family: var(--serif); font-size: 12px; fill: var(--ink-soft); }
  .name { fill: var(--ink); }
  .group { font-family: var(--display, var(--serif)); font-size: 13px; fill: var(--rust); letter-spacing: 0.02em; }
  circle.in { fill: var(--ink); }
  circle.out { fill: var(--parchment-light); stroke: var(--rust); stroke-width: 1.8; }
  .hit { fill: transparent; cursor: pointer; }
  .band { fill: var(--parchment-dark); opacity: 0.6; }
  .name.on { font-weight: 600; }
  .tip {
    position: absolute;
    z-index: 2;
    pointer-events: none;
    display: flex;
    flex-direction: column;
    gap: 0.05rem;
    padding: 0.3rem 0.55rem;
    border: 1px solid var(--rust);
    border-radius: 4px;
    background: var(--parchment-light);
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.18);
    font-family: var(--serif);
    font-size: 0.8rem;
    line-height: 1.35;
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
  }
  .tip.above { transform: translateY(-100%); }
  .tip .k, .tip .unit { color: var(--ink-soft); }
  .tip .unit { font-size: 0.72rem; }
  figcaption { font-size: 0.8rem; color: var(--ink-soft); line-height: 1.5; }
  .key { display: inline-flex; align-items: center; gap: 0.25rem; margin-right: 0.6rem; white-space: nowrap; }
</style>
