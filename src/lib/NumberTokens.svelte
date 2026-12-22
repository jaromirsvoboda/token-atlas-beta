<script lang="ts">
  import { untrack } from 'svelte'
  import { isEncodingLoaded, tokenize, type EncodingName, type Token } from './tokenize'
  import { intent } from './intent'
  import { NUMBER_DEFAULT, withCommas } from './data/defaultTexts'
  import TokenChips from './TokenChips.svelte'
  import TokenInspector from './TokenInspector.svelte'
  import { whenSectionNear } from './inView'
  import { sharedPin } from './sharedPin.svelte'
  import PlaceValueFigure from './PlaceValueFigure.svelte'
  import Announce from './Announce.svelte'

  let visible = $state(false)
  $effect(() => whenSectionNear('comparison', () => (visible = true)))

  // §4: how tokenizers chop numbers, and why it hurts arithmetic.
  let raw = $state(NUMBER_DEFAULT)
  let commas = $state(false)

  // Pure-digit guard; thousands separators inserted right-to-left.
  const digits = $derived(raw.replace(/[^0-9]/g, ''))
  const ignored = $derived(
    [...new Set([...raw].filter((ch) => !/^[0-9]$/.test(ch)))]
      .map((ch) => ch === ' ' ? '␣' : ch === '\n' ? '\\n' : ch === '\t' ? '\\t' : ch)
      .join(', '),
  )
  const shown = $derived(
    commas ? withCommas(digits) : digits,
  )

  // The §4 order: tokenizers in use today, then earlier generations.
  const ENCODINGS: { id: EncodingName; label: string }[] = [
    { id: 'o200k', label: 'GPT-4o/GPT-5' },
    { id: 'gemma4', label: 'Gemma 4' },
    { id: 'qwen35', label: 'Qwen 3.5+' },
    { id: 'deepseek4', label: 'DeepSeek V4' },
    { id: 'gpt2', label: 'GPT-2' },
    { id: 'cl100k', label: 'GPT-4' },
    { id: 'llama3', label: 'Llama 3' },
  ]

  // Empty until the tokenizers answer: the counts say "…" meanwhile,
  // and "?" if a tokenizer never arrives (never a made-up 0).
  let groups = $state<Record<string, Token[]>>({})
  let failed = $state<Record<string, boolean>>({})
  $effect(() => {
    if (!visible) return
    const t = shown
    let cancelled = false
    // Each row fills in as soon as its own tokenizer answers (Gemma 4's takes
    // seconds to load), and one blocked chunk leaves the other rows intact.
    for (const e of ENCODINGS) {
      if (!isEncodingLoaded(e.id, t)) {
        const { [e.id]: _old, ...rest } = untrack(() => groups)
        groups = rest
      }
      tokenize(t, e.id).then(
        (tokens) => {
          if (cancelled) return
          groups = { ...groups, [e.id]: tokens }
          failed = { ...failed, [e.id]: false }
        },
        () => {
          if (cancelled) return
          const { [e.id]: _stale, ...rest } = groups
          groups = rest
          failed = { ...failed, [e.id]: true }
        },
      )
    }
    return () => {
      cancelled = true
    }
  })

  // Spoken after an edit: the counts in row order, once all are in.
  const spoken = $derived(
    ENCODINGS.every((e) => groups[e.id])
      ? ENCODINGS.map((e) => `${e.label} ${groups[e.id].length} token${groups[e.id].length === 1 ? '' : 's'}`).join(', ')
      : '',
  )

  // One shared inspector strip under the table: whichever chip is hovered,
  // in any tokenizer's row, reports here, and the rows share one pin.
  let active = $state<Token | null>(null)
  const pin = sharedPin()
</script>

