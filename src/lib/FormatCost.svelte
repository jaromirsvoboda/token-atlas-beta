<script lang="ts">
  import { countTokens } from './tokenize'
  import { whenSectionNear } from './inView'
  import { FORMAT_SAMPLES, HTML_PAGE } from './formats'

  let visible = $state(false)
  $effect(() => whenSectionNear('cost', () => (visible = true)))

  // null while counting; `failed` when the tokenizer never arrived (shown as ?).
  let counts = $state<Record<string, number> | null>(null)
  let failed = $state(false)
  $effect(() => {
    if (!visible) return
    let cancelled = false
    Promise.all(FORMAT_SAMPLES.map((s) => countTokens(s.text, 'o200k'))).then(
      (ns) => {
        if (cancelled) return
        counts = Object.fromEntries(FORMAT_SAMPLES.map((s, i) => [s.id, ns[i]]))
        failed = false
      },
      () => {
        if (cancelled) return
        counts = null
        failed = true
      },
    )
    return () => {
      cancelled = true
    }
  })

  const fmt = (n: number) => n.toLocaleString('en-US')
  const shown = (id: string) => (counts ? fmt(counts[id]) : failed ? '?' : '…')

  const values = $derived(counts ? FORMAT_SAMPLES.map((s) => counts![s.id]) : [])
  const cheapest = $derived(values.length ? FORMAT_SAMPLES[values.indexOf(Math.min(...values))] : null)
  const dearest = $derived(values.length ? FORMAT_SAMPLES[values.indexOf(Math.max(...values))] : null)
  const maxTokens = $derived(values.length ? Math.max(...values) : 1)
  const ratio = $derived(
    counts && cheapest && dearest ? `${(counts[dearest.id] / counts[cheapest.id]).toFixed(1)}× ${cheapest.label}` : '',
  )
  const chartLabel = $derived(
    counts
      ? 'Tokens for the same table: ' + FORMAT_SAMPLES.map((s) => `${s.label} ${fmt(counts![s.id])}`).join(', ')
      : failed
        ? 'Tokens for the same table in six formats: the tokenizer did not load, so they could not be counted'
        : 'Tokens for the same table in six formats, counting',
  )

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
  const L = 104, R = 132, ROW = 30, PAD = 6
  const H = FORMAT_SAMPLES.length * ROW + PAD * 2
  const barW = (n: number) => Math.max(1, ((W - L - R) * n) / maxTokens)

  // Second panel on its own scale.
  const htmlRatio = $derived((HTML_PAGE.htmlTokens / HTML_PAGE.textTokens).toFixed(1))
  // The ratio rides with the big bar, after its count; the right margin holds
  // the longest form ("363,302 · 11.9× the text"), a shorter one on a phone.
  const HL = 96, HROW = 30
  const HR = $derived(W < 420 ? 120 : 160)
  const HH = 2 * HROW + PAD * 2
  const htmlRatioText = $derived(W < 420 ? `${htmlRatio}×` : `${htmlRatio}× the text`)
  const hBar = (n: number) => Math.max(1, ((W - HL - HR) * n) / HTML_PAGE.htmlTokens)
</script>

