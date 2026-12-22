<script lang="ts">
  import {
    GRAPHWALKS, GRAPHWALKS_LONG, GRAPHWALKS_SHORT, GRAPHWALKS_SOURCE, MRCR_SERIES, MRCR_TICKS, MRCR_TEST,
  } from './data/longContext'

  // Two static panels. Each measures its own width so the pair sits side by
  // side from about 640 px (2 x 300 px basis + 2rem gap) and stacks below. Guarded: jsdom reports 0.
  let wA = $state(0)
  let wB = $state(0)
  let elA = $state<HTMLElement>()
  let elB = $state<HTMLElement>()
  $effect(() => {
    const els: [HTMLElement | undefined, (w: number) => void][] = [
      [elA, (w) => (wA = w)],
      [elB, (w) => (wB = w)],
    ]
    const ros: ResizeObserver[] = []
    for (const [el, set] of els) {
      if (!el) continue
      set(el.clientWidth)
      if (typeof ResizeObserver === 'undefined') continue
      const ro = new ResizeObserver(() => set(el.clientWidth))
      ro.observe(el)
      ros.push(ro)
    }
    return () => ros.forEach((r) => r.disconnect())
  })
  const WA = $derived(Math.max(300, Math.round(wA)))
  const WB = $derived(Math.max(300, Math.round(wB)))

  // The path states the range across all four series; the charts stay folded.
  const at = (tokens: number) => MRCR_SERIES.flatMap((s) => s.points.filter((p) => p.tokens === tokens).map((p) => p.score))
  const SHORT_MIN = Math.min(...at(8192))
  const LONG_MIN = Math.min(...at(524288)), LONG_MAX = Math.max(...at(524288))
  const NAMES = `${MRCR_SERIES.slice(0, -1).map((s) => s.label).join(', ')} and ${MRCR_SERIES.at(-1)!.label}`

  const H = 230, T = 12, B = 34
  const DASH: Record<string, string> = { opus5: '', gpt56: '', gpt55: '6 3', gemini37: '9 3 2 3' }
  // One colour per provider, in both charts and in the image figure; a second
  // line from the same provider is told apart by its dash.
  const ANTHROPIC = 'var(--rust)', OPENAI = 'var(--ink)', GOOGLE = 'var(--prov-google)'
  const COLOR: Record<string, string> = { opus5: ANTHROPIC, gpt56: OPENAI, gpt55: OPENAI, gemini37: GOOGLE }
  const SLOPE_COLOR: Record<string, string> = { astra: OPENAI, opus55: ANTHROPIC }

  // Panel A: log2 length axis, accuracy 0-100.
  const AL = 34, AR = 112
  const lo = Math.log2(8192), hi = Math.log2(1048576)
  const ax = (tokens: number) => AL + ((Math.log2(tokens) - lo) / (hi - lo)) * (WA - AL - AR)
  const ay = (v: number) => T + (1 - v / 100) * (H - T - B)

  // On a phone the last two ticks are one octave apart and would touch, so
  // they grow away from each other.
  const tickAnchor = (tokens: number) =>
    WA >= 420 || tokens < 524288 ? 'middle' : tokens === 524288 ? 'end' : 'start'

  // Push labels apart (top to bottom) so none sits closer than `gap` px.
  function spread<R extends { y: number }>(rows: R[], gap: number): R[] {
    const sorted = [...rows].sort((a, b) => a.y - b.y)
    for (let i = 1; i < sorted.length; i++) sorted[i].y = Math.max(sorted[i].y, sorted[i - 1].y + gap)
    return sorted
  }

  // Direct labels at each line's last point, nudged apart so none collide.
  const labels = $derived.by(() => {
    const rows = spread(MRCR_SERIES.map((s) => {
      const p = s.points[s.points.length - 1]
      return { id: s.id, text: s.label, x: ax(p.tokens) + 6, y: ay(p.score) }
    }), 14)
    const over = rows[rows.length - 1].y - (H - B)
    if (over > 0) rows.forEach((r) => (r.y -= over))
    return Object.fromEntries(rows.map((r) => [r.id, r]))
  })

  const labelA =
    `Accuracy on ${MRCR_TEST} by context length, percent. ` +
    MRCR_SERIES.map(
      (s) => `${s.label} (${s.effort}): ` + s.points.map((p) => `${MRCR_TICKS.find((t) => t.tokens === p.tokens)?.label ?? p.tokens / 1024 + 'K'} ${p.score}`).join(', '),
    ).join('. ') + '.'

  // Left-panel readout: hovering (or tapping) a length column shows that
  // length and each series' exact score at it. One column per bin, split at
  // the midpoints between neighbouring lengths; the outer columns stop at the
  // first and last length.
  const LENGTHS = [...new Set(MRCR_SERIES.flatMap((s) => s.points.map((p) => p.tokens)))].sort((a, b) => a - b)
  const colLeft = (i: number) => (i === 0 ? ax(LENGTHS[0]) : (ax(LENGTHS[i - 1]) + ax(LENGTHS[i])) / 2)
  const colRight = (i: number) =>
    i === LENGTHS.length - 1 ? ax(LENGTHS[LENGTHS.length - 1]) : (ax(LENGTHS[i]) + ax(LENGTHS[i + 1])) / 2
  let hovered = $state<number | null>(null)
  let pinned = $state<number | null>(null)
  const shown = $derived(hovered ?? pinned)
  const shownCol = $derived.by(() => {
    if (shown === null) return null
    return { left: colLeft(shown), right: colRight(shown), tokens: LENGTHS[shown] }
  })
  const lengthLabel = (tokens: number) =>
    MRCR_TICKS.find((t) => t.tokens === tokens)?.label ??
    (tokens >= 1048576 ? `${tokens / 1048576}M` : `${Math.round(tokens / 1024)}K`) // as the ticks: 16K, not 16,384
  const tipRows = $derived.by(() => {
    if (shown === null) return []
    const tokens = LENGTHS[shown]
    return MRCR_SERIES.flatMap((s) => {
      const p = s.points.find((q) => q.tokens === tokens)
      return p ? [{ label: s.label, score: p.score }] : []
    })
  })
  // Tip geometry in figure pixels. The svg may render narrower than its
  // viewBox (max-width: 100%), so viewBox x is scaled to rendered pixels.
  let figureEl = $state<HTMLElement>()
  let svgA = $state<SVGSVGElement>()
  let tipW = $state(0)
  const tip = $derived.by(() => {
    if (!shownCol || !figureEl || !svgA) return null
    const svgRect = svgA.getBoundingClientRect()
    const figRect = figureEl.getBoundingClientRect()
    const scale = svgRect.width / WA
    const mid = svgRect.left - figRect.left + ((shownCol.left + shownCol.right) / 2) * scale
    const half = tipW / 2
    const room = figureEl.clientWidth - 1
    const left = Math.min(Math.max(mid - half, 0), Math.max(room - tipW, 0))
    // Below the plot, so the readout never covers the dots it describes.
    return { left, top: svgRect.bottom - figRect.top + 4, above: false }
  })

  // Panel B: slope chart, two columns, on the same 0-100% scale as panel A so
  // the two sets of drops can be compared by eye.
  const BL = 78, BR = 122
  const bx0 = $derived(BL), bx1 = $derived(WB - BR)
  const by = ay
  // Slope-chart end labels, spread apart on each side (min 14 px).
  const slopeL = $derived(Object.fromEntries(spread(GRAPHWALKS.map((g) => ({ id: g.id, y: by(g.short) })), 14).map((r) => [r.id, r.y])))
  const slopeR = $derived(Object.fromEntries(spread(GRAPHWALKS.map((g) => ({ id: g.id, y: by(g.long) })), 30).map((r) => [r.id, r.y])))
  const labelB =
    `GraphWalks BFS F1, ${GRAPHWALKS_SHORT} versus ${GRAPHWALKS_LONG}: ` +
    GRAPHWALKS.map((g) => `${g.label} ${g.short} to ${g.long}`).join('; ') + '.'
