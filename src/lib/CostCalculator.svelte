<script lang="ts">
  import { clampCount, estimateCost, formatUsd, type CostEstimate } from './cost'
  import { readTextParam } from './urlState'
  import { COST_DEFAULT } from './data/defaultTexts'
  import { isEncodingLoaded } from './tokenize'
  import { intent } from './intent'
  import { untrack } from 'svelte'
  import Announce from './Announce.svelte'
  import CopyTextLink from './CopyTextLink.svelte'
  import { bill } from './billState.svelte'
  import {
    PRICING_DISCLAIMER,
    PRICING_SOURCES,
    PRICING_VERIFIED,
    pricesOn,
    todayIso,
    type ModelPrice,
    type Provider,
    countLabel,
  } from './data/pricing'
  import { completeOverlay, fetchLivePrices, freshnessNote } from './data/livePricing'
  import { keptAtPublishedRate, liveOverlay, priced } from './data/livePrices.svelte'
  import { whenSectionNear } from './inView'

  // `fetchFn` is the live-price fetch; tests pass one that serves the
  // LiteLLM fixture. Without it the refresh is skipped under vitest, so
  // tests never touch the network.
  let { fetchFn }: { fetchFn?: typeof fetch } = $props()

  let visible = $state(false)
  $effect(() => whenSectionNear('cost', () => (visible = true), 'cost'))

  // A realistic multilingual support message — chosen because it splits the
  // tokenizers apart (Spanish + CJK + Cyrillic + emoji): o200k, Llama 3 and the
  // older cl100k each chop it into a different number of tokens, so the count
  // column actually varies. (Plain English would read as ~the same count for
  // every model, since most share o200k.)
  const DEFAULT = COST_DEFAULT
  // A shared link seeds the text; CopyTextLink builds one on request.
  let text = $state(readTextParam('cost') ?? DEFAULT)
  // The reply length is shared with the other §8 figures (billState). "Custom"
  // is remembered here so that typing 200 does not jump back to the preset.
  const PRESETS = [200, 1500, 4000]
  let custom = $state(false)
  const outputChoice = $derived(custom || !PRESETS.includes(bill.replyTokens) ? -1 : bill.replyTokens)
  const outputTokens = $derived(clampCount(bill.replyTokens))
  function chooseOutput(value: number) {
    custom = value === -1
    if (!custom) bill.replyTokens = value
  }
  $effect(() => {
    window.dispatchEvent(new CustomEvent('atlas-cost-text', { detail: text }))
  })

  const REQUEST_OPTIONS = [1, 1_000, 1_000_000]
  let requests = $state(1_000)

  // Today's lineup: dated price changes that have arrived are already the
  // price, and only upcoming ones still show a "rises to" notice.
  const rows = pricesOn(todayIso())

  // Group rows by provider, preserving the dataset's order within each group.
  const PROVIDER_ORDER: Provider[] = ['OpenAI', 'Anthropic', 'Google', 'DeepSeek', 'Meta']
  const groups = PROVIDER_ORDER.map((provider) => ({
    provider,
    models: rows.filter((m) => m.provider === provider),
  })).filter((g) => g.models.length > 0)

  const anyEstimated = rows.some((m) => m.estimated)

  // The long-prompt line under the table, built from the rows' own rates: one
  // clause per threshold and pair of multipliers, lowest threshold first.
  const longTiers = new Map<string, { above: number; input: number; output: number; models: ModelPrice[] }>()
  for (const m of rows) {
    if (!m.longContext) continue
    const { above, inputPerM, outputPerM } = m.longContext
    const input = inputPerM / m.inputPerM, output = outputPerM / m.outputPerM
    const key = `${above} ${input} ${output}`
    const tier = longTiers.get(key) ?? { above, input, output, models: [] }
    tier.models.push(m)
    longTiers.set(key, tier)
  }
  const isGpt6 = (m: ModelPrice) => m.id.startsWith('gpt-6')
  function whoPays(models: ModelPrice[]) {
    const gpt6 = models.filter(isGpt6)
    const family = gpt6.length > 1 && gpt6.length === rows.filter(isGpt6).length
    const names = (family ? models.filter((m) => !isGpt6(m)) : models).map((m) => m.name)
    if (family) names.unshift('the GPT-6 models')
    return names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0]
  }
  const times = (x: number) => ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][x] ?? String(x)
  const asMuch = (x: number) => (x === 1.5 ? 'half as much again' : x === 2 ? 'twice as much' : `${times(x)} times as much`)
  const longClauses = [...longTiers.values()]
    .sort((a, b) => a.above - b.above)
    .map(({ above, input, output, models }) => {
      const one = models.length === 1
      const charge =
        input === output
          ? `${input === 2 ? 'twice' : `${times(input)} times`} ${one ? 'its' : 'their'} usual rate`
          : `${asMuch(input)} for input and ${asMuch(output)} for output`
      return `above ${above.toLocaleString('en-US')} input tokens ${whoPays(models)} ${one ? 'charges' : 'charge'} ${charge}`
    })

  // Phones fold the older models to keep the table short.
  const isOlder = (m: ModelPrice) => !!m.legacy || m.id === 'claude-sonnet-4-6'
  const olderCount = rows.filter(isOlder).length
  let showOlder = $state(false)

  // Pricing caveats print as numbered notes under the table, in table order
  // (a `title` is unreachable by keyboard, touch and most screen readers).
  const notedRows = groups.flatMap((g) => g.models).filter((m) => m.note)
  const noteNumber = new Map(notedRows.map((m, i) => [m.id, i + 1]))


  function estimateTooltip(m: ModelPrice) {
    if (m.tokenizerLabel === 'unpublished') return 'GPT-6’s tokenizer is unpublished. We count with o200k as a stand-in.'
    if (m.provider === 'Anthropic') return 'Anthropic publishes no tokenizer for current Claude models. We count with o200k as a stand-in.'
    if (m.provider === 'Google') return 'Google publishes no tokenizer for this model. We count with Gemma 4’s, which some earlier Gemini models use, as a stand-in.'
    return 'Counted with o200k as a stand-in.'
  }

  // Pricing row notes can contain an em dash; the page's house style has none.
  // "≈" plus a narrow space that does not break, so the sign never wraps
  // onto a line of its own above the number (design P2-12).
  const APPROX = '≈\u202f'

  function cleanNote(note?: string) { return note?.replaceAll(String.fromCharCode(8212), ',') }

  // Live price overlay: the baked snapshot is the fallback, but at view time
  // we try to refresh the rates from the LiteLLM cost map (static JSON, no
  // key, no model API). It is stored in the shared overlay so the ledger and
  // the caching simulator price at the same rates. Skipped under vitest
  // unless a test injects `fetchFn`.
  const ids = rows.map((m) => m.id)
  $effect(() => {
    if (!visible) return
    if (!fetchFn && import.meta.env.MODE === 'test') return
    // Data saver on: keep the baked prices rather than fetch 281 KiB of JSON.
    if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return
    let cancelled = false
    fetchLivePrices(ids, fetchFn).then((p) => {
      const complete = completeOverlay(p, ids)
      if (!cancelled && complete) liveOverlay.prices = complete
    })
    return () => {
      cancelled = true
    }
  })

  // A row whose tokenizer chunk never arrives shows "?" rather than "…"
  // forever (pass 11 code review P2-2).
  let estimates = $state<Record<string, CostEstimate>>({})
  let failed = $state<Record<string, boolean>>({})
  $effect(() => {
    if (!visible) return
    const current = text
    const output = outputTokens
    const atRates = rows.map(priced) // tracks liveOverlay
    let cancelled = false
    for (const m of atRates) {
      // Another text whose tokenizer is still on its way: no old numbers under it.
      if (!isEncodingLoaded(m.encoding, current)) {
        const { [m.id]: _old, ...rest } = untrack(() => estimates)
        estimates = rest
      }
      estimateCost(current, m, output).then(
        (e) => {
          if (cancelled) return
          estimates = { ...estimates, [m.id]: e }
          failed = { ...failed, [m.id]: false }
        },
        () => {
          if (cancelled) return
          const { [m.id]: _stale, ...rest } = estimates
          estimates = rest
          failed = { ...failed, [m.id]: true }
        },
      )
    }
    return () => {
      cancelled = true
    }
  })

  // What typing changes: the input's share of one model's bill. The model is
  // the one the reader picked in another figure, else the ledger's default.
  const picked = $derived(rows.find((m) => m.id === bill.modelId) ?? rows[0])
  const pickedEstimate = $derived(estimates[picked.id])
  // The volume is part of the sentence: unsaid, the price of 1,000 requests
  // reads as the price of the text.
  const sent = $derived(`Sent ${requests === 1 ? 'once' : `${requests.toLocaleString()} times`} to ${picked.name},`)

  // Spoken once all rows are counted, so a partial table is never announced.
  const summary = $derived.by(() => {
    if (!rows.every((m) => estimates[m.id])) return ''
    const all = rows.map((m) => ({ m, e: estimates[m.id] })).sort((a, b) => a.e.totalUsd - b.e.totalUsd)
    const tokens = all.map((r) => r.e.tokens)
    const lo = Math.min(...tokens), hi = Math.max(...tokens)
    const [first, last] = [all[0], all[all.length - 1]]
    return `${lo === hi ? lo : `${lo} to ${hi}`} tokens; cheapest ${first.m.name} ${formatUsd(first.e.totalUsd * requests)}, dearest ${last.m.name} ${formatUsd(last.e.totalUsd * requests)}`
  })
