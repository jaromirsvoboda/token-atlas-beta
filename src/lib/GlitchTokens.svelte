<script lang="ts">
  import TokenizedText from './TokenizedText.svelte'
  import {
    GLITCH_TOKENS,
    type GlitchToken,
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
        <img
          class="specimen-monster"
          src={g.monsterSrc}
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
        />
        <span class="specimen-name">{g.display}</span>
        <span class="specimen-id">GPT-2 · {g.gpt2Id}</span>
        <span class="specimen-monster-caption">{g.monsterCaption}</span>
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
      <div data-testid="modern-split"><TokenizedText text={selected.string} encoding="cl100k" label={`${selected.string.trim()}, GPT-4`} /></div>
    </div>

    <p class="src muted">
      Documented in <a href={selected.source} target="_blank" rel="noreferrer">{selected.gpt2Id === 23282 ? 'a Hacker News discussion' : selected.gpt2Id === 30906 ? 'Lao Mein, Glitch Token Catalog' : selected.gpt2Id === 37444 ? 'The petertodd phenomenon, LessWrong' : selected.gpt2Id === 30212 ? 'Watkins & Rumbelow, Glitch token archaeology, LessWrong 2023' : 'Rumbelow & Watkins, LessWrong 2023'}<span class="sr-only"> (opens in a new tab)</span></a>.
    </p>
  </div>

  <p class="footnote">
    These IDs come from GPT-2’s r50k vocabulary, which GPT-3 shared. GPT-4’s
    cl100k splits all of them except <code>␣davidjl</code> (still one cl100k
    token, ID 99944), and o200k splits all seven. The problem outlived these
    seven: Land &amp; Bartolo find undertrained tokens in newer models too,
    among them Llama 3, Mixtral and Command R.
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
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(12rem, 1fr));
    gap: 0.5rem;
    margin: 1.2rem 0;
  }
  .specimen {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
    text-align: left;
    padding: 0.55rem 0.7rem 0.6rem;
    border: 1px dashed var(--line);
    border-radius: 2px;
    background: var(--parchment-light);
    font: inherit;
    color: inherit;
    cursor: pointer;
    transition:
      border-color 90ms ease-out,
      box-shadow 90ms ease-out;
  }
  /* The paired Carta Marina sea-creature, framed inside the specimen drawer
   * like a museum-catalog plate. Mix-blend-mode multiply tones the scan's
   * white paper into the parchment field. In dark mode the colour vignettes
   * keep their colours, only dimmed: inverting them made photographic
   * negatives (design P1-2). */
  .specimen-monster {
    display: block;
    width: 100%;
    height: 60px;
    object-fit: contain;
    margin: 0.15rem 0 0.4rem;
    mix-blend-mode: multiply;
    /* Override inheriting the dashed border from .specimen — image has no
     * meaningful crop to frame. */
  }
  @media (prefers-color-scheme: dark) {
    .specimen-monster {
      filter: var(--photo-filter, brightness(0.82) sepia(0.15));
      mix-blend-mode: normal;
    }
  }
  .specimen-monster-caption {
    font-family: var(--hand, serif);
    font-style: italic;
    font-size: 0.7rem;
    color: var(--ink-soft);
    margin-top: 0.1rem;
  }
  .specimen:hover {
    border-color: var(--rust-soft);
  }
  .specimen.selected {
    border-style: solid;
    border-color: var(--rust);
    background: var(--parchment);
    box-shadow:
      inset 0 0 0 1px var(--parchment-light),
      inset 0 0 0 2px var(--rust);
  }
  /* The serial-number tag pinned in the top-right of each drawer, the way
   * a museum catalog labels its specimens. */
  .specimen-tag {
    position: absolute;
    top: 0.25rem;
    right: 0.4rem;
    font-family: var(--hand, serif);
    font-style: italic;
    font-size: 0.7rem;
    color: var(--ink-soft);
    letter-spacing: 0.05em;
  }
  .specimen-name {
    font-family: var(--mono, monospace);
    font-size: 0.82rem;
    word-break: break-all;
    margin-right: 2.4rem; /* clear the serial tag */
  }
  .specimen-id {
    font-size: 0.72rem;
    color: var(--ink-soft);
    font-variant-numeric: tabular-nums lining-nums;
  }

  /* Mobile: the cabinet becomes a compact, horizontally scrollable strip of
   * specimen tags instead of seven full-width cards stacked down the page.
   * The image and caption move out of the button (the selected specimen's
   * creature still appears in the detail panel below), so each tag is a small
   * square the thumb can swipe through. A right-edge fade hints that more
   * specimens scroll off-screen. */
  @media (max-width: 639px) {
    .grid {
      display: flex;
      overflow-x: auto;
      scroll-snap-type: x proximity;
      gap: 0.4rem;
      margin: 1rem 0;
      padding-bottom: 0.3rem;
      /* Fade the right edge to suggest there is more to scroll. */
      mask-image: linear-gradient(to right, #000 0, #000 calc(100% - 2rem), transparent 100%);
      -webkit-mask-image: linear-gradient(to right, #000 0, #000 calc(100% - 2rem), transparent 100%);
    }
    .specimen {
      flex: 0 0 auto;
      scroll-snap-align: start;
      width: 6.4rem;
      padding: 0.45rem 0.55rem 0.5rem;
    }
    .specimen-monster,
    .specimen-monster-caption {
      display: none;
    }
    .specimen-tag {
      position: static;
      font-size: 0.66rem;
    }
    .specimen-name {
      margin-right: 0;
      font-size: 0.76rem;
      /* One line, ellipsized: the full name is in the detail panel. */
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      word-break: normal;
    }
    .specimen-id {
      font-size: 0.66rem;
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