</script>

<h3 id="cost-rot">Long contexts lose accuracy</h3>
<p data-testid="rot-intro">A long chat costs more, and past some length it also works worse. Anthropic’s documentation says: “As token count grows, accuracy and recall degrade, a phenomenon known as context rot.” In one test, run by <a href="https://contextarena.ai/">Context Arena</a>, an independent benchmark site, identical requests are buried in a long conversation, each answered differently, and the model has to reproduce the answer to one of them, named by its position. The score is how closely its reply matches. {NAMES} all score {SHORT_MIN}% or more at 8,000 tokens; at 512,000 they score between {LONG_MIN}% and {LONG_MAX}%. These are slightly older models: the site had not run the newest ones by December 2026. Send the part of a document the question needs, not the archive.</p>

<details class="expedition" data-testid="rot-details">
<summary>Side expedition: the curves, and two newer models</summary>
<p data-testid="rot-how">The first chart shows the retrieval test at up to eight lengths.</p>

<figure class="rot" data-testid="context-rot" bind:this={figureEl} onpointerleave={() => (hovered = null)}>
  <div class="panels">
    <div class="panel" bind:this={elA}>
      <div class="cap">One test at eight lengths</div>
      <svg viewBox={`0 0 ${WA} ${H}`} width={WA} height={H} role="img" aria-label={labelA} data-testid="rot-panel-a" bind:this={svgA} onpointerleave={() => (hovered = null)}>
        {#if shownCol}
          <rect class="band" x={shownCol.left} y={0} width={shownCol.right - shownCol.left} height={H} />
        {/if}
        <line class="ref" x1={AL} x2={WA - AR} y1={ay(50)} y2={ay(50)} />
        <text class="tick" x={AL - 5} y={ay(50) + 4} text-anchor="end">50%</text>
        <text class="tick" x={AL - 5} y={ay(100) + 4} text-anchor="end">100%</text>
        <text class="tick" x={AL - 5} y={ay(0) + 4} text-anchor="end">0</text>
        <line class="axis" x1={AL} x2={WA - AR} y1={ay(0)} y2={ay(0)} />
        <line class="axis" x1={AL} x2={AL} y1={ay(100)} y2={ay(0)} />
        {#each MRCR_TICKS as t (t.tokens)}
          <line class="axis" x1={ax(t.tokens)} x2={ax(t.tokens)} y1={ay(0)} y2={ay(0) + 4} />
          <text class="tick" x={ax(t.tokens)} y={ay(0) + 17} text-anchor={tickAnchor(t.tokens)}>{t.label}</text>
        {/each}
        <text class="tick" x={(AL + WA - AR) / 2} y={H - 3} text-anchor="middle">context length (tokens)</text>
        {#each MRCR_SERIES as s (s.id)}
          <polyline
            class="line"
            data-testid={`rot-line-${s.id}`}
            points={s.points.map((p) => `${ax(p.tokens).toFixed(1)},${ay(p.score).toFixed(1)}`).join(' ')}
            stroke={COLOR[s.id]}
            stroke-dasharray={DASH[s.id] || undefined}
          />
          <text class="lab" x={labels[s.id].x} y={labels[s.id].y + 4} fill={COLOR[s.id]}>{s.label}</text>
        {/each}
        {#if shownCol}
          {#each MRCR_SERIES as s (s.id)}
            {@const p = s.points.find((q) => q.tokens === shownCol.tokens)}
            {#if p}
              <circle class="pt" cx={ax(p.tokens)} cy={ay(p.score)} r="4" fill={COLOR[s.id]} />
            {/if}
          {/each}
        {/if}
        <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
        {#each LENGTHS as tokens, i (tokens)}
          <rect
            class="hit"
            data-testid={`contextrot-hit-${i}`}
            data-tokens={tokens}
            x={colLeft(i)}
            y={0}
            width={colRight(i) - colLeft(i)}
            height={H}
            onpointerenter={() => (hovered = i)}
            onclick={() => (pinned = pinned === i ? null : i)}
          />
        {/each}
      </svg>
    </div>

    <div class="panel" bind:this={elB}>
      <div class="cap">Newer models, two lengths</div>
      <svg viewBox={`0 0 ${WB} ${H}`} width={WB} height={H} role="img" aria-label={labelB} data-testid="rot-panel-b">
        <line class="ref" x1={AL} x2={bx1} y1={by(50)} y2={by(50)} />
        <text class="tick" x={AL - 5} y={by(50) + 4} text-anchor="end">50%</text>
        <text class="tick" x={AL - 5} y={by(100) + 4} text-anchor="end">100%</text>
        <text class="tick" x={AL - 5} y={by(0) + 4} text-anchor="end">0</text>
        <line class="axis" x1={AL} x2={bx1} y1={by(0)} y2={by(0)} />
        <line class="axis" x1={AL} x2={AL} y1={by(100)} y2={by(0)} />
        <line class="axis" x1={bx0} x2={bx0} y1={by(0)} y2={by(0) + 4} />
        <line class="axis" x1={bx1} x2={bx1} y1={by(0)} y2={by(0) + 4} />
        <text class="tick" x={bx0} y={by(0) + 17} text-anchor="middle">{GRAPHWALKS_SHORT}</text>
        <text class="tick" x={bx1} y={by(0) + 17} text-anchor="middle">{GRAPHWALKS_LONG}</text>
        <text class="tick" x={(bx0 + bx1) / 2} y={H - 3} text-anchor="middle">context length (tokens)</text>
        {#each GRAPHWALKS as g (g.id)}
          {@const c = SLOPE_COLOR[g.id]}
          <line class="line" data-testid={`rot-slope-${g.id}`} x1={bx0} y1={by(g.short)} x2={bx1} y2={by(g.long)} stroke={c} />
          <circle cx={bx0} cy={by(g.short)} r="3" fill={c} />
          <circle cx={bx1} cy={by(g.long)} r="3" fill={c} />
          <text class="lab" x={bx0 - 6} y={slopeL[g.id] + 4} text-anchor="end" fill={c}>{g.short}%</text>
          <text class="lab" x={bx1 + 8} y={slopeR[g.id]} fill={c}>{g.long}%</text>
          <text class="lab" x={bx1 + 8} y={slopeR[g.id] + 13} fill={c}>{g.label}</text>
        {/each}
      </svg>
    </div>
  </div>
  {#if shownCol && tip}
    <div
      class="tip"
      class:above={tip.above}
      data-testid="contextrot-tip"
      aria-hidden="true"
      bind:offsetWidth={tipW}
      style:left={`${tip.left}px`}
      style:top={`${tip.top}px`}
    >
      <strong>{lengthLabel(shownCol.tokens)} tokens</strong>
      {#each tipRows as r (r.label)}
        <span>{r.label}: {r.score}%</span>
      {/each}
      <span class="unit">accuracy on {MRCR_TEST}</span>
    </div>
  {/if}
  <figcaption data-testid="context-rot-caption">
    First chart: MRCR v2 with eight hidden requests, as Context Arena ran it. Second chart: GraphWalks, OpenAI’s graph-search test, as run by Google for the <a href={GRAPHWALKS_SOURCE}>model card of Gemini 4 Argon</a>, a model it has since retired.
  </figcaption>
</figure>
<div class="sr-only">
  <table data-testid="rot-table">
    <caption>Accuracy on {MRCR_TEST} by context length, percent</caption>
    <thead><tr><th scope="col">Length</th>{#each MRCR_SERIES as s (s.id)}<th scope="col">{s.label}</th>{/each}</tr></thead>
    <tbody>
      {#each LENGTHS as tokens (tokens)}
        <tr>
          <th scope="row">{lengthLabel(tokens)}</th>
          {#each MRCR_SERIES as s (s.id)}<td>{s.points.find((p) => p.tokens === tokens)?.score ?? 'not run'}</td>{/each}
        </tr>
      {/each}
    </tbody>
  </table>
</div>
<p data-testid="rot-current">On the second test, GPT-6 Astra scores 98.7% up to 128,000 tokens and 71.8% from 256,000 to a million; Claude Opus 5.5 goes from 90.6% to 66.8%. Not every result falls like that: on its own version of the first test, OpenAI reports 96.3% for GPT-6 Astra from 512,000 to a million tokens, its best run across effort settings.</p>
<p class="sources">Sources: <a href="https://platform.claude.com/docs/en/build-with-claude/context-windows">Anthropic context windows</a>, <a href="https://openai.com/index/gpt-6-astra/">OpenAI GPT-6 Astra</a> (“Evaluation scores are the maximum at any effort”).</p>
</details>

<style>
  .rot { margin: 1rem 0; position: relative; --prov-google: #3d6470; }
  @media (prefers-color-scheme: dark) { .rot { --prov-google: #8db7c0; } }
  .expedition { margin: 1.5rem 0; border: 1px solid var(--line); border-radius: 5px; padding: 0 1rem; }
  summary { cursor: pointer; padding: 0.7rem 0; font-family: var(--display, serif); color: var(--rust); letter-spacing: 0.02em; }
  .expedition[open] summary { border-bottom: 1px solid var(--line); margin-bottom: 0.8rem; }
  .panels { display: flex; flex-wrap: wrap; gap: 1.5rem 1rem; }
  .panel { flex: 1 1 300px; min-width: 0; }
  .expedition p { line-height: 1.6; }
  .panel svg { display: block; max-width: 100%; }
  .cap {
    font-variant: small-caps;
    letter-spacing: 0.06em;
    font-size: 0.85rem;
    color: var(--ink-soft);
    margin-bottom: 0.3rem;
  }
  .sources { font-size: 0.8rem; color: var(--ink-soft); }
  .rot figcaption { font-size: 0.8rem; color: var(--ink-soft); line-height: 1.5; margin-top: 0.6rem; }
  .axis { stroke: var(--ink-soft); stroke-width: 1; }
  .ref { stroke: var(--line); stroke-width: 1; stroke-dasharray: 2 3; }
  .tick { font-family: var(--serif); font-size: 12px; fill: var(--ink-soft); }
  .line { fill: none; stroke-width: 2; stroke-linejoin: round; }
  .lab {
    font-family: var(--serif);
    font-size: 12px;
    paint-order: stroke;
    stroke: var(--parchment);
    stroke-width: 3px;
  }
  .hit { fill: transparent; cursor: pointer; }
  .band { fill: var(--parchment-dark); opacity: 0.6; }
  .pt { stroke: var(--parchment); stroke-width: 1; }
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
  .tip .unit { color: var(--ink-soft); font-size: 0.72rem; }
</style>
