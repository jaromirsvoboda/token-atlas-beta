<script lang="ts">
  import TokenizedText from './TokenizedText.svelte'
  import {
    GLITCH_TOKENS,
    type GlitchToken,
    type Source,
  } from './data/glitchTokens'
  import { glitchSelection } from './glitchSelection.svelte'

  const selected = $derived<GlitchToken>(
    GLITCH_TOKENS.find((g) => g.gpt2Id === glitchSelection.id) ?? GLITCH_TOKENS[0],
  )
</script>

<div class="museum">
  <p class="plate-head" aria-hidden="true">Specimen catalog</p>
  <p data-testid="glitch-mechanism" class="mechanism">
    Each specimen below is a single token in GPT-2’s vocabulary. A string can
    turn up often enough in the <em>tokenizer’s</em> training text to earn a
    token, yet be rare or absent in the <em>model’s</em> training data, so its
    embedding stays poorly trained. That mismatch between two training sets is the
    best-supported explanation for the refusals, substitutions and
    hallucinations these tokens are known for
    (<a href="https://aclanthology.org/2024.emnlp-main.649/" target="_blank" rel="noreferrer">Land &amp; Bartolo, EMNLP 2024<span class="sr-only"> (opens in a new tab)</span></a>).
  </p>

  <div class="grid" role="group" aria-label="Specimens">
    {#each GLITCH_TOKENS as g, i (g.gpt2Id)}
      <button
        type="button"
        class="specimen"
        class:selected={glitchSelection.id === g.gpt2Id}
        aria-pressed={glitchSelection.id === g.gpt2Id}
        data-testid={`specimen-${g.gpt2Id}`}
        onclick={() => (glitchSelection.id = g.gpt2Id)}
      >
        <span class="specimen-tag" aria-hidden="true">№ {String(i + 1).padStart(2, '0')}</span>
        <!-- A long name that must wrap does so before a capital. -->
        <span class="specimen-name">{#each g.display.split(/(?<=[a-z])(?=[A-Z])/) as part, j (j)}{#if j}<wbr />{/if}{part}{/each}</span>
        <span class="specimen-id">GPT-2 · {g.gpt2Id}</span>
      </button>
    {/each}
  </div>

  <div class="detail" data-testid="specimen-detail">
    <h3>{selected.display} <span class="muted">· GPT-2 ID {selected.gpt2Id}</span></h3>
    <p class="origin"><strong>Where it came from.</strong> {selected.origin}</p>
    <p class="failure"><strong>What it did.</strong> {selected.failure}</p>

    <div class="modern">
      <p class="modern-head">
        In GPT-4’s tokenizer (cl100k) the same string
        {#if selected.survivesCl100k}
          <span class="survivor"
            >is still one token (ID {selected.survivesCl100k}), the only one of the seven.</span
          >
        {:else}
          <span class="shattered">is no longer one token. It splits into ordinary subwords:</span>
        {/if}
      </p>
      <div data-testid="modern-split"><TokenizedText text={selected.string} encoding="cl100k" label={`${selected.display}, GPT-4`} /></div>
    </div>

    {#snippet link(source: Source)}
      <a href={source.url} target="_blank" rel="noreferrer">{source.label}<span class="sr-only"> (opens in a new tab)</span></a>
    {/snippet}
    <p class="src muted" data-testid="specimen-sources">
      {#if selected.originSource}
        What it did: {@render link(selected.source)}. Where it came from: {@render link(selected.originSource)}.
      {:else}
        Documented in {@render link(selected.source)}.
      {/if}
    </p>
  </div>

  <p class="footnote" data-testid="glitch-footnote">
    The card IDs come from GPT-2’s r50k vocabulary, which GPT-3 shared. Of the
    seven strings, only <code>␣davidjl</code> is still one token in GPT-4’s
    cl100k (ID 99944), and none is in o200k. Newer models have glitch tokens of
    their own: Land &amp; Bartolo find undertrained tokens in Llama 3, Mixtral
    and Command R.
  </p>
</div>

<style>
  /* Specimen-catalog feel — "sea monsters at the edge of the map." Plate
   * header + cabinet of dashed-rust drawers, with each "specimen" pinned by
   * its serial number, in the field-naturalist's-handbook spirit. */
  .plate-head {
    font-family: var(--display, serif);
    font-size: 0.72rem;
    letter-spacing: 0.22em;
    text-transform: uppercase;
    color: var(--ink-soft);
    text-align: center;
    margin: 0 0 0.6rem;
  }
  .mechanism {
    line-height: 1.6;
  }
  /* The plate: a double-ruled frame holding the seven type specimens, three
     to a row, the longest string across the foot, so no row is left ragged. */
  .grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 0.45rem;
    margin: 1.2rem 0;
    padding: 0.45rem;
    border: 3px double var(--line);
    border-radius: 2px;
  }
  .specimen {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: space-between;
    gap: 0.25rem;
    min-width: 0;
    text-align: center;
    padding: 0.4rem 0.4rem 0.45rem;
    border: 1px solid var(--line);
    border-radius: 2px;
    background: var(--parchment-light);
    font: inherit;
    color: inherit;
    cursor: pointer;
    transition:
      border-color 90ms ease-out,
      box-shadow 90ms ease-out;
  }
  .specimen:last-child {
    grid-column: 1 / -1;
  }
  .specimen:hover {
    border-color: var(--rust-soft);
  }
  .specimen.selected {
    border-color: var(--rust);
    background: var(--parchment);
    box-shadow:
      inset 0 0 0 1px var(--parchment),
      inset 0 0 0 2px var(--rust);
  }
  /* The serial number, the way a museum catalog labels its specimens. */
  .specimen-tag {
    align-self: stretch;
    border-bottom: 1px solid var(--line);
    padding-bottom: 0.1rem;
    font-family: var(--hand, serif);
    font-style: italic;
    font-size: 0.75rem;
    color: var(--ink-soft);
    letter-spacing: 0.05em;
  }
  .specimen-name {
    font-family: var(--mono, monospace);
    font-size: 0.95rem;
    line-height: 1.3;
    overflow-wrap: anywhere;
    padding: 0.2rem 0;
  }
  /* Wide enough for one line: a name broken in two reads as two tokens. */
  @media (min-width: 640px) {
    .specimen-name {
      font-size: 0.8rem;
    }
  }
  .specimen-id {
    font-family: var(--hand, serif);
    font-size: 0.8rem;
    color: var(--ink-soft);
    font-variant-numeric: tabular-nums lining-nums;
  }
  /* Phones: the plate becomes one sideways-scrolling strip of specimen tags,
     sized so that the next one is cut off at the edge, which shows that the
     strip scrolls. */
  @media (max-width: 639px) {
    .grid {
      display: flex;
      overflow-x: auto;
      scroll-snap-type: x proximity;
      scroll-padding-inline: 0.35rem;
      gap: 0.35rem;
      margin: 1rem 0;
      /* Also room for the focus ring and the selected tag's frame, which the
         scroll box would otherwise clip. */
      padding: 0.35rem;
    }
    .specimen {
      flex: 0 0 8.2rem;
      scroll-snap-align: start;
    }
    .specimen-name {
      font-size: 0.82rem;
    }
  }
  .detail {
    min-width: 0;
    border: 1px solid var(--line);
    border-radius: 2px;
    padding: 0.9rem 1.1rem 1rem;
    background: var(--parchment-light);
    /* Double-rule inset, matching the cartouche treatment. */
    box-shadow:
      inset 0 0 0 1px var(--parchment-light),
      inset 0 0 0 2px var(--line);
  }
  /* rawdownloadcloneembedreportprint is one 32-letter word: let it break
     instead of pushing a phone page sideways (design P1-3). */
  .detail h3 {
    overflow-wrap: anywhere;
    font-family: var(--display, serif);
    font-size: 1.1rem;
    letter-spacing: 0.03em;
    margin: 0 0 0.6rem;
    font-feature-settings: 'lnum' 1;
  }
  .detail p {
    line-height: 1.55;
    margin: 0.5rem 0;
  }
  .modern {
    margin-top: 0.9rem;
    padding-top: 0.6rem;
    border-top: 1px dashed var(--line);
  }
  .modern-head {
    font-size: 0.9rem;
  }
  .survivor {
    color: var(--rust);
    font-weight: 600;
  }
  /* Content the reader needs, so body size and ink (design P3-6). */
  .footnote {
    line-height: 1.6;
    margin-top: 1.2rem;
  }
  .muted {
    color: var(--ink-soft);
  }
  a {
    color: var(--rust);
  }
</style>
