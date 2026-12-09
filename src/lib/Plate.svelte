<script lang="ts">
  // Reusable figure component for shipped imagery. Three modes:
  //   - "hero":     section opener with caption + credit, up to column width
  //   - "inline":   in-text figure (default); honours intrinsic width
  //   - "ornament": small decorative element, no caption or credit shown
  // All modes lazy-load and decode async so they don't block the LCP.
  //
  // A plate is never drawn wider than its own pixels (`width`), or than
  // `maxWidth` when a smaller size suits the page better. `lineArt` marks
  // black-and-white line work (the woodcut): only that is inverted in dark
  // mode. Photographs and colour plates keep their colours and are dimmed.
  //
  // Verbatim license + provenance for every src live in data/credits.ts and
  // are surfaced at the page foot by Credits.svelte. The `credit` prop here
  // is the short courtesy line shown beneath the image — keep it brief.

  interface Props {
    src: string
    alt: string
    caption?: string
    credit?: string
    mode?: 'hero' | 'inline' | 'ornament'
    width?: number
    height?: number
    maxWidth?: number
    lineArt?: boolean
  }

  let {
    src,
    alt,
    caption,
    credit,
    mode = 'inline',
    width,
    height,
    maxWidth,
    lineArt = false,
  }: Props = $props()

  const cap = $derived(maxWidth ?? width)
  // Roughly two lines of caption at desktop width; longer ones read better
  // left-aligned than as a centred block.
  const longCaption = $derived((caption?.length ?? 0) > 200)
</script>

<figure
  class="plate plate--{mode}"
  class:plate--lineart={lineArt}
  style:--plate-max={cap ? `${cap}px` : undefined}
  data-testid="plate"
>
  <img
    {src}
    {alt}
    {width}
    {height}
    loading="lazy"
    decoding="async"
  />
  {#if mode !== 'ornament' && (caption || credit)}
    <figcaption class:long={longCaption}>
      {#if caption}<span class="caption">{caption}</span>{/if}
      {#if credit}<span class="credit">{credit}</span>{/if}
    </figcaption>
  {/if}
</figure>

<style>
  .plate {
    margin: 1.5rem 0;
    text-align: center;
  }
  .plate img {
    max-width: 100%;
    height: auto;
    /* Tone the image to match the parchment field. Multiply blends the
     * white paper of the scan into the page's parchment tone so the image
     * sits ON the page rather than being a bright white tile. */
    mix-blend-mode: multiply;
  }
  @media (prefers-color-scheme: dark) {
    /* Photographs and colour plates: keep their colours, just take the glare
     * off so they do not shine like a lamp on the dark leather. */
    .plate img {
      filter: var(--photo-filter); /* app.css: a mild dim */
      mix-blend-mode: normal;
    }
    /* Line art only: inverted, the woodcut reads as pale ink on the dark
     * page. The filter also inverts the frame's mat, so the mat starts out
     * light here and ends up dark. */
    .plate--lineart img {
      filter: invert(0.92) sepia(0.3) hue-rotate(-10deg);
      mix-blend-mode: screen;
    }
    .plate--lineart.plate--hero img {
      background: #f3ead9;
    }
  }

  .plate--hero img {
    width: 100%;
    /* Never wider than the image's pixels (--plate-max) plus the frame. */
    max-width: min(100%, calc(var(--plate-max, 100vw) + 0.8rem + 2px));
    /* Hairline frame referencing the cartouche treatment, but without the
     * inset double-rule (that competes with the image content). */
    border: 1px solid var(--line);
    padding: 0.4rem;
    background: var(--parchment-light);
  }

  .plate--ornament {
    margin: 1rem 0;
  }
  .plate--ornament img {
    max-width: 240px;
  }

  figcaption {
    display: block;
    margin-top: 0.55rem;
    font-size: 0.85rem;
    line-height: 1.45;
    color: var(--ink-soft);
  }
  figcaption.long {
    text-align: left;
  }
  /* At phone width nearly every caption runs past two lines. */
  @media (max-width: 640px) {
    figcaption {
      text-align: left;
    }
  }
  .caption {
    font-family: var(--hand, serif);
    font-style: italic;
  }
  .credit {
    font-size: 0.75rem;
    letter-spacing: 0.04em;
    display: block;
    margin-top: 0.2rem;
    /* Full --ink-soft, no opacity: 4.9:1 on the light field, 6.2:1 on dark. */
    color: var(--ink-soft);
  }
</style>
