<script lang="ts">
  import SectionRef from './SectionRef.svelte'
  import { whenSectionNear } from './inView'
  import { loadEncoding } from './tokenize'
  import { glitchSelection } from './glitchSelection.svelte'
  import { GLITCH_TOKENS } from './data/glitchTokens'
  import EmbeddingProjection from './EmbeddingProjection.svelte'
  import CentroidChart from './CentroidChart.svelte'
  import type { CloudFigures } from './cloudFigures'
  // §6 companion: the precomputed GPT-2 token-embedding cloud (50,257 points,
  // PCA 768D to 50D, then UMAP to 2D, baked offline).
  // The browser only plays back coordinates on Canvas2D; there is no live
  // model and no live UMAP here.

  interface GlitchOverlay {
    id: number
    token: string
    l2norm: number
    dist_to_centroid: number
    centroid_percentile: number
    neighbors_768d: number[]
  }
  interface CloudMeta {
    vocab_size: number
    bounds: { xmin: number; xmax: number; ymin: number; ymax: number }
    glitch_tokens: GlitchOverlay[]
  }

  let canvas = $state<HTMLCanvasElement | null>(null)
  let meta = $state<CloudMeta | null>(null)
  let xy = $state<Float32Array | null>(null)
  // The two explanatory figures; optional, so a failed fetch hides only them.
  let figures = $state<CloudFigures | null>(null)
  let failed = $state(false)
  let attempt = $state(0) // bumped by "Try again" to re-run the load
  let visible = $state(false)
  let pixelRatio = $state(1)
  let paletteVersion = $state(0)
  $effect(() => whenSectionNear('anomalous', () => (visible = true)))
  $effect(() => {
    const updateRatio = () => {
      const next = window.devicePixelRatio || 1
      if (next !== pixelRatio) {
        pixelRatio = next
        base = null
      }
    }
    updateRatio()
    window.addEventListener('resize', updateRatio)
    const colorScheme = window.matchMedia?.('(prefers-color-scheme: dark)')
    const recolor = () => { base = null; paletteVersion += 1 }
    colorScheme?.addEventListener('change', recolor)
    return () => {
      window.removeEventListener('resize', updateRatio)
      colorScheme?.removeEventListener('change', recolor)
    }
  })
  const selected = $derived(meta?.glitch_tokens.find((g) => g.id === glitchSelection.id) ?? null)
  const selectedFigure = $derived(figures?.tokens.find((t) => t.id === glitchSelection.id) ?? null)
  const specimenFigures = $derived(figures?.tokens.filter((t) => GLITCH_TOKENS.some((g) => g.gpt2Id === t.id)) ?? [])
  let neighborLabels = $state<{ id: number; label: string }[]>([])

  const W = 680
  const H = 520
  const PAD = 14

  async function load(signal: AbortSignal) {
    try {
      const prefix = import.meta.env.BASE_URL
      const [metaRes, xyRes] = await Promise.all([
        fetch(`${prefix}cloud/cloud.meta.json`, { signal }),
        fetch(`${prefix}cloud/cloud.f32.bin`, { signal }),
      ])
      if (!metaRes.ok || !xyRes.ok) throw new Error('cloud artifacts missing')
      // Assign via locals: reading the freshly-written `meta` $state proxy
      // back inside this effect-spawned async fn kills the component's
      // reactivity (empirically — clicks stop propagating afterwards).
      const m = (await metaRes.json()) as CloudMeta
      const buf = await xyRes.arrayBuffer()
      if (signal.aborted) return
      meta = m
      xy = new Float32Array(buf)
      fetch(`${prefix}cloud/figures.json`, { signal })
        .then((r) => (r.ok ? r.json() : null))
        .then((f) => { if (f && !signal.aborted) figures = f as CloudFigures })
        .catch(() => {})
    } catch {
      if (!signal.aborted) failed = true
    }
  }
  $effect(() => {
    if (!visible) return
    void attempt
    const controller = new AbortController()
    load(controller.signal)
    return () => controller.abort()
  })

  // Decode ids only once the cloud is loaded and a specimen is selected.
  $effect(() => {
    const ids = selected?.neighbors_768d ?? []
    let cancelled = false
    neighborLabels = []
    if (ids.length) {
      loadEncoding('gpt2')
        .then(() => import('gpt-tokenizer/encoding/r50k_base'))
        .then(({ default: encoder }) => {
          if (!cancelled) neighborLabels = ids.map((id) => {
            // A lone byte of a multi-byte character decodes to U+FFFD; say so plainly.
            const text = encoder.decode([id])
            return { id, label: text.includes('\uFFFD') ? '◌ byte fragment' : visibleWhitespace(text) }
          })
        })
        .catch(() => { /* The reading stays usable if labels fail. */ })
    }
    return () => { cancelled = true }
  })

  function toPx(i: number): [number, number] {
    const b = meta!.bounds
    const x = PAD + ((xy![2 * i] - b.xmin) / (b.xmax - b.xmin)) * (W - 2 * PAD)
    const y = PAD + ((xy![2 * i + 1] - b.ymin) / (b.ymax - b.ymin)) * (H - 2 * PAD)
    return [x, y]
  }

  /** The glitch specimen whose ring is under the pointer, or null. */
  function ringAt(event: MouseEvent): number | null {
    if (!canvas || !meta || !xy) return null
    const rect = canvas.getBoundingClientRect()
    if (!rect.width || !rect.height) return null
    const x = ((event.clientX - rect.left) / rect.width) * W
    const y = ((event.clientY - rect.top) / rect.height) * H
    let nearest: number | null = null
    let best = 10 * 10
    for (const g of meta.glitch_tokens) {
      const [gx, gy] = toPx(g.id)
      const distance = (gx - x) ** 2 + (gy - y) ** 2
      if (distance <= best) {
        best = distance
        nearest = g.id
      }
    }
    return nearest
  }
  function selectFromCanvas(event: MouseEvent) {
    const nearest = ringAt(event)
    if (nearest !== null) glitchSelection.id = nearest
  }
  // A pointer cursor over a ring says it can be clicked (final QA P3-11).
  let overRing = $state(false)

  // getContext can THROW (jsdom does; some headless browsers too), and an
  // exception inside an $effect during Svelte's flush kills the component's
  // reactivity from then on. Never let it escape.
  function ctx2d(c: HTMLCanvasElement): CanvasRenderingContext2D | null {
    try {
      return c.getContext('2d')
    } catch {
      return null
    }
  }

  // Base layer (all 50K points) cached offscreen; selection redraws are cheap.
  let base: HTMLCanvasElement | null = null
  function drawBase(): HTMLCanvasElement | null {
    if (!meta || !xy) return null
    const off = document.createElement('canvas')
    off.width = Math.round(W * pixelRatio)
    off.height = Math.round(H * pixelRatio)
    const ctx = ctx2d(off)
    if (!ctx) return null
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)
    const ink = getComputedStyle(document.documentElement).getPropertyValue('--ink-soft') || '#6b6354'
    ctx.fillStyle = ink
    ctx.globalAlpha = 0.3
    const n = Math.floor(xy.length / 2)
    for (let i = 0; i < n; i++) {
      const [x, y] = toPx(i)
      ctx.fillRect(x, y, 1, 1)
    }
    return off
  }

  $effect(() => {
    // Re-runs when data, selection, scale or palette changes.
    if (!canvas || !meta || !xy) return
    void paletteVersion
    const sel = selected
    const ctx = ctx2d(canvas)
    if (!ctx) return
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)
    if (!base) base = drawBase()
    ctx.clearRect(0, 0, W, H)
    if (base) ctx.drawImage(base, 0, 0, W, H)

    const rust = getComputedStyle(document.documentElement).getPropertyValue('--rust') || '#9e391a'

    // Neighbor links + dots for the selected specimen.
    if (sel) {
      const [sx, sy] = toPx(sel.id)
      ctx.globalAlpha = 0.5
      ctx.strokeStyle = rust
      ctx.lineWidth = 0.6
      for (const nid of sel.neighbors_768d) {
        const [nx, ny] = toPx(nid)
        ctx.beginPath()
        ctx.moveTo(sx, sy)
        ctx.lineTo(nx, ny)
        ctx.stroke()
        ctx.fillStyle = rust
        ctx.fillRect(nx - 1.5, ny - 1.5, 3, 3)
      }
      ctx.globalAlpha = 1
    }

    // All glitch tokens get a ring; the selected one a filled marker.
    for (const g of meta.glitch_tokens) {
      const [x, y] = toPx(g.id)
      ctx.beginPath()
      ctx.arc(x, y, g.id === sel?.id ? 7 : 6, 0, Math.PI * 2)
      ctx.strokeStyle = rust
      ctx.lineWidth = g.id === sel?.id ? 2 : 1.5
      ctx.stroke()
      if (g.id === sel?.id) {
        ctx.beginPath()
        ctx.arc(x, y, 2.5, 0, Math.PI * 2)
        ctx.fillStyle = rust
        ctx.fill()
      }
    }

    // Name the selected specimen on the drawing, with a parchment halo so it
    // stays legible over the dots. Text drawing is optional: a context
    // without it (jsdom, odd headless builds) must not throw inside this
    // effect (see ctx2d).
    if (sel && typeof ctx.measureText === 'function') {
      const [x, y] = toPx(sel.id)
      const css = getComputedStyle(document.documentElement)
      const ink = css.getPropertyValue('--ink') || '#2d2a24'
      const halo = css.getPropertyValue('--parchment-light') || '#f3ead9'
      const label = visibleWhitespace(sel.token)
      ctx.font = `600 13px ${css.getPropertyValue('--mono') || 'monospace'}`
      const width = ctx.measureText(label).width
      const lx = x + 10 + width > W - PAD ? x - 10 - width : x + 10
      ctx.lineJoin = 'round'
      ctx.lineWidth = 4
      ctx.strokeStyle = halo
      ctx.strokeText(label, lx, y - 9)
      ctx.fillStyle = ink
      ctx.fillText(label, lx, y - 9)
    }
  })

  // Rank by distance to the centroid, 1 = closest. centroid_percentile is the
  // share of tokens strictly closer (C-100), so rank = that count + 1.
  const rank = (g: GlitchOverlay, n: number) => Math.round(g.centroid_percentile * n) + 1
  // A plain-words reading of the percentile, so the number has a scale.
  const band = (p: number) =>
    p === 0
      ? 'is the closest of all tokens to the centroid'
      : p < 0.01
        ? 'sits almost at the centroid'
        : p < 0.25
          ? 'is closer to the centroid than most tokens'
          : p < 0.75
            ? 'sits mid-cloud'
            : p < 0.99
              ? 'is farther from the centroid than most tokens'
              : 'is farther from the centroid than almost every token'
  const visibleWhitespace = (s: string) => s.replaceAll(' ', '␣').replaceAll('\n', '⏎').replaceAll('\t', '⇥').replaceAll('\r', '␍').replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g, (c) => `\\x${c.charCodeAt(0).toString(16).padStart(2, '0')}`)
