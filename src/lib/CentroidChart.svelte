<script lang="ts">
  // Distance of every GPT-2 small token to the centroid (768 dimensions), as
  // a histogram, with the seven glitch specimens marked. Data from
  // precompute/build_cloud_figures.py (public/cloud/figures.json).
  import type { FigureToken } from './cloudFigures'

  let {
    hist,
    specimens,
    selectedId,
    vocabSize,
  }: {
    hist: { edges: number[]; counts: number[] }
    specimens: FigureToken[]
    selectedId: number
    vocabSize: number
  } = $props()

  // The chart takes the width it is given, so its 12 px labels stay 12 px on a
  // phone instead of shrinking with a scaled viewBox.
  let width = $state(640)
  const W = $derived(Math.max(300, Math.round(width)))
  const H = 282
  const L = 8
  const R = 8
  const TOP = 76 // two rows of group names, a bracket, the selected specimen's
  const BASE = 212 // baseline of the bars
  // The axis starts at 1, not at the first bin, so that the lines nearest the
  // center stand clear of the left edge instead of reading as an axis.
  const lo = $derived(Math.min(1, hist.edges[0]))
  const hi = $derived(hist.edges[hist.edges.length - 1])
  const x = (d: number) => L + ((d - lo) / (hi - lo)) * (W - L - R)
  const maxCount = $derived(Math.max(...hist.counts))
  const bars = $derived(
    hist.counts.map((c, i) => ({
      key: `bin-${i}`,
      min: hist.edges[i],
      max: hist.edges[i + 1],
      count: c,
      x: x(hist.edges[i]),
      w: Math.max(1, x(hist.edges[i + 1]) - x(hist.edges[i]) - 1),
      h: (c / maxCount) * (BASE - TOP),
    })),
  )
  const name = (t: FigureToken) => t.token.replaceAll(' ', '␣')
  // The caption and the drawing name the two specimens nearest the centroid.
  const nearest = $derived([...specimens].sort((a, b) => a.centroid_rank - b.centroid_rank).slice(0, 2))
  // "In the crowd or beyond it" only while no other specimen is in the nearest 100.
  const othersFar = $derived(
    specimens.length > 2 && specimens.every((s) => nearest.includes(s) || s.centroid_rank > 100),
  )
  const ordinal = (n: number) => {
    const tens = n % 100
    const suffix = tens >= 11 && tens <= 13 ? 'th' : (['th', 'st', 'nd', 'rd'][n % 10] ?? 'th')
    return `${n.toLocaleString('en-US')}${suffix}`
  }
  // The far group's name sits over a bracket from its first line to its last.
  const far = $derived.by(() => {
    const at = specimens.filter((s) => !nearest.includes(s)).map((s) => x(s.dist_to_centroid))
    return { from: Math.min(...at), to: Math.max(...at) }
  })
  // On a narrow chart the two group names would run into each other on one
  // row, so the far one drops below the near one.
  const farRow = $derived(W < 500 ? 44 : 27)
  const selected = $derived(specimens.find((s) => s.id === selectedId) ?? null)
  // Ticks along the axis: whole distance units.
  const ticksAll = $derived(
    Array.from({ length: Math.floor(hi) - Math.ceil(lo) + 1 }, (_, i) => Math.ceil(lo) + i),
  )
  const ticks = $derived(ticksAll)
  // Label anchor keeps the selected label inside the chart.
  const anchor = (px: number) => (px < W * 0.2 ? 'start' : px > W * 0.8 ? 'end' : 'middle')

  // Give each line room near its top. Lower down, use a narrow strip
  // along the line so the bars on either side still have a hit target.
  const marks = $derived.by(() => {
    const ordered = [...specimens].sort((a, b) => a.dist_to_centroid - b.dist_to_centroid)
    return ordered.map((specimen, i) => {
      const px = x(specimen.dist_to_centroid)
      const prev = ordered[i - 1]
      const next = ordered[i + 1]
      const left = prev ? (px + x(prev.dist_to_centroid)) / 2 : 0
      const right = next ? (px + x(next.dist_to_centroid)) / 2 : W
      return { key: `specimen-${specimen.id}`, specimen, px, left, right }
    })
  })
  let hovered = $state<string | null>(null)
  let pinned = $state<string | null>(null)
  const active = $derived(hovered ?? pinned)
  const shownBar = $derived(bars.find((b) => b.key === active))
  const shownMark = $derived(marks.find((m) => m.key === active))
  const closer = (s: FigureToken) =>
    ((s.centroid_rank - 1) / vocabSize).toLocaleString('en-US', { style: 'percent', maximumFractionDigits: 3 })
  function hover(event: PointerEvent, key: string) {
    if (event.pointerType !== 'touch') hovered = key
  }
  function pin(key: string) {
    pinned = pinned === key ? null : key
  }
  let tipWidth = $state(0)
  let tipHeight = $state(0)
  const tip = $derived.by(() => {
    const room = Math.min(W, width)
    const scale = room / W
    const point = shownMark
      ? { x: shownMark.px, top: 0, bottom: BASE } // below the axis, never over its own line
      : shownBar && { x: (shownBar.x + x(shownBar.max)) / 2, top: BASE - shownBar.h, bottom: BASE }
    if (!point) return null
    const left = Math.min(Math.max(point.x * scale - tipWidth / 2, 0), Math.max(width - tipWidth - 1, 0)) // 1 px: offsetWidth rounds
    const above = point.top * scale >= tipHeight + 4
    return { left, top: above ? point.top * scale - 4 : point.bottom * scale + 4, above }
  })
