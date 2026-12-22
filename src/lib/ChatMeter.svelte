<script lang="ts">
  import { clampCount, formatUsd, MAX_COUNT } from './cost'
  import {
    billedInput,
    chatLength,
    compactTokens,
    firstLongTurn,
    prompt,
    costNoCache,
    costWarmCache,
    turnCost,
    DEFAULT_CHAT,
    DEFAULT_TURNS,
    MAX_TURNS,
    MIN_TURNS,
    type ChatShape,
  } from './chatCost'
  import Announce from './Announce.svelte'
  import { bill, DEFAULT_MODEL_ID } from './billState.svelte'
  import { pricesOn, todayIso } from './data/pricing'
  import { liveOverlay, priced } from './data/livePrices.svelte'

  // Every row with a cache-read price, legacy ones too: a model picked in the
  // ledger or the cache figure has to show here as itself.
  const rows = pricesOn(todayIso()).filter((m) => m.cachedInputPerM != null)
  let rawTurns = $state(DEFAULT_TURNS)
  let rawSystem = $state(DEFAULT_CHAT.S)
  let rawMessage = $state(DEFAULT_CHAT.U)
  // A chat reply starts longer than the single answer the section's other
  // figures assume; once the reader sets a reply length anywhere, it is this one.
  const untouched = 200
  let rawReply = $state(bill.replyTokens === untouched ? DEFAULT_CHAT.R : bill.replyTokens)
  let seenReply = bill.replyTokens
  $effect(() => {
    if (bill.replyTokens === seenReply) return
    seenReply = bill.replyTokens
    rawReply = seenReply
  })
  // Same rates as the §8 table: live once the refresh lands.
  const model = $derived(priced(rows.find((m) => m.id === bill.modelId) ?? rows.find((m) => m.id === DEFAULT_MODEL_ID) ?? rows[0]))
  // Impossible entries are clamped; onchange writes the clamped value back so
  // the box and the result agree.
  const T = $derived(Math.min(MAX_TURNS, Math.max(MIN_TURNS, clampCount(rawTurns))))
  const S = $derived(clampCount(rawSystem))
  const U = $derived(clampCount(rawMessage))
  const R = $derived(clampCount(rawReply))
  const shape: ChatShape = $derived({ S, U, R })
  const chatLen = $derived(chatLength(shape, T))
  const billed = $derived(billedInput(shape, T))
  const naive = $derived(costNoCache(model, shape, T))
  const cached = $derived(costWarmCache(model, shape, T))
  const ratio = $derived(chatLen > 0 ? Math.round((billed / chatLen) * 10) / 10 : 0)
  const longTurn = $derived(firstLongTurn(model, shape, T))
  const turnLine = $derived(
    `Turn ${T} alone costs ${formatUsd(turnCost(model, shape, T, true))} with a warm cache and ${formatUsd(turnCost(model, shape, T, false))} after the cache has expired; turn 1 cost ${formatUsd(turnCost(model, shape, 1, false))}.`,
  )
  const spoken = $derived(
    `Over ${T.toLocaleString('en-US')} turns the chat reaches ${chatLen.toLocaleString('en-US')} tokens and bills ${billed.toLocaleString('en-US')}: ${formatUsd(naive)} without caching, ${formatUsd(cached)} with a warm cache.`,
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
  const H = 200
  const topLabel = $derived(compactTokens(Math.max(chatLen, billed)))
  // Left padding follows the widest axis label (about 7 px a character).
  const PL = $derived(Math.max(34, topLabel.length * 7 + 10))
  const PAD = $derived({ l: PL, r: 68, t: 14, b: 44 })
  const chart = $derived.by(() => {
    const top = Math.max(chatLen, billed, 1e-12)
    const x = (t: number) => PAD.l + (t / T) * (W - PAD.l - PAD.r)
    const y = (tok: number) => PAD.t + (1 - tok / top) * (H - PAD.t - PAD.b)
    // The chat's length is straight in the turn: two points are the whole line.
    const lengthLine = `${x(0)},${y(S)} ${x(T)},${y(chatLen)}`
    // The billed input is a parabola: every turn when T ≤ 60, ~60 samples above.
    const n = Math.min(T, 60)
    const turns = Array.from({ length: n + 1 }, (_, i) => Math.round(i * T / n))
    const billedLine = turns.map((t) => `${x(t)},${y(billedInput(shape, t))}`).join(' ')
    return { top, x, y, lengthLine, billedLine, turns }
  })
  // Line-end labels, kept apart when the two lines finish close together.
  const ends = $derived.by(() => {
    let billedY = chart.y(billed)
    let lengthY = chart.y(chatLen)
    if (Math.abs(billedY - lengthY) < 13) {
      const mid = Math.min((billedY + lengthY) / 2, chart.y(0) - 7)
      const sign = billedY <= lengthY ? 1 : -1
      billedY = mid - sign * 6.5
      lengthY = mid + sign * 6.5
    }
    return { billed: billedY + 4, length: lengthY + 4 }
  })

  let hovered = $state<number | null>(null)
  let pinned = $state<number | null>(null)
  const active = $derived(hovered ?? pinned)
  const shown = $derived(active !== null && chart.turns.includes(active) ? active : null)
  const tokens = $derived(shown === null ? null : {
    length: chatLength(shape, shown),
    billed: billedInput(shape, shown),
  })
  let tipWidth = $state(0)
  let tipHeight = $state(0)
  const tip = $derived.by(() => {
    if (shown === null || !tokens) return null
    const room = Math.min(W, width)
    const scale = room / W
    const left = Math.min(Math.max(chart.x(shown) * scale - tipWidth / 2, 0), Math.max(width - tipWidth - 1, 0)) // 1 px: offsetWidth rounds
    const upper = chart.y(Math.max(tokens.length, tokens.billed)) * scale
    const lower = chart.y(Math.min(tokens.length, tokens.billed)) * scale
    const above = upper >= tipHeight + 4
    return { left, top: above ? upper - 4 : lower + 4, above }
  })
  const chartLabel = $derived(
    `Tokens by turn: the chat reaches ${chatLen.toLocaleString('en-US')} and input billed so far reaches ${billed.toLocaleString('en-US')} by turn ${T.toLocaleString('en-US')}.`,
  )
</script>

<div class="meter">
  <h3>The chat meter</h3>
  <p data-testid="chat-intro">A chat model remembers nothing between messages, so each message goes in with the whole conversation, as the ledger showed. The chat grows by one exchange per turn, but the input you pay for grows with the square of the turns: with the starting settings below, a 40-turn chat holds 41,000 tokens and you have paid for 832,000 input tokens. The cache from the figure above helps only while it is warm, five minutes by default on Anthropic and 30 on GPT-5.6 and later; the first message after a longer pause writes the whole conversation into the cache again, at 1.25 times the input rate.</p>

  <div class="controls">
    <label>Model <select data-testid="chat-model" value={model.id} onchange={(e) => (bill.modelId = e.currentTarget.value)}>{#each rows as m}<option value={m.id}>{m.name}</option>{/each}</select></label>
    <label>Turns <input type="number" min={MIN_TURNS} max={MAX_TURNS} placeholder="40" data-testid="chat-turns" bind:value={rawTurns} onchange={() => (rawTurns = T)} /></label>
    <label>System prompt tokens <input type="number" min="0" max={MAX_COUNT} placeholder="1000" data-testid="chat-system" bind:value={rawSystem} onchange={() => (rawSystem = S)} /></label>
    <label>Tokens per message <input type="number" min="0" max={MAX_COUNT} placeholder="300" data-testid="chat-message" bind:value={rawMessage} onchange={() => (rawMessage = U)} /></label>
    <label>Tokens per reply <input type="number" min="0" max={MAX_COUNT} placeholder="700" data-testid="chat-reply" bind:value={rawReply} onchange={() => { rawReply = R; seenReply = R; bill.replyTokens = R }} /></label>
  </div>

  <div class="results">
    <div class="res">
      <div class="lbl">Chat length</div>
      <div class="amt" data-testid="chat-length">{chatLen.toLocaleString('en-US')}</div>
    </div>
    <div class="res">
      <div class="lbl">Input billed</div>
      <div class="amt" data-testid="chat-billed">{billed.toLocaleString('en-US')}</div>
    </div>
    <div class="res">
      <div class="lbl">Cost, no cache</div>
      <div class="amt" data-testid="chat-cost-naive" data-usd={naive}>{formatUsd(naive)}</div>
    </div>
    <div class="res">
      <div class="lbl">Cost, warm cache</div>
      <div class="amt" data-testid="chat-cost-cached" data-usd={cached}>{formatUsd(cached)}</div>
    </div>
  </div>

  <figure class="curve" data-testid="chat-curve" bind:this={figure} onpointerleave={() => (hovered = null)}>
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label={chartLabel}>
      <line class="axis" x1={PAD.l} y1={chart.y(0)} x2={W - PAD.r} y2={chart.y(0)} />
      <line class="axis" x1={PAD.l} y1={PAD.t} x2={PAD.l} y2={chart.y(0)} />
      <text class="tick" x={PAD.l - 4} y={chart.y(0) + 4} text-anchor="end">0</text>
      <text class="tick" x={PAD.l - 4} y={PAD.t + 4} text-anchor="end">{topLabel}</text>
      <text class="tick" x={PAD.l} y={H - 26} text-anchor="middle">0</text>
      <text class="tick" x={W - PAD.r} y={H - 26} text-anchor="end">{T.toLocaleString('en-US')}</text>
      <text class="tick" x={(PAD.l + W - PAD.r) / 2} y={H - 8} text-anchor="middle">turns</text>
      {#if shown !== null}
        <line class="guide" x1={chart.x(shown)} x2={chart.x(shown)} y1={PAD.t} y2={chart.y(0)} />
      {/if}
      <polyline class="length" points={chart.lengthLine} />
      <polyline class="billed" points={chart.billedLine} />
      <text class="tick end-label" x={W - PAD.r + 4} y={ends.length}>in the chat</text>
      <text class="tick end-label billed-label" x={W - PAD.r + 4} y={ends.billed}>billed</text>
      {#if shown !== null && tokens}
        <circle class="point length" cx={chart.x(shown)} cy={chart.y(tokens.length)} r="3" />
        <circle class="point billed" cx={chart.x(shown)} cy={chart.y(tokens.billed)} r="3" />
      {/if}
      {#each chart.turns as turn, i (turn)}
        {@const start = chart.x((turn + (chart.turns[i - 1] ?? turn)) / 2)}
        {@const end = chart.x((turn + (chart.turns[i + 1] ?? turn)) / 2)}
        <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
        <rect
          class="hit"
          data-testid={`chatmeter-hit-${turn}`}
          x={start}
          y={PAD.t}
          width={end - start}
          height={chart.y(0) - PAD.t}
          onpointerenter={(event) => { if (event.pointerType !== 'touch') hovered = turn }}
          onclick={() => (pinned = pinned === turn ? null : turn)}
        />
      {/each}
    </svg>
    {#if shown !== null && tokens && tip}
      <div
        class="tip"
        class:above={tip.above}
        data-testid="chatmeter-tip"
        aria-hidden="true"
        bind:offsetWidth={tipWidth}
        bind:offsetHeight={tipHeight}
        style:left={`${tip.left}px`}
        style:top={`${tip.top}px`}
      >
        <strong>Turn {shown.toLocaleString('en-US')}</strong>
        <span>Chat length: {tokens.length.toLocaleString('en-US')} tokens</span>
        <span>Input billed so far: {tokens.billed.toLocaleString('en-US')} tokens</span>
      </div>
    {/if}
    <figcaption>
      Tokens by turn: what the chat holds, and the input billed so far.
      {#if ratio >= 1 && chatLen > 0}By turn {T} you have paid for {ratio}× the chat’s length.{/if}
    </figcaption>
  </figure>
  {#if longTurn !== null}
    <p class="longnote" data-testid="chat-long-note">From turn {longTurn} the prompt is over {model.longContext!.above.toLocaleString('en-US')} tokens, and {model.name} charges its long-prompt rate on the whole request. The costs above include it.</p>
  {/if}

  <p class="turnline" data-testid="chat-turn-line">{turnLine}</p>
  <Announce text={spoken} baseline={liveOverlay.prices} />
</div>

<style>
  .meter p {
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
  .controls select {
    font: inherit;
    padding: 0.2rem 0.4rem;
    color: inherit;
    background: var(--parchment-light);
    border: 1px solid var(--line);
  }
  /* One ruled row of four figures (a ledger line, not three stat cards). */
  .results {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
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
    line-height: 1.3;
  }
  .amt {
    font-size: 1.35rem;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    overflow-wrap: anywhere;
  }
  @media (max-width: 520px) {
    .results {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .res:nth-child(3) {
      border-left: none;
    }
    .res:nth-child(n + 3) {
      border-top: 1px solid var(--line);
    }
  }
  .longnote {
    font-size: 0.8rem;
    color: var(--ink-soft);
    line-height: 1.5;
    margin: 0.3rem 0 0;
  }
  .curve {
    margin: 1rem 0;
    position: relative;
  }
  .curve svg {
    display: block;
    max-width: 100%;
    height: auto;
  }
  .curve figcaption {
    font-size: 0.8rem;
    color: var(--ink-soft);
    line-height: 1.5;
  }
  .axis {
    stroke: var(--ink-soft);
    stroke-width: 1;
  }
  .tick {
    font-family: var(--serif);
    font-size: 12px;
    fill: var(--ink-soft);
  }
  .length {
    fill: none;
    stroke: var(--ink-soft);
    stroke-width: 1.6;
    stroke-dasharray: 5 3;
  }
  .billed {
    fill: none;
    stroke: var(--rust);
    stroke-width: 2;
  }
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
  .billed-label { fill: var(--rust); }
  .turnline {
    font-size: 0.9rem;
    line-height: 1.55;
  }
</style>
