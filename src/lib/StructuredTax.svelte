<script lang="ts">
  import { countTokens } from './tokenize'
  import { whenSectionNear } from './inView'
  import TokenizedText from './TokenizedText.svelte'

  let visible = $state(false)
  $effect(() => whenSectionNear('cost', () => (visible = true)))

  // §8 companion: structured text (JSON, code, indentation) is pure token tax.
  const PRETTY = `{
    "order": {
        "id": 1234567,
        "items": ["apple", "pear"],
        "paid": true
    }
}`
  let text = $state(PRETTY)
  let baseline = $state(PRETTY) // the count we measure savings against
  let invalidJson = $state(false)

  // null while counting; `failed` when the tokenizer never arrived (shown as ?).
  let tokens = $state<number | null>(null)
  let baseTokens = $state<number | null>(null)
  let failed = $state(false)
  $effect(() => {
    if (!visible) return
    const t = text
    const b = baseline
    let cancelled = false
    Promise.all([countTokens(t, 'o200k'), countTokens(b, 'o200k')]).then(
      ([n, bn]) => {
        if (!cancelled) {
          tokens = n
          baseTokens = bn
          failed = false
        }
      },
      () => {
        if (!cancelled) {
          tokens = null
          baseTokens = null
          failed = true
        }
      },
    )
    return () => {
      cancelled = true
    }
  })

  const ready = $derived(tokens !== null && baseTokens !== null && baseTokens > 0)
  const saved = $derived(ready ? baseTokens! - tokens! : 0)
  const savedPct = $derived(ready ? Math.round((saved / baseTokens!) * 100) : 0)

  function minify() {
    try {
      text = JSON.stringify(JSON.parse(text)) // valid JSON → compact form
      invalidJson = false
    } catch {
      invalidJson = true
    }
  }
  function reset() {
    text = PRETTY
    baseline = PRETTY
    invalidJson = false
  }
</script>

<div class="struct">
  <h3>The formatting tax</h3>
  <p>
    Whitespace is billed like any other text. The payload below is JSON
    indented four spaces per level; press Compact JSON to strip the whitespace
    and compare the counts.
  </p>

  <label class="field">
    <span class="sr-only">Structured text</span>
    <textarea data-testid="struct-input" rows="8" bind:value={text}></textarea>
  </label>

  <div data-testid="struct-chips">{#if visible}<TokenizedText {text} encoding="o200k" label="Your JSON, GPT-4o" />{/if}</div>

  <div class="bar">
    <button type="button" data-testid="minify-btn" onclick={minify}>Compact JSON</button>
    <button type="button" onclick={reset}>Reset</button>
    <span class="count">
      <strong data-testid="struct-tokens">{tokens ?? (failed ? '?' : '…')}</strong> token{tokens === 1 ? '' : 's'} (o200k)
    </span>
    {#if saved > 0 && text.trim() !== ''}
      <span class="savings" data-testid="struct-savings">
        −{saved} token{saved === 1 ? '' : 's'} ({savedPct}% fewer)
      </span>
    {/if}
  </div>
  <!-- Always mounted, so the message is announced when it appears. -->
  <p class="invalid" role="status" data-testid="struct-invalid">{invalidJson ? 'Not valid JSON; nothing to compact.' : ''}</p>

  <p class="note muted" data-testid="struct-note">
    Indented with tabs instead of four spaces, the same payload takes 36 tokens rather than 34.
  </p>
</div>

<style>
  .struct p {
    line-height: 1.6;
  }
  .field {
    display: block;
    margin: 1rem 0 0.5rem;
  }
  textarea {
    width: 100%;
    font-family: var(--mono, monospace);
    font-size: 0.85rem;
    padding: 0.5rem;
    box-sizing: border-box;
  }
  .bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.8rem;
    margin: 0.5rem 0 1rem;
  }
  .bar button {
    font: inherit;
    padding: 0.2rem 0.7rem;
    border: 1px solid var(--line);
    border-radius: 4px;
    background: transparent;
    color: inherit;
    cursor: pointer;
  }
  .count strong {
    font-size: 1.2rem;
    font-variant-numeric: tabular-nums;
  }
  .savings {
    color: var(--rust);
    font-weight: 600;
  }
  .note {
    font-size: 0.85rem;
    line-height: 1.55;
  }
  .muted {
    color: var(--ink-soft);
  }
  .invalid:empty {
    margin: 0;
  }
</style>
