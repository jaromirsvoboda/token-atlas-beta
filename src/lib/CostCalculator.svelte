<script lang="ts">
  import { clampCount, estimateCost, formatUsd, type CostEstimate } from './cost'
  import { readTextParam, syncTextParam } from './urlState'
  import {
    PRICING_DISCLAIMER,
    PRICING_SOURCES,
    PRICING_VERIFIED,
    pricesOn,
    todayIso,
    type ModelPrice,
    type Provider,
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
  const DEFAULT = '¿Cómo cancelo mi suscripción? 購読を解約したい。Спасибо! 🙏'
  // Seeded from ?cost= so a cost comparison is a shareable link.
  let text = $state(readTextParam('cost') ?? DEFAULT)
  $effect(() => syncTextParam('cost', text, DEFAULT))
  let outputChoice = $state(200)
  let customOutput = $state(200)
  const outputTokens = $derived(outputChoice === -1 ? clampCount(customOutput) : outputChoice)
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

  // Pricing caveats print as numbered notes under the table, in table order
  // (a `title` is unreachable by keyboard, touch and most screen readers).
  const notedRows = groups.flatMap((g) => g.models).filter((m) => m.note)
  const noteNumber = new Map(notedRows.map((m, i) => [m.id, i + 1]))


  // An estimated row names the tokenizer it is actually counted with.
  function standInLabel(m: ModelPrice) {
    return m.encoding === 'gemma4' ? 'Gemma 4 stand-in' : 'o200k stand-in'
  }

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
</script>

<div class="calc">
  <label class="field">
    <span class="label">Text to send:</span>
    <textarea data-testid="cost-input" rows="3" bind:value={text}></textarea>
  </label>

  <label class="field requests">
    <span class="label">Number of requests:</span>
    <select data-testid="requests-select" bind:value={requests}>
      {#each REQUEST_OPTIONS as r (r)}
        <option value={r}>{r.toLocaleString()}</option>
      {/each}
    </select>
  </label>

  <label class="field">
    <span class="label">Expected output length:</span>
    <select data-testid="output-select" bind:value={outputChoice}>
      <option value={200}>Short reply (200 tokens)</option>
      <option value={1500}>Code generation (1,500 tokens)</option>
      <option value={4000}>Reasoning model with thinking (4,000 tokens)</option>
      <option value={-1}>Custom</option>
    </select>
  </label>
  {#if outputChoice === -1}
    <label class="field">Output tokens <input type="number" min="0" data-testid="output-custom" bind:value={customOutput} /></label>
  {/if}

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
          <tr data-testid={`row-${m.id}`}>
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
              <span class="tokenizer-mobile" class:est={m.estimated}>{m.estimated ? standInLabel(m) : m.tokenizerLabel}</span>
            </th>
            <td
              class="tokenizer"
              class:est={m.estimated}
              data-testid={`tokenizer-${m.id}`}
              title={m.estimated ? `Real tokenizer: ${m.tokenizerLabel}. ${estimateTooltip(m)}` : undefined}>{m.estimated ? standInLabel(m) : m.tokenizerLabel}</td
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

  {#if notedRows.length}
    <ol class="notes" data-testid="cost-notes">
      {#each notedRows as m (m.id)}
        <li>{m.name}: {cleanNote(m.note)}</li>
      {/each}
    </ol>
  {/if}

  <p class="takeaway" data-testid="cost-takeaway">
    A
    reasoning model’s thinking is billed as part of the reply. OpenAI, Anthropic and Google
    halve the rate in a Batch API, for requests that can wait.
  </p>

  <p class="disclaimer muted" data-testid="price-disclaimer">
    <span data-testid={liveOverlay.prices ? 'live-prices-note' : undefined}
      >{freshnessNote(
        liveOverlay.prices ? Object.keys(liveOverlay.prices).length : null,
        rows.length,
        PRICING_VERIFIED,
        keptAtPublishedRate(liveOverlay.prices).map((id) => rows.find((m) => m.id === id)?.name ?? id),
      )}</span>
    {#if anyEstimated}<strong>≈ estimated:</strong> counts for the Claude and GPT-6 rows use o200k as a stand-in and the Gemini rows use the Gemma 4 tokenizer, because their tokenizers are not public; the reference panel at the end of this section gives each provider’s route to the exact number.{/if}
    {PRICING_DISCLAIMER}
    <br />Sources: {PRICING_SOURCES}
  </p>
</div>

<style>
  /* Minimal, neutral styling — cohesive cartography pass comes later. */
  .field {
    display: block;
    margin-bottom: 0.75rem;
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
  .requests {
    max-width: 16rem;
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
  .tokenizer-mobile {
    display: none;
  }
  @media (max-width: 520px) {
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
    .name { white-space: normal; }
    .tokenizer-mobile {
      display: block;
      font-family: var(--mono, monospace);
      font-size: 0.72rem;
      color: var(--ink-soft);
      white-space: nowrap;
    }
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
