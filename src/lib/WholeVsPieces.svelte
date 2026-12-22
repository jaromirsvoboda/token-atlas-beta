<script lang="ts">
  import TokenizedText from './TokenizedText.svelte'
  import { countTokens } from './tokenize'
  import { PARTS_DEFAULT, WHOLE_DEFAULT } from './data/defaultTexts'

  // The same text counted whole and in two pieces, by the cl100k tokenizer.
  // The pieces are cut where the text is cut, not where the regex would cut.
  let { whole = WHOLE_DEFAULT, parts = PARTS_DEFAULT }: { whole?: string; parts?: string[] } = $props()

  let wholeCount = $state<number | null>(null)
  let partCounts = $state<number[] | null>(null)
  $effect(() => {
    const w = whole
    const p = parts
    let cancelled = false
    Promise.all([countTokens(w, 'cl100k'), ...p.map((x) => countTokens(x, 'cl100k'))]).then(
      ([wc, ...pc]) => {
        if (cancelled) return
        wholeCount = wc
        partCounts = pc
      },
      () => {},
    )
    return () => {
      cancelled = true
    }
  })
  const sum = $derived(partCounts ? partCounts.reduce((a, b) => a + b, 0) : null)
</script>

<figure class="wvp" data-testid="whole-vs-pieces">
  <div class="line">
    <span class="lab">Whole</span>
    <span class="chips"><TokenizedText text={whole} encoding="cl100k" inspector={false} label="Counted whole, cl100k" /></span>
    <span class="tot" data-testid="wvp-whole">{wholeCount ?? '…'} tokens</span>
  </div>
  {#each parts as p, i (i)}
    <div class="line">
      <span class="lab">{i === 0 ? 'In pieces' : ''}</span>
      <span class="chips"><TokenizedText text={p} encoding="cl100k" inspector={false} label={`Piece ${i + 1}, cl100k`} /></span>
      <span class="tot">{partCounts?.[i] ?? '…'} token{partCounts?.[i] === 1 ? '' : 's'}</span>
    </div>
  {/each}
  <div class="line sumline">
    <span class="lab"></span>
    <span class="chips muted">added up</span>
    <span class="tot" data-testid="wvp-sum">{sum ?? '…'} tokens</span>
  </div>
  <figcaption>Counted whole, the full stop and both line breaks are one cl100k token (.⏎⏎); cut apart, the line breaks become a token of their own.</figcaption>
</figure>

<style>
  .wvp {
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
  /* On a phone the label column leaves the chips too little room and they
     run into the count: put each label on its own row above its chips. */
  @media (max-width: 420px) {
    .line {
      grid-template-columns: 1fr auto;
      row-gap: 0.1rem;
    }
    .lab {
      grid-column: 1 / -1;
    }
    .lab:empty {
      display: none;
    }
  }
  .sumline {
    border-top: 1px solid var(--line);
    margin-top: 0.2rem;
  }
  .lab {
    font-family: var(--display, serif);
    font-size: 0.85rem;
  }
  .chips {
    min-width: 0;
  }
  /* Each piece stays on one line: the chip row's own line break after a
     newline chip would read as extra pieces. */
  .chips :global(.tokenized) {
    white-space: nowrap;
  }
  .chips :global(br) {
    display: none;
  }
  .tot {
    font-size: 0.85rem;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  .muted,
  figcaption {
    color: var(--ink-soft);
    font-size: 0.85rem;
  }
  figcaption {
    margin-top: 0.5rem;
    line-height: 1.5;
  }
</style>
