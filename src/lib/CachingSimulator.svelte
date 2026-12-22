<script lang="ts">
  import { MAX_COUNT, cacheEstimate, clampCount, formatUsd, minimumCacheTokens } from './cost'
  import Announce from './Announce.svelte'
  import { bill, billModel } from './billState.svelte'
  import { pricesOn, todayIso } from './data/pricing'
  import { liveOverlay } from './data/livePrices.svelte'

  const cacheRows = pricesOn(todayIso()).filter((m) => m.cachedInputPerM != null)

  // The lede's discount, from the rates: the dearest cache read on a current
  // model as a share of its input price, and each older model above that.
  // priced() scales cache rates with the input rate, so a live refresh
  // leaves these shares unchanged.
  const share = (m: { cachedInputPerM?: number; inputPerM: number }) => Math.round((m.cachedInputPerM! / m.inputPerM) * 100)
  const FRACTION: Record<number, string> = { 50: 'half', 25: 'a quarter', 20: 'a fifth', 10: 'a tenth', 5: 'a twentieth' }
  const currentShare = Math.max(...cacheRows.filter((m) => !m.legacy).map(share))
  const olderAbove = cacheRows.filter((m) => m.legacy && share(m) > currentShare)
  const discount =
    `at ${FRACTION[currentShare] ?? `${currentShare}%`} of the input price or less on every current model` +
    olderAbove.map((m, i) => `${i === 0 ? ', and at ' : ', '}${FRACTION[share(m)] ? `${FRACTION[share(m)]} of it` : `${share(m)}%`} on the older ${m.name}`).join('')
  let prefix = $state(1500)
  let unique = $state(120)
  let requests = $state(200)
  let hitRate = $state(80)
  // Same rates as the table above: live when the refresh loaded.
  const model = $derived(billModel(cacheRows))
  // Impossible entries are clamped (final QA P3-3): a hit rate above 100%
  // or no requests at all. The field shows the clamped value once the reader
  // leaves it, so the box and the result agree.
  const calls = $derived(Math.max(1, clampCount(requests)))
  const hits = $derived(Math.min(100, Math.max(0, Number(hitRate) || 0)))
  const result = $derived(cacheEstimate(model, prefix, unique, calls, hits / 100))
  const savedPct = $derived(result.naiveUsd > 0 ? Math.round((result.naiveUsd - result.cachedUsd) / result.naiveUsd * 100) : 0)
  // Writes cost more than plain input, so with few hits caching can lose.
  const savedLabel = $derived(savedPct < 0 ? 'Costs more' : 'Saved')
  const spoken = $derived(
    `Without caching ${formatUsd(result.naiveUsd)}, with caching ${formatUsd(result.cachedUsd)}, ${savedPct < 0 ? `costs ${-savedPct}% more` : `saved ${savedPct}%`}`,
  )
  // Cumulative cost is a straight line in the request number (the first call
  // writes the prefix, every later one adds the same expected cost), so three
  // points per line are the whole curve. Break-even is the first request at
  // which caching is costs no more, found from the line and checked with the
  // estimator itself.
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
  const H = 200, L = 64, R = 62, T = 14, B = 44
  const chart = $derived.by(() => {
    const at = (k: number) => cacheEstimate(model, prefix, unique, k, hits / 100)
    const first = at(1), last = at(calls)
    const top = Math.max(last.naiveUsd, last.cachedUsd, first.cachedUsd) || 0.01
    const x = (k: number) => L + (k / calls) * (W - L - R)
    const y = (usd: number) => T + (1 - usd / top) * (H - T - B)
    let breakEven: number | null = null
    // Equal costs differ by float noise; a tie counts as no more.
    const noMore = (k: number) => at(k).cachedUsd <= at(k).naiveUsd * (1 + 1e-9)
    if (first.eligible && calls > 1) {
      const slope = (last.cachedUsd - last.naiveUsd - (first.cachedUsd - first.naiveUsd)) / (calls - 1)
      let k = noMore(1) ? 1 : slope < 0 ? Math.ceil(1 + (first.cachedUsd - first.naiveUsd) / -slope) : Infinity
      // Float error can put the ceiling one request late at an exact tie:
      // step back while the previous request already costs no more.
      for (let i = 0; i < 3 && k > 1 && k <= calls && noMore(k - 1); i++) k--
      if (k <= calls && noMore(k)) breakEven = k
    } else if (first.eligible && noMore(1)) breakEven = 1
    const naiveLine = `${x(0)},${y(0)} ${x(calls)},${y(last.naiveUsd)}`
    const cachedLine = calls > 1 ? `${x(0)},${y(0)} ${x(1)},${y(first.cachedUsd)} ${x(calls)},${y(last.cachedUsd)}` : `${x(0)},${y(0)} ${x(1)},${y(first.cachedUsd)}`
    return { at, top, x, y, breakEven, naiveLine, cachedLine, eligible: first.eligible }
  })

  // A single hit target covers the plot even for millions of requests.
  let hovered = $state<number | null>(null)
  let pinned = $state<number | null>(null)
  const active = $derived(hovered ?? pinned)
  const shown = $derived(active !== null && active <= calls ? active : null)
  function requestAt(event: MouseEvent) {
    const bounds = (event.currentTarget as SVGRectElement).getBoundingClientRect()
    const fraction = Math.min(1, Math.max(0, (event.clientX - bounds.left) / bounds.width))
    return Math.round(fraction * calls)
  }
  function hoverRequest(event: PointerEvent) {
    if (event.pointerType !== 'touch') hovered = requestAt(event)
  }
  function pinRequest(event: MouseEvent) {
    const request = requestAt(event)
    pinned = pinned === request ? null : request
  }
  const costs = $derived(shown === null ? null : chart.at(shown))
  // Cents and up to 4 decimals; below a cent, formatUsd's two significant
  // figures, as in the result boxes ($0.00032, not $0.0003).
  const exact = (usd: number) =>
    usd > 0 && usd < 0.01 ? formatUsd(usd) : `$${usd.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 4 })}`
  let tipWidth = $state(0)
  let tipHeight = $state(0)
  const tip = $derived.by(() => {
    if (shown === null || !costs) return null
    const room = Math.min(W, width)
    const scale = room / W
    const left = Math.min(Math.max(chart.x(shown) * scale - tipWidth / 2, 0), Math.max(width - tipWidth - 1, 0)) // 1 px: offsetWidth rounds
    const upper = chart.y(Math.max(costs.naiveUsd, costs.cachedUsd)) * scale
    const lower = chart.y(Math.min(costs.naiveUsd, costs.cachedUsd)) * scale
    const above = upper >= tipHeight + 4
    return { left, top: above ? upper - 4 : lower + 4, above }
  })

  // What the curve shows, in one sentence: the caption and the chart's label.
  const verdict = $derived(
    chart.breakEven !== null
      ? `Caching pays for itself from request ${chart.breakEven.toLocaleString('en-US')}.`
      : chart.eligible
        ? `Over these ${calls.toLocaleString('en-US')} requests, caching never pays for itself.`
        : 'Nothing is cached, so the lines coincide.',
  )
  const chartLabel = $derived(
    `Cumulative cost over ${calls.toLocaleString('en-US')} requests: ${formatUsd(result.naiveUsd)} without caching, ${formatUsd(result.cachedUsd)} with caching. ${verdict}`,
  )
  // Before GPT-5.6 OpenAI's minimum varies by request settings; 1,024 is an assumption.
  const openAiAssumed = $derived(model.provider === 'OpenAI' && model.cacheWritePerM === undefined)
  // The OpenAI rows with a write price (GPT-6) write unique tokens by default,
  // which cacheEstimate does not bill.
  const openAiWrites = $derived(model.provider === 'OpenAI' && model.cacheWritePerM !== undefined)
  const eligibility = $derived.by(() => {
    const min = minimumCacheTokens(model)
    const assumed = openAiAssumed ? ' (our assumption; OpenAI’s varies)' : ''
    if (min === 0) return `${model.provider} lists no minimum prefix for this model, so we apply none.`
    if (!result.eligible) return `The prefix is shorter than the ${min.toLocaleString()}-token minimum${assumed}, so nothing is cached.`
    const held = model.cacheHoldback ?? 0
    const short = held && clampCount(unique) < held
      ? ` Gemini 4 reprocesses the last ${held.toLocaleString()} tokens of the previous request when the new one adds fewer, so part of the prefix pays full price.`
      : ''
    return `The prefix is long enough to cache (minimum ${min.toLocaleString()} tokens${assumed}).${short}`
  })
  // Line-end labels, kept apart when the two lines finish close together.
  const ends = $derived.by(() => {
    const last = chart.at(calls)
    let naive = chart.y(last.naiveUsd)
    let cached = chart.y(last.cachedUsd)
    if (Math.abs(naive - cached) < 13) {
      const mid = Math.min((naive + cached) / 2, chart.y(0) - 7)
      const sign = naive <= cached ? 1 : -1
      naive = mid - sign * 6.5
      cached = mid + sign * 6.5
    }
    return { naive: naive + 4, cached: cached + 4 }
  })
