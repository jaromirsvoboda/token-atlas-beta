<script lang="ts">
  // "How this map was drawn": one token's real embedding (768 numbers), the
  // 50 numbers PCA keeps, and the two map coordinates UMAP gives it. Data from
  // precompute/build_cloud_figures.py (public/cloud/figures.json).
  import type { FigureToken } from './cloudFigures'

  let { token, keptVariance }: { token: FigureToken; keptVariance: number } = $props()

  const label = $derived(token.token.replaceAll(' ', '␣'))

  // Cell colour: rust for positive, ink for negative, opacity by size
  // relative to the vector's own 95th-percentile magnitude.
  function cells(values: number[], cols: number, size: number) {
    const mags = values.map(Math.abs).sort((a, b) => a - b)
    const scale = mags[Math.floor(mags.length * 0.95)] || 1
    return values.map((v, i) => ({
      x: (i % cols) * size,
      y: Math.floor(i / cols) * size,
      positive: v >= 0,
      opacity: Math.min(1, Math.abs(v) / scale) * 0.9 + 0.05,
    }))
  }
  const C768 = 32 // 32 × 24 grid
  const C50 = 10 // 10 × 5 grid
  const S768 = 5
  const S50 = 11
  const big = $derived(cells(token.embedding, C768, S768))
  const small = $derived(cells(token.pca50, C50, S50))
  const fmt = (v: number) => v.toFixed(2).replace('-', '−')
</script>

<details class="how">
<summary>How the map was drawn</summary>
<figure class="projection" data-testid="cloud-projection">
  <div
    class="steps"
    role="img"
    aria-label={`How ${label} became a dot on the map: its 768 embedding numbers, reduced by PCA to 50 numbers, then placed by UMAP at x ${fmt(token.xy[0])}, y ${fmt(token.xy[1])}.`}
  >
    <div class="step">
      <svg viewBox={`0 0 ${C768 * S768} ${(768 / C768) * S768}`} width={C768 * S768} height={(768 / C768) * S768} aria-hidden="true">
        {#each big as c, i (i)}
          <rect x={c.x} y={c.y} width={S768 - 1} height={S768 - 1} class:pos={c.positive} class:neg={!c.positive} opacity={c.opacity} />
        {/each}
      </svg>
      <p class="what"><strong>768 numbers</strong><br />{label}’s embedding in GPT-2 small</p>
    </div>
    <div class="arrow" aria-hidden="true">
      <span>PCA</span><b>→</b>
    </div>
    <div class="step">
      <svg viewBox={`0 0 ${C50 * S50} ${(50 / C50) * S50}`} width={C50 * S50} height={(50 / C50) * S50} aria-hidden="true">
        {#each small as c, i (i)}
          <rect x={c.x} y={c.y} width={S50 - 2} height={S50 - 2} class:pos={c.positive} class:neg={!c.positive} opacity={c.opacity} />
        {/each}
      </svg>
      <p class="what"><strong>50 numbers</strong><br />its position along the 50 directions in which the tokens differ most</p>
    </div>
    <div class="arrow" aria-hidden="true">
      <span>UMAP</span><b>→</b>
    </div>
    <div class="step">
      <p class="xy" aria-hidden="true">x {fmt(token.xy[0])}<br />y {fmt(token.xy[1])}</p>
      <p class="what"><strong>2 numbers</strong><br />its dot on the map</p>
    </div>
  </div>
  <figcaption>
    Every token is a list of 768 numbers
    (squares: rust above zero, ink below, darker for larger values). No one can
    picture 768 dimensions, so the map squeezes them twice. PCA keeps the 50
    directions in which the 50,257 tokens differ most, about
    {Math.round(keptVariance * 100)}% of their variation. UMAP then lays the
    points out on a page so that tokens close in those 50 dimensions stay
    close. Like a flat chart of the round Earth, the map keeps neighborhoods
    but bends distances, so the neighbor lines and the centroid figures below
    are measured on the full 768 numbers, not on the drawing.
  </figcaption>
</figure>
</details>

<style>
  .how {
    margin: 1rem 0;
  }
  .how summary {
    cursor: pointer;
    color: var(--rust);
  }
  .projection {
    margin: 0.6rem 0 0;
    padding: 1rem;
    border: 1px solid var(--line);
    border-radius: 4px;
    background: var(--parchment-light);
  }
  .steps {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 0.6rem 0.6rem;
  }
  .step {
    display: flex;
    flex-direction: column;
    align-items: center;
    max-width: 11rem;
    text-align: center;
  }
  .step svg {
    max-width: 100%;
    height: auto;
  }
  rect.pos {
    fill: var(--rust);
  }
  rect.neg {
    fill: var(--ink);
  }
  .what {
    margin: 0.4rem 0 0;
    font-size: 0.85rem;
    line-height: 1.35;
    color: var(--ink-soft);
  }
  .what strong {
    color: var(--ink);
  }
  .arrow {
    display: flex;
    flex-direction: column;
    align-items: center;
    font-size: 1.4rem;
    color: var(--ink-soft);
  }
  .arrow b {
    font-weight: 400;
  }
  .arrow span {
    font-family: var(--display);
    font-size: 0.7rem;
    letter-spacing: 0.08em;
  }
  .xy {
    margin: 0;
    font-family: var(--mono);
    font-size: 0.95rem;
    line-height: 1.5;
    padding: 0.4rem 0.7rem;
    border: 1px solid var(--line);
    border-radius: 50%;
  }
  /* Phones: one step under another, the arrows pointing down. */
  @media (max-width: 520px) {
    .steps {
      flex-direction: column;
    }
    .arrow {
      flex-direction: row;
      gap: 0.4rem;
    }
    .arrow b {
      display: inline-block;
      transform: rotate(90deg);
    }
  }
  figcaption {
    margin-top: 0.9rem;
    font-size: 0.9rem;
    line-height: 1.55;
  }
</style>