</script>

<figure class="centroid" data-testid="centroid-chart" bind:clientWidth={width} onpointerleave={() => (hovered = null)}>
  <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-labelledby="centroid-title centroid-desc">
    <title id="centroid-title">Distance from the centroid for all {vocabSize.toLocaleString('en-US')} GPT-2 small tokens</title>
    <desc id="centroid-desc">
      A histogram, nearest to the centroid on the left. Specimens:
      {specimens.map((s) => `${name(s)} rank ${s.centroid_rank.toLocaleString('en-US')}`).join('; ')}.
    </desc>
    {#each bars as b (b.key)}
      {#if b === shownBar}
        <rect class="band" x={b.x} y={TOP} width={x(b.max) - b.x} height={BASE - TOP} />
      {/if}
      <rect class="bar" class:reading={b === shownBar} x={b.x} y={BASE - b.h} width={b.w} height={b.h} />
      <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
      <rect
        class="hit"
        data-testid={`centroid-hit-${b.key}`}
        x={b.x}
        y={TOP}
        width={x(b.max) - b.x}
        height={BASE + 6 - TOP}
        onpointerenter={(event) => hover(event, b.key)}
        onclick={() => pin(b.key)}
      />
    {/each}
    <line class="axis" x1={L} x2={W - R} y1={BASE} y2={BASE} />
    {#each ticks as t (t)}
      <line class="axis" x1={x(t)} x2={x(t)} y1={BASE} y2={BASE + 4} />
      <text class="tick" x={x(t)} y={BASE + 16} text-anchor="middle">{t}</text>
    {/each}
    <text class="tick" x={W / 2} y={BASE + 32} text-anchor="middle">distance from the centroid (768 dimensions)</text>
    <text class="end" x={L} y={BASE + 50} text-anchor="start">← nearer the center</text>
    <text class="end" x={W - R} y={BASE + 50} text-anchor="end">farther out →</text>
    {#each specimens as s (s.id)}
      <line
        class="mark"
        class:on={s.id === selectedId}
        class:reading={shownMark?.specimen.id === s.id}
        x1={x(s.dist_to_centroid)}
        x2={x(s.dist_to_centroid)}
        y1={TOP - 4}
        y2={BASE}
      />
    {/each}
    {#if othersFar}
      <text class="group" x={L} y="12">{name(nearest[0])}, {name(nearest[1])}:</text>
      <text class="group" x={L} y="27">at the center</text>
      <text class="group" x={(far.from + far.to) / 2} y={farRow} text-anchor="middle"
        >the other {specimens.length - 2 === 5 ? 'five' : specimens.length - 2}</text
      >
      <path class="bracket" d={`M${far.from},${farRow + 10}V${farRow + 5}H${far.to}V${farRow + 10}`} />
    {/if}
    {#if selected}
      <text class="label" x={x(selected.dist_to_centroid)} y={TOP - 6} text-anchor={anchor(x(selected.dist_to_centroid))}
        >{name(selected)}</text
      >
    {/if}
    {#each marks as m (m.key)}
      {@const left = Math.max(m.left, m.px - 10)}
      {@const right = Math.min(m.right, m.px + 10)}
      {@const stemLeft = Math.max(m.left, m.px - 1.5)}
      {@const stemRight = Math.min(m.right, m.px + 1.5)}
      <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
      <g
        data-testid={`centroid-hit-${m.key}`}
        onpointerenter={(event) => hover(event, m.key)}
        onclick={() => pin(m.key)}
      >
        <rect class="hit" x={left} y="0" width={right - left} height={TOP + 10} />
        <rect class="hit" x={stemLeft} y={TOP + 10} width={stemRight - stemLeft} height={BASE - TOP - 10} />
      </g>
    {/each}
  </svg>
  {#if tip}
    <div
      class="tip"
      class:above={tip.above}
      data-testid="centroid-tip"
      aria-hidden="true"
      bind:offsetWidth={tipWidth}
      bind:offsetHeight={tipHeight}
      style:left={`${tip.left}px`}
      style:top={`${tip.top}px`}
    >
      {#if shownMark}
        <strong>{name(shownMark.specimen)}</strong>
        <span>Distance: {shownMark.specimen.dist_to_centroid}</span>
        <span>{closer(shownMark.specimen)} of tokens are closer</span>
      {:else if shownBar}
        <strong>Distance {shownBar.min}–{shownBar.max}</strong>
        <span>{shownBar.count.toLocaleString('en-US')} tokens</span>
      {/if}
    </div>
  {/if}
  <!-- The bins as a table, for readers who cannot point at a bar. -->
  <div class="sr-only" data-testid="centroid-table">
    <table>
      <caption>GPT-2 small tokens by distance from the centroid</caption>
      <thead><tr><th scope="col">Distance</th><th scope="col">Tokens</th></tr></thead>
      <tbody>
        {#each bars as b (b.key)}
          <tr><td>{b.min.toFixed(2)} to {b.max.toFixed(2)}</td><td>{b.count.toLocaleString('en-US')}</td></tr>
        {/each}
      </tbody>
    </table>
  </div>
  <figcaption>
    {#if nearest.length}Of all {vocabSize.toLocaleString('en-US')} tokens,
      {name(nearest[0])} is the
      {nearest[0].centroid_rank === 1 ? 'closest to the center' : `${ordinal(nearest[0].centroid_rank)} closest to the center`}{#if nearest[1]}{' '}and
        {name(nearest[1])} the {ordinal(nearest[1].centroid_rank)} closest{/if}{#if othersFar}; the
        other specimens (red lines) sit in the crowd or beyond it{/if}.{' '}
    {/if}Bars count all tokens by distance.
  </figcaption>
</figure>

<style>
  .centroid {
    margin: 1rem 0 1.5rem;
    position: relative;
  }
  svg {
    display: block;
    max-width: 100%;
    height: auto;
    overflow: visible;
  }
  .bar {
    fill: var(--ink-soft);
    opacity: 0.45;
  }
  .bar.reading { opacity: 0.8; }
  .band { fill: var(--parchment-dark); opacity: 0.6; }
  .axis {
    stroke: var(--ink-soft);
    stroke-width: 1;
    pointer-events: none;
  }
  .group {
    font-size: 12px;
    font-style: italic;
    fill: var(--ink);
  }
  .bracket {
    fill: none;
    stroke: var(--rust);
    stroke-width: 1;
    pointer-events: none;
  }
  .tick,
  .end {
    font-size: 12px;
    fill: var(--ink-soft);
  }
  .mark {
    stroke: var(--rust);
    stroke-width: 1.5;
    opacity: 0.55;
  }
  .mark.on,
  .mark.reading {
    stroke-width: 2.5;
    opacity: 1;
  }
  .label {
    font-size: 13px;
    font-weight: 600;
    fill: var(--rust);
  }
  .hit { fill: transparent; cursor: pointer; }
  .tip {
    position: absolute;
    z-index: 2;
    pointer-events: none;
    display: flex;
    flex-direction: column;
    gap: 0.05rem;
    box-sizing: border-box;
    width: max-content;
    max-width: 100%;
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
  figcaption {
    font-size: 0.9rem;
    line-height: 1.5;
    color: var(--ink-soft);
  }
</style>
