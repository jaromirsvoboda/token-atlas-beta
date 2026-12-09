<script lang="ts">
  import SectionRef from './SectionRef.svelte'
  import { countTokens, type EncodingName } from './tokenize'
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

  const SAMPLES: Record<string, string> = {
    English: 'All human beings are born free and equal in dignity and rights.',
    German: 'Alle Menschen sind frei und gleich an Würde und Rechten geboren.',
    Arabic: 'يولد جميع الناس أحرارًا متساوين في الكرامة والحقوق.',
    Korean: '모든 인간은 태어날 때부터 자유로우며 그 존엄과 권리에 있어 동등하다.',
  }
  let sampleKey = $state('Korean') // non-English shows the effect most clearly
  const sample = $derived(SAMPLES[sampleKey])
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
  $effect(() => {
    if (!visible) return
    const s = sample
    const w = words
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
    })
    return () => {
      cancelled = true
    }
  })

  const fmtTotal = (p: number) => (p >= 1e11 ? `${(p / 1e9).toFixed(1)} B` : p >= 1e9 ? `${(p / 1e9).toPrecision(3)} B` : `${(p / 1e6).toFixed(0)} M`)
  const fmtParams = (p: number) =>
    p >= 1e9 ? `${(p / 1e9).toFixed(2)} B` : `${(p / 1e6).toFixed(0)} M`

  // The payoff line: the smallest and the largest vocabulary on the current
  // sample, so the prose states the trade-off the table measures.
  const tradeoff = $derived.by(() => {
    const small = MODELS[0]
    const large = MODELS[MODELS.length - 1]
    const fs = fertility[small.id]
    const fl = fertility[large.id]
    if (!fs || !fl) return null
    const tiny = ARCHS[0]
    const huge = ARCHS[ARCHS.length - 1]
    return `On the ${sampleKey} sample, ${large.label} needs ${fl.toFixed(2)} tokens per word and ${small.label} needs ${fs.toFixed(2)}. In ${tiny.label}, o200k’s vocabulary would be ${pct(share(tiny, large.vocab))} of the model; in ${huge.label}, just ${pct(share(huge, large.vocab))}. A big vocabulary is expensive only in a small model.`
  })
</script>

<div class="vocab">
  <h3>The limit: why not a bigger vocabulary?</h3>
  <p>
    A bigger vocabulary compresses text into fewer tokens, which cost less to
    send and take less of the context window. But the model stores every token as an
    <em>embedding</em>, a row of numbers as long as the model is wide, and its output layer scores every token at
    every step. A bigger vocabulary therefore makes the model bigger.
    The table measures compression as <em>fertility</em>, or tokens per word;
    lower is cheaper. The default sample is the first sentence of Article 1 of
    the Universal Declaration of Human Rights, in Korean (10 words).
    Pick a real model to see how large a share of it each vocabulary would be.
  </p>

  <div class="controls">
    <div class="samples" role="group" aria-label="Sample text">
      <span aria-hidden="true">Sample:</span>
      {#each Object.keys(SAMPLES) as k (k)}
        <button type="button" class:active={sampleKey === k} aria-pressed={sampleKey === k} onclick={() => (sampleKey = k)}>{k}</button>
      {/each}
    </div>
    <div class="samples" role="group" aria-label="Model">
      <span aria-hidden="true">Model:</span>
      {#each ARCHS as a (a.id)}
        <button type="button" data-testid={`arch-${a.id}`} class:active={archId === a.id} aria-pressed={archId === a.id} onclick={() => (archId = a.id)}>{a.label}</button>
      {/each}
    </div>
  </div>

  <!-- svelte-ignore a11y_no_noninteractive_tabindex --><!-- The region must receive focus when its table overflows. -->
  <div class="table-scroll" tabindex="0" role="region" aria-label="Vocabulary size trade-off"><table class="grid">
    <caption class="sr-only">Vocabulary size, fertility, and vocabulary parameters and their share of {arch.label}, for four tokenizers</caption>
    <thead>
      <tr><th scope="col">Tokenizer</th><th scope="col" class="vcol">Vocabulary</th><th scope="col">Fertility <span class="unit">(tokens/word)</span></th><th scope="col">Vocabulary parameters</th><th scope="col">Share of the model</th></tr>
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
    {arch.label} represents each token as a row of
    {arch.width.toLocaleString('en-US')} numbers and has {fmtTotal(arch.total)}
    parameters. ● marks the vocabulary it shipped with; the other rows swap in
    a different vocabulary and keep everything else. {arch.ties
      ? 'GPT-2 uses one matrix for both the input and the output layer (vocab × width).'
      : 'Llama 3 keeps separate input and output matrices (2 × vocab × width).'}
  </p>
  {#if tradeoff}
    <p class="payoff" data-testid="vocab-payoff">{tradeoff}</p>
  {/if}
  <p data-testid="vocab-note">
    Because the four tokenizers also differ in training data and
    pre-tokenizer, the table shows the trade-off without isolating vocabulary
    size. Large models may even have too small a vocabulary: one scaling law
    for vocabulary size
    (Tao et al., NeurIPS 2024, arXiv:2407.13623) predicts that Llama 2 70B
    should have had at least 216K tokens, almost seven times the 32K it
    shipped with. The harder limit there is training data: in a very large
    vocabulary many tokens are rare, the model sees few examples of each, and
    some embeddings end up undertrained. <SectionRef n={6} /> shows what such a token
    can do.
  </p>
</div>

<style>
  .vocab p {
    line-height: 1.6;
  }
  .controls {
    display: flex;
    flex-wrap: wrap;
    gap: 1.5rem;
    align-items: center;
    margin: 1rem 0;
  }
  .samples {
    display: flex;
    flex-wrap: wrap;
    gap: 0.3rem;
    align-items: center;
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
  .payoff {
    margin: 0.6rem 0 0.4rem;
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
</style>
