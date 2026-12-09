<script lang="ts">
  import { untrack } from 'svelte'
  import TokenizedTextComponent from './TokenizedText.svelte'
  import TokenInspector from './TokenInspector.svelte'
  import Announce from './Announce.svelte'
  import { whenSectionNear } from './inView'
  import {
    tokenStats,
    allStats,
    taxAxisPosition,
    scriptFamily,
    SCRIPT_FAMILIES,
    type LangStats,
  } from './taxStats'
  import { UDHR_ARTICLE1 } from './data/udhr'
  import NfcFigure from './NfcFigure.svelte'
  // Scripts where one character is a syllable or a word (Han, kana, Hangul,
  // Ethiopic): characters per token would not compare with English there.
  const DENSE_SCRIPTS = new Set(['Hans', 'Hant', 'Jpan', 'Hang', 'Ethi'])
  import type { EncodingName, Token } from './tokenize'

  let visible = $state(false)
  let TokenizedText = $state<typeof TokenizedTextComponent | null>(null)
  $effect(() => whenSectionNear('multilingual', () => {
    visible = true
    TokenizedText = TokenizedTextComponent
  }))

  // Open on the current tokenizer (o200k), not the 2023 one: defaulting to
  // cl100k roughly doubles most ratios and reads as cherry-picking. Hindi shows
  // a real tax today (1.6x) and a large drop since GPT-4 (5.5x there).
  let selected = $state('hi')
  let encoding = $state<EncodingName>('o200k')

  // The three GPT generations, then three tokenizers of models in use today
  // from other labs. Only the GPT generations become marks: they carry the
  // section's story of a shrinking gap, and six glyphs a row would bury it.
  const ENCODINGS: { id: EncodingName; label: string; mark: boolean }[] = [
    { id: 'gpt2', label: 'GPT-2 (2019)', mark: true },
    { id: 'cl100k', label: 'GPT-4 (2023)', mark: true },
    { id: 'o200k', label: 'GPT-4o/GPT-5 (since 2024)', mark: true },
    { id: 'gemma4', label: 'Gemma 4 (2026)', mark: false },
    { id: 'qwen35', label: 'Qwen 3.5+ (2026)', mark: false },
    { id: 'deepseek4', label: 'DeepSeek V4 (2026)', mark: false },
  ]

  // Each language's ratio vs English, per tokenizer. The selected tokenizer
  // loads first (its ratios rank the rows and size the bars); the other GPT
  // generations follow and become the marks that show how the cost shrank.
  // The other labs' tokenizers load only when chosen (Gemma 4's is large). A tokenizer
  // that never arrives leaves no entry: rows stay in source order without
  // bars, and the passage below says it could not load.
  let ratios = $state<Partial<Record<EncodingName, Record<string, number>>>>({})
  $effect(() => {
    if (!visible) return
    const first = encoding
    let cancelled = false
    const queue = [first, ...ENCODINGS.filter((e) => e.mark && e.id !== first).map((e) => e.id)]
    ;(async () => {
      for (const enc of queue) {
        if (untrack(() => ratios[enc])) continue
        try {
          const all = await allStats(enc)
          if (cancelled) return
          ratios[enc] = Object.fromEntries(all.map((s) => [s.code, s.ratioVsEnglish]))
        } catch {
          if (cancelled) return
        }
      }
    })()
    return () => {
      cancelled = true
    }
  })

  // The rows of the chart, cheapest first in the selected tokenizer. The
  // order is the point of the section; it re-sorts when you switch tokenizers
  // (watch Chinese and Japanese drop with GPT-4o).
  const ordered = $derived.by(() => {
    const current = ratios[encoding]
    const rows = UDHR_ARTICLE1.map((l) => ({
      code: l.code,
      name: l.name,
      family: scriptFamily(l.script),
      familyLabel: SCRIPT_FAMILIES.find((f) => f.id === scriptFamily(l.script))!.label,
      // The first letter of the passage, so the script shows without colour.
      letter: l.text.match(/\p{L}\p{M}*/u)?.[0] ?? '',
      ratio: current?.[l.code] ?? null,
      marks: ENCODINGS.filter((e) => e.mark && e.id !== encoding && ratios[e.id]).map((e) => ({
        enc: e.id,
        label: e.label,
        ratio: ratios[e.id]![l.code],
      })),
    }))
    return current ? rows.sort((a, b) => a.ratio! - b.ratio!) : rows
  })

  // Gridlines at each doubling from 1×, the English baseline; the axis starts
  // at TAX_AXIS_MIN so a passage cheaper than English still shows a bar.
  const GRID = [1, 2, 4, 8, 16].map((v) => ({ v, x: taxAxisPosition(v) }))

  const lang = $derived(UDHR_ARTICLE1.find((l) => l.code === selected)!)

  // Stats for the currently-selected language (drives the read-out below).
  let stats = $state<LangStats | null>(null)
  let statsEncoding = $state<EncodingName | null>(null)
  $effect(() => {
    if (!visible) return
    const code = selected
    const enc = encoding
    let cancelled = false
    tokenStats(code, enc).then(
      (s) => {
        if (!cancelled) {
          stats = s
          statsEncoding = enc
        }
      },
      () => {
        // No read-out rather than one for another language or tokenizer.
        if (!cancelled) {
          stats = null
          statsEncoding = null
        }
      },
    )
    return () => {
      cancelled = true
    }
  })

  const fmtRatio = (r: number) => `${r.toFixed(1)}×`

  // How much of any context window the same *meaning* fills, relative
  // to English: a high-fertility language fills it faster (Petrov et al. 2023).
  const windowPct = $derived(stats ? Math.round((1 / stats.ratioVsEnglish) * 100) : 100)

  // The inspector sits outside the passage so its English readout does not
  // inherit the passage's `lang` (a screen reader would voice it in Hindi).
  let active = $state<Token | null>(null)

  // The 40 rows are one radio group with a single tab stop (selection
  // follows the arrow keys, as in the ARIA radio pattern).
  function onLangKeydown(event: KeyboardEvent) {
    const i = ordered.findIndex((l) => l.code === selected)
    let next: number
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown': next = (i + 1) % ordered.length; break
      case 'ArrowLeft':
      case 'ArrowUp': next = (i - 1 + ordered.length) % ordered.length; break
      case 'Home': next = 0; break
      case 'End': next = ordered.length - 1; break
      default: return
    }
    event.preventDefault()
    const code = ordered[next].code
    selected = code
    const group = (event.currentTarget as HTMLElement).parentElement
    group?.querySelector<HTMLElement>(`[data-testid="lang-${code}"]`)?.focus({ preventScroll: true })
  }

  // The chart scrolls inside its own box so the tokenizer buttons and the
  // passage stay within a screen of it. Bring the selected row into view when
  // the selection or the tokenizer changes, or the ranking first arrives,
  // moving only the box, never the page. The marks arriving later do not
  // re-run this, so a box the reader has scrolled stays where it is.
  let box = $state<HTMLElement | null>(null)
  const rankedNow = $derived(Boolean(ratios[encoding]))
  $effect(() => {
    const code = selected
    void encoding
    void rankedNow
    if (!box) return
    const row = box.querySelector<HTMLElement>(`[data-testid="lang-${code}"]`)
    if (!row) return
    const head = box.querySelector<HTMLElement>('.axis')?.offsetHeight ?? 0
    const top = row.offsetTop - head
    const bottom = row.offsetTop + row.offsetHeight
    if (top < box.scrollTop || bottom > box.scrollTop + box.clientHeight) {
      box.scrollTop = top - (box.clientHeight - head - row.offsetHeight) / 2
    }
  })

  // Characters (code points) per token in the English passage, for the
  // read-out's comparison; §10's field guide quotes these figures.
  const englishCpt = $derived(
    stats
      ? ([...UDHR_ARTICLE1.find((l) => l.code === 'en')!.text].length / Math.round(stats.tokens / stats.ratioVsEnglish)).toFixed(1)
      : '',
  )

  const encLabel = $derived(ENCODINGS.find((e) => e.id === encoding)!.label)
  const otherEncodings = $derived(ENCODINGS.filter((e) => e.mark && e.id !== encoding))
  const marksLabel = $derived(
    otherEncodings.length === 2 ? 'the other two GPT tokenizers' : 'the three GPT tokenizers',
  )
  const fresh = $derived(stats && stats.code === selected && statsEncoding === encoding)
  const rowName = $derived(
    fresh ? `${lang.name}, ${encLabel}: ${stats!.tokens} tokens` : `${lang.name}, ${encLabel}`,
  )
  const summary = $derived(
    fresh
      ? `${stats!.name}, ${encLabel}: ${stats!.tokens} tokens, ${stats!.ratioVsEnglish.toFixed(1)} times as many as English`
      : '',
  )
