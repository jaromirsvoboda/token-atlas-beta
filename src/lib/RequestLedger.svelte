<script lang="ts">
  import { countTokens, isEncodingLoaded } from './tokenize'
  import { COST_DEFAULT } from './data/defaultTexts'
  import { MAX_COUNT, cacheEstimate, clampCount, formatUsd } from './cost'
  import { bill, billModel } from './billState.svelte'
  import { countLabel, priceAt, pricesOn, todayIso } from './data/pricing'
  import { readTextParam } from './urlState'
  import Announce from './Announce.svelte'
  import { liveOverlay, priced } from './data/livePrices.svelte'
  import { whenSectionNear } from './inView'

  const DEFAULT = COST_DEFAULT
  let message = $state(readTextParam('cost') ?? DEFAULT)
  let system = $state(800)
  let tools = $state(1200)
  let framing = $state(20)
  let history = $state(3000)
  let windowSize = $state(128000)
  let toolChoice = $state<'auto' | 'any'>('auto')
  const rows = pricesOn(todayIso())
  let monthly = $state(10000)
  // The reply box keeps its own value, so it can be emptied and retyped
  // (empty counts as 0); it still follows a length set in another figure.
  let rawReply = $state<number | null>(bill.replyTokens)
  let seenReply = bill.replyTokens
  $effect(() => {
    if (bill.replyTokens === seenReply) return
    seenReply = bill.replyTokens
    rawReply = seenReply
  })
  // null while the user message is being counted; `userFailed` if the
  // tokenizer never arrived. The row then shows … or ?, never 0.
  let userTokens = $state<number | null>(null)
  let userFailed = $state(false)
  let near = $state(false)
  $effect(() => whenSectionNear('cost', () => (near = true), 'cost'))
  $effect(() => {
    const onText = (event: Event) => { message = (event as CustomEvent<string>).detail }
    window.addEventListener('atlas-cost-text', onText)
    return () => window.removeEventListener('atlas-cost-text', onText)
  })
  // Same rates as the table above: live when the refresh loaded.
  const model = $derived(billModel(rows))
  // Count with the model's own tokenizer, as the table does (o200k stands in
  // where none is published). The encoding is derived on its own, so that new
  // prices for the same model do not start a recount.
  const encoding = $derived(model.encoding)
  $effect(() => {
    if (!near) return
    const current = message
    let cancelled = false
    // A tokenizer that still has to load must not leave the old count beside
    // the new model's name.
    if (!isEncodingLoaded(encoding, current)) { userTokens = null; userFailed = false }
    countTokens(current, encoding).then(
      n => { if (!cancelled) { userTokens = n; userFailed = false } },
      () => { if (!cancelled) { userTokens = null; userFailed = true } },
    )
    return () => { cancelled = true }
  })
  // Only some models publish a tool-use prompt size, so only they get the
  // tool-choice control.
  const hasToolFigure = $derived(model.toolPromptTokens !== undefined)
  const toolPrompt = $derived(clampCount(tools) === 0 ? 0 :
    (model.toolPromptTokens?.[toolChoice === 'auto' ? 0 : 1] ?? 0))
  const parts = $derived([
    { label: 'System prompt', tokens: clampCount(system), editable: 'system' },
    { label: 'Tool definitions (names, descriptions, schemas)', tokens: clampCount(tools), editable: 'tools' },
    { label: 'Provider tool-use system prompt', tokens: toolPrompt, editable: '' },
    { label: 'Message framing (approximate)', tokens: clampCount(framing), editable: 'framing' },
    { label: 'Conversation history', tokens: clampCount(history), editable: 'history' },
    { label: `User message (${countLabel(model)})`, tokens: userTokens ?? 0, shown: userTokens === null ? (userFailed ? '?' : '…') : undefined, editable: '' },
    { label: 'Reply, including thinking', tokens: clampCount(bill.replyTokens), editable: 'output' },
  ])
  const inputTokens = $derived(parts.slice(0, 6).reduce((sum, p) => sum + p.tokens, 0))
  const totalTokens = $derived(inputTokens + parts[6].tokens)
  // A long enough prompt moves the whole request to the model's higher rates.
  const rates = $derived(priceAt(model, inputTokens))
  const isLong = $derived(rates !== model)
  const inputUsd = $derived(inputTokens * rates.inputPerM / 1e6)
  const outputUsd = $derived(parts[6].tokens * rates.outputPerM / 1e6)
  const totalUsd = $derived(inputUsd + outputUsd)
  // Dollars per side: the reply is a small share of the tokens but a larger
  // share of the bill, because output tokens cost more.
  const outputShare = $derived(totalUsd > 0 ? outputUsd / totalUsd * 100 : 0)
  const outputTokenShare = $derived(totalTokens > 0 ? parts[6].tokens / totalTokens * 100 : 0)
  // Exact figures for the provider tool-use prompt row, shown under its label.
  const toolPromptNote = $derived.by(() => {
    const [auto, any] = model.toolPromptTokens ?? [null, null]
    if (auto === null) return 'no published figure for this model; the row is zero and the real total can be higher.'
    return `${auto} tokens with tool choice auto or none; ${any === null ? 'no published figure for any or tool, entered as zero, so the real total can be higher' : `${any} with any or tool`}.`
  })
  // Until the user message is counted, the totals would leave it out and
  // read as a confident sum; they show its "…" or "?" instead (P3-4). The
  // over-window warning still uses `totalTokens`: if the counted rows alone
  // exceed the window, the message can only add to that.
  const totalPending = $derived(userTokens === null ? (userFailed ? '?' : '…') : null)

  // One request often costs a few cents, where rounding to the cent would make
  // the parts and the month look as if they did not add up.
  const money = (usd: number) => usd >= 0.01 && usd < 1 ? `$${usd.toFixed(4)}` : formatUsd(usd)

  // The month's bill, and what each usual remedy would take off it. Each line
  // is worked alone, from the same rates and token counts as the table.
  const calls = $derived(clampCount(monthly))
  const monthUsd = $derived(totalUsd * calls)
  // Spoken after a change; empty, so silent, while the message is uncounted.
  const spoken = $derived(totalPending ? '' :
    `${totalTokens.toLocaleString('en-US')} tokens in all, ${money(totalUsd)} for one request, ${formatUsd(monthUsd)} a month.`)
  // The model and reply length are shared with other figures, which announce
  // their own changes: the ledger speaks only for one made while focus is in it.
  let inside = $state(false)
  // The step down is named per row in pricing.ts; it is offered only when it
  // costs less for this request.
  const cheaper = $derived.by(() => {
    const row = rows.find(m => m.id === model.stepDown)
    if (!row) return undefined
    const m = priced(row)
    const r = priceAt(m, inputTokens)
    const usd = (inputTokens * r.inputPerM + parts[6].tokens * r.outputPerM) / 1e6
    return usd < totalUsd ? { name: m.name, usd } : undefined
  })
  const cuts = $derived.by(() => {
    // Everything sent before the new message can be read back from a cache,
    // the history included.
    const prefix = clampCount(system) + clampCount(tools) + toolPrompt + clampCount(history)
    const cache = cacheEstimate(model, prefix, inputTokens - prefix, calls, 0.8)
    const list: { id: string; label: string; usd: number }[] = []
    if (cache.eligible) list.push({ id: 'cache', label: 'Cache everything before the new message (80% hits)', usd: cache.naiveUsd - cache.cachedUsd })
    // DeepSeek publishes no batch rate.
    if (model.provider !== 'DeepSeek') list.push({ id: 'batch', label: 'Send it through the Batch API, if it can wait', usd: monthUsd / 2 })
    list.push({ id: 'reply', label: 'Get replies half as long', usd: (parts[6].tokens / 2) * calls * rates.outputPerM / 1e6 })
    if (cheaper) list.push({ id: 'model', label: `Move to ${cheaper.name}, at the same token counts`, usd: (totalUsd - cheaper.usd) * calls })
    return list.filter(c => c.usd > 0).sort((a, b) => b.usd - a.usd)
  })
