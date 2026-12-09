<!-- Styles ship inside this lazy chunk's JS (pass 11 Codex review P3-8).
     As a separate CSS file, a failed preload is marked "seen" by Vite's
     preload helper, so reopening the disclosure loaded the JS without its
     stylesheet. With one file there is one way to fail and the retry is
     whole. -->
<svelte:options css="injected" />

<script lang="ts">
  import { encode, DEMO_WORDS, type Algo } from './miniTokenizers'

  // "Four algorithms, one word." Three subword tokenizers trained on the SAME
  // corpus with the SAME 1,000-token budget (Alice in Wonderland) — so only the
  // algorithm varies — plus the byte/character floor for contrast.
  let word = $state('tokenization')

  const ALGOS: { id: Algo; label: string; how: string }[] = [
    { id: 'bpe', label: 'BPE', how: 'applies its learned merges, in order' },
    { id: 'wordpiece', label: 'WordPiece', how: 'matches the longest piece it knows, left to right' },
    { id: 'unigram', label: 'Unigram', how: 'picks the most probable split' },
  ]

  // Boundary markers: how each family writes a space or a continuation in its
  // vocabulary files (this page itself draws a leading space as ␣).
  const MARKERS = [
    { mark: '␣', who: 'This page', means: 'a leading space, drawn visibly' },
    { mark: 'Ġ', who: 'GPT-2 / GPT-style byte-level BPE', means: 'a leading space (“Ġthe” = “ the”)' },
    { mark: '▁', who: 'SentencePiece (T5, Llama 1/2)', means: 'a word boundary / space' },
    { mark: '##', who: 'WordPiece (BERT)', means: 'a continuation, glued to the previous piece' },
  ]

  const pieces = $derived(
    Object.fromEntries(ALGOS.map((a) => [a.id, encode(word, a.id)])),
  )
</script>

<div class="four">
  <p>
    BPE is one of three common recipes. Train all three on the same text
    (<em>Alice in Wonderland</em>) to the same vocabulary of 1,000 pieces, and
    they still split many words differently. Pick a word below: all three agree
    on <em>lowering</em>, and no two agree on <em>unbelievable</em>.
  </p>

  <div class="words">
    {#each DEMO_WORDS as w (w)}
      <button
        type="button"
        class:active={word === w}
        aria-pressed={word === w}
        data-testid={`word-${w}`}
        onclick={() => (word = w)}>{w}</button
      >
    {/each}
  </div>

  <div class="cols">
    {#each ALGOS as a (a.id)}
      <div class="col">
        <div class="col-head">
          <span class="algo">{a.label}</span>
          <span class="how muted">{a.how}</span>
          <span class="ct muted">{pieces[a.id].length} token{pieces[a.id].length === 1 ? '' : 's'}</span>
        </div>
        <div class="pieces" data-testid={`algo-${a.id}`}>
          {#each pieces[a.id] as p, i (i)}
            <span class="piece" class:piece--alt={i % 2 === 1}>{p}</span>
          {/each}
        </div>
      </div>
    {/each}
  </div>

  <h3>Where did the spaces go?</h3>
  <p>
    GPT-style BPE and SentencePiece fold the space into the next word’s first
    token and draw it with a marker of their own. WordPiece drops it and marks
    the pieces that continue a word instead. The table lists the markers,
    starting with the one this page draws.
  </p>
  <!-- svelte-ignore a11y_no_noninteractive_tabindex --><!-- The region must receive focus when its table overflows. -->
  <div class="table-scroll" tabindex="0" role="region" aria-label="Word-boundary markers"><table class="ring" data-testid="decoder-ring">
    <caption class="sr-only">How each tokenizer family marks a word boundary</caption>
    <thead>
      <tr><th scope="col">Marker</th><th scope="col">Used by</th><th scope="col">Means</th></tr>
    </thead>
    <tbody>
      {#each MARKERS as m (m.mark)}
        <tr><th scope="row" class="mark">{m.mark}</th><td>{m.who}</td><td>{m.means}</td></tr>
      {/each}
    </tbody>
  </table></div>
</div>

<style>
  /* At 320 px the ring scrolls in its own box, never the page. */
  .table-scroll {
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
  }
  .ring {
    border-collapse: collapse;
    width: 100%;
    font-size: 0.92rem;
  }
  .ring th,
  .ring td {
    text-align: left;
    padding: 0.35rem 0.5rem;
    border-bottom: 1px solid var(--line);
  }
  .ring .mark {
    font-family: var(--mono, monospace);
    font-weight: 700;
    font-size: 1.1rem;
  }
  .four p {
    line-height: 1.6;
  }
  .words {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
    margin: 1rem 0;
  }
  .words button {
    font: inherit;
    font-size: 0.85rem;
    padding: 0.15rem 0.55rem;
    border: 1px solid var(--line);
    border-radius: 4px;
    background: transparent;
    color: inherit;
    cursor: pointer;
  }
  .words button.active {
    background: var(--ink);
    color: var(--parchment-light);
    border-color: var(--ink);
  }
  .cols {
    display: grid;
    gap: 0.8rem;
  }
  @media (min-width: 640px) {
    .cols {
      grid-template-columns: repeat(3, 1fr);
    }
  }
  .col {
    border: 1px solid var(--line);
    border-radius: 5px;
    padding: 0.6rem 0.7rem;
  }
  .col-head {
    display: flex;
    flex-direction: column;
    gap: 0.1rem;
    margin-bottom: 0.5rem;
  }
  .algo {
    font-family: var(--display, serif);
    font-weight: 700;
  }
  .how {
    font-size: 0.78rem;
  }
  .ct {
    font-size: 0.78rem;
  }
  .pieces {
    display: flex;
    flex-wrap: wrap;
    /* No inter-chip gap (site-wide chip convention); alternating
       backgrounds mark the boundaries. */
    column-gap: 0;
    row-gap: 3px;
    font-family: var(--mono, monospace);
  }
  .piece {
    display: inline-block;
    padding: 0.1em 0.4em;
    border: 1px solid var(--line);
    border-radius: 3px;
    background: var(--parchment-light);
    font-size: 0.85rem;
  }
  .piece--alt {
    background: var(--parchment-dark);
  }
  .muted {
    color: var(--ink-soft);
  }
</style>