</script>

<div class="calc">
  <div class="controls">
    <label class="field">
      <span class="label">Requests:</span>
      <select data-testid="requests-select" bind:value={requests}>
        {#each REQUEST_OPTIONS as r (r)}
          <option value={r}>{r.toLocaleString()}</option>
        {/each}
      </select>
    </label>

    <label class="field">
      <span class="label">Reply length:</span>
      <select data-testid="output-select" value={outputChoice} onchange={(e) => chooseOutput(Number(e.currentTarget.value))}>
        <option value={200}>Short (200)</option>
        <option value={1500}>Code (1,500)</option>
        <option value={4000}>Thinking (4,000)</option>
        <option value={-1}>Custom</option>
      </select>
    </label>
    {#if outputChoice === -1}
      <label class="field">
        <span class="label">Output tokens:</span>
        <input
          type="number"
          min="0"
          data-testid="output-custom"
          value={bill.replyTokens}
          oninput={(e) => {
            if (e.currentTarget.value !== '') bill.replyTokens = clampCount(Number(e.currentTarget.value))
          }}
        />
      </label>
    {/if}
  </div>

  <label class="field">
    <span class="label">Text to send:</span>
    <textarea data-testid="cost-input" rows="3" bind:value={text} use:intent={[...new Set(rows.map((m) => m.encoding))]}></textarea>
  </label>
  <CopyTextLink param="cost" section="cost" value={text} />

  <p class="readout" data-testid="cost-readout">
    {#if pickedEstimate}
      {sent} your text costs <strong>{picked.estimated ? APPROX : ''}{formatUsd(pickedEstimate.inputUsd * requests)}</strong>
      of the {picked.estimated ? APPROX : ''}{formatUsd(pickedEstimate.totalUsd * requests)}.
      {outputTokens === 0 ? 'With no reply, that is the whole bill.' : requests === 1 ? 'The rest is the reply.' : 'The rest is the replies.'}
    {:else}
      {sent} your text costs {failed[picked.id] ? '?' : '…'}
    {/if}
  </p>
  <Announce text={summary} baseline={liveOverlay.prices} />

  <p class="estimates muted" data-testid="estimate-note">
    {#if anyEstimated}≈ marks an estimate: GPT-6, Claude and Gemini have no public tokenizer, so o200k stands in for the first two and the Gemma 4 tokenizer for Gemini.{/if}
    Claude counts here run low: <a href="https://playcode.io/blog/real-price-of-frontier-models">a September 2026 test</a> of Claude models from Opus 4.8 to Fable 5.1 counted about 1.4 to 1.7 times as many tokens as o200k on the same text.
  </p>

  <!-- svelte-ignore a11y_no_noninteractive_tabindex --><!-- The region must receive focus when its table overflows. -->
  <div class="table-scroll" tabindex="0" role="region" aria-label="Model token and request cost comparison"><table class="models">
    <caption class="sr-only">Token count and cost of your text on each model, grouped by provider</caption>
    <thead>
      <tr>
        <th scope="col">Model</th><th scope="col">Tokenizer</th><th scope="col"
          >Input tokens</th
        ><th scope="col" class="split">Input cost</th><th scope="col" class="split">Output cost</th><th scope="col">Total</th>
      </tr>
    </thead>
    {#each groups as g (g.provider)}
      <tbody>
        <tr class="group">
          <th class="group-desktop" scope="rowgroup" colspan="6">{g.provider}</th>
          <th class="group-mobile" scope="rowgroup" colspan="3">{g.provider}</th>
        </tr>
        {#each g.models as m (m.id)}
          {@const est = estimates[m.id]}
          {@const pending = failed[m.id] ? '?' : '…'}
          {@const n = noteNumber.get(m.id)}
          <tr data-testid={`row-${m.id}`} class:older={isOlder(m)} class:shown={showOlder}>
            <th scope="row">
              <span class="name">{m.name}</span>{#if m.host}<span class="muted"> · {m.host}</span>{/if}{#if n}<sup
                  class="fn"
                  aria-hidden="true">{n}</sup
                ><span class="sr-only">, note {n}</span>{/if}{#if m.estimated}<span
                  class="sr-only"
                  data-testid={`estimated-${m.id}`}>, estimated</span
                >{/if}
              {#if m.priceChange}<small class="price-change">rises to {formatUsd(m.priceChange.inputPerM)} / {formatUsd(m.priceChange.outputPerM)} per 1M tokens on {m.priceChange.from}</small>{/if}
              {#if m.legacy}<span class="badge">legacy</span>{/if}
                          </th>
            <td
              class="tokenizer"
              class:est={m.estimated}
              data-testid={`tokenizer-${m.id}`}
              title={m.estimated ? `Real tokenizer: ${m.tokenizerLabel}. ${estimateTooltip(m)}` : undefined}>{countLabel(m)}</td
            >
            <td data-testid={`tokens-${m.id}`} class:est={m.estimated}>
              {#if est}{m.estimated ? APPROX : ''}{est.tokens.toLocaleString('en-US')}{:else}{pending}{/if}
            </td>
            <td class="cost split">{#if est}{formatUsd(est.inputUsd * requests)}{:else}{pending}{/if}</td>
            <td class="cost split">{#if est}{formatUsd(est.outputUsd * requests)}{:else}{pending}{/if}</td>
            <td
              class="cost"
              class:est={m.estimated}
              data-testid={`cost-${m.id}`}
              data-total-usd={(est?.totalUsd ?? 0) * requests}
            >
              {#if est}{m.estimated ? APPROX : ''}{formatUsd(est.totalUsd * requests)}{:else}{pending}{/if}
            </td>
          </tr>
        {/each}
      </tbody>
    {/each}
  </table></div>

  {#if olderCount}
    <button type="button" class="older-toggle" data-testid="older-toggle" aria-expanded={showOlder} onclick={() => (showOlder = !showOlder)}>
      {showOlder ? 'Hide' : 'Show'} {olderCount === 1 ? 'the older model' : `${olderCount} older models`}
    </button>
  {/if}

  <p class="takeaway" data-testid="cost-takeaway">
    A price per token is not a price per task. A cheaper model that needs a second try, or
    writes a longer answer, can cost more for the same finished job, so compare models on your
    own requests. A reasoning model’s thinking is billed as part of the reply. OpenAI, Anthropic
    and Google halve the rate in a Batch API, for requests that can wait.
  </p>
  {#if longClauses.length}
    <p class="takeaway" data-testid="long-prompts">
      Long prompts can cost more per token, for the whole request: {longClauses.join(', and ')}.
    </p>
  {/if}

  <details class="fine" data-testid="cost-fine">
    <summary>Footnotes and sources (prices {liveOverlay.prices ? 'refreshed just now from LiteLLM' : `checked ${PRICING_VERIFIED}`})</summary>
    {#if notedRows.length}
      <ol class="notes" data-testid="cost-notes">
        {#each notedRows as m (m.id)}
          <li>{m.name}: {cleanNote(m.note)}</li>
        {/each}
      </ol>
    {/if}
    <p class="disclaimer muted" data-testid="price-disclaimer">
      <span data-testid={liveOverlay.prices ? 'live-prices-note' : undefined}
        >{freshnessNote(
          liveOverlay.prices ? Object.keys(liveOverlay.prices).length : null,
          rows.length,
          PRICING_VERIFIED,
          keptAtPublishedRate(liveOverlay.prices).map((id) => rows.find((m) => m.id === id)?.name ?? id),
        )}</span>
      {#if anyEstimated}The reference panel at the end of this section gives each provider’s route to the exact count.{/if}
      {PRICING_DISCLAIMER}
      <br />Sources: {PRICING_SOURCES}
    </p>
  </details>
</div>

<style>
  /* Minimal, neutral styling — cohesive cartography pass comes later. */
  .controls {
    display: flex;
    flex-wrap: wrap;
    gap: 0 1rem;
  }
  .field {
    display: block;
    margin-bottom: 0.75rem;
    min-width: 0;
  }
  .label {
    display: block;
    font-weight: 600;
    margin-bottom: 0.25rem;
  }
  textarea {
    width: 100%;
    font: inherit;
    padding: 0.5rem;
    box-sizing: border-box;
  }
  select {
    font: inherit;
    padding: 0.2rem 0.4rem;
    max-width: 100%;
  }
  input[type='number'] { font: inherit; padding: 0.2rem 0.4rem; color: inherit; background: var(--parchment-light); border: 1px solid var(--line); }
  .models {
    width: 100%;
    border-collapse: collapse;
    margin-top: 0.5rem;
  }
  /* On narrow phones the table's min-content width exceeds the column; let
     it scroll within its own box instead of widening the whole page. */
  .table-scroll {
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
  }
  .models th,
  .models td {
    text-align: left;
    padding: 0.35rem 0.5rem;
    border-bottom: 1px solid var(--line, rgba(0, 0, 0, 0.12));
  }
  /* The model name is the row header; it reads like the other cells. */
  .models th[scope='row'] {
    font-weight: normal;
  }
  .name {
    white-space: nowrap;
  }
  .fn {
    font-size: 0.7em;
    margin-left: 0.1em;
    color: var(--ink-soft);
  }
  .models th:nth-child(3),
  .models td:nth-child(3),
  .models td.cost {
    text-align: right;
  }
  .models th:nth-child(n + 4) { text-align: right; }
  .models td:nth-child(3) {
    font-variant-numeric: tabular-nums;
  }
  .group th {
    font-family: var(--display, serif);
    font-size: 0.78rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--ink-soft, #6b6354);
    padding-top: 0.9rem;
    border-bottom: 1px solid var(--line, rgba(0, 0, 0, 0.25));
  }
  .group-mobile {
    display: none;
  }
  .cost {
    font-variant-numeric: tabular-nums;
    font-weight: 600;
  }
  .tokenizer {
    font-family: var(--mono, monospace);
    font-size: 0.82rem;
    color: var(--ink-soft, #6b6354);
    white-space: nowrap;
  }
  .older-toggle {
    display: none;
  }
  .readout {
    margin: 0.9rem 0 0.6rem;
    padding: 0.5rem 0.75rem;
    border-left: 3px solid var(--rust);
    background: var(--parchment-light);
    line-height: 1.45;
  }
  .estimates {
    font-size: 0.82rem;
    line-height: 1.45;
    margin: 0;
  }
  .fine {
    font-size: 0.85rem;
  }
  .fine summary {
    cursor: pointer;
    color: var(--ink-soft);
  }
  @media (max-width: 599px) {
    .controls .field {
      flex: 1 1 8rem;
    }
    .controls .field:first-child {
      flex: 0 1 7rem;
    }
    .controls select,
    .controls input {
      width: 100%;
    }
    .older:not(.shown) {
      display: none;
    }
    .older-toggle {
      display: inline-block;
      margin-top: 0.5rem;
      font: inherit;
      font-size: 0.85rem;
      color: inherit;
      background: var(--parchment-light);
      border: 1px solid var(--line);
      border-radius: 4px;
      padding: 0.25rem 0.6rem;
    }
    .models {
      font-size: 0.8rem;
      table-layout: fixed;
    }
    .models th,
    .models td {
      padding: 0.3rem 0.2rem;
    }
    .models thead th:nth-child(2),
    .models tbody tr:not(.group) td:nth-child(2) {
      display: none;
    }
    .group-desktop {
      display: none;
    }
    .group-mobile {
      display: table-cell;
    }
    /* On phones show model, input tokens and the total; the input/output
       split stays on wider screens. */
    .split {
      display: none;
    }
    .models th[scope='row'] { overflow-wrap: anywhere; }
    /* The fixed layout would give three equal columns; names need more. */
    .models thead th:first-child { width: 56%; }
    .models thead th:nth-child(3) { width: 20%; }
    .name { white-space: normal; }
  }
  .cost {
    white-space: nowrap;
  }
  .takeaway {
    font-size: 0.92rem;
    line-height: 1.55;
    margin-top: 0.9rem;
  }
  td.est {
    color: var(--ink-soft, #6b6354);
    font-weight: 500;
  }
  .badge {
    display: inline-block;
    font-size: 0.75rem;
    border: 1px solid currentColor;
    border-radius: 3px;
    padding: 0 0.25rem;
    color: var(--ink-soft, #6b6354);
  }
  .price-change { display: block; font-size: 0.75rem; color: var(--ink-soft); }
  .muted {
    color: var(--ink-soft, #6b6354);
  }
  .notes {
    font-size: 0.82rem;
    line-height: 1.5;
    color: var(--ink-soft, #6b6354);
    margin: 0.6rem 0 0;
    padding-left: 1.5rem;
  }
  .disclaimer {
    font-size: 0.8rem;
    margin-top: 1rem;
  }
</style>
