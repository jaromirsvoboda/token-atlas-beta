<script lang="ts">
  import type { MergeStep } from './bpeTrain'

  // The §3 figure: what each BPE merge buys. The parent (BpeAnimation)
  // supplies the training history from data/bpe-merges.json; every number
  // drawn here comes from those props, and only the layout is fixed.
  //
  // The staircase is the sonnet's token count after each merge; the bars
  // are the tokens each merge saved, which is the number of pairs it joined
  // (the early ones save the most, the late ones barely anything). The
  // dashed line and the dark bar mark the slider's current merge.

  let {
    steps,
    initial,
    current,
  }: { steps: MergeStep[]; initial: number; current: number } = $props()

  // The chart takes the width it is given, so its 12 px labels stay 12 px on
  // a phone instead of shrinking with a scaled viewBox (as in CentroidChart).
  // Measured with a ResizeObserver rather than bind:clientWidth, and only
  // where one exists: jsdom has none, and the chart then keeps the default.
  let fig: HTMLElement | undefined = $state()
  let width = $state(520)
  $effect(() => {
    if (!fig || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(([e]) => {
      if (e.contentRect.width > 0) width = e.contentRect.width
    })
    ro.observe(fig)
    return () => ro.disconnect()
  })

  // Layout, in pixels. Compact on purpose: the chart sits under the slider
  // and the two should fit on one screen.
  const W = $derived(Math.max(260, Math.round(width)))
  const H = 172
  const left = 34
  const right = $derived(W - 8)
  const lineTop = 22
  const lineBottom = 92
  const barTop = 118
  const barBottom = 150
  const tickY = 166

  const n = $derived(steps.length)
  const final = $derived(n > 0 ? steps[n - 1].tokensRemaining : initial)
  // The token count at each step, 0..n (step 0 = before any merge).
  const series = $derived([initial, ...steps.map((s) => s.tokensRemaining)])
  const maxCount = $derived(n > 0 ? Math.max(...steps.map((s) => s.count)) : 1)
  const minCount = $derived(n > 0 ? Math.min(...steps.map((s) => s.count)) : 0)
  // The caption's "the last k save m each": how many merges at the end
  // saved the same (smallest) amount.
  const lastRun = $derived(
    n > 0 ? n - 1 - steps.findLastIndex((s) => s.count !== steps[n - 1].count) : 0,
  )

  const r = (v: number) => Math.round(v * 100) / 100
  const xs = (k: number) => r(left + (k / n) * (right - left))
  // A little headroom so the first and last points clear the frame.
  const span = $derived(initial - final)
  const pad = $derived(span * 0.07)
  const ys = (t: number) =>
    r(lineTop + ((initial + pad - t) / (span + 2 * pad)) * (lineBottom - lineTop))
  const barH = (c: number) => r((c / maxCount) * (barBottom - barTop))

  // Staircase: the count is flat between merges, then drops at each one.
  const line = $derived.by(() => {
    let d = `M ${xs(0)} ${ys(series[0])}`
    for (let k = 1; k <= n; k++) d += ` L ${xs(k)} ${ys(series[k - 1])} L ${xs(k)} ${ys(series[k])}`
    return d
  })

  const barW = $derived(Math.max(1, r(((right - left) / n) * 0.6)))

  const ariaLabel = $derived(
    `Chart: the sonnet's token count falls from ${initial} to ${final} over ${n} BPE merges; ` +
      `the bars show how many tokens each merge saves, from ${maxCount} down to ${minCount}.`,
  )
</script>

<figure class="bpe-chart" data-testid="bpe-chart" bind:this={fig}>
  <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label={ariaLabel}>
    <text class="title" x={left} y={lineTop - 8}>tokens in the sonnet</text>
    <text class="tick" x={left - 5} y={ys(initial) + 4} text-anchor="end">{initial}</text>
    <text class="tick" x={left - 5} y={ys(final) + 4} text-anchor="end">{final}</text>
    <line class="axis" x1={left} y1={lineTop - 4} x2={left} y2={lineBottom} />
    <line class="axis" x1={left} y1={lineBottom} x2={right} y2={lineBottom} />

    <text class="title" x={left} y={barTop - 8}>tokens saved by each merge</text>
    <line class="axis" x1={left - 3} y1={barTop} x2={left} y2={barTop} />
    <text class="tick" x={left - 5} y={barTop + 4} text-anchor="end">{maxCount}</text>
    <line class="axis" x1={left} y1={barTop} x2={left} y2={barBottom} />
    <g data-testid="bpe-chart-bars">
      {#each steps as s, k (s.step)}
        <rect
          class:on={k === current - 1}
          x={r(xs(k) + (xs(k + 1) - xs(k) - barW) / 2)}
          y={r(barBottom - barH(s.count))}
          width={barW}
          height={barH(s.count)}
        />
      {/each}
    </g>
    <line class="axis" data-testid="bpe-chart-xaxis" x1={left} y1={barBottom} x2={right} y2={barBottom} />
    <text class="tick" x={left} y={tickY} text-anchor="middle">0</text>
    <text class="tick" x={right} y={tickY} text-anchor="end">{n}</text>
    <text class="title" x={(left + right) / 2} y={tickY} text-anchor="middle">merges →</text>

    <path class="line" data-testid="bpe-chart-line" d={line} />
    <g data-testid="bpe-chart-marker">
      <!-- Two segments, so the mark does not strike through the bar title. -->
      <line class="mark" x1={xs(current)} y1={lineTop - 4} x2={xs(current)} y2={lineBottom} />
      <line class="mark" x1={xs(current)} y1={barTop} x2={xs(current)} y2={barBottom} />
      <circle class="mark-dot" cx={xs(current)} cy={ys(series[current] ?? initial)} r="3.5" />
    </g>
  </svg>
  <figcaption>
    {#if n > 0}
      The early merges save the most: the first saves {steps[0].count} tokens, the
      last {lastRun} save {steps[n - 1].count} each.
    {/if}
    The dashed line and the dark bar follow the slider.
  </figcaption>
</figure>

<style>
  .bpe-chart {
    margin: 0.5rem 0 1rem;
    max-width: 520px;
  }
  .bpe-chart svg {
    display: block;
    max-width: 100%;
    height: auto;
    overflow: visible;
  }
  .axis {
    stroke: var(--line);
    stroke-width: 1;
  }
  .tick,
  .title {
    fill: var(--ink-soft);
    font-size: 12px;
  }
  .tick {
    font-family: var(--mono, monospace);
  }
  .line {
    fill: none;
    stroke: var(--ink);
    stroke-width: 1.5;
  }
  .bpe-chart rect {
    fill: var(--rust-soft);
  }
  .bpe-chart rect.on {
    fill: var(--rust);
  }
  .mark {
    stroke: var(--rust);
    stroke-width: 1;
    stroke-dasharray: 3 2;
  }
  .mark-dot {
    fill: var(--rust);
  }
  figcaption {
    margin-top: 0.4rem;
    font-size: 0.85rem;
    line-height: 1.45;
    color: var(--ink-soft);
  }
</style>
