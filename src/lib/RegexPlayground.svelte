<script lang="ts">
  import { pretokenize, type RegexEncoding } from './pretokenize'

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
</script>

<div class="rgx">
  <p>
    Every GPT tokenizer since GPT-2 starts with such a regex. Edit the text to
    see where GPT-2, GPT-4 and GPT-4o put their chunk boundaries.
  </p>

  <label class="field">
    <span class="sr-only">Text</span>
    <textarea data-testid="regex-input" rows="2" bind:value={text}></textarea>
  </label>

  {#each ENCODINGS as e (e.id)}
    <div class="row">
      <div class="row-head">
        <span class="enc">{e.label}</span>
        <span class="muted">{chunksOf[e.id].length} chunk{chunksOf[e.id].length === 1 ? '' : 's'}</span>
      </div>
      <div class="chunks" data-testid={`chunks-${e.id}`}>
        {#each chunksOf[e.id] as c, i (i)}
          <span class="pchunk" class:pchunk--alt={i % 2 === 1} data-chunk={c}>{vis(c)}</span>
        {/each}
      </div>
    </div>
  {/each}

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
