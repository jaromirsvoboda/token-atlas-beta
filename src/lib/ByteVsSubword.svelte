<script lang="ts">
  import { countTokens } from './tokenize'
  import { whenSectionNear } from './inView'
  import Announce from './Announce.svelte'
  import SectionRef from './SectionRef.svelte'

  let visible = $state(false)
  $effect(() => whenSectionNear('frontier', () => (visible = true)))

  // Frontier framing: what tokenization buys you. A subword model processes the
  // text as tokens; a byte- or char-level model processes it as raw bytes,
  // many more steps through a quadratic-cost transformer.
  let text = $state('नमस्ते दुनिया, multilingual tax 🌍')

  const chars = $derived([...text].length)
  const bytes = $derived(new TextEncoder().encode(text).length)

  // null while the count is on its way, `failed` if the tokenizer never
  // arrived: the readouts show … or ?, never a made-up 0.
  let tokens = $state<number | null>(null)
  let failed = $state(false)
  $effect(() => {
    if (!visible) return
    const t = text
    let cancelled = false
    countTokens(t, 'o200k').then(
      (n) => {
        if (!cancelled) {
          tokens = n
          failed = false
        }
      },
      () => {
        if (!cancelled) {
          tokens = null
          failed = true
        }
      },
    )
    return () => {
      cancelled = true
    }
  })

  const lanes = $derived([
    { key: 'chars', value: chars, label: chars === 1 ? 'character' : 'characters' },
    { key: 'tokens', value: tokens, label: `${tokens === 1 ? 'token' : 'tokens'} (o200k)` },
    { key: 'bytes', value: bytes, label: `UTF-8 ${bytes === 1 ? 'byte' : 'bytes'}` },
  ])
  // Bytes are never fewer than characters; max() still guards odd input.
  const longest = $derived(Math.max(1, chars, tokens ?? 0, bytes))

  const multiplier = $derived(tokens !== null && tokens > 0 ? bytes / tokens : null)
  const pending = $derived(failed ? '?' : '…')
  const spoken = $derived(
    tokens !== null && multiplier !== null
      ? `${plural(chars, 'character')}, ${plural(tokens, 'token')}, ${plural(bytes, 'byte')}: ${multiplier.toFixed(1)} bytes per token`
      : '',
  )
  function plural(n: number, word: string) {
    return `${n} ${word}${n === 1 ? '' : 's'}`
  }
</script>

<div class="bvs">
  <p>
    <SectionRef n={2} /> counted any text three ways. Here the counts are drawn
    to scale and named for the model that reads them: characters for CANINE,
    o200k tokens for GPT-4o, UTF-8 bytes for ByT5.
  </p>

  <label class="field">
    <span class="sr-only">Text</span>
    <input data-testid="bvs-input" bind:value={text} />
  </label>

  <!-- The three counts drawn to one scale (the longest count fills the
       track), so the extra positions a byte model reads are visible. -->
  <figure class="lanes">
    {#each lanes as l (l.key)}
      <div class="lane">
        <span class="lbl">{l.label}</span>
        <span class="track" aria-hidden="true"
          ><span class={`bar bar--${l.key}`} style:width={`${l.value === null ? 0 : (l.value / longest) * 100}%`}
          ></span></span
        >
        <span class="num" data-testid={`bvs-${l.key}`}>{l.value?.toLocaleString('en-US') ?? pending}</span>
      </div>
    {/each}
    <figcaption>
      A byte-level model reads the bottom bar, which is never shorter than the
      other two.
    </figcaption>
  </figure>

  <Announce text={spoken} />

  {#if failed}
    <p role="status" data-testid="bvs-failed">The tokenizer could not be loaded. Reload the page to try again.</p>
  {/if}

  <p class="mult">
    {#if chars === 0}
      Type some text to compare its bytes with its tokens.
    {:else if !failed}
      This text has
      <strong data-testid="bvs-multiplier">{multiplier === null ? pending : `${multiplier.toFixed(1)} times`}</strong>
      as many UTF-8 bytes as o200k tokens. ByT5, a plain byte-level
      transformer, reads one position per byte, and every position costs
      computation and a place in the context window.
    {/if}
  </p>

  <p data-testid="bvs-note">
    The patch-based byte models on the timeline above shrink this cost by
    reading bytes in groups. For a provider, switching would also mean re-pricing
    whatever is now counted in tokens: bills, context windows, prompt caches.
  </p>
</div>

<style>
  .bvs p {
    line-height: 1.6;
  }
  .field {
    display: block;
    margin: 1rem 0;
  }
  input {
    width: 100%;
    font: inherit;
    padding: 0.5rem;
    box-sizing: border-box;
  }
  /* Three ruled rows, one bar each, on a shared scale. */
  .lanes {
    margin: 1rem 0;
    border-top: 1px solid var(--line);
    border-bottom: 1px solid var(--line);
    padding: 0.4rem 0;
  }
  .lane {
    display: grid;
    grid-template-columns: minmax(0, 7rem) minmax(0, 1fr) 3.6rem;
    column-gap: 0.6rem;
    align-items: center;
    padding: 0.2rem 0;
  }
  .lbl {
    font-size: 0.85rem;
    color: var(--ink-soft);
  }
  .track {
    position: relative;
    height: 0.9rem;
    border-left: 1px solid var(--ink-soft);
  }
  .bar {
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    background: var(--ink-soft);
  }
  .bar--tokens {
    background: var(--ink);
  }
  .bar--bytes {
    background: var(--rust-soft);
  }
  .num {
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    text-align: right;
  }
  figcaption {
    font-size: 0.8rem;
    color: var(--ink-soft);
    margin-top: 0.3rem;
  }
  .mult {
    text-align: left;
  }
</style>