</script>

<div class="tax">
  <p data-testid="tax-intro">
    The passage is Article 1 of the Universal Declaration of Human Rights, one
    of the most widely translated texts. One short passage is a small sample;
    larger studies, cited below the chart, find the same pattern. Switch
    tokenizer with the buttons, and select a row to see its passage cut into
    tokens.
  </p>

  <div class="encodings" role="group" aria-label="Tokenizer">
    {#each ENCODINGS as e (e.id)}
      <button
        data-testid={`enc-${e.id}`}
        class:active={encoding === e.id}
        aria-pressed={encoding === e.id}
        onclick={() => (encoding = e.id)}>{e.label}</button
      >
    {/each}
  </div>

  <figure class="chart">
    <div class="legend" data-testid="tax-legend">
      <ul class="key">
        {#each SCRIPT_FAMILIES as f (f.id)}
          <li data-family={f.id}
            ><span class="swatch" aria-hidden="true"></span><span class="sample" aria-hidden="true"
              >{f.sample}</span
            >{f.label}</li
          >
        {/each}
      </ul>
      <ul class="key">
        <li>Bars: {encLabel}</li>
        {#each otherEncodings as e (e.id)}
          <li><span class={`glyph glyph--${e.id}`} aria-hidden="true"></span>{e.label}</li>
        {/each}
      </ul>
    </div>

    <div class="box" bind:this={box}>
      <div class="axis" aria-hidden="true">
        <span></span>
        <span></span>
        <span class="scale">
          {#each GRID as g (g.v)}
            <span class="tick" style:left={`${g.x}%`}>{g.v}×</span>
          {/each}
        </span>
        <span></span>
      </div>
      <div class="langs" role="radiogroup" aria-label="Language">
        {#each ordered as l (l.code)}
          <button
            data-testid={`lang-${l.code}`}
            data-ratio={l.ratio ?? undefined}
            data-family={l.family}
            class="row"
            class:active={selected === l.code}
            role="radio"
            aria-checked={selected === l.code}
            tabindex={selected === l.code ? 0 : -1}
            onkeydown={onLangKeydown}
            onclick={() => (selected = l.code)}
          >
            <span class="letter" lang={l.code} aria-hidden="true">{l.letter}</span>
            <span class="name">{l.name}</span><span class="sr-only">, script family {l.familyLabel}; </span>
            <span class="track" aria-hidden="true">
              {#each GRID as g (g.v)}
                <span class="grid" style:left={`${g.x}%`}></span>
              {/each}
              {#if l.ratio !== null}
                <span class="bar" style:width={`${taxAxisPosition(l.ratio)}%`}></span>
              {/if}
              {#each l.marks as m (m.enc)}
                <span
                  class={`glyph glyph--${m.enc} mark`}
                  data-enc={m.enc}
                  data-ratio={m.ratio}
                  style:left={`${taxAxisPosition(m.ratio)}%`}
                ></span>
              {/each}
            </span>
            {#if l.ratio !== null}<span class="sr-only">{`${encLabel}:`}</span>
              <span class="badge">{fmtRatio(l.ratio)}</span
              >{/if}{#if l.marks.length}<span class="sr-only"
                >{l.marks.map((m) => `, ${m.label}: ${fmtRatio(m.ratio)}`).join('')}</span
              >{/if}
          </button>
        {/each}
      </div>
    </div>

    <figcaption>
      Tokens for the passage relative to English, cheapest first: bars for
      {encLabel}, marks for {marksLabel}. Each gridline doubles the count.
      GPT-4o narrows GPT-4’s gap for every language. The buttons above switch
      the bars to the other labs’ tokenizers. Gemma 4 has the smallest worst
      case: no passage costs it three times as many tokens as English. Qwen and
      DeepSeek, both from Chinese labs, need almost a fifth fewer tokens for
      the Chinese passage than for the English one.
    </figcaption>
  </figure>

  <!-- Kept: this group is English and sits outside the passage's own lang, so
       the row is voiced in English; the chips inherit the passage language. -->
  <div role="group" aria-label={rowName}>
  <div
    class="passage"
    lang={lang.code}
    dir={lang.scriptCode === 'Arab' || lang.scriptCode === 'Hebr' ? 'rtl' : 'ltr'}
  >
    <TokenizedText text={lang.text} {encoding} inspector={false} onhover={(t) => (active = t)} />
  </div>
  </div>
  <TokenInspector token={active} />
  <Announce text={summary} />

  {#if stats}
    <p class="ratio">
      {#if selected === 'en'}
        English is the baseline:
        <strong data-testid="tax-tokens">{stats.tokens}</strong> tokens,
        <span data-testid="tax-cpt">{(stats.chars / stats.tokens).toFixed(1)}</span> characters
        per token.
      {:else}
        For this passage, {stats.name} needs
        <strong data-testid="tax-tokens">{stats.tokens}</strong> tokens to
        English’s {Math.round(stats.tokens / stats.ratioVsEnglish)},
        <strong data-testid="tax-ratio">{stats.ratioVsEnglish.toFixed(1)} times</strong>
        as many:{#if encoding !== 'gpt2'} the input bill grows by that factor, and{/if}
        <span data-testid="tax-window">any context window holds {windowPct < 90 ? 'only ' : ''}about
        <strong>{windowPct}%</strong> as much content in {stats.name} as in English.</span>
        {#if !DENSE_SCRIPTS.has(lang.scriptCode)}Each {stats.name} token carries
        <span data-testid="tax-cpt">{(stats.chars / stats.tokens).toFixed(1)}</span> characters
        on average; each English token, {englishCpt}.{/if}
      {/if}
    </p>
  {/if}

  <p data-testid="tax-studies">
    The same text can need up to 15 times as many tokens in one language as
    in another (<a
      href="https://arxiv.org/abs/2305.15425"
      target="_blank"
      rel="noreferrer">Petrov et al. 2023<span class="sr-only"> (opens in a new tab)</span></a
    >); speakers of many of the costlier languages pay more for poorer results (<a
      href="https://arxiv.org/abs/2305.13707"
      target="_blank"
      rel="noreferrer">Ahia et al. 2023<span class="sr-only"> (opens in a new tab)</span></a
    >); and across 16 African languages, models score lower where text needs
    more tokens per word (<a
      href="https://arxiv.org/abs/2509.05486"
      target="_blank"
      rel="noreferrer">Lundin et al. 2025<span class="sr-only"> (opens in a new tab)</span></a
    >).
  </p>

  <p data-testid="tax-nfc">
    Part of a language’s cost can come from how its text is encoded. The
    passages here come from the Unicode UDHR project, which stores each
    Vietnamese tone mark as a character of its own. Normalized to Unicode NFC,
    which merges each mark into its letter, the text looks no different on
    screen, and the Vietnamese passage drops from 112 GPT-4o tokens to 50. Every passage here is
    normalized to NFC; normalize yours before you count or send it.
  </p>
  <!-- Loads o200k, so it waits for the section like the chart does. -->
  {#if visible}<NfcFigure />{/if}
</div>

<style>
  /* Script families: muted map tints that hold 3:1 against the parchment,
   * the selection highlight and, in their lighter dark-mode variants, the
   * dark leather. */
  .tax {
    --fam-latin: #3f6283;
    --fam-greek-cyrillic: #55703a;
    --fam-arabic-hebrew: #8c6212;
    --fam-east-asian: #954365;
    --fam-south-asian: #68498a;
    --fam-other: #2c6f68;
  }
  @media (prefers-color-scheme: dark) {
    .tax {
      --fam-latin: #8fb0d0;
      --fam-greek-cyrillic: #a3bf7f;
      --fam-arabic-hebrew: #d6ae5a;
      --fam-east-asian: #d891b0;
      --fam-south-asian: #b89ad3;
      --fam-other: #7cc4b9;
    }
  }
  [data-family='latin'] { --fam: var(--fam-latin); }
  [data-family='greek-cyrillic'] { --fam: var(--fam-greek-cyrillic); }
  [data-family='arabic-hebrew'] { --fam: var(--fam-arabic-hebrew); }
  [data-family='east-asian'] { --fam: var(--fam-east-asian); }
  [data-family='south-asian'] { --fam: var(--fam-south-asian); }
  [data-family='other'] { --fam: var(--fam-other); }

  .encodings {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
    margin: 1rem 0 0.5rem;
  }
  .encodings button {
    font: inherit;
    font-size: 0.92rem;
    padding: 0.15rem 0.55rem;
    border: 1px solid var(--line);
    border-radius: 4px;
    background: transparent;
    color: inherit;
    cursor: pointer;
  }
  .encodings button.active {
    background: var(--ink);
    color: var(--parchment-light);
    border-color: var(--ink);
  }

  .chart {
    margin: 0 0 1rem;
  }
  .legend {
    display: flex;
    flex-wrap: wrap;
    gap: 0.2rem 1.2rem;
    font-size: 0.8rem;
    color: var(--ink-soft);
    margin-bottom: 0.4rem;
  }
  .key {
    display: flex;
    flex-wrap: wrap;
    gap: 0.2rem 0.8rem;
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .key li {
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
  }
  .swatch {
    display: inline-block;
    width: 0.8rem;
    height: 0.55rem;
    background: var(--fam);
  }

  /* The rows, a 1880s ledger of ruled lines: name, track, ratio. */
  .box {
    position: relative;
    max-height: min(26rem, 55vh);
    overflow-x: hidden;
    overflow-y: auto;
    overscroll-behavior: contain;
    border-top: 1px solid var(--line);
    border-bottom: 1px solid var(--line);
  }
  .axis,
  .row {
    display: grid;
    grid-template-columns: 1.3rem minmax(0, 7.5rem) minmax(0, 1fr) 2.6rem;
    column-gap: 0.4rem;
    align-items: center;
  }
  .axis {
    position: sticky;
    top: 0;
    z-index: 1;
    background: var(--parchment);
    border-bottom: 1px solid var(--line);
    font-family: var(--mono);
    font-size: 0.68rem;
    color: var(--ink-soft);
    height: 1.3rem;
    padding: 0 0.3rem;
  }
  .scale {
    position: relative;
    height: 100%;
  }
  .tick {
    position: absolute;
    top: 0.2rem;
    transform: translateX(-50%);
  }
  .tick:first-child {
    transform: none;
  }
  .langs {
    display: flex;
    flex-direction: column;
  }
  .row {
    width: 100%;
    min-height: 1.5rem;
    padding: 0 0.3rem;
    border: none;
    background: transparent;
    color: inherit;
    font: inherit;
    font-size: 0.85rem;
    text-align: left;
    cursor: pointer;
  }
  .row + .row {
    border-top: 1px dotted var(--line);
  }
  .row:hover {
    background: var(--parchment-light);
  }
  .row.active {
    background: var(--parchment-dark);
    font-weight: 700;
  }
  .row:focus-visible {
    outline: 2px solid var(--ink);
    outline-offset: -2px;
  }
  .letter,
  .sample {
    color: var(--fam);
    font-weight: 400;
    text-align: center;
    line-height: 1;
  }
  .sample {
    font-size: 0.85rem;
    margin-right: 0.15rem;
  }
  .name {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .track {
    position: relative;
    height: 1rem;
  }
  .grid {
    position: absolute;
    top: 0;
    bottom: 0;
    border-left: 1px solid var(--line);
    opacity: 0.6;
  }
  .bar {
    position: absolute;
    left: 0;
    top: 0.2rem;
    height: 0.6rem;
    min-width: 2px;
    background: var(--fam);
  }
  .badge {
    font-family: var(--mono);
    font-size: 0.72rem;
    font-weight: 400;
    text-align: right;
    color: var(--ink-soft);
  }
  .row.active .badge {
    color: var(--ink);
  }

  /* Marks for the tokenizers that are not the bar: GPT-2 a ring, GPT-4 a
   * tick, GPT-4o a diamond. Shared by the legend and the rows. */
  .glyph {
    display: inline-block;
    box-sizing: border-box;
  }
  .glyph--gpt2 {
    width: 0.55rem;
    height: 0.55rem;
    border: 1.5px solid var(--ink);
    border-radius: 50%;
  }
  .glyph--cl100k {
    width: 2px;
    height: 0.8rem;
    background: var(--ink);
  }
  .glyph--o200k {
    width: 0.45rem;
    height: 0.45rem;
    background: var(--ink);
    transform: rotate(45deg);
  }
  /* A parchment halo keeps a mark legible where it sits on a bar. */
  .mark {
    position: absolute;
    top: 50%;
    translate: -50% -50%;
    box-shadow: 0 0 0 1.5px var(--parchment);
  }
  .row.active .mark {
    box-shadow: 0 0 0 1.5px var(--parchment-dark);
  }

  /* A phone: a narrower name column and a shorter box keep the tokenizer
   * buttons and the passage within one screen of the chart. */
  @media (max-width: 520px) {
    .axis,
    .row {
      grid-template-columns: 1.2rem minmax(0, 5.6rem) minmax(0, 1fr) 2.2rem;
      column-gap: 0.3rem;
    }
    .box {
      max-height: min(24rem, 48vh);
    }
    .legend,
    .key {
      gap: 0.1rem 0.6rem;
      font-size: 0.74rem;
    }
  }

  .passage {
    margin: 1rem 0;
  }
  .passage :global(.token) {
    unicode-bidi: isolate;
  }
  .ratio {
    line-height: 1.5;
  }
</style>
