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

  // New text goes through the merges learned so far, in the order they were
  // learned. The prefill puts a word before "summer" so it keeps its space,
  // as it has in the sonnet.
  let sample = $state('a summer strawberry')
  const sampleTokens = $derived(applyMerges(sample, data.steps.slice(0, step)))

  // The toy's pieces start from the sonnet's characters. Anything else has no
  // piece at all, so its chip is hatched and named under the output.
  const known = new Set(data.initialVocab)
  const unseen = $derived([...new Set([...sample].filter((c) => !known.has(c)))])
  // Quoted, so that an apostrophe or a comma reads as a character in the list.
  const unseenList = $derived.by(() => {
    const q = unseen.slice(0, 3).map((c) => `“${c}”`)
    if (unseen.length > 3) return `${q.join(', ')} and others`
    return q.length > 1 ? `${q.slice(0, -1).join(', ')} or ${q.at(-1)}` : q[0]
  })

  // The payoff paragraph's numbers come from the training data, so they stay
  // true if the toy is retrained on another text. What each merge saves is
  // the chart's caption (BpeChart).
  const startTokens = applyMerges(data.corpus, []).length
  const endTokens = applyMerges(data.corpus, data.steps).length
  const endSaving = Math.round(100 - (100 * endTokens) / startTokens)

  // A word's chips, and a line's ⏎ chip after them, are drawn in one
  // unbreakable run, so a row breaks only before a space or after a line.
  function byWord(list: string[]) {
    const out: { tok: string; i: number }[][] = []
    list.forEach((tok, i) => {
      if (i > 0 && !tok.startsWith(' ') && list[i - 1] !== '\n') out[out.length - 1].push({ tok, i })
      else out.push([{ tok, i }])
    })
    return out
  }
  const groups = $derived(byWord(tokens))
  // Typed text can hold a "word" wider than a phone, so only short ones are
  // kept together; a longer one wraps between its chips.
  const sampleGroups = $derived(byWord(sampleTokens))
  const short = (group: { tok: string }[]) => [...group.map((g) => g.tok).join('')].length <= 12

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
  const spoken = $derived(
    playing
      ? ''
      : `${vocabSize} pieces in the vocabulary, ${tokens.length} tokens in the sonnet, ${sampleTokens.length} in your text`,
  )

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
    <span class="step" data-testid="bpe-step">{step} / {data.steps.length}</span>
  </div>
  <div class="scrub">
    <input
      data-testid="bpe-scrubber"
      type="range"
      min="0"
      max={data.steps.length}
      bind:value={step}
      aria-label="Merge step"
      aria-valuetext={valueText}
    />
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
        Drag the slider or press Play to merge the most frequent pair.
      {/if}
    </span>
  </div>

  <!-- Above the sonnet so that on a phone it shares a screen with the slider;
       kept to the controls so that the sonnet stays close to it too. -->
  <div class="try" data-testid="bpe-try">
    <label>
      <span>Try new text:</span>
      <input
        data-testid="bpe-try-input"
        bind:value={sample}
        maxlength="80"
        spellcheck="false"
        autocapitalize="off"
        autocomplete="off"
      />
    </label>
    <div class="tokens">
      <span data-testid="bpe-try-output"
        >{#each sampleGroups as group (group[0].i)}<span class:keep={group.length > 1 && short(group)}
            >{#each group as { tok, i } (i)}<span
                class="tok"
                class:tok--alt={i % 2 === 1}
                class:tok--new={current !== null && tok === current.merged}
                class:tok--unseen={!known.has(tok[0])}>{vis(tok)}</span
              >{/each}</span
          >{/each}</span
      >
      <span class="muted count" data-testid="bpe-try-count">
        {sampleTokens.length} token{sampleTokens.length === 1 ? '' : 's'} at step {step}
      </span>
    </div>
    {#if unseen.length > 0}
      <p class="muted unseen" data-testid="bpe-try-unseen">
        The toy has never seen {unseenList}, so it has no piece for
        {unseen.length === 1 ? 'it' : 'them'} (hatched). Real GPT tokenizers
        avoid this by starting from all 256 byte values.
      </p>
    {/if}
  </div>

  <div class="tokens" data-testid="bpe-sonnet">
    {#each groups as group (group[0].i)}<span class:keep={group.length > 1}
        >{#each group as { tok, i } (i)}<span
            class="tok"
            class:tok--alt={i % 2 === 1}
            class:tok--new={current !== null && tok === current.merged}>{vis(tok)}</span
          >{/each}</span
      >{#if group.some((g) => g.tok.includes('\n'))}<br />{/if}{/each}
  </div>

  <p class="source muted">Training text: {bpe.source}</p>
  <p data-testid="bpe-payoff">
    Each merge adds one piece to the vocabulary and saves one token for every
    pair it joins. All {data.steps.length} merges take the sonnet from
    {startTokens} to {endTokens} tokens, {endSaving}% shorter; the toy stops
    there because no pair inside a word occurs twice. A real tokenizer stops
    when it reaches the vocabulary size its builders chose.
    <SectionRef n={5} /> shows what a bigger vocabulary buys and costs.
  </p>
  <p data-testid="bpe-try-explain">
    Training ends with the list of merges. To tokenize new text, the tokenizer
    replays that list in order, as the box above the sonnet does. The sonnet
    says “summer’s” twice, often enough for the toy to build ␣summer, so summer
    in the box ends up as a single token. Strawberry, which the sonnet never
    uses, is still in ten pieces.
  </p>
  <p class="note muted" data-testid="bpe-toy-note">
    Like the real tokenizers, the toy first cuts the text before each space
    that starts a word, so no merge crosses from one word into the next. It
    also cuts at line breaks, to keep the sonnet’s lines.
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
  /* The thumb travels the chart's x axis: its centre stops 8 px (its radius)
     inside each end of the input, and the chart's axis starts at 34 px and
     ends 8 px short of the chart, which is at most 520 px wide (BpeChart). */
  .scrub input[type='range'] {
    display: block;
    width: calc(min(100%, 520px) - 26px);
    margin: 0 0 0 26px;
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
    border: 1px solid var(--control-line);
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
  .tok--unseen {
    background: repeating-linear-gradient(45deg, transparent 0 3px, var(--line) 3px 4px);
  }
  .keep {
    white-space: nowrap;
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
  .try {
    border-block: 1px solid var(--line);
    margin-bottom: 0.75rem;
    padding-block: 0.4rem;
  }
  .try label {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-bottom: 0.25rem;
    font-size: 0.9rem;
  }
  .try input {
    flex: 1;
    min-width: 0;
    max-width: 24rem;
    font: inherit;
    font-size: 1rem;
    padding: 0.2rem 0.5rem;
  }
  .try .tokens {
    line-height: 1.9;
  }
  .try .count {
    display: inline-block;
    margin-left: 0.5rem;
    font-family: var(--serif);
    font-size: 0.8rem;
    white-space: nowrap;
  }
  .try .unseen {
    margin: 0.25rem 0 0;
    font-size: 0.8rem;
  }
  .source {
    font-size: 0.8rem;
    margin-top: 1rem;
  }
</style>