</script>

<div class="cloud">
  {#if failed}
    <p class="muted" data-testid="cloud-missing">
      The embedding map could not be loaded.
      <button type="button" class="retry" onclick={() => { failed = false; attempt += 1 }}>Try again</button>
    </p>
  {:else}
    <p>
      The map below places all 50,257 GPT-2 tokens by how the model uses them,
      so tokens that play similar roles sit close together. Pick a specimen
      with the buttons below, a card above or a ring on the map to see its ten
      nearest neighbors. ␣SolidGoldMagikarp’s include two other
      r/counting usernames, ␣RandomRedditorWithNo and ␣davidjl.
    </p>
    <div class="picker" role="group" aria-label="Specimen on the map">
      {#each GLITCH_TOKENS as g (g.gpt2Id)}
        <button
          type="button"
          data-testid={`cloud-pick-${g.gpt2Id}`}
          class:active={glitchSelection.id === g.gpt2Id}
          aria-pressed={glitchSelection.id === g.gpt2Id}
          onclick={() => (glitchSelection.id = g.gpt2Id)}>{g.display}</button
        >
      {/each}
    </div>

    <div class="plot">
      <div
        role="img"
        aria-label="Map of all 50,257 GPT-2 small token embeddings, with the glitch specimens circled. In the original 768 dimensions, externalToEVA and RandomRedditor are among the tokens closest to the centroid and rawdownloadcloneembedreportprint among the farthest; the map does not show those distances. Details follow below."
      >
        <!-- svelte-ignore a11y_click_events_have_key_events -->
        <canvas bind:this={canvas} width={Math.round(W * pixelRatio)} height={Math.round(H * pixelRatio)} onclick={selectFromCanvas} onmousemove={(e) => (overRing = ringAt(e) !== null)} onmouseleave={() => (overRing = false)} class:over-ring={overRing} data-testid="cloud-canvas"></canvas>
      </div>
      <!-- The map legend: what a dot, a ring and a line stand for. -->
      <div class="legend cartouche" data-testid="cloud-legend" aria-hidden="true">
        <ul>
          <li><span class="key key--dot"></span>one GPT-2 token</li>
          <li><span class="key key--ring"></span>a glitch specimen</li>
          <li><span class="key key--line"></span>to its nearest neighbors in 768 dimensions</li>
        </ul>
      </div>
    </div>
    {#if selected && meta}
      <p class="reading cartouche" data-testid="cloud-reading" aria-live="polite">
        <strong>{selected.token.trim()}</strong>
        {#if rank(selected, meta.vocab_size) === 1}
          is the closest of all {meta.vocab_size.toLocaleString()} tokens to the
          centroid, measured in the full 768 dimensions.
        {:else}
          {band(selected.centroid_percentile)}, measured in the full 768
          dimensions.
        {/if}
      </p>
      <div class="neighbors" role="group" data-testid="cloud-neighbors" aria-label="Ten nearest neighbors in the original 768-dimensional space">
        <strong>Nearest neighbors:</strong>
        {#each neighborLabels as neighbor (neighbor.id)}
          <span class="neighbor">{neighbor.label}</span>
        {/each}
      </div>
    {/if}
    {#if selectedFigure && figures}
      <EmbeddingProjection token={selectedFigure} keptVariance={figures.pca_explained_variance} />
    {/if}
  {/if}
  <h4 class="centroid-head">Do glitch tokens gather at the center?</h4>
  <p data-testid="cloud-result">
    <a href="https://www.lesswrong.com/posts/Ya9LzwEbfaAMY8ABo/solidgoldmagikarp-ii-technical-details-and-more-recent" target="_blank" rel="noreferrer">Rumbelow &amp; Watkins<span class="sr-only"> (opens in a new tab)</span></a>
    found many of them crowding the <em>centroid</em>, the average of all the
    embeddings, in GPT-2 small and GPT-J; in GPT-2 XL the pattern was
    reversed. On GPT-2 small, only two of our seven sit there, so a search
    near the centroid would miss the other five.
  </p>
  {#if figures}
    <CentroidChart hist={figures.centroid_hist} specimens={specimenFigures} selectedId={glitchSelection.id} vocabSize={figures.vocab_size} />
  {/if}
  <p data-testid="glitch-bridge">
    A tokenizer’s vocabulary is fixed before the model trains (<SectionRef n={2} />), and it
    keeps whatever the tokenizer’s training text repeated: Reddit usernames, a
    Pastebin button bar, the field names of a space game. The same rule decides
    how many tokens your own text costs. Text the tokenizer saw often gets
    whole tokens; text it saw rarely is cut into smaller pieces, and <SectionRef n={7} />
    measures what that does to languages other than English.
  </p>
</div>

<style>
  canvas {
    width: 100%;
    height: auto;
    border: 1px solid var(--line);
    border-radius: 5px;
    background: var(--parchment-light, transparent);
  }
  canvas.over-ring {
    cursor: pointer;
  }
  .neighbors {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    align-items: baseline;
    margin: 0.8rem 0;
  }
  .neighbor {
    font-family: var(--mono, monospace);
    font-size: 0.82rem;
    padding: 0.15rem 0.55rem;
    border: 1px solid var(--line);
    border-radius: 4px;
    background: var(--parchment-light);
    overflow-wrap: anywhere;
  }
  .picker {
    display: flex;
    flex-wrap: wrap;
    gap: 0.3rem;
    margin: 0.5rem 0 0.8rem;
  }
  .picker button {
    font: inherit;
    font-size: 0.9rem;
    padding: 0.1rem 0.55rem;
    border: 1px solid var(--line);
    border-radius: 4px;
    background: transparent;
    color: inherit;
    cursor: pointer;
    overflow-wrap: anywhere;
  }
  .picker button.active {
    background: var(--ink);
    color: var(--parchment-light);
    border-color: var(--ink);
  }
  .centroid-head {
    margin: 2rem 0 0.4rem;
  }
  .reading {
    font-size: 0.92rem;
    line-height: 1.55;
  }
  .plot {
    position: relative;
  }
  /* The legend sits in the empty top-right corner of the drawing on wide
     screens and under it on phones, where it would cover the dots. */
  .legend {
    position: absolute;
    top: 0.6rem;
    right: 0.6rem;
    padding: 0.45rem 0.7rem 0.5rem;
    font-size: 0.78rem;
    line-height: 1.5;
    color: var(--ink-soft);
  }
  .legend ul {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .key {
    display: inline-block;
    width: 0.9rem;
    margin-right: 0.45rem;
    vertical-align: middle;
  }
  .key--dot::before {
    content: '';
    display: block;
    width: 3px;
    height: 3px;
    margin: 0 auto;
    background: var(--ink-soft);
  }
  .key--ring::before {
    content: '';
    display: block;
    width: 9px;
    height: 9px;
    margin: 0 auto;
    border: 1.5px solid var(--rust);
    border-radius: 50%;
  }
  .key--line::before {
    content: '';
    display: block;
    height: 0;
    border-top: 1px solid var(--rust);
  }
  @media (max-width: 640px) {
    .legend {
      position: static;
      margin-top: 0.5rem;
    }
  }
  .retry {
    margin-left: 0.4rem;
    font: inherit;
    color: inherit;
    background: var(--parchment-light);
    border: 1px solid var(--line);
    border-radius: 3px;
    padding: 0.1rem 0.5rem;
    cursor: pointer;
  }
  .muted {
    color: var(--ink-soft);
  }
  a { color: var(--rust); }
</style>
