<script lang="ts">
  import SectionRef from './SectionRef.svelte'
  import { countTokens, type EncodingName } from './tokenize'
  import { FERTILITY_SAMPLES } from './data/defaultTexts'
  import { whenSectionNear } from './inView'

  let visible = $state(false)
  $effect(() => whenSectionNear('internals', () => (visible = true)))

  // The on-thesis trade-off: a bigger vocabulary compresses text into fewer
  // tokens (fertility down) but inflates the token-embedding + softmax matrices
  // (each vocab × model width). Measured live on the four real tokenizers we ship.
  const MODELS: { id: EncodingName; label: string; vocab: number }[] = [
    { id: 'gpt2', label: 'GPT-2 (r50k)', vocab: 50_257 },
    { id: 'cl100k', label: 'GPT-4 (cl100k)', vocab: 100_277 },
    { id: 'llama3', label: 'Llama 3', vocab: 128_256 },
    { id: 'o200k', label: 'GPT-4o (o200k)', vocab: 200_019 },
  ]

  let sampleKey = $state('Korean') // non-English shows the effect most clearly
  const sample = $derived(FERTILITY_SAMPLES[sampleKey])
  const words = $derived(sample.trim().split(/\s+/).filter(Boolean).length)

  // Real models to put the vocabularies in (ledger C-156). Widths and totals
  // from each model's config and its Hugging Face parameter count; Llama 3's
  // totals also follow exactly from the paper's Table 3 hyperparameters.
  // GPT-2 ties the input and output matrices (one V × d matrix); Llama 3
  // keeps two. `rest` is everything that is not vocabulary.
  type Arch = { id: string; label: string; width: number; total: number; ties: boolean; own: EncodingName }
  const ARCHS: Arch[] = [
    { id: 'gpt2-small', label: 'GPT-2 small', width: 768, total: 124_439_808, ties: true, own: 'gpt2' },
    { id: 'llama3-8b', label: 'Llama 3 8B', width: 4_096, total: 8_030_261_248, ties: false, own: 'llama3' },
    { id: 'llama3-70b', label: 'Llama 3 70B', width: 8_192, total: 70_553_706_496, ties: false, own: 'llama3' },
    { id: 'llama31-405b', label: 'Llama 3.1 405B', width: 16_384, total: 405_853_388_800, ties: false, own: 'llama3' },
  ]
  const vocabOf = (e: EncodingName) => MODELS.find((m) => m.id === e)!.vocab
  // Vocabulary parameters of vocabulary `vocab` in model `a`, and the share
  // of the model they would be with the rest of the model unchanged.
  const vocabParams = (a: Arch, vocab: number) => (a.ties ? 1 : 2) * vocab * a.width
  const rest = (a: Arch) => a.total - vocabParams(a, vocabOf(a.own))
  const share = (a: Arch, vocab: number) => vocabParams(a, vocab) / (rest(a) + vocabParams(a, vocab))
  const pct = (x: number) => (x >= 0.1 ? `${Math.round(x * 100)}%` : `${(x * 100).toFixed(1)}%`)

  let archId = $state('llama3-8b')
  const arch = $derived(ARCHS.find((a) => a.id === archId)!)

  // Empty while counting ("…" in the table, not a made-up 0.00), and "?"
  // if a tokenizer never arrives.
  let fertility = $state<Record<string, number>>({})
  let failed = $state<Record<string, boolean>>({})
  // The sample the current values were counted on. While a new sample is
  // being counted the old values stay on screen (no layout jump), and every
  // label that names a sample uses this key, so numbers and names never
  // disagree.
  let fertKey = $state('')
  $effect(() => {
    if (!visible) return
    const s = sample
    const w = words
    const key = sampleKey
    let cancelled = false
    // Settled per tokenizer: one blocked chunk leaves the other rows intact.
    Promise.allSettled(MODELS.map((m) => countTokens(s, m.id))).then((counts) => {
      if (cancelled) return
      const next: Record<string, number> = {}
      const lost: Record<string, boolean> = {}
      MODELS.forEach((m, i) => {
        const r = counts[i]
        if (r.status === 'fulfilled') next[m.id] = r.value / w
        else lost[m.id] = true
      })
      fertility = next
      failed = lost
      fertKey = key
    })
    return () => {
      cancelled = true
    }
  })

  const fmtTotal = (p: number) => (p >= 1e11 ? `${(p / 1e9).toFixed(1)} B` : p >= 1e9 ? `${(p / 1e9).toPrecision(3)} B` : `${(p / 1e6).toFixed(0)} M`)
  const fmtParams = (p: number) =>
    p >= 1e9 ? `${(p / 1e9).toFixed(2)} B` : `${(p / 1e6).toFixed(0)} M`

  // Both charts are drawn at the width they render at (measured), so their
  // 11-13px labels stay that size on any screen. 360 until measured.
  function measure(el: HTMLElement, set: (w: number) => void) {
    const read = () => el.clientWidth > 0 && set(el.clientWidth)
    read()
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(read)
    ro.observe(el)
    return { destroy: () => ro.disconnect() }
  }

  // --- Figure 1: the model as a single bar, split into "vocabulary" (the part
  // a tokenizer owns) and "everything else". One bar per tokenizer, stacked.
  // The share is the width of the inked portion; the rest is a faint outline.
  // This makes 64% vs 1.6% a shape you can see, not a column of percentages.
  // Each bar's name and figures sit on their own line above it, so they never
  // collide with the bar, however long or short it is.
  let barW = $state(360)
  const shareOf = (m: { vocab: number }) => share(arch, m.vocab)
  const barY = (i: number) => 30 + i * 38
  const barFill = (m: { vocab: number }) => barW * shareOf(m)
  const barAria = $derived(
    `Bar chart: in ${arch.label}, each vocabulary's share of the model. ` +
      MODELS.map((m) => `${m.label} ${pct(shareOf(m))}, ${fmtParams(vocabParams(arch, m.vocab))} parameters`).join('; ') + '.',
  )

  // --- Figure 2: fertility (tokens per word) of each tokenizer, placed by
  // its vocabulary size, for the current sample. One dot per tokenizer and no
  // connecting line: these are four different tokenizers, not one curve.
  // The y scale is fixed (0 to FERT_MAX) for every sample, so switching
  // samples shows how much each language gains: English barely moves, Korean
  // drops from near the top. The figure is always drawn (the dots appear when
  // the counts arrive), so the page does not jump when the tokenizers load.
  const FERT_MAX = 10 // above the largest value on any sample (Korean on r50k, 8.80)
  const FERT_TICKS = [0, 5, 10]
  let fertW = $state(360)
  const fertL = 40
  const fertR = $derived(fertW - 8)
  const fertT = 26
  const fertB = 132
  const fertMinV = MODELS[0].vocab
  const fertMaxV = MODELS[MODELS.length - 1].vocab
  const fertX = (v: number) => fertL + 20 + ((v - fertMinV) / (fertMaxV - fertMinV)) * (fertR - fertL - 40)
  const fertY = (t: number) => fertB - (Math.min(t, FERT_MAX) / FERT_MAX) * (fertB - fertT)
  // 100k and 128k sit close: on a narrow chart their names lean apart.
  const tickAnchor = (id: EncodingName) => (fertW >= 330 ? 'middle' : id === 'cl100k' ? 'end' : id === 'llama3' ? 'start' : 'middle')
  const tickX = (m: { id: EncodingName; vocab: number }) => fertX(m.vocab) + { end: 10, start: -10, middle: 0 }[tickAnchor(m.id)]
  const SHORT: Record<EncodingName, string> = { gpt2: 'GPT-2', cl100k: 'GPT-4', llama3: 'Llama 3', o200k: 'GPT-4o' } as Record<EncodingName, string>
  const fertPoints = $derived(
    MODELS.filter((m) => fertility[m.id] !== undefined).map((m) => ({ m, x: fertX(m.vocab), y: fertY(fertility[m.id]!) })),
  )
  const fertAria = $derived(
    fertPoints.length
      ? `Dot chart: tokens per word for each tokenizer, by vocabulary size, on the ${fertKey} sample. ` +
        fertPoints.map((p) => `${p.m.label} ${fertility[p.m.id]!.toFixed(2)}`).join(', ') + '.'
      : `Dot chart: tokens per word for each tokenizer on the ${sampleKey} sample, still counting.`,
  )

  // The visible line: what the largest vocabulary would take of the smallest
  // and the largest model.
  const largest = MODELS[MODELS.length - 1].vocab
  const tinyShare = pct(share(ARCHS[0], largest))
  const hugeShare = pct(share(ARCHS[ARCHS.length - 1], largest))
