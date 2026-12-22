<script lang="ts">
  import SectionRef from './SectionRef.svelte'
  import Announce from './Announce.svelte'
  import TokenizedText from './TokenizedText.svelte'
  import { countTokens, isEncodingLoaded } from './tokenize'
  import { intent } from './intent'
  import { WHAT_DEFAULT, WHAT_EXAMPLES as EXAMPLES } from './data/defaultTexts'
  import { livePriceRows } from './data/livePrices.svelte'
  import { formatUsd } from './cost'
  import { whenSectionNear } from './inView'

  // §2: build the core intuition — a token is neither a letter nor a word; it
  // is a chunk a tokenizer learned, and underneath everything is bytes.
  let text = $state(WHAT_DEFAULT)

  const chars = $derived([...text].length)
  const bytes = $derived(new TextEncoder().encode(text).length)

  // The count arrives when the section approaches, not at first paint (pass
  // 11, design P2-5): precomputed for the examples, from the o200k table for
  // typed text. Until then, or if it fails to load, it reads … or ? rather
  // than a wrong 0.
  let near = $state(false)
  $effect(() => whenSectionNear('what-is-a-token', () => (near = true)))

  let tokens = $state<number | null>(null)
  let failed = $state(false)
  $effect(() => {
    if (!near) return
    const t = text
    let cancelled = false
    if (!isEncodingLoaded('o200k', t)) tokens = null
    countTokens(t, 'o200k').then(
      (n) => {
        if (cancelled) return
        tokens = n
        failed = false
      },
      () => {
        if (cancelled) return
        tokens = null
        failed = true
      },
    )
    return () => {
      cancelled = true
    }
  })
  const pending = $derived(failed ? '?' : '…')

  // Money early (pass 11, editor-in-chief P2-3): price the o200k count as
  // GPT-5.5 input. o200k is GPT-5.5's published tokenizer, so the count is
  // exact, and the rate is the one the §8 table shows (live once its refresh
  // lands), so it cannot drift from §8. N tokens sent a million times at $R
  // per 1M tokens cost N × R dollars.
  const PRICED = $derived(livePriceRows().find((m) => m.id === 'gpt-5.5')!)
  const usd = (v: number) =>
    v < 1 ? formatUsd(v) : `$${v.toLocaleString('en-US', { maximumFractionDigits: 2 })}`
  const perMillionSends = $derived(tokens === null ? pending : usd(tokens * PRICED.inputPerM))
</script>

<div class="what">
  <p>
    In common English the tokens are the fewest of the three. The word “the”
    is 3 characters, 3 bytes and a single token. The default text below runs
    the other way: 8 characters, 9 tokens. Characters here are Unicode code
    points, so a flag such as 🇺🇦 counts as two.
  </p>

  <label class="field">
    <span class="field-label">Type any text, or pick an example:</span>
    <input data-testid="what-input" bind:value={text} use:intent={['o200k']} />
  </label>
  <!-- Named group (a11y P3-2); the Japanese example carries its language and
       the tab example says its whitespace aloud (a11y P3-9, P3-11). -->
  <div class="examples" role="group" aria-label="Examples">
    {#each EXAMPLES as ex (ex)}
      <button
        type="button"
        lang={ex === '価格' ? 'ja' : undefined}
        aria-label={ex === '\t  if x:' ? 'Tab, two spaces, if x:' : undefined}
        onclick={() => (text = ex)}>{ex || '␣'}</button
      >
    {/each}
  </div>
  <Announce
    text={tokens
      ? `${chars} character${chars === 1 ? '' : 's'}, ${bytes} byte${bytes === 1 ? '' : 's'}, ${tokens} token${tokens === 1 ? '' : 's'}`
      : ''}
  />

  <div class="counts">
    <div class="stat"><strong data-testid="chars-count">{chars}</strong> character{chars === 1 ? '' : 's'}</div>
    <div class="stat"><strong data-testid="bytes-count">{bytes}</strong> UTF-8 byte{bytes === 1 ? '' : 's'}</div>
    <div class="stat"><strong data-testid="tokens-count">{tokens ?? pending}</strong> token{tokens === 1 ? '' : 's'} <span class="muted">(GPT-4o’s tokenizer, o200k)</span></div>
    <div class="stat" data-testid="price-readout"><strong data-testid="price-usd">{perMillionSends}</strong> to send it a million times to {PRICED.name} <span class="muted">(input at {usd(PRICED.inputPerM)} per 1M tokens)</span></div>
  </div>

  <div class="token-split" data-testid="token-split">
    {#if near}<TokenizedText {text} encoding="o200k" label="Your text, GPT-4o" />{/if}
  </div>

  <p class="byte-floor" data-testid="byte-floor">
    Computers store text as bytes. UTF-8, the usual encoding, writes each
    character as one to four bytes, and a byte can take only
    <strong>256 values</strong>. The seven tokenizers compared in <SectionRef n={4} /> give each
    of those 256 values a token, so any text
    can be spelled out byte by byte, even a character absent from the
    tokenizer’s training text. Older tokenizers, BERT’s for one, had no such
    fallback. Their lists held words, word pieces and characters, and a word
    that could not be assembled from them, usually because it held an unlisted
    character, became a single “unknown” token, so the model never saw what had
    been there.
  </p>
  <p class="byte-floor" data-testid="byte-fragments">
    Which strings get a token of their own is settled when the tokenizer is
    built, before the model ever trains. A string earns its slot by turning
    up often enough in the tokenizer’s training text. A character that never
    earned one is stored as UTF-8 byte fragments, drawn as hatched
    <span class="chip">◌</span> chips. In the default text, 🍓 becomes two
    such fragments and 𠜎 (a rare Chinese character meaning “to castrate
    a fowl”) becomes four, though both characters are 4 bytes long.
    GPT-4o’s tokenizer gives a common emoji such as 🙏 a token of its own,
    though with a space in front it takes two (<SectionRef n={4} />).
  </p>

</div>

<style>
  /* Minimal, neutral styling — cohesive cartography pass comes later. */
  .what p {
    line-height: 1.6;
  }
  .field {
    display: block;
    margin: 1rem 0 0.5rem;
  }
  input {
    width: 100%;
    font: inherit;
    padding: 0.5rem;
    box-sizing: border-box;
  }
  .examples {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
    margin-bottom: 1rem;
  }
  .examples button {
    font: inherit;
    font-size: 0.85rem;
    padding: 0.1rem 0.5rem;
    border: 1px solid var(--line);
    border-radius: 4px;
    background: transparent;
    color: inherit;
    cursor: pointer;
  }
  .counts {
    display: flex;
    flex-wrap: wrap;
    gap: 1.5rem;
    margin: 0.5rem 0 1rem;
  }
  .stat strong {
    font-size: 1.4rem;
    font-variant-numeric: tabular-nums;
  }
  /* Holds the default chip row and its inspector strip open before §2 is
     near, so revealing them does not push the page down. */
  .token-split {
    min-height: 3.9rem;
  }
  .byte-floor {
    margin-top: 1rem;
  }
  .chip {
    border: 1px dashed var(--rust);
    border-radius: 3px;
    padding: 0 0.25em;
    color: var(--rust);
    font-family: var(--mono, monospace);
  }
  .muted {
    color: var(--ink-soft);
  }
  .field-label {
    display: block;
    font-size: 0.85rem;
    color: var(--ink-soft);
    margin-bottom: 0.35rem;
  }
</style>
