<script lang="ts">
  import { tokenize } from './tokenize'

  // The same digits grouped two ways: the tokenizer's, three at a time from
  // the left (tokens computed here with o200k), and place value's, three at
  // a time from the right. Under each group, what that group is worth.
  let { digits }: { digits: string } = $props()

  const MAX = 15
  // ASCII digits only (BigInt below must never see anything else), and the
  // first MAX of them: grouping and worth are computed on the same string.
  const shown = $derived(digits.replace(/[^0-9]/g, '').slice(0, MAX))

  let tokenGroups = $state<string[] | null>(null)
  $effect(() => {
    const d = shown
    let cancelled = false
    if (!d) {
      tokenGroups = []
      return
    }
    tokenize(d, 'o200k').then(
      (ts) => {
        if (!cancelled) tokenGroups = ts.map((t) => t.text)
      },
      () => {
        if (!cancelled) tokenGroups = null
      },
    )
    return () => {
      cancelled = true
    }
  })

  const placeGroups = $derived(
    shown ? (shown.match(/\d{1,3}(?=(?:\d{3})*$)/g) ?? []) : [],
  )

  // A group's value: its digits followed by the digits that come after it.
  function worth(groups: string[]): string[] {
    let rest = shown.length
    return groups.map((g) => {
      rest -= g.length
      return (BigInt(g) * 10n ** BigInt(rest)).toLocaleString('en-US')
    })
  }
  // Groups from an earlier text can outlive an edit by a moment; they are
  // drawn only while they still spell the digits shown.
  const liveGroups = $derived(tokenGroups && tokenGroups.join('') === shown ? tokenGroups : [])
  const tokenWorth = $derived(worth(liveGroups))
  const placeWorth = $derived(worth(placeGroups))
  const alt = $derived(
    `${shown} cut by the tokenizer into ${liveGroups.join(', ')}; by place value into ${placeGroups.join(', ')}.`,
  )
</script>

{#if shown}
  <figure class="pv" data-testid="place-value-figure">
    <div class="wrap" role="img" aria-label={alt}>
      <div class="row">
        <span class="rl">Tokenizer</span>
        <span class="cells" data-testid="pv-token">
          {#each liveGroups as g, i (i)}
            <span class="cell"><span class="chip" class:chip--alt={i % 2 === 1}>{g}</span><span class="val">{tokenWorth[i]}</span></span>
          {/each}
        </span>
      </div>
      <div class="row">
        <span class="rl">Place value</span>
        <span class="cells" data-testid="pv-place">
          {#each placeGroups as g, i (i)}
            <span class="cell"><span class="chip" class:chip--alt={i % 2 === 1}>{g}</span><span class="val">{placeWorth[i]}</span></span>
          {/each}
        </span>
      </div>
    </div>
    <figcaption>
      The same digits, grouped by the tokenizer (left to right) and by place
      value (right to left). The small number is what each group is worth in
      the whole number.{digits.length > MAX ? ` A longer number is cut to its first ${MAX} digits here.` : ''}
    </figcaption>
  </figure>
{/if}

<style>
  .pv {
    margin: 1rem 0;
    padding: 0.6rem 0.8rem;
    border: 1px solid var(--line);
    border-radius: 5px;
    background: var(--parchment-light);
  }
  .row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.3rem 0.8rem;
    align-items: flex-start;
    padding: 0.3rem 0;
  }
  .row + .row {
    border-top: 1px solid var(--line);
  }
  .rl {
    width: 5.5rem;
    flex: none;
    font-family: var(--display, serif);
    font-size: 0.85rem;
    padding-top: 0.15rem;
  }
  .cells {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem 0;
    min-width: 0;
  }
  .cell {
    display: inline-flex;
    flex-direction: column;
    align-items: center;
  }
  .chip {
    font-family: var(--mono, monospace);
    padding: 0.05em 0.35em;
    border: 1px solid var(--line);
    background: var(--parchment-light);
    border-radius: 3px;
  }
  .chip--alt {
    background: var(--parchment-dark);
  }
  .val {
    font-size: 0.7rem;
    color: var(--ink-soft);
    font-variant-numeric: tabular-nums;
    padding: 0 0.3rem;
  }
  figcaption {
    margin-top: 0.4rem;
    font-size: 0.85rem;
    color: var(--ink-soft);
    line-height: 1.5;
  }
</style>
