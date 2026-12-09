<script lang="ts" module>
  // The opening words of the shipped (NFC) Vietnamese passage, and the same
  // words with each tone mark split off as its own character, as the
  // Unicode UDHR project stores it. Applied to the whole shipped passage,
  // `splitTones` reproduces the upstream text byte for byte (checked
  // 2026-12-09 against udhr.json before 7f04dd8: 112 vs 50 o200k tokens).
  const TONE = /[\u0300\u0301\u0303\u0309\u0323]/g
  export function splitTones(s: string): string {
    return [...s]
      .map((c) => {
        const d = c.normalize('NFD')
        const tones = (d.match(TONE) ?? []).join('')
        return d.replace(TONE, '').normalize('NFC') + tones
      })
      .join('')
  }
</script>

<script lang="ts">
  import TokenizedText from './TokenizedText.svelte'
  import { countTokens } from './tokenize'
  import { UDHR_ARTICLE1 } from './data/udhr'

  const vi = UDHR_ARTICLE1.find((l) => l.code === 'vi')?.text ?? ''
  // Ten words keep both rows short enough for a phone.
  const nfc = vi.split(' ').slice(0, 10).join(' ')
  const stored = splitTones(nfc)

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
