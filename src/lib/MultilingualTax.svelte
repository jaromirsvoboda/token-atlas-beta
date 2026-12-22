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
  import { PASSAGE_ENCODINGS } from './data/defaultTexts'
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
  const LABELS: Record<(typeof PASSAGE_ENCODINGS)[number], { label: string; mark: boolean }> = {
    gpt2: { label: 'GPT-2 (2019)', mark: true },
    cl100k: { label: 'GPT-4 (2023)', mark: true },
    o200k: { label: 'GPT-4o/GPT-5 (since 2024)', mark: true },
    gemma4: { label: 'Gemma 4 (2026)', mark: false },
    qwen35: { label: 'Qwen 3.5+ (2026)', mark: false },
    deepseek4: { label: 'DeepSeek V4 (2026)', mark: false },
  }
  const ENCODINGS: { id: EncodingName; label: string; mark: boolean }[] = PASSAGE_ENCODINGS.map((id) => ({ id, ...LABELS[id] }))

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

  // The rows of the chart, costliest first in the selected tokenizer. The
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
    return current ? rows.sort((a, b) => b.ratio! - a.ratio!) : rows
  })

  // Gridlines at each doubling from 1×, the English baseline, where every bar
  // starts; the axis begins at TAX_AXIS_MIN so a passage cheaper than English
  // has room for a bar pointing left.
  const GRID = [1, 2, 4, 8, 16].map((v) => ({ v, x: taxAxisPosition(v) }))
  const ENGLISH_X = taxAxisPosition(1)

  // The same forty rows by name, for the reader looking for their own.
  const BY_NAME = [...UDHR_ARTICLE1].sort((a, b) => a.name.localeCompare(b.name, 'en'))
  const uid = $props.id()

  const lang = $derived(UDHR_ARTICLE1.find((l) => l.code === selected)!)

  // Stats for the currently-selected language (drives the read-out below).
  let stats = $state<LangStats | null>(null)
  let statsEncoding = $state<EncodingName | null>(null)
  let failed = $state(false)
  $effect(() => {
    if (!visible) return
    const code = selected
    const enc = encoding
    let cancelled = false
    failed = false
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
          failed = true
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
    pinned = null // a pinned readout would stay on the row the keys just left
    const code = ordered[next].code
    selected = code
    const group = (event.currentTarget as HTMLElement).parentElement
    group?.querySelector<HTMLElement>(`[data-testid="lang-${code}"]`)?.focus({ preventScroll: true })
  }

  // The chart scrolls inside its own box so the tokenizer controls and the
  // passage stay within a screen of it. It opens at the top, on the costliest
  // rows; once the reader has chosen, bring the selected row into view when
  // the selection or the tokenizer changes, or the ranking first arrives,
  // moving only the box, never the page. The marks arriving later do not
  // re-run this, so a box the reader has scrolled stays where it is.
  let box = $state<HTMLElement | null>(null)
  const rankedNow = $derived(Boolean(ratios[encoding]))
  const opening = untrack(() => ({ selected, encoding }))
  let chosen = false
  $effect(() => {
    const code = selected
    const enc = encoding // read on every run, so a later change re-runs this
    chosen ||= code !== opening.selected || enc !== opening.encoding
    void rankedNow
    if (!box || !chosen) return
    const row = box.querySelector<HTMLElement>(`[data-testid="lang-${code}"]`)
    if (!row) return
    const head = box.querySelector<HTMLElement>('.axis')?.offsetHeight ?? 0
    const top = row.offsetTop - head
    const bottom = row.offsetTop + row.offsetHeight
    if (top < box.scrollTop || bottom > box.scrollTop + box.clientHeight) {
      box.scrollTop = top - (box.clientHeight - head - row.offsetHeight) / 2
    }
  })

  const encLabel = $derived(ENCODINGS.find((e) => e.id === encoding)!.label)
  const otherEncodings = $derived(ENCODINGS.filter((e) => e.mark && e.id !== encoding))
  let hovered = $state<string | null>(null)
  let pinned = $state<string | null>(null)
  const shown = $derived(ordered.find((l) => l.code === (hovered ?? pinned) && (l.ratio !== null || l.marks.length)))
  const exactRatio = (ratio: number) => `${ratio.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 2 })}×`
  let figure = $state<HTMLElement>()
  let figureWidth = $state(0)
  let scrollTop = $state(0)
  let tipWidth = $state(0)
  let tipHeight = $state(0)
  let tip = $state<{ left: number; top: number; above: boolean } | null>(null)
  $effect(() => {
    const el = figure
    if (!el) return
    figureWidth = el.clientWidth
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(() => (figureWidth = el.clientWidth))
    observer.observe(el)
    return () => observer.disconnect()
  })
  $effect(() => {
    // Measure after reordering the DOM and whenever the ledger scrolls.
    void scrollTop
    const room = figureWidth
    const row = shown && box?.querySelector(`[data-testid="lang-${shown.code}"]`)
    if (!row || !figure || !box) {
      tip = null
      return
    }
    const chart = figure.getBoundingClientRect()
    const viewport = box.getBoundingClientRect()
    const bounds = row.getBoundingClientRect()
    const header = box.querySelector('.axis')?.getBoundingClientRect()
    const top = Math.max(bounds.top, header?.bottom ?? viewport.top) - chart.top
    const bottom = Math.min(bounds.bottom, viewport.bottom) - chart.top
    if (viewport.height > 0 && bottom <= top) {
      tip = null
      return
    }
    const middle = bounds.left - chart.left + bounds.width / 2
    const left = Math.min(Math.max(middle - tipWidth / 2, 0), Math.max(room - tipWidth - 1, 0)) // 1 px: offsetWidth rounds
    const above = top >= tipHeight + 4
    tip = { left, top: above ? top - 4 : bottom + 4, above }
  })

  // The selected language on the other GPT tokenizers, printed under the
  // passage so the hover card is not the only way to read the marks.
  const others = $derived(
    selected === 'en' ? [] : (ordered.find((l) => l.code === selected)?.marks ?? []),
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
    of the most widely translated texts. Choose a tokenizer, then select a row
    to see its passage cut into tokens.
  </p>

  <!-- Buttons for the tokenizers where there is room, a select on a phone,
       and the alphabetical way into the forty rows. -->
  <div class="controls">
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
    <div class="pick pick--encoding">
      <label for={`${uid}-encoding`}>Tokenizer</label>
      <select id={`${uid}-encoding`} bind:value={encoding}>
        {#each ENCODINGS as e (e.id)}
          <option value={e.id}>{e.label}</option>
        {/each}
      </select>
    </div>
    <div class="pick">
      <label for={`${uid}-language`}>Find your language</label>
      <select id={`${uid}-language`} bind:value={selected} onchange={() => (pinned = null)}>
        {#each BY_NAME as l (l.code)}
          <option value={l.code}>{l.name}</option>
        {/each}
      </select>
    </div>
  </div>

  <figure class="chart" bind:this={figure}>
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
    <p class="reading-key" data-testid="tax-key">
      Tokens for the passage relative to English, costliest first. Each bar
      starts at English, and each gridline doubles the count.
    </p>

    <div class="ledger" role="presentation" onpointerleave={() => (hovered = null)}>
    <div class="box" bind:this={box} onscroll={(event) => (scrollTop = event.currentTarget.scrollTop)}>
      <div class="axis" aria-hidden="true">
        <span></span>
        <span></span>
        <span class="scale">
          {#each GRID as g (g.v)}
            <span class="tick" class:minor={g.v === 2 || g.v === 8} style:left={`${g.x}%`}
              >{g.v}×{g.v === 1 ? ' English' : ''}</span
            >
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
            class:reading={shown?.code === l.code}
            role="radio"
            aria-checked={selected === l.code}
            tabindex={selected === l.code ? 0 : -1}
            onkeydown={onLangKeydown}
            onclick={() => {
              selected = l.code
              pinned = pinned === l.code ? null : l.code
            }}
          >
            <span class="letter" lang={l.code} aria-hidden="true">{l.letter}</span>
            <span class="name">{l.name}</span><span class="sr-only">, script family {l.familyLabel}; </span>
            <span class="track" aria-hidden="true">
              {#each GRID as g (g.v)}
                <span class="grid" class:base={g.v === 1} style:left={`${g.x}%`}></span>
              {/each}
              {#if l.ratio !== null}
                <span
                  class="bar"
                  class:none={l.ratio === 1}
                  style:left={`${Math.min(taxAxisPosition(l.ratio), ENGLISH_X)}%`}
                  style:width={`${Math.abs(taxAxisPosition(l.ratio) - ENGLISH_X)}%`}
                ></span>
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
            <span
              class="hit"
              data-testid={`multilingual-hit-${l.code}`}
              aria-hidden="true"
              onpointerenter={(event) => { if (event.pointerType !== 'touch') hovered = l.code }}
            ></span>
          </button>
        {/each}
      </div>
    </div>

    {#if shown && tip}
      <div
        class="tip"
        class:above={tip.above}
        data-testid="multilingual-tip"
        aria-hidden="true"
        bind:offsetWidth={tipWidth}
        bind:offsetHeight={tipHeight}
        style:left={`${tip.left}px`}
        style:top={`${tip.top}px`}
      >
        <strong>{shown.name} · tokens vs. English</strong>
        {#if shown.ratio !== null}<span>{encLabel}: {exactRatio(shown.ratio)}</span>{/if}
        {#each shown.marks as m (m.enc)}
          <span>{m.label}: {exactRatio(m.ratio)}</span>
        {/each}
      </div>
    {/if}
    </div>

  <!-- On a small screen the selected row can be out of the box, so the chips
       carry their own name. The group below voices it. -->
  <p class="passage-name" data-testid="tax-passage-name" aria-hidden="true">{lang.name}</p>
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

  <p class="ratio" data-testid="tax-readout">
      {#if !fresh}
        {failed ? '' : `Counting with ${encLabel}…`}
      {:else if selected === 'en'}
        English is the baseline:
        <strong data-testid="tax-tokens">{stats!.tokens}</strong> tokens,
        <span data-testid="tax-cpt">{(stats!.chars / stats!.tokens).toFixed(1)}</span> characters
        per token.
      {:else}
        {@const englishTokens = Math.round(stats!.tokens / stats!.ratioVsEnglish)}
        {@const cheaper = stats!.tokens < englishTokens}
        For this passage, {stats!.name} needs
        <strong data-testid="tax-tokens">{stats!.tokens}</strong> tokens to
        English’s {englishTokens},
        <strong data-testid="tax-ratio">{stats!.ratioVsEnglish.toFixed(1)} times</strong>
        {#if !cheaper && encoding !== 'gpt2'}
          as many. Text that ran at this ratio throughout would cost
          that many times as much to send, and
          <span data-testid="tax-window">a context window would hold about
          <strong>{windowPct}%</strong> as much of it as of English.</span>
        {:else}
          as many:{#if encoding !== 'gpt2'}{' '}here the input bill is smaller than for English, and{/if}
          <span data-testid="tax-window">{cheaper ? 'a' : 'any'} context window holds {windowPct < 90 ? 'only ' : ''}about
          <strong>{windowPct}%</strong> as much content in {stats!.name} as in English.</span>
        {/if}
        {#if !DENSE_SCRIPTS.has(lang.scriptCode)}Each {stats!.name} token carries
        <span data-testid="tax-cpt">{(stats!.chars / stats!.tokens).toFixed(1)}</span> characters
        on average.{/if}
        {#if selected === 'am' && encoding === 'o200k'}<span data-testid="tax-letters"
          >GPT-4o gives no letter in this Amharic passage a token of its own.</span
        >{/if}
        {#if !cheaper && encoding !== 'gpt2'}
          One short passage is a small sample, so count your own text.
        {/if}
      {/if}
  </p>
  {#if others.length}
    <p class="others" data-testid="tax-others">
      Same passage against English:
      {#each others as m (m.enc)}
        <span class="other"
          ><span class={`glyph glyph--${m.enc}`} aria-hidden="true"></span>{m.label}
          <strong>{fmtRatio(m.ratio)}</strong></span
        >
      {/each}
    </p>
  {/if}

    <figcaption>
      GPT-4o narrows
      GPT-4’s gap for every language. Gemma 4 has the mildest worst case, under
      three times English. Qwen and DeepSeek, both from Chinese labs, need
      almost a fifth fewer tokens for Chinese than for English.
    </figcaption>
  </figure>

  <!-- §10's field guide cites these figures. -->
  <p data-testid="tax-rule">
    A common rule of thumb says four characters to a token. On GPT-4o’s
    tokenizer the English version of the passage averages 5.2, the Chinese and
    Japanese versions only about 1.2, the Thai 2.1 and the Amharic 0.5.
  </p>

  <p data-testid="tax-studies">
    Larger studies also find that many languages need far more tokens than
    English. With the tokenizer that GPT-4 and ChatGPT shared in 2023, Shan, a
    language of Myanmar, can need 15 times as many tokens as English for the
    same text (<a
      href="https://arxiv.org/abs/2305.15425"
      target="_blank"
      rel="noreferrer">Petrov et al. 2023<span class="sr-only"> (opens in a new tab)</span></a
    >).
    Speakers of many of the costlier languages pay more for poorer results (<a
      href="https://arxiv.org/abs/2305.13707"
      target="_blank"
      rel="noreferrer">Ahia et al. 2023<span class="sr-only"> (opens in a new tab)</span></a
    >),
    and across 16 African languages, models score lower where text needs more
    tokens per word (<a
      href="https://arxiv.org/abs/2509.05486"
      target="_blank"
      rel="noreferrer">Lundin et al. 2025<span class="sr-only"> (opens in a new tab)</span></a
    >).
  </p>

  <p data-testid="tax-nfc">
    Part of a language’s cost can come from how its text is encoded. The
    passages here come from the Unicode UDHR project, which stores each
    Vietnamese tone mark as a character of its own. Unicode normalization (NFC)
    merges each mark into its letter: the text looks the same on screen, and
    the Vietnamese passage drops from 112 GPT-4o tokens to 50. Every passage
    here is normalized this way. Amharic allows a separate saving that NFC does
    not make: typed with ordinary spaces instead of the traditional word mark
    ፡, its passage takes 187 GPT-4o tokens instead of 206.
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
    --fam-greek-cyrillic: #4b6432;
    --fam-arabic-hebrew: #7a5510;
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

  .controls {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem 1rem;
    align-items: center;
    margin: 1rem 0 0.5rem;
  }
  .encodings {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
  }
  .pick {
    display: flex;
    flex-wrap: wrap;
    gap: 0.2rem 0.4rem;
    align-items: center;
    min-width: 0;
    font-size: 0.92rem;
  }
  .pick label {
    font-size: 0.92rem;
  }
  .pick select {
    font: inherit;
    max-width: 100%;
    padding: 0.15rem 0.3rem;
    border: 1px solid var(--control-line, var(--ink-soft));
    border-radius: 4px;
    background: var(--parchment-light);
    color: inherit;
  }
  .pick--encoding {
    display: none;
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
    position: relative;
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

  .reading-key {
    margin: 0 0 0.5rem;
    font-size: 0.85rem;
    line-height: 1.45;
    color: var(--ink-soft);
  }

  /* The rows, a 1880s ledger of ruled lines: name, track, ratio. */
  .box {
    position: relative;
    max-height: min(22rem, 48vh);
    overflow-x: hidden;
    overflow-y: auto;
    border-top: 1px solid var(--line);
    border-bottom: 1px solid var(--line);
  }
  /* With a mouse, wheeling to the end of the ledger does not run on into the
   * page. A finger must be able to carry on down. */
  @media (pointer: fine) {
    .box {
      overscroll-behavior: contain;
    }
  }
  .axis,
  .row {
    position: relative;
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
    white-space: nowrap;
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
  .row.reading {
    background: var(--parchment-dark);
    box-shadow: inset 0 0 0 1px var(--line);
  }
  .hit {
    position: absolute;
    inset: 0;
    cursor: pointer;
  }
  .tip {
    position: absolute;
    z-index: 2;
    pointer-events: none;
    display: flex;
    flex-direction: column;
    gap: 0.05rem;
    box-sizing: border-box;
    width: max-content;
    max-width: 100%;
    padding: 0.3rem 0.55rem;
    border: 1px solid var(--rust);
    border-radius: 4px;
    background: var(--parchment-light);
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.18);
    font-family: var(--serif);
    font-size: 0.8rem;
    line-height: 1.35;
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
  }
  .tip.above { transform: translateY(-100%); }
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
  .grid.base {
    border-left: 2px solid var(--ink-soft);
    margin-left: -1px;
    opacity: 1;
  }
  .bar {
    position: absolute;
    top: 0.2rem;
    height: 0.6rem;
    min-width: 2px;
    background: var(--fam);
  }
  .bar.none {
    min-width: 0;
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

  /* A phone: two selects, each labelled on its own line of the form, a
   * narrower name column and a shorter box keep the controls and the passage
   * within one screen of the chart. */
  @media (max-width: 600px) {
    .controls {
      display: grid;
      /* A narrow label column (the longer label takes two lines) leaves the
       * longest tokenizer name room to show whole. */
      grid-template-columns: 4.9rem minmax(0, 1fr);
      gap: 0.4rem;
      align-items: center;
    }
    .encodings {
      display: none;
    }
    .pick--encoding,
    .pick {
      display: contents;
      font-size: 0.92rem;
      line-height: 1.2;
    }
    .pick select {
      width: 100%;
      min-height: 2.4rem;
      padding-inline: 0.1rem;
    }
    .tick.minor {
      display: none;
    }
  }
  /* The narrowest phones: "1× English" centred on its line would run into
   * "4×", so it ends just past the line and grows into the empty name column. */
  @media (max-width: 400px) {
    .tick:first-child {
      transform: translateX(calc(-100% + 0.7em));
    }
  }
  @media (max-width: 520px) {
    .axis,
    .row {
      grid-template-columns: 1.2rem minmax(0, 5.6rem) minmax(0, 1fr) 2.2rem;
      column-gap: 0.3rem;
    }
    .box {
      max-height: min(15rem, 34vh);
    }
    /* A long name takes a second line rather than being cut short. */
    .name {
      overflow: visible;
      white-space: normal;
      line-height: 1.2;
    }
    .legend,
    .key {
      gap: 0.1rem 0.6rem;
      font-size: 0.74rem;
    }
  }

  .passage-name {
    margin: 1rem 0 0.2rem;
    font-size: 0.82rem;
    color: var(--ink-soft);
  }
  .passage {
    margin: 0 0 1rem;
  }
  .passage :global(.token) {
    unicode-bidi: isolate;
  }
  .ratio {
    line-height: 1.5;
    min-height: 3em;
  }
  .others {
    display: flex;
    flex-wrap: wrap;
    gap: 0.2rem 1rem;
    align-items: center;
    font-size: 0.9rem;
    font-variant-numeric: tabular-nums;
  }
  .other {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    white-space: nowrap;
  }
  figcaption {
    margin-top: 0.75rem;
  }
</style>