</script>

<div class="cache">
  <h3 id="cost-caching">Prompt caching</h3>
  <p>Providers bill a repeated prompt prefix {discount}. The cache matches the exact token sequence, so a timestamp near the top breaks it; put stable instructions and tool schemas first.</p>

  <div class="controls">
    <label>Model <select data-testid="cache-model" value={model.id} onchange={(e) => (bill.modelId = e.currentTarget.value)}>{#each cacheRows as m}<option value={m.id}>{m.name}</option>{/each}</select></label>
    <label>Shared prefix tokens <input type="number" min="0" max={MAX_COUNT} placeholder="0" data-testid="cache-prefix" bind:value={prefix} /></label>
    <label>Unique tokens per call <input type="number" min="0" max={MAX_COUNT} placeholder="0" data-testid="cache-unique" bind:value={unique} /></label>
    <label>Requests <input type="number" min="1" max={MAX_COUNT} placeholder="0" data-testid="cache-requests" bind:value={requests} onchange={() => (requests = calls)} /></label>
    <label>Cache hit rate (%) <input type="number" min="0" max="100" placeholder="0" data-testid="cache-hit-rate" bind:value={hitRate} onchange={() => (hitRate = hits)} /></label>
  </div>

  <p data-testid="cache-eligibility">{eligibility}</p>
  <div class="results">
    <div class="res"><div class="lbl">No caching</div><div class="amt" data-testid="cache-naive" data-usd={result.naiveUsd}>{formatUsd(result.naiveUsd)}</div></div>
    <div class="res res--win"><div class="lbl">With caching</div><div class="amt" data-testid="cache-cached" data-usd={result.cachedUsd}>{formatUsd(result.cachedUsd)}</div></div>
    <div class="res"><div class="lbl" data-testid="cache-saved-label">{savedLabel}</div><div class="amt" data-testid="cache-saved">{Math.abs(savedPct)}%</div></div>
  </div>
  <figure class="curve" data-testid="cache-curve" bind:this={figure} onpointerleave={() => (hovered = null)}>
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label={chartLabel}>
      <line class="axis" x1={L} y1={chart.y(0)} x2={W - R} y2={chart.y(0)} />
      <line class="axis" x1={L} y1={T} x2={L} y2={chart.y(0)} />
      <text class="tick" x={L - 4} y={chart.y(0) + 4} text-anchor="end">$0</text>
      <text class="tick" x={L - 4} y={T + 4} text-anchor="end">{formatUsd(chart.top)}</text>
      <text class="tick" x={L} y={H - 26} text-anchor="middle">0</text>
      <text class="tick" x={W - R} y={H - 26} text-anchor="end">{calls.toLocaleString('en-US')}</text>
      <text class="tick" x={(L + W - R) / 2} y={H - 8} text-anchor="middle">requests</text>
      {#if shown !== null}
        <line class="guide" x1={chart.x(shown)} x2={chart.x(shown)} y1={T} y2={chart.y(0)} />
      {/if}
      <polyline class="naive" points={chart.naiveLine} />
      <polyline class="cached" points={chart.cachedLine} />
      <text class="tick end-label" x={W - R + 4} y={ends.naive}>no cache</text>
      <text class="tick end-label cached-label" x={W - R + 4} y={ends.cached}>cached</text>
      {#if chart.breakEven !== null}
        <line class="even" x1={chart.x(chart.breakEven)} y1={T} x2={chart.x(chart.breakEven)} y2={chart.y(0)} />
        <text class="tick even-label" x={chart.x(chart.breakEven) + (chart.x(chart.breakEven) > (L + W) / 2 ? -4 : 4)} y={T + 12} text-anchor={chart.x(chart.breakEven) > (L + W) / 2 ? 'end' : 'start'}>break-even: {chart.breakEven.toLocaleString('en-US')}</text>
      {/if}
      {#if shown !== null && costs}
        <circle class="point naive" cx={chart.x(shown)} cy={chart.y(costs.naiveUsd)} r="3" />
        <circle class="point cached" cx={chart.x(shown)} cy={chart.y(costs.cachedUsd)} r="3" />
      {/if}
      <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
      <rect
        class="hit"
        data-testid="caching-hit-plot"
        x={L}
        y={T}
        width={W - L - R}
        height={chart.y(0) - T}
        onpointerenter={hoverRequest}
        onpointermove={hoverRequest}
        onclick={pinRequest}
      />
    </svg>
    {#if shown !== null && costs && tip}
      <div
        class="tip"
        class:above={tip.above}
        data-testid="caching-tip"
        aria-hidden="true"
        bind:offsetWidth={tipWidth}
        bind:offsetHeight={tipHeight}
        style:left={`${tip.left}px`}
        style:top={`${tip.top}px`}
      >
        <strong>After {shown.toLocaleString('en-US')} {shown === 1 ? 'request' : 'requests'}</strong>
        <span>No caching: {exact(costs.naiveUsd)}</span>
        <span>With caching: {exact(costs.cachedUsd)}</span>
      </div>
    {/if}
    <figcaption>Cumulative cost by request number. {verdict}</figcaption>
  </figure>
  <Announce text={spoken} baseline={liveOverlay.prices} />

  <p class="note muted" data-testid="cache-note">A miss pays the cache-write price again. Each provider’s write price is under “How to count exactly, and each provider’s cache rules” below.{#if openAiWrites}{' '}The estimate bills each call’s unique tokens as plain input. On GPT-6 that takes explicit cache mode, with the breakpoint at the end of the shared prefix; by default OpenAI writes them to the cache too, at 1.25× input.{/if}</p>
</div>

<style>
  h3 { scroll-margin-top: 4rem; }
  .cache p {
    line-height: 1.6;
  }
  .controls {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;
    align-items: center;
    margin: 1rem 0;
  }
  .controls label {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    font-size: 0.9rem;
  }
  .controls input[type='number'] {
    font: inherit;
    width: 5.5rem;
    padding: 0.2rem 0.4rem;
    color: inherit;
    background: var(--parchment-light);
    border: 1px solid var(--line);
  }
  .controls select { font: inherit; padding: 0.2rem 0.4rem; color: inherit; background: var(--parchment-light); border: 1px solid var(--line); }
  /* One ruled row of three figures (a ledger line, not three stat cards). */
  .results {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    margin: 1rem 0;
    border-top: 1px solid var(--line);
    border-bottom: 1px solid var(--line);
  }
  .res {
    text-align: center;
    padding: 0.5rem 0.3rem;
  }
  .res + .res {
    border-left: 1px solid var(--line);
  }
  .lbl {
    font-size: 0.8rem;
    color: var(--ink-soft);
    white-space: nowrap;
  }
  .amt {
    font-size: 1.35rem;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    overflow-wrap: anywhere;
  }
  .curve { margin: 1rem 0; position: relative; }
  .curve svg { display: block; max-width: 100%; height: auto; }
  .curve figcaption { font-size: 0.8rem; color: var(--ink-soft); line-height: 1.5; }
  .axis { stroke: var(--ink-soft); stroke-width: 1; }
  .tick { font-family: var(--serif); font-size: 12px; fill: var(--ink-soft); }
  .naive { fill: none; stroke: var(--ink-soft); stroke-width: 1.6; stroke-dasharray: 5 3; }
  .cached { fill: none; stroke: var(--rust); stroke-width: 2; }
  .even { stroke: var(--ink); stroke-width: 1; stroke-dasharray: 2 2; }
  .even-label { fill: var(--ink); }
  .guide { stroke: var(--ink); stroke-width: 1; opacity: 0.6; }
  .point { fill: var(--parchment-light); stroke-dasharray: none; }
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
  .end-label { pointer-events: none; }
  .cached-label { fill: var(--rust); }
  .note {
    font-size: 0.85rem;
    line-height: 1.55;
  }
  .muted {
    color: var(--ink-soft);
  }
</style>
