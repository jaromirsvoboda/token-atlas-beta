<script lang="ts">
  import SectionRef from './SectionRef.svelte'
  import bpe from './data/bpe-merges.json'
  import { applyMerges, type BpeTraining } from './bpeTrain'
  import Announce from './Announce.svelte'
  import BpeChart from './BpeChart.svelte'

  const data = bpe as unknown as BpeTraining

  let step = $state(0)
  let playing = $state(false)

  const current = $derived(step > 0 ? data.steps[step - 1] : null)
  const tokens = $derived(applyMerges(data.corpus, data.steps.slice(0, step)))
  const vocabSize = $derived(data.initialVocab.length + step)

  // The payoff paragraph's numbers come from the training data, so they stay
  // true if the toy is retrained on another text. What each merge saves is
  // the chart's caption (BpeChart).
  const startTokens = applyMerges(data.corpus, []).length
  const endTokens = applyMerges(data.corpus, data.steps).length
  const endSaving = Math.round(100 - (100 * endTokens) / startTokens)

  // Make whitespace visible in chips/labels.
  const vis = (t: string) => t.replaceAll(' ', '␣').replaceAll('\n', '⏎')
  // ...and audible: a screen reader drops a bare space, so say it in words.
  const say = (t: string) =>
    t.replaceAll(' ', ' space ').replaceAll('\n', ' newline ').replace(/\s+/g, ' ').trim()

  const valueText = $derived(
    current
      ? `Merge ${step} of ${data.steps.length}: ${say(current.a)} plus ${say(current.b)} becomes ${say(current.merged)}`
      : `Step 0 of ${data.steps.length}, no merges yet`,
  )
  // The slider speaks the merge; this announces the counts, and stays quiet
  // during playback (a merge every 600 ms would talk over itself).
  const spoken = $derived(playing ? '' : `${vocabSize} pieces in the vocabulary, ${tokens.length} tokens in the sonnet`)

  function togglePlay() {
    if (step >= data.steps.length) step = 0 // replay from the start
    playing = !playing
  }

  $effect(() => {
    if (!playing) return
    const id = setInterval(() => {
      step += 1
      if (step >= data.steps.length) playing = false
    }, 600)
    return () => clearInterval(id)
  })
</script>

<div class="bpe">
  <div class="controls">
    <button data-testid="bpe-playpause" onclick={togglePlay}>
      {playing ? 'Pause' : 'Play'}
    </button>
    <input
      data-testid="bpe-scrubber"
      type="range"
      min="0"
      max={data.steps.length}
      bind:value={step}
      aria-label="Merge step"
      aria-valuetext={valueText}
    />
    <span class="step" data-testid="bpe-step">{step} / {data.steps.length}</span>
  </div>
  <BpeChart steps={data.steps} initial={startTokens} current={step} />
  <Announce text={spoken} />

  <div class="stats">
    <span>vocabulary <strong data-testid="bpe-vocabsize">{vocabSize}</strong> pieces</span>
    <span>sonnet <strong data-testid="bpe-tokencount">{tokens.length}</strong> tokens</span>
    <span class="merge" data-testid="bpe-merge">
      {#if current}
        most frequent pair <code>{vis(current.a)}</code> +
        <code>{vis(current.b)}</code>
        <span class="muted">({current.count} adjacent occurrences)</span> →
        merged into <code class="new">{vis(current.merged)}</code>
      {:else}
        drag the slider or press Play to merge the most frequent pair
      {/if}
    </span>
  </div>

  <div class="tokens">
    {#each tokens as tok, i (i)}<span
        class="tok"
        class:tok--alt={i % 2 === 1}
        class:tok--new={current !== null && tok === current.merged}>{vis(tok)}</span
      >{#if tok.includes('\n')}<br />{/if}{/each}
  </div>

  <p class="source muted">Training text: {bpe.source}</p>
  <p data-testid="bpe-payoff">
    Each merge adds one piece to the vocabulary and saves one token for every
    pair it joins. All {data.steps.length} merges take the sonnet from
    {startTokens} to {endTokens} tokens, {endSaving}% shorter.
    <SectionRef n={5} /> returns to that trade at full size.
  </p>
  <p class="note muted" data-testid="bpe-toy-note">
    This toy trains on characters and lets merges run across the whole text,
    so its first merge glues a space to the end of a word (e␣). The real
    tokenizers (<SectionRef n={4} />) cut the text into chunks before merging,
    which keeps the space on the front of the next word (␣the);
    <SectionRef n={5} /> shows how.
  </p>
</div>

<style>
  /* Minimal, neutral styling — cohesive cartography pass comes later. */
  .controls {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    margin-bottom: 0.5rem;
  }
  .controls input[type='range'] {
    flex: 1;
  }
  button {
    font: inherit;
    padding: 0.2rem 0.8rem;
    border: 1px solid rgba(0, 0, 0, 0.3);
    border-radius: 4px;
    background: transparent;
    cursor: pointer;
  }
  .step {
    font-variant-numeric: tabular-nums;
    color: var(--ink-soft);
  }
  .stats {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;
    font-size: 0.9rem;
    margin-bottom: 0.75rem;
  }
  .tokens {
    line-height: 2.2;
    font-family: ui-monospace, monospace;
    font-size: 0.95rem;
  }
  .tok {
    /* inline-block, not inline: the chips are emitted with no whitespace
       between them, and plain inline spans with white-space: pre offer NO
       line-break opportunities — the whole corpus rendered as one 1100px+
       line on phones. Atomic inlines may wrap between boxes. */
    display: inline-block;
    border-radius: 3px;
    padding: 0.05em 0.2em;
    background: var(--parchment-light);
    border: 1px solid var(--line);
    /* No inter-chip gap (site-wide chip convention); alternating
       backgrounds keep boundaries legible. */
    margin: 0;
    white-space: pre;
  }
  .tok--alt {
    background: var(--parchment-dark);
  }
  .tok--new {
    background: var(--parchment-dark);
    border-color: var(--rust);
    box-shadow: 0 0 0 1px var(--rust);
  }
  code.new {
    background: var(--parchment-dark);
    border: 1px solid var(--rust);
    padding: 0 0.2em;
    border-radius: 2px;
  }
  .muted {
    color: var(--ink-soft);
  }
  .source {
    font-size: 0.8rem;
    margin-top: 1rem;
  }
</style>
