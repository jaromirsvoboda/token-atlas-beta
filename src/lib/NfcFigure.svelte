<script lang="ts" module>
  export { splitTones } from './data/defaultTexts'
</script>

<script lang="ts">
  import TokenizedText from './TokenizedText.svelte'
  import { countTokens } from './tokenize'
  import { NFC_STORED as stored, NFC_TEXT as nfc } from './data/defaultTexts'

  let counts = $state<[number, number] | null>(null)
  $effect(() => {
    let cancelled = false
    Promise.all([countTokens(stored, 'o200k'), countTokens(nfc, 'o200k')]).then(
      ([a, b]) => {
        if (!cancelled) counts = [a, b]
      },
      () => {},
    )
    return () => {
      cancelled = true
    }
  })
</script>

<!-- Drawn only once both counts arrive: if the tokenizer fails, the chart
     above already says so, and two more notes here would add nothing. -->
{#if counts}
<figure class="nfc" data-testid="nfc-figure">
  <div class="line">
    <span class="lab">Source</span>
    <span class="chips" lang="vi"><TokenizedText text={stored} encoding="o200k" inspector={false} label="Tone marks as separate characters, GPT-4o tokenizer" /></span>
    <span class="tot" data-testid="nfc-stored">{counts[0]} tokens</span>
  </div>
  <div class="line">
    <span class="lab">NFC</span>
    <span class="chips" lang="vi"><TokenizedText text={nfc} encoding="o200k" inspector={false} label="Normalized to NFC, GPT-4o tokenizer" /></span>
    <span class="tot" data-testid="nfc-nfc">{counts[1]} tokens</span>
  </div>
  <figcaption>
    The first ten words of the Vietnamese passage on GPT-4o’s tokenizer, as
    the Unicode UDHR project stores them (above) and in NFC (below).
  </figcaption>
</figure>
{/if}

<style>
  .nfc {
    margin: 1rem 0;
    padding: 0.6rem 0.8rem;
    border: 1px solid var(--line);
    border-radius: 5px;
    background: var(--parchment-light);
  }
  .line {
    display: grid;
    grid-template-columns: 4.5rem 1fr auto;
    gap: 0.5rem;
    align-items: baseline;
    min-width: 0;
    padding: 0.15rem 0;
  }
  .lab {
    font-family: var(--display, serif);
    font-size: 0.85rem;
  }
  .chips {
    min-width: 0;
  }
  .tot {
    font-size: 0.85rem;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  figcaption {
    margin-top: 0.5rem;
    line-height: 1.5;
    color: var(--ink-soft);
    font-size: 0.85rem;
  }
</style>
