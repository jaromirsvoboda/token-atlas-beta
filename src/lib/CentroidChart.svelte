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
  const H = 230
  const L = 8
  const R = 8
  const TOP = 24
  const BASE = 160 // baseline of the bars
  const lo = $derived(hist.edges[0])
  const hi = $derived(hist.edges[hist.edges.length - 1])
  const x = (d: number) => L + ((d - lo) / (hi - lo)) * (W - L - R)
  const maxCount = $derived(Math.max(...hist.counts))
  const bars = $derived(
    hist.counts.map((c, i) => ({
      x: x(hist.edges[i]),
      w: Math.max(1, x(hist.edges[i + 1]) - x(hist.edges[i]) - 1),
      h: (c / maxCount) * (BASE - TOP),
    })),
  )
  const name = (t: FigureToken) => t.token.replaceAll(' ', '␣')
  // The caption names the two specimens nearest the centroid and their ranks;
  // the count of specimens that fit is stated once, in the paragraph above.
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
  const selected = $derived(specimens.find((s) => s.id === selectedId) ?? null)
  // Ticks along the axis: whole distance units.
  const ticksAll = $derived(
    Array.from({ length: Math.floor(hi) - Math.ceil(lo) + 1 }, (_, i) => Math.ceil(lo) + i),
  )
  const ticks = $derived(ticksAll)
  // Label anchor keeps the selected label inside the chart.
  const anchor = (px: number) => (px < W * 0.2 ? 'start' : px > W * 0.8 ? 'end' : 'middle')
</script>

<figure class="centroid" data-testid="centroid-chart" bind:clientWidth={width}>
  <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-labelledby="centroid-title centroid-desc">
    <title id="centroid-title">Distance from the centroid for all {vocabSize.toLocaleString('en-US')} GPT-2 small tokens</title>
    <desc id="centroid-desc">
      A histogram, nearest to the centroid on the left. Specimens:
      {specimens.map((s) => `${name(s)} rank ${s.centroid_rank.toLocaleString('en-US')}`).join('; ')}.
    </desc>
    {#each bars as b, i (i)}
      <rect class="bar" x={b.x} y={BASE - b.h} width={b.w} height={b.h} />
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
        x1={x(s.dist_to_centroid)}
        x2={x(s.dist_to_centroid)}
        y1={TOP - 4}
        y2={BASE}
      />
    {/each}
    {#if selected}
      <text class="label" x={x(selected.dist_to_centroid)} y={TOP - 6} text-anchor={anchor(x(selected.dist_to_centroid))}
        >{name(selected)}</text
      >
    {/if}
  </svg>
  <figcaption>
    {#if nearest.length}{name(nearest[0])} is
      {nearest[0].centroid_rank === 1 ? 'the nearest' : `the ${ordinal(nearest[0].centroid_rank)} nearest`}
      of all {vocabSize.toLocaleString('en-US')} tokens{#if nearest[1]}{' '}and
        {name(nearest[1])} {ordinal(nearest[1].centroid_rank)}{/if}{#if othersFar}; the
        other specimens (red lines) sit in the crowd or beyond it{/if}.{' '}
    {/if}Bars count all tokens by distance.
  </figcaption>
</figure>

<style>
  .centroid {
    margin: 1rem 0 1.5rem;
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
  .axis {
    stroke: var(--ink-soft);
    stroke-width: 1;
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
  .mark.on {
    stroke-width: 2.5;
    opacity: 1;
  }
  .label {
    font-size: 13px;
    font-weight: 600;
    fill: var(--rust);
  }
  figcaption {
    font-size: 0.9rem;
    line-height: 1.5;
    color: var(--ink-soft);
  }
</style>