<div class="format">
  <h3 id="cost-formats">What your data format costs</h3>
  <p data-testid="format-intro">Whitespace and markup are billed like any other text. Below, one twenty-row table of employees is written six ways. CSV names each field once, in its header. JSON and YAML repeat every field name in every row, and XML writes it twice, to open the field and to close it, so XML costs 2.8 times as much as CSV.</p>

  <figure data-testid="format-bars" bind:this={figure}>
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label={chartLabel}>
      {#each FORMAT_SAMPLES as s, i (s.id)}
        {@const y = PAD + i * ROW}
        <text class="lab" x={0} y={y + 18}>{s.label}</text>
        <rect
          data-testid={`format-bar-${s.id}`}
          class="bar"
          class:cheap={cheapest?.id === s.id}
          x={L}
          {y}
          height={ROW - 8}
          width={counts ? barW(counts[s.id]) : 0}
        />
        <text class="num" data-testid={`format-count-${s.id}`} x={L + (counts ? barW(counts[s.id]) : 0) + 6} y={y + 17}>{shown(s.id)}</text>
        {#if dearest?.id === s.id && ratio}
          <text class="mult" data-testid="format-ratio" x={W - 2} y={y + 17} text-anchor="end">{ratio}</text>
        {/if}
      {/each}
    </svg>
    <figcaption data-testid="format-caption">o200k tokens, counted in your browser. Every bar holds the same twenty rows.</figcaption>
  </figure>

  <p data-testid="format-html-intro">A web page is the extreme case. Saved as HTML, the Wikipedia article on large language models is mostly markup; copy its text instead and the same words cost a twelfth as much.</p>

  <figure data-testid="format-html">
    <svg viewBox={`0 0 ${W} ${HH}`} width={W} height={HH} role="img" aria-label={`A web page in tokens: saved HTML ${fmt(HTML_PAGE.htmlTokens)}, visible text ${fmt(HTML_PAGE.textTokens)}, ${htmlRatio} times`}>
      <text class="lab" x={0} y={PAD + 18}>Saved HTML</text>
      <rect class="bar" x={HL} y={PAD} height={HROW - 8} width={hBar(HTML_PAGE.htmlTokens)} />
      <text class="num" x={HL + hBar(HTML_PAGE.htmlTokens) + 6} y={PAD + 17}><tspan data-testid="html-count-html">{fmt(HTML_PAGE.htmlTokens)}</tspan><tspan class="mult" data-testid="html-ratio" dx="6">· {htmlRatioText}</tspan></text>
      <text class="lab" x={0} y={PAD + HROW + 18}>Visible text</text>
      <rect class="bar cheap" x={HL} y={PAD + HROW} height={HROW - 8} width={hBar(HTML_PAGE.textTokens)} />
      <text class="num" data-testid="html-count-text" x={HL + hBar(HTML_PAGE.textTokens) + 6} y={PAD + HROW + 17}>{fmt(HTML_PAGE.textTokens)}</text>
    </svg>
    <figcaption data-testid="format-html-caption">
      <a href={HTML_PAGE.url}>Wikipedia’s “Large language model” article (revision {HTML_PAGE.revision})</a>, o200k tokens, measured {HTML_PAGE.fetched}.
    </figcaption>
  </figure>

  <details>
    <summary>Show the six versions</summary>
    {#each FORMAT_SAMPLES as s (s.id)}
      <h4>{s.label}</h4>
      <!-- svelte-ignore a11y_no_noninteractive_tabindex --><!-- A scrolling sample must be reachable by keyboard. -->
      <pre data-testid={`format-sample-${s.id}`} tabindex="0" role="group" aria-label={`${s.label} sample`}>{s.text}</pre>
    {/each}
  </details>
</div>

<style>
  .format p { line-height: 1.6; }
  figure { margin: 1rem 0; }
  svg { display: block; max-width: 100%; }
  .lab { font-family: var(--serif, serif); font-size: 13px; fill: var(--ink); }
  .num { font-family: var(--serif, serif); font-size: 13px; font-variant-numeric: tabular-nums; fill: var(--ink); }
  .mult { font-family: var(--serif, serif); font-size: 13px; font-variant-numeric: tabular-nums; font-weight: 600; fill: var(--ink); }
  .bar { fill: var(--ink-soft); opacity: 0.55; }
  .bar.cheap { fill: var(--ink); opacity: 1; }
  figcaption { font-size: 0.8rem; color: var(--ink-soft); line-height: 1.5; }
  details { margin: 0.5rem 0 1rem; }
  summary { cursor: pointer; }
  h4 { margin: 0.8rem 0 0.2rem; font-size: 0.9rem; }
  pre {
    margin: 0;
    max-height: 12rem;
    overflow: auto;
    padding: 0.5rem;
    font-family: var(--mono, monospace);
    font-size: 0.75rem;
    background: var(--parchment-light);
    border: 1px solid var(--line);
  }
</style>