</script>

<div class="ledger" onfocusin={() => (inside = true)} onfocusout={(e) => (inside = false)}>
  <h3 id="cost-request">What a request contains</h3>
  <p>The table priced your message and its reply, nothing else. The ledger below takes one illustrative request, with figures you can edit, and sets the message beside a system prompt, the definitions of any tools (functions the model may call) and the conversation so far. All of those parts are sent, and billed, again on each call.</p>
  <div class="controls">
    <label>Model <select data-testid="ledger-model" value={model.id} onchange={(e) => (bill.modelId = e.currentTarget.value)}>{#each rows as m}<option value={m.id}>{m.name}</option>{/each}</select></label>
    {#if hasToolFigure}<label>Tool choice <select data-testid="ledger-tool-choice" bind:value={toolChoice}><option value="auto">auto / none</option><option value="any">any / tool</option></select></label>{/if}
  </div>
  <!-- The inputs come first, so every result they drive sits under them. -->
  <table><caption class="sr-only">Tokens in each part of the request</caption><thead><tr><th scope="col">Request part</th><th scope="col">Tokens</th></tr></thead><tbody>
    {#each parts as part, i}
      <tr><th scope="row"><span class="swatch slice-{i}" aria-hidden="true"></span>{part.label}</th><td>
        {#if part.editable === 'system'}<input aria-label="System prompt tokens" data-testid="ledger-system" type="number" min="0" max={MAX_COUNT} bind:value={system} onchange={() => (system = clampCount(system))} />
        {:else if part.editable === 'tools'}<input aria-label="Tool definition tokens" data-testid="ledger-tools" type="number" min="0" max={MAX_COUNT} bind:value={tools} onchange={() => (tools = clampCount(tools))} />
        {:else if part.editable === 'framing'}<input aria-label="Message framing tokens" data-testid="ledger-framing" type="number" min="0" max={MAX_COUNT} bind:value={framing} onchange={() => (framing = clampCount(framing))} />
        {:else if part.editable === 'history'}<input aria-label="History tokens" data-testid="ledger-history" type="number" min="0" max={MAX_COUNT} bind:value={history} onchange={() => (history = clampCount(history))} />
        {:else if part.editable === 'output'}<input aria-label="Reply tokens" data-testid="ledger-output" type="number" min="0" max={MAX_COUNT} bind:value={rawReply} oninput={() => { seenReply = bill.replyTokens = clampCount(rawReply) }} onchange={() => (rawReply = bill.replyTokens)} />
        {:else}<span data-testid={part.label.startsWith('User') ? 'ledger-user-tokens' : undefined}>{part.shown ?? part.tokens.toLocaleString()}</span>{/if}
      </td></tr>
    {/each}
  </tbody></table>
  <!-- Under the table, so its length does not push the totals down on a phone. -->
  <p class="tp" data-testid="ledger-tool-note">Tool-use prompt: {toolPromptNote}</p>
  <!-- The total and the month come first, to stay within a screen of the inputs. -->
  <p class="totals"><strong data-testid="ledger-total-tokens">{totalPending ?? totalTokens.toLocaleString()}</strong> / {windowSize.toLocaleString()} context tokens · <strong data-testid="ledger-total-usd" data-usd={totalUsd} data-input-tokens={inputTokens}>{totalPending ?? money(totalUsd)}</strong> for one request</p>
  {#if totalTokens > windowSize}<p role="alert">This request exceeds the selected context window.</p>{/if}
  {#if isLong && !totalPending}<p class="longnote" data-testid="ledger-long-note">Past {model.longContext!.above.toLocaleString('en-US')} input tokens, {model.name} charges its long-prompt rate on the whole request: {formatUsd(rates.inputPerM)} in and {formatUsd(rates.outputPerM)} out per million.</p>{/if}
  <div class="month">
    <p class="monthly"><label>Requests a month <input type="number" min="0" max={MAX_COUNT} data-testid="ledger-monthly" bind:value={monthly} onchange={() => (monthly = calls)} /></label> <span>cost <strong data-testid="ledger-month-usd" data-usd={monthUsd}>{totalPending ?? formatUsd(monthUsd)}</strong></span></p>
  </div>
  <!-- The bars repeat the table above, which is their key: one swatch per
       row, the same fill in both, so a fill always means the same part. -->
  <figure class="bars" data-testid="ledger-bars">
    <div class="bar-row">
      <span class="bar-name">Tokens</span>
      <div class="stack" aria-hidden="true">
        {#each parts as part, i}<div class="slice slice-{i}" title={`${part.label}: ${part.tokens.toLocaleString()} token${part.tokens === 1 ? '' : 's'}`} style={`width: ${Math.max(0, part.tokens / Math.max(1, totalTokens) * 100)}%`}></div>{/each}
      </div>
      <span class="bar-share">{totalPending ?? `reply ${outputTokenShare.toFixed(0)}%`}</span>
    </div>
    {#if !totalPending && totalUsd > 0}
      <div class="bar-row" data-testid="ledger-dollars">
        <span class="bar-name">Dollars</span>
        <div class="stack" aria-hidden="true">
          {#each parts as part, i}<div class="slice slice-{i}" data-testid={i === 6 ? 'ledger-usd-out' : undefined} title={`${part.label}: ${formatUsd(part.tokens * (i === 6 ? rates.outputPerM : rates.inputPerM) / 1e6)}`} style={`width: ${i === 6 ? outputShare : part.tokens * rates.inputPerM / 1e6 / totalUsd * 100}%`}></div>{/each}
        </div>
        <span class="bar-share">reply {outputShare.toFixed(0)}%</span>
      </div>
      <figcaption>In dollars the input comes to {money(inputUsd)} and the reply to {money(outputUsd)}.</figcaption>
    {/if}
  </figure>
  <div class="capacity" role="progressbar" aria-labelledby="ledger-capacity-label" aria-valuenow={totalPending ? undefined : Math.min(totalTokens, windowSize)} aria-valuemin={0} aria-valuemax={windowSize} aria-valuetext={`${totalPending ?? totalTokens.toLocaleString('en-US')} of ${windowSize.toLocaleString('en-US')} tokens`}><div style={`width: ${totalPending ? 0 : Math.min(100, totalTokens / windowSize * 100)}%`}></div></div>
  <p class="capacity-label"><span id="ledger-capacity-label">Share of the context window</span> of <select aria-label="Context window" data-testid="ledger-window" bind:value={windowSize}><option value={128000}>128K</option><option value={200000}>200K</option><option value={1000000}>1M</option></select></p>
  {#if !totalPending && monthUsd > 0 && cuts.length}
    <p class="cuts-head">What would cut the monthly bill, each on its own:</p>
    <ul class="cuts" data-testid="ledger-cuts">
      {#each cuts as cut}<li data-testid={`ledger-cut-${cut.id}`} data-usd={cut.usd}><span>{cut.label}</span> <strong>−{formatUsd(cut.usd)}</strong></li>{/each}
    </ul>
  {/if}
  <!-- Outside, each new text is its own baseline, so it goes unspoken. -->
  <Announce text={spoken} baseline={inside ? liveOverlay.prices : spoken} />

  <p data-testid="ledger-thinking">The reply row matters most on a reasoning model, whose thinking comes out of the same allowance as its answer; Anthropic’s <code>max_tokens</code> also caps both together. OpenAI says a model may use “anywhere from a few hundred to tens of thousands” of reasoning tokens on one request, and if the allowance runs out first the request can end “before any visible output tokens are produced”, with the thinking billed anyway. OpenAI recommends reserving at least 25,000 tokens for both while you learn what your tasks need. To spend less on thinking, lower the effort or thinking-level setting your provider offers, and check that the answers hold up.</p>
  <p>Providers also add a few tokens per message for role markers. Anthropic publishes the size of the tool-use prompt it adds when tools are present; the row shows it where Anthropic gives a figure.</p>
  <p class="sources">Sources: <a href="https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview">Anthropic tool use</a>, <a href="https://platform.claude.com/docs/en/about-claude/pricing">Anthropic pricing</a>, <a href="https://developers.openai.com/api/docs/guides/reasoning">OpenAI reasoning</a> and <a href="https://platform.claude.com/docs/en/build-with-claude/adaptive-thinking">Anthropic adaptive thinking</a>.</p>
</div>

<style>
  .ledger { margin: 2rem 0; }
  h3 { scroll-margin-top: 4rem; }
  .ledger p { line-height: 1.55; }
  .controls { display: flex; flex-wrap: wrap; gap: 1rem; margin: 1rem 0; }
  .controls label { display: grid; gap: .25rem; }
  .bars { margin: 0; }
  .bar-row { display: grid; grid-template-columns: 4.2rem minmax(0, 1fr) 5.4rem; align-items: center; gap: .5rem; margin-top: .35rem; }
  .bar-name, .bar-share { font-size: .8rem; color: var(--ink-soft); white-space: nowrap; }
  .bar-share { font-variant-numeric: tabular-nums; }
  .stack { display: flex; height: 1.1rem; border: 1px solid var(--line); overflow: hidden; background: var(--parchment-light); }
  .bars figcaption { margin-top: .3rem; font-size: .8rem; color: var(--ink-soft); }
  .longnote { font-size: .85rem; color: var(--ink-soft); }
  .month { border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); margin: .5rem 0 1rem; }
  .monthly { display: flex; flex-wrap: wrap; gap: .3rem .8rem; align-items: center; font-size: 1.05rem; margin: .4rem 0; }
  .cuts-head { font-size: .9rem; margin: .4rem 0 .2rem; }
  .cuts { list-style: none; margin: 0 0 .5rem; padding: 0; font-size: .9rem; }
  .cuts li { display: flex; justify-content: space-between; gap: .8rem; padding: .25rem 0; border-top: 1px dotted var(--line); line-height: 1.35; }
  .cuts strong { white-space: nowrap; font-variant-numeric: tabular-nums; }
  .ledger .tp { margin: .3rem 0 0; font-size: .75rem; color: var(--ink-soft); line-height: 1.35; }
  .capacity { height: .35rem; background: var(--parchment-light); border: 1px solid var(--line); margin-top: .4rem; }
  .capacity div { height: 100%; background: var(--ink); }
  .capacity-label { margin: .2rem 0 0; font-size: .8rem; color: var(--ink-soft); }
  /* Seven parts: inks and greys, solid and hatched alternating so that
     neighbours differ by pattern too. Rust is the reply alone. */
  .slice { box-sizing: border-box; min-width: 1px; border-right: 1px solid var(--parchment-light); }
  .slice-0 { background: var(--ink); }
  .slice-1 { background: repeating-linear-gradient(45deg, var(--ink-soft) 0 2px, var(--parchment-light) 2px 4px); }
  .slice-2 { background: var(--line); }
  .slice-3 { background: repeating-linear-gradient(-45deg, var(--ink) 0 1px, var(--parchment-light) 1px 4px); }
  .slice-4 { background: var(--ink-soft); }
  .slice-5 { background: repeating-linear-gradient(90deg, var(--ink) 0 3px, var(--ink-soft) 3px 5px); }
  .slice-6 { background: var(--rust); }
  .swatch { display: inline-block; width: .8rem; height: .8rem; margin-right: .45rem; vertical-align: -0.05rem; border: 1px solid var(--line); }
  table { width: 100%; border-collapse: collapse; margin-top: .75rem; }
  th, td { padding: .3rem; border-bottom: 1px solid var(--line); text-align: left; }
  td { text-align: right; font-variant-numeric: tabular-nums; }
  input { width: 6rem; font: inherit; color: inherit; background: var(--parchment-light); border: 1px solid var(--line); padding: .25rem; }
  select { font: inherit; color: inherit; background: var(--parchment-light); border: 1px solid var(--line); padding: .25rem; }
  .totals { font-size: 1.1rem; margin: .6rem 0 0; }
  .sources { font-size: .8rem; color: var(--ink-soft); }
  /* The narrowest phones: keep the inputs and the total on one screen. */
  @media (max-width: 359px) {
    th, td { padding-block: .2rem; }
    th[scope='row'] { font-size: .8rem; padding-inline: .15rem; }
    input[type='number'] { width: 5rem; }
  }
</style>