<div class="numbers">
  <p>
    Numbers are cut differently too: <code>1234567</code> is three tokens on
    most of these and seven on Gemma 4 and Qwen.
  </p>

  <details class="expedition" ontoggle={(e) => e.currentTarget.open && (visible = true)}>
  <summary>Side expedition: how numbers are cut, and why sums suffer</summary>
  <p>
    GPT-4, GPT-4o, DeepSeek V4 and Llama 3 cut a run of digits into groups of
    <strong>up to three</strong>, counting from the left, so the same token can
    stand for different amounts: <code>123</code> is worth 123 on its own but
    1,230,000 at the front of 1234567. Gemma 4 and Qwen give every digit its
    own token, so long numbers cost more, but no cut depends on how many digits
    follow. GPT-2 sets no limit on the length of a digit run; its merges joined
    whatever runs were common in its training text, so it cuts the same number
    <code>123|45|67</code>.
  </p>

  <div class="controls">
    <input data-testid="number-input" inputmode="numeric" aria-label="Digits to tokenize" placeholder="Type digits (0-9)" bind:value={raw} use:intent={ENCODINGS.map((e) => e.id)} />
    {#if ignored}<small data-testid="number-ignored">Ignored characters: {ignored}</small>{/if}
    <label class="toggle">
      <input type="checkbox" data-testid="commas-toggle" bind:checked={commas} />
      Add thousands separators
    </label>
  </div>

  <table class="rows">
    <caption class="sr-only">How each tokenizer cuts your number into tokens</caption>
    <tbody>
      {#each ENCODINGS as e (e.id)}
        {@const row = groups[e.id]}
        <tr>
          <th scope="row">{e.label}</th>
          <td data-testid={`groups-${e.id}`}>
            <TokenChips tokens={row ?? []} label={e.label} {pin} onhover={(t) => (active = t)} />
            <span class="cnt muted" data-testid={`groups-count-${e.id}`}>{row ? row.length : failed[e.id] ? '?' : '…'} token{row?.length === 1 ? '' : 's'}</span>
          </td>
        </tr>
      {/each}
    </tbody>
  </table>
  <TokenInspector token={active} />
  {#if visible}<PlaceValueFigure {digits} />{/if}

  <p data-testid="number-note">
    With thousands separators, GPT-4, GPT-4o, DeepSeek V4 and Llama 3 cut
    <code>1|,|234|,|567</code>, in step with place value, at the price of two
    extra tokens for the commas.
  </p>
  <p>
    The grouping matters for arithmetic. Grouped from the left, the pieces of
    two numbers in a sum need not line up by place value. When commas forced
    right-to-left grouping, GPT-3.5 and GPT-4 did much better at arithmetic
    (<a href="https://arxiv.org/abs/2402.14903">Singh &amp; Strouse 2024</a>).
  </p>
  <Announce text={spoken} />
  </details>
</div>

<style>
  .numbers p {
    line-height: 1.6;
  }
  /* The same disclosure frame as App.svelte's side expeditions. */
  .expedition {
    margin: 1rem 0 1.5rem;
    border: 1px solid var(--line);
    border-radius: 5px;
    padding: 0 1rem;
  }
  .expedition summary {
    padding: 0.7rem 0;
    font-family: var(--display, serif);
    color: var(--rust);
    letter-spacing: 0.02em;
    cursor: pointer;
  }
  .expedition[open] summary {
    border-bottom: 1px solid var(--line);
    margin-bottom: 0.8rem;
  }
  .controls {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;
    align-items: center;
    margin: 1rem 0;
  }
  .controls input:not([type='checkbox']) {
    font: inherit;
    padding: 0.3rem 0.5rem;
    width: 12rem;
  }
  .toggle {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
  }
  .rows {
    border-collapse: collapse;
    width: 100%;
  }
  .rows th {
    text-align: left;
    padding: 0.4rem 0.8rem 0.4rem 0;
    white-space: nowrap;
    font-family: var(--display, serif);
    font-weight: 600;
    vertical-align: top;
  }
  .rows td {
    padding: 0.4rem 0;
    border-bottom: 1px solid var(--line);
  }
  .cnt {
    font-size: 0.78rem;
    margin-left: 0.4rem;
    white-space: nowrap;
  }
  @media (max-width: 600px) {
    .rows th {
      font-size: 0.85rem;
      padding-right: 0.5rem;
    }
  }
  .muted {
    color: var(--ink-soft);
  }
</style>
