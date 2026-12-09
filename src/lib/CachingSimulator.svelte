<script lang="ts">
  import { MAX_COUNT, cacheEstimate, clampCount, formatUsd, minimumCacheTokens } from './cost'
  import Announce from './Announce.svelte'
  import { pricesOn, todayIso } from './data/pricing'
  import { liveOverlay, priced } from './data/livePrices.svelte'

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
  let modelId = $state(cacheRows[0]?.id ?? '')
  let prefix = $state(1500)
  let unique = $state(120)
  let requests = $state(200)
  let hitRate = $state(80)
  // Same rates as the table above: live when the refresh loaded.
  const model = $derived(priced(cacheRows.find((m) => m.id === modelId) ?? cacheRows[0]))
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
  const H = 200, L = 64, R = 14, T = 14, B = 44
  const chart = $derived.by(() => {
    const at = (k: number) => cacheEstimate(model, prefix, unique, k, hits / 100)
    const first = at(1), last = at(calls)
    const top = Math.max(last.naiveUsd, last.cachedUsd, first.cachedUsd, 1e-12)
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
    return { top, x, y, breakEven, naiveLine, cachedLine, eligible: first.eligible }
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
</script>

<div class="cache">
  <h3>Prompt caching</h3>
  <p>Providers bill a repeated prompt prefix {discount}. The cache matches the exact token sequence, so a timestamp near the top breaks it; put stable instructions and tool schemas first.</p>

  <div class="controls">
    <label>Model <select data-testid="cache-model" bind:value={modelId}>{#each cacheRows as m}<option value={m.id}>{m.name}</option>{/each}</select></label>
    <label>Shared prefix tokens <input type="number" min="0" max={MAX_COUNT} placeholder="0" data-testid="cache-prefix" bind:value={prefix} /></label>
    <label>Unique tokens per call <input type="number" min="0" max={MAX_COUNT} placeholder="0" data-testid="cache-unique" bind:value={unique} /></label>
    <label>Requests <input type="number" min="1" max={MAX_COUNT} placeholder="0" data-testid="cache-requests" bind:value={requests} onchange={() => (requests = calls)} /></label>
    <label>Cache hit rate (%) <input type="number" min="0" max="100" placeholder="0" data-testid="cache-hit-rate" bind:value={hitRate} onchange={() => (hitRate = hits)} /></label>
  </div>

  <p data-testid="cache-eligibility">{minimumCacheTokens(model) === 0 ? 'Google lists no minimum prefix for this model, so we apply none.' : result.eligible ? `The prefix is long enough to cache (minimum ${minimumCacheTokens(model).toLocaleString()} tokens${openAiAssumed ? '; OpenAI’s varies, so this is our assumption' : ''}).` : `The prefix is shorter than the ${minimumCacheTokens(model).toLocaleString()}-token minimum${openAiAssumed ? ' (our assumption)' : ''}, so nothing is cached.`}</p>
  <div class="results">
    <div class="res"><div class="lbl">No caching</div><div class="amt" data-testid="cache-naive" data-usd={result.naiveUsd}>{formatUsd(result.naiveUsd)}</div></div>
    <div class="res res--win"><div class="lbl">With caching</div><div class="amt" data-testid="cache-cached" data-usd={result.cachedUsd}>{formatUsd(result.cachedUsd)}</div></div>
    <div class="res"><div class="lbl" data-testid="cache-saved-label">{savedLabel}</div><div class="amt" data-testid="cache-saved">{Math.abs(savedPct)}%</div></div>
  </div>
  <figure class="curve" data-testid="cache-curve" bind:this={figure}>
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label={chartLabel}>
      <line class="axis" x1={L} y1={chart.y(0)} x2={W - R} y2={chart.y(0)} />
      <line class="axis" x1={L} y1={T} x2={L} y2={chart.y(0)} />
      <text class="tick" x={L - 4} y={chart.y(0) + 4} text-anchor="end">$0</text>
      <text class="tick" x={L - 4} y={T + 4} text-anchor="end">{formatUsd(chart.top)}</text>
      <text class="tick" x={L} y={H - 26} text-anchor="middle">0</text>
      <text class="tick" x={W - R} y={H - 26} text-anchor="end">{calls.toLocaleString('en-US')}</text>
      <text class="tick" x={(L + W - R) / 2} y={H - 8} text-anchor="middle">requests</text>
      <polyline class="naive" points={chart.naiveLine} />
      <polyline class="cached" points={chart.cachedLine} />
      {#if chart.breakEven !== null}
        <line class="even" x1={chart.x(chart.breakEven)} y1={T} x2={chart.x(chart.breakEven)} y2={chart.y(0)} />
        <text class="tick even-label" x={chart.x(chart.breakEven) + (chart.x(chart.breakEven) > (L + W) / 2 ? -4 : 4)} y={T + 12} text-anchor={chart.x(chart.breakEven) > (L + W) / 2 ? 'end' : 'start'}>break-even: {chart.breakEven.toLocaleString('en-US')}</text>
      {/if}
    </svg>
    <figcaption>Cumulative cost by request number. <span class="k naive-key">Dashed: no caching.</span> <span class="k cached-key">Solid: with caching.</span> {verdict}</figcaption>
  </figure>
  <Announce text={spoken} baseline={liveOverlay.prices} />

  <p class="note muted" data-testid="cache-note">Where a provider charges for writes, the first request pays that premium, and so does every later miss, from an expired entry or a changed prefix; the reference panel below lists each provider’s write price.</p>
</div>

<style>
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
  .curve { margin: 1rem 0; }
  .curve svg { display: block; max-width: 100%; }
  .curve figcaption { font-size: 0.8rem; color: var(--ink-soft); line-height: 1.5; }
  .axis { stroke: var(--ink-soft); stroke-width: 1; }
  .tick { font-family: var(--serif); font-size: 12px; fill: var(--ink-soft); }
  .naive { fill: none; stroke: var(--ink-soft); stroke-width: 1.6; stroke-dasharray: 5 3; }
  .cached { fill: none; stroke: var(--rust); stroke-width: 2; }
  .even { stroke: var(--ink); stroke-width: 1; stroke-dasharray: 2 2; }
  .even-label { fill: var(--ink); }
  .k { white-space: nowrap; }
  .note {
    font-size: 0.85rem;
    line-height: 1.55;
  }
  .muted {
    color: var(--ink-soft);
  }
</style>
