<script lang="ts">
  import TokenizedText from './TokenizedText.svelte'
  import { countTokens, type EncodingName } from './tokenize'

  // What a missing whole-character token costs: four short samples split by
  // both vocabularies. Chips and counts come from the shipped tokenizers.
  const SAMPLES: { text: string; name: string }[] = [
    { text: 'Спасибо', name: 'Спасибо' },
    { text: '約', name: '約' },
    { text: '🙏', name: '🙏' },
    { text: ' 🙏', name: '␣🙏' },
  ]
  const ENCS: { id: EncodingName; label: string }[] = [
    { id: 'cl100k', label: 'cl100k' },
    { id: 'o200k', label: 'o200k' },
  ]

  let counts = $state<Record<string, number>>({})
  $effect(() => {
    let cancelled = false
    for (const s of SAMPLES)
      for (const e of ENCS)
        countTokens(s.text, e.id).then(
          (n) => {
            if (!cancelled) counts[`${s.text}|${e.id}`] = n
          },
          () => {},
        )
    return () => {
      cancelled = true
    }
  })
</script>

<figure class="miss" data-testid="missing-tokens">
  <table>
    <caption class="sr-only">Four samples split by cl100k and by o200k, with token counts</caption>
    <thead>
      <tr>
        <th scope="col"><span class="sr-only">Sample</span></th>
        {#each ENCS as e (e.id)}<th scope="col">{e.label}</th>{/each}
      </tr>
    </thead>
    <tbody>
      {#each SAMPLES as s (s.text)}
        <tr>
          <th scope="row" class="sample">{s.name}</th>
          {#each ENCS as e (e.id)}
            <td data-testid={`miss-${s.name}-${e.id}`}>
              <TokenizedText text={s.text} encoding={e.id} inspector={false} label={`${s.name}, ${e.label}`} />
              <span class="cnt">{counts[`${s.text}|${e.id}`] ?? '…'}</span>
            </td>
          {/each}
        </tr>
      {/each}
    </tbody>
  </table>
  <figcaption>
    Where o200k has one token, cl100k needs six pieces for Спасибо, two byte
    fragments for 約 and three for 🙏. Put a space before 🙏 and the regex makes
    ␣🙏 one chunk; o200k has no token for that pair, so even it falls back to
    byte fragments.
  </figcaption>
</figure>

<style>
  .miss {
    margin: 1rem 0;
    padding: 0.5rem 0.8rem;
    border: 1px solid var(--line);
    border-radius: 5px;
    background: var(--parchment-light);
  }
  table {
    border-collapse: collapse;
    width: 100%;
    table-layout: fixed;
  }
  th,
  td {
    text-align: left;
    padding: 0.3rem 0.4rem 0.3rem 0;
    border-bottom: 1px solid var(--line);
    vertical-align: top;
    min-width: 0;
  }
  thead th {
    font-family: var(--mono, monospace);
    font-size: 0.8rem;
    color: var(--ink-soft);
  }
  th.sample {
    font-family: var(--mono, monospace);
    width: 5.5rem;
    overflow-wrap: anywhere;
  }
  .cnt {
    margin-left: 0.4rem;
    font-size: 0.8rem;
    color: var(--ink-soft);
    font-variant-numeric: tabular-nums;
  }
  figcaption {
    margin-top: 0.5rem;
    font-size: 0.85rem;
    color: var(--ink-soft);
    line-height: 1.5;
  }
</style>