</script>

<div class="vocab">
  <h3>Why not a bigger vocabulary?</h3>
  <p data-testid="vocab-payoff">
    A bigger vocabulary means fewer tokens but a bigger model, because the
    model stores a row of numbers for every token. Give GPT-2 small o200k’s
    vocabulary, and those rows would be {tinyShare} of all the numbers in the
    resulting model; in Llama 3.1 405B they would be only {hugeShare}, so a
    large model can afford them.
  </p>

  <details class="expedition" data-testid="vocab-expedition">
    <summary>Side expedition: what a bigger vocabulary costs</summary>
    <p>
      For you, fewer tokens means a cheaper request and more room in the context
      window. The model pays in size: it keeps that row of numbers, an
      <em>embedding</em>, for every token, and scores every token each time it
      writes one. Below, four tokenizers cut the first sentence of Article 1 of
      the Universal Declaration of Human Rights. The older vocabularies barely
      cover Arabic and Korean.
    </p>

    <div class="figures">
      <figure class="fig" data-testid="share-fig">
        <div class="samples" role="group" aria-label="Model">
          <span aria-hidden="true">Model:</span>
          {#each ARCHS as a (a.id)}
            <button type="button" data-testid={`arch-${a.id}`} class:active={archId === a.id} aria-pressed={archId === a.id} onclick={() => (archId = a.id)}>{a.label}</button>
          {/each}
        </div>
        <div use:measure={(w) => (barW = w)}>
          <svg viewBox={`0 0 ${barW} 174`} role="img" aria-label={barAria} preserveAspectRatio="xMinYMin meet">
            <text class="fig-title" x={0} y={12}>Share of {arch.label}</text>
            {#each MODELS as m, i (m.id)}
              <text class="fig-label" x={0} y={barY(i) + 4}>{m.label}{#if m.id === arch.own}&#160;●{/if}</text>
              <text class="fig-pct" data-testid={`sharelabel-${m.id}`} x={barW} y={barY(i) + 4} text-anchor="end">{pct(shareOf(m))} · {fmtParams(vocabParams(arch, m.vocab))}</text>
              <rect class="fig-track" x={0} y={barY(i) + 9} width={barW} height={14} rx={2} />
              <rect class="fig-fill" data-testid={`sharebar-${m.id}`} x={0} y={barY(i) + 9} width={Math.max(0, barFill(m))} height={14} rx={2} />
            {/each}
          </svg>
        </div>
        <figcaption>Rust: the vocabulary’s parameters, as a share of the model and as a count. Outline: the whole model. ● marks the vocabulary the model shipped with; the other bars swap in a different one and keep the rest.</figcaption>
      </figure>

      <figure class="fig" data-testid="fert-fig">
        <div class="samples" role="group" aria-label="Sample text">
          <span aria-hidden="true">Sample:</span>
          {#each Object.keys(FERTILITY_SAMPLES) as k (k)}
            <button type="button" class:active={sampleKey === k} aria-pressed={sampleKey === k} onclick={() => (sampleKey = k)}>{k}</button>
          {/each}
        </div>
        <div use:measure={(w) => (fertW = w)}>
          <svg viewBox={`0 0 ${fertW} 186`} role="img" aria-label={fertAria} preserveAspectRatio="xMinYMin meet">
            <text class="fig-title" x={fertL} y={12}>Tokens per word{fertKey ? `, ${fertKey} sample` : ''}</text>
            <!-- y gridlines and ticks on a fixed scale -->
            {#each FERT_TICKS as t (t)}
              <line class={t === 0 ? 'fig-axis' : 'fig-grid'} x1={fertL} y1={fertY(t)} x2={fertR} y2={fertY(t)} />
              <text class="fig-tick" x={fertL - 6} y={fertY(t) + 4} text-anchor="end">{t}</text>
            {/each}
            <text class="fig-axislabel" x={10} y={(fertT + fertB) / 2} text-anchor="middle" transform={`rotate(-90 10 ${(fertT + fertB) / 2})`}>tokens / word</text>
            <!-- one column per tokenizer, placed by vocabulary size -->
            {#each MODELS as m (m.id)}
              <text class="fig-tick" x={tickX(m)} y={fertB + 15} text-anchor={tickAnchor(m.id)}>{SHORT[m.id]}</text>
              <text class="fig-tick" x={tickX(m)} y={fertB + 28} text-anchor={tickAnchor(m.id)}>{Math.round(m.vocab / 1000)}k</text>
            {/each}
            <text class="fig-axislabel" x={(fertL + fertR) / 2} y={fertB + 47} text-anchor="middle">vocabulary size →</text>
            {#each fertPoints as p (p.m.id)}
              <circle class="fig-dot" data-testid={`fertdot-${p.m.id}`} cx={p.x} cy={p.y} r={4.5} />
              <text class="fig-dotlabel" x={p.x} y={p.y - 9} text-anchor="middle">{fertility[p.m.id]!.toFixed(2)}</text>
            {/each}
            {#if !fertPoints.length}
              <text class="fig-axislabel" x={(fertL + fertR) / 2} y={(fertT + fertB) / 2} text-anchor="middle">counting…</text>
            {/if}
          </svg>
        </div>
        <figcaption>Tokens per word, or fertility: fewer is cheaper. A word is whatever sits between two spaces. The scale is the same for every sample: English costs about one token per word whatever the vocabulary; German, Arabic and Korean cost much less with the larger ones.</figcaption>
      </figure>
    </div>

    <details class="figures-table">
      <summary>The same figures as a table</summary>
    <!-- svelte-ignore a11y_no_noninteractive_tabindex --><!-- The region must receive focus when its table overflows. -->
    <div class="table-scroll" tabindex="0" role="region" aria-label="Vocabulary size trade-off"><table class="grid">
      <caption class="sr-only">Vocabulary size, fertility, and vocabulary parameters and their share of {arch.label}, for four tokenizers</caption>
      <thead>
        <tr><th scope="col">Tokenizer</th><th scope="col" class="vcol">Vocabulary</th><th scope="col"><span class="wide">Fertility <span class="unit">(tokens/word)</span></span><span class="narrow">Tokens / word</span></th><th scope="col"><span class="wide">Vocabulary parameters</span><span class="narrow">Params</span></th><th scope="col"><span class="wide">Share of the model</span><span class="narrow">Share</span></th></tr>
      </thead>
      <tbody>
        {#each MODELS as m (m.id)}
          <tr data-testid={`vrow-${m.id}`} data-fertility={fertility[m.id] ?? 0}>
            <th scope="row">{m.label}{#if m.id === arch.own}<span class="own" title="the vocabulary this model shipped with">&nbsp;●</span><span class="sr-only"> (the vocabulary {arch.label} shipped with)</span>{/if}<span class="vsize" aria-hidden="true">{m.vocab.toLocaleString('en-US')} tokens</span></th>
            <td class="vcol">{m.vocab.toLocaleString('en-US')}</td>
            <td data-testid={`fertility-${m.id}`}>{fertility[m.id]?.toFixed(2) ?? (failed[m.id] ? '?' : '…')}</td>
            <td data-testid={`params-${m.id}`}>{fmtParams(vocabParams(arch, m.vocab))}</td>
            <td data-testid={`share-${m.id}`}>{pct(share(arch, m.vocab))}</td>
          </tr>
        {/each}
      </tbody>
    </table></div>

      <p class="note muted">
        {arch.label} has {fmtTotal(arch.total)} parameters and gives each token
        {arch.width.toLocaleString('en-US')} numbers, {arch.ties
          ? 'in one matrix shared by the input and output layers.'
          : 'twice: once in the input matrix and once in the output matrix.'}
      </p>
    </details>

    <p data-testid="vocab-note">
      A big vocabulary is expensive mainly in a small model, and one scaling law
      predicts that Llama 2 70B should have had at least 216K tokens, not 32K
      (<a href="https://arxiv.org/abs/2407.13623">Tao et al. 2024</a>). The other
      limit is training data. Many tokens in a huge vocabulary are so rare that
      their embeddings stay undertrained, and <SectionRef n={6} /> shows what such
      a token can do.
    </p>
    <p data-testid="vocab-swaps">
      Fewer tokens also do not guarantee a better model. Swap only the tokenizer
      and scores move, but compression alone does not predict which way
      (<a href="https://arxiv.org/abs/2402.18376">Schmidt et al. 2024</a>;
      <a href="https://arxiv.org/abs/2610.21679">Lopardo et al. 2026</a>).
    </p>
  </details>
</div>

<style>
  .vocab p {
    line-height: 1.6;
  }
  .expedition {
    margin: 1.5rem 0;
    border: 1px solid var(--line);
    border-radius: 5px;
    padding: 0 1rem;
  }
  .expedition > summary {
    cursor: pointer;
    padding: 0.7rem 0;
    font-family: var(--display, serif);
    color: var(--rust);
    letter-spacing: 0.02em;
  }
  .expedition[open] > summary {
    border-bottom: 1px solid var(--line);
    margin-bottom: 0.8rem;
  }
  .figures-table {
    margin: 1rem 0;
  }
  .figures-table summary {
    cursor: pointer;
    color: var(--ink-soft);
  }
  @media (max-width: 480px) {
    .expedition {
      padding: 0 0.7rem;
    }
  }
  .samples {
    display: flex;
    flex-wrap: wrap;
    gap: 0.3rem;
    align-items: center;
    margin-bottom: 0.7rem;
  }
  .samples button {
    font: inherit;
    white-space: nowrap;
    padding: 0.15rem 0.6rem;
    border: 1px solid var(--line);
    border-radius: 4px;
    background: transparent;
    color: inherit;
    cursor: pointer;
  }
  .samples button.active {
    background: var(--ink);
    color: var(--parchment-light);
    border-color: var(--ink);
  }
  .own {
    color: var(--ink-soft);
  }
  .figures {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 1.5rem;
    margin: 1.25rem 0;
    max-width: 560px;
  }
  @media (min-width: 760px) {
    .figures {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      max-width: none;
    }
  }
  .fig {
    margin: 0;
  }
  .fig svg {
    display: block;
    width: 100%;
    height: auto;
    overflow: visible;
  }
  .fig figcaption {
    margin-top: 0.4rem;
    font-size: 0.82rem;
    line-height: 1.45;
    color: var(--ink-soft);
  }
  .fig-title {
    fill: var(--ink);
    font-size: 13px;
    font-weight: 600;
  }
  .fig-label {
    fill: var(--ink-soft);
    font-size: 12px;
  }
  .fig-track {
    fill: none;
    stroke: var(--line);
    stroke-width: 1;
  }
  .fig-fill {
    fill: var(--rust);
  }
  .fig-pct {
    fill: var(--ink);
    font-size: 12px;
    font-variant-numeric: tabular-nums;
  }
  .fig-axis {
    stroke: var(--line);
    stroke-width: 1;
  }
  .fig-tick {
    fill: var(--ink-soft);
    font-size: 11px;
    font-variant-numeric: tabular-nums;
  }
  .fig-axislabel {
    fill: var(--ink-soft);
    font-size: 11px;
  }
  .fig-grid {
    stroke: var(--line);
    stroke-width: 1;
    stroke-dasharray: 2 3;
  }
  .fig-dot {
    fill: var(--rust);
  }
  .fig-dotlabel {
    fill: var(--ink);
    /* A parchment halo keeps the digits clear of the dashed gridlines. */
    paint-order: stroke;
    stroke: var(--parchment);
    stroke-width: 3px;
    font-size: 11px;
    font-variant-numeric: tabular-nums;
  }
  /* On narrow phones the table scrolls in its own box, never the page. */
  .table-scroll {
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
  }
  .grid {
    width: 100%;
    border-collapse: collapse;
  }
  .grid th,
  .grid td {
    text-align: left;
    padding: 0.4rem 0.5rem;
    border-bottom: 1px solid var(--line);
    font-variant-numeric: tabular-nums;
  }
  .grid thead th {
    font-size: 0.85rem;
    color: var(--ink-soft);
  }
  .note {
    font-size: 0.85rem;
    line-height: 1.55;
    margin-top: 1rem;
  }
  .muted {
    color: var(--ink-soft);
  }
  /* On phones the vocabulary size moves under the tokenizer's name, so the
     share column fits without scrolling. */
  .vsize {
    display: none;
  }
  @media (max-width: 480px) {
    .grid .vcol {
      display: none;
    }
    .vsize {
      display: block;
      font-weight: normal;
      font-size: 0.85em;
      color: var(--ink-soft);
    }
  }
  @media (max-width: 640px) {
    .grid {
      font-size: 0.9em;
    }
    .grid th,
    .grid td {
      padding-inline: 0.35rem;
    }
  }
  /* On a 390 px phone or narrower the last column would still be cut: smaller
     type, tighter cells and short headers. */
  .narrow {
    display: none;
  }
  @media (max-width: 400px) {
    .table-scroll table {
      font-size: 0.75rem;
    }
    .grid th,
    .grid td {
      padding-inline: 0.15rem;
    }
    .grid thead th {
      font-size: inherit;
    }
    .wide {
      display: none;
    }
    .narrow {
      display: inline;
    }
  }
</style>
