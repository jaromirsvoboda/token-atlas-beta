<script lang="ts">
  import { pretokenize, type RegexEncoding } from './pretokenize'
  import Announce from './Announce.svelte'
  import { MAX_DRAWN } from './TokenizedText.svelte'

  // The pre-tokenization stage, made visible: the regex chops text into chunks
  // BEFORE any BPE merging, and merges never cross these boundaries.
  let text = $state("The price is 1234567, isn't that a LotOfMoney?\n  indented")

  const ENCODINGS: { id: RegexEncoding; label: string }[] = [
    { id: 'gpt2', label: 'GPT-2 · r50k' },
    { id: 'cl100k', label: 'GPT-4 · cl100k' },
    { id: 'o200k', label: 'GPT-4o · o200k' },
  ]

  const chunksOf = $derived(
    Object.fromEntries(ENCODINGS.map((e) => [e.id, pretokenize(text, e.id)])),
  )

  const vis = (c: string) => c.replaceAll(' ', '␣').replaceAll('\n', '⏎')
  const num = (n: number) => n.toLocaleString('en-US')
  const chunkCount = (n: number) => `${num(n)} chunk${n === 1 ? '' : 's'}`
  const spoken = $derived(ENCODINGS.map((e) => `${e.label.split(' · ')[0]} ${chunkCount(chunksOf[e.id].length)}`).join(', '))
</script>

<div class="rgx">
  <p>
    Every GPT tokenizer since GPT-2 starts with such a regex. GPT-4o’s differs
    from GPT-4’s mostly on letters: it starts a new chunk at a capital that follows a
    lowercase letter (CamelCase becomes Camel and Case), and it keeps
    <code>don't</code> in one chunk. Edit the text to see where GPT-2, GPT-4
    and GPT-4o put their boundaries.
  </p>

  <label class="field">
    <span class="sr-only">Text</span>
    <textarea data-testid="regex-input" rows="2" bind:value={text}></textarea>
  </label>

  {#each ENCODINGS as e (e.id)}
    <div class="row">
      <div class="row-head">
        <span class="enc">{e.label}</span>
        <span class="muted">{chunkCount(chunksOf[e.id].length)}</span>
      </div>
      <!-- svelte-ignore a11y_no_noninteractive_tabindex --><!-- The box must receive focus when its chunks overflow. -->
      <div class="chunks" tabindex="0" role="region" aria-label={`${e.label.split(' · ')[0]} chunks`} data-testid={`chunks-${e.id}`}>
        {#each chunksOf[e.id].slice(0, MAX_DRAWN) as c, i (i)}
          <span class="pchunk" class:pchunk--alt={i % 2 === 1} data-chunk={c}>{vis(c)}</span>
        {/each}
      </div>
      {#if chunksOf[e.id].length > MAX_DRAWN}
        <p class="note muted" data-testid={`capped-${e.id}`}>
          {`Showing the first ${num(MAX_DRAWN)} of ${num(chunksOf[e.id].length)} chunks.`}
        </p>
      {/if}
    </div>
  {/each}
  <Announce text={spoken} />

  <p class="note muted" data-testid="regex-note">
    GPT-2 keeps a run of digits whole. Every chunk becomes at least one token,
    so each row’s chunk count is a floor on that tokenizer’s token count.
  </p>
</div>

<style>
  .rgx p {
    line-height: 1.6;
  }
  .field {
    display: block;
    margin: 1rem 0;
  }
  textarea {
    width: 100%;
    font: inherit;
    padding: 0.5rem;
    box-sizing: border-box;
  }
  .row {
    margin: 0.8rem 0;
  }
  .row-head {
    display: flex;
    gap: 0.6rem;
    align-items: baseline;
    margin-bottom: 0.3rem;
  }
  .enc {
    font-family: var(--mono, monospace);
    font-weight: 700;
    font-size: 0.85rem;
  }
  .chunks {
    display: flex;
    flex-wrap: wrap;
    /* No inter-chip gap (site-wide chip convention); the existing
       alternating backgrounds mark the boundaries. */
    column-gap: 0;
    row-gap: 2px;
    min-width: 0;
    max-height: 14rem;
    overflow-y: auto;
    font-family: var(--mono, monospace);
  }
  /* A long unbroken chunk (a URL, base64) wraps inside its chip instead of
     widening the page (design P2-2). */
  .pchunk {
    display: inline-block;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    min-width: 0;
    max-width: 100%;
    padding: 0.1em 0.35em;
    border: 1px solid var(--line);
    border-radius: 3px;
    background: var(--parchment-light);
  }
  .pchunk--alt {
    background: var(--parchment-dark);
  }
  .note {
    font-size: 0.85rem;
    line-height: 1.55;
  }
  .muted {
    color: var(--ink-soft);
  }
</style>
