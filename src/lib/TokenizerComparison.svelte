<script lang="ts">
  import { untrack } from 'svelte'
  import SectionRef from './SectionRef.svelte'
  import TokenizedTextComponent from './TokenizedText.svelte'
  import TokenInspector from './TokenInspector.svelte'
  import Announce from './Announce.svelte'
  import CopyTextLink from './CopyTextLink.svelte'
  import { countTokens, isEncodingLoaded, type EncodingName, type Token } from './tokenize'
  import { COMPARE_PRESETS as PRESETS } from './data/defaultTexts'
  import { downloadBytes, formatMegabytes, pendingVocabularies } from './loadState.svelte'
  import { intent, preloadOnScreen } from './intent'
  import { readTextParam } from './urlState'
  import { whenSectionNear } from './inView'
  import { sharedPin } from './sharedPin.svelte'

  let visible = $state(false)
  let TokenizedText = $state<typeof TokenizedTextComponent | null>(null)
  $effect(() => whenSectionNear('comparison', () => {
    visible = true
    TokenizedText = TokenizedTextComponent
  }, 'text'))

  const DEFAULT = PRESETS[0].text
  // Seeded from a shared link; CopyTextLink writes one only on request.
  let text = $state(readTextParam('text') ?? DEFAULT)

  // Phones fold the earlier generations' chip columns (see the media query).
  let earlierShown = $state(false)

  // One shared inspector strip under all the columns (see TokenizedText),
  // and so one pin across them.
  let active = $state<Token | null>(null)
  const pin = sharedPin()

  // Two rows: the newer tokenizers, then earlier generations. o200k is GPT-4o's tokenizer, which GPT-5 still uses. Gemma 4
  // uses "the same tokenizer as Gemini Team (2025)" (Gemma 4 report), and
  // Google's SDK counts Gemini 3.1 and 3.5 tokens with it; no current Gemini
  // model is documented as using it, so the column is named for Gemma.
  type Group = 'today' | 'earlier'
  const COLUMNS: { id: EncodingName; label: string; group: Group }[] = [
    { id: 'o200k', label: 'GPT-4o/GPT-5', group: 'today' },
    { id: 'gemma4', label: 'Gemma 4', group: 'today' },
    { id: 'qwen35', label: 'Qwen 3.5+', group: 'today' },
    { id: 'deepseek4', label: 'DeepSeek V4', group: 'today' },
    { id: 'gpt2', label: 'GPT-2', group: 'earlier' },
    { id: 'cl100k', label: 'GPT-4', group: 'earlier' },
    { id: 'llama3', label: 'Llama 3', group: 'earlier' },
  ]
  const ORDER = COLUMNS.map((c) => c.id) // o200k first
  const GROUPS: { id: Group; label: string }[] = [
    { id: 'today', label: 'Newer' },
    { id: 'earlier', label: 'Earlier generations' },
  ]

  // Token count per column (each encoding lazy-loads independently). A
  // column whose tokenizer never arrives counts "?" instead of "…" forever.
  let counts = $state<Partial<Record<EncodingName, number>>>({})
  let failed = $state<Partial<Record<EncodingName, boolean>>>({})
  $effect(() => {
    if (!visible) return
    const current = text
    let cancelled = false
    for (const col of COLUMNS) {
      if (!isEncodingLoaded(col.id, current)) {
        const { [col.id]: _old, ...rest } = untrack(() => counts)
        counts = rest
      }
      countTokens(current, col.id).then(
        (n) => {
          if (cancelled) return
          counts = { ...counts, [col.id]: n }
          failed = { ...failed, [col.id]: false }
        },
        () => {
          if (cancelled) return
          const { [col.id]: _stale, ...rest } = counts
          counts = rest
          failed = { ...failed, [col.id]: true }
        },
      )
    }
    return () => {
      cancelled = true
    }
  })

  // The bars' caption: which tokenizer needs the most tokens for this text,
  // which the fewest, and the ratio. The counts themselves are printed on the
  // bars. Computed only once every count is in, so it never compares a stale
  // column with a fresh one.
  const listNames = (names: string[]) =>
    names.length < 3 ? names.join(' and ') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`
  const summary = $derived.by(() => {
    const ns = COLUMNS.map((c) => counts[c.id])
    if (ns.some((n) => n === undefined)) return null
    const nums = ns as number[]
    const max = Math.max(...nums)
    const min = Math.min(...nums)
    const most = COLUMNS.filter((_, i) => nums[i] === max).map((c) => c.label)
    const fewest = COLUMNS.filter((_, i) => nums[i] === min).map((c) => c.label)
    // Empty input: "All need 0 tokens" says nothing (re-grade 4, P3-5).
    if (max === 0) return null
    if (max === min) return 'All seven tokenizers need the same number of tokens for this text.'
    const need = most.length === 1 ? 'needs' : 'need'
    if (min === 0) return `${listNames(most)} ${need} the most tokens for this text; ${listNames(fewest)} none.`
    const ratio = (max / min).toFixed(1)
    return `${listNames(most)} ${need} ${ratio} times as many tokens as ${listNames(fewest)} for this text.`
  })

  // The bars under the text box: each tokenizer's count against the largest.
  // All seven rows are there from the start ("…" until a tokenizer answers),
  // so the chips below do not jump as the counts arrive.
  // While a table is still on its way the bars keep the last full scale, so
  // the ones already drawn do not move as each further column arrives.
  const arrivedMax = $derived(Math.max(1, ...COLUMNS.map((c) => counts[c.id] ?? 0)))
  let fullMax = 1
  const barMax = $derived.by(() => {
    if (COLUMNS.some((c) => counts[c.id] === undefined)) return Math.max(fullMax, arrivedMax)
    return (fullMax = arrivedMax)
  })

  // One announcement for all the downloads an edit sets off.
  const waitingBytes = $derived(
    COLUMNS.filter((c) => counts[c.id] === undefined && pendingVocabularies.has(c.id))
      .reduce((sum, c) => sum + downloadBytes(c.id), 0),
  )
  let announced = $state('')
  $effect(() => {
    if (!waitingBytes) announced = ''
    else if (!untrack(() => announced))
      announced = `Loading the tokenizers for your text, ${formatMegabytes(waitingBytes)}, once`
  })
  const barsLabel = $derived(
    COLUMNS.map((c) => {
      const n = counts[c.id]
      if (n === undefined) return `${c.label} ${failed[c.id] ? 'unavailable' : 'still loading'}`
      return `${c.label} ${n} token${n === 1 ? '' : 's'}`
    }).join(', '),
  )

  // Shade a column's chips only when they overflow: on a box that fits, the
  // shading's cover layers show as flat bars on the dotted parchment. The box
  // stops growing at its cap, so the chip row inside is watched too.
  // Run as an attachment, so it runs again once the chip rows are there.
  function scrollShade(column: HTMLElement) {
    if (!TokenizedText || typeof ResizeObserver === 'undefined') return
    const box = column.querySelector('[data-testid="chips-box"]')
    const chips = box?.querySelector('[data-testid="tokenized"]')
    if (!box || !chips) return
    const observer = new ResizeObserver(() =>
      column.toggleAttribute('data-scrolls', box.scrollHeight > box.clientHeight))
    observer.observe(box)
    observer.observe(chips)
    return () => observer.disconnect()
  }

  // Spoken after an edit: the counts in column order, once all are in.
  const spoken = $derived(
    COLUMNS.every((c) => counts[c.id] !== undefined)
      ? COLUMNS.map((c) => `${c.label} ${counts[c.id]} token${counts[c.id] === 1 ? '' : 's'}`).join(', ')
      : '',
  )

  // Bar count labels sit just past each bar's end. The bars scale to the
  // track minus room for the longest label, so the longest bar still leaves
  // space for its number on a 360 px phone (a 0.7 rem tabular digit is about
  // 0.4 rem wide; overestimated).
  const labelReserve = $derived(`${(Math.max(1, ...COLUMNS.map((c) => (counts[c.id] ?? 0).toLocaleString('en-US').length)) * 0.42 + 0.5).toFixed(2)}rem`)
</script>

<div class="compare">
  <div class="presets" role="group" aria-label="Example texts" use:intent={ORDER}>
    {#each PRESETS as preset (preset.name)}
      <button type="button" aria-pressed={text === preset.text} data-testid={`preset-${preset.name}`} onclick={() => (text = preset.text)}>{preset.name}</button>
    {/each}
  </div>
  <label class="field">
    <span class="label">Type some text to compare how the tokenizers split it.</span>
    <textarea data-testid="compare-input" rows="2" bind:value={text} use:intent={ORDER} use:preloadOnScreen={'o200k'}></textarea>
  </label>
  {#if text !== ''}
    <figure class="bars" data-testid="compare-bars">
      <div class="bar-rows" role="img" aria-label={`Tokens for this text: ${barsLabel}`}>
        {#each COLUMNS as col (col.id)}
          {@const n = counts[col.id]}
          <div class="bar-row">
            <span class="bar-name">{col.label}</span>
            <span class="bar-track">
              <span class="bar" class:bar--none={n === undefined} data-testid={`bar-${col.id}`} style:--share={(n ?? 0) / barMax} style:--reserve={labelReserve}></span>
              <span class="bar-count" data-testid={`bar-count-${col.id}`}>{n?.toLocaleString('en-US') ?? (failed[col.id] ? '?' : '…')}</span>
            </span>
          </div>
        {/each}
      </div>
      <figcaption data-testid={summary ? 'compare-summary' : undefined}>{summary ?? ''}</figcaption>
    </figure>
  {/if}
  <CopyTextLink param="text" section="comparison" value={text} />

  {#each GROUPS as g (g.id)}
  <h3 class="group-label" data-testid={`group-${g.id}`}>{g.label}</h3>
  {#if g.id === 'earlier'}
    <button
      type="button"
      class="unfold"
      data-testid="toggle-earlier"
      aria-expanded={earlierShown}
      aria-controls="compare-earlier"
      onclick={() => (earlierShown = !earlierShown)}>{earlierShown ? 'Hide their chips' : 'Show their chips'}</button>
  {/if}
  <div
    class="columns"
    class:earlier={g.id === 'earlier'}
    class:folded={g.id === 'earlier' && !earlierShown}
    id={`compare-${g.id}`}
  >
    {#each COLUMNS.filter((c) => c.group === g.id) as col (col.id)}
      <div class="column" data-testid={`col-${col.id}`} {@attach scrollShade}>
        <header class="col-head">
          <span class="model">{col.label}</span>
          <span class="count">
            <strong data-testid={`count-${col.id}`}>{counts[col.id] ?? (failed[col.id] ? '?' : '…')}</strong>
            token{counts[col.id] === 1 ? '' : 's'}
          </span>
        </header>
        <TokenizedText
          {text}
          encoding={col.id}
          inspector={false}
          label={col.label}
          {pin}
          quiet
          onhover={(t) => (active = t)}
        />
      </div>
    {/each}
  </div>
  {/each}
  <TokenInspector token={active} />
  <Announce text={spoken} />
  <span class="sr-only" aria-live="polite" aria-atomic="true" data-testid="compare-loading">{announced}</span>
  <p class="legend muted">
    Byte fragments (<SectionRef n={2} />) are drawn as hatched
    <span class="chip-demo">◌</span> segments under the character they spell.
    {#if text.includes('\u200d')}Chips labelled <span class="zwj-demo">ZWJ</span> hold a zero-width
      joiner, an invisible character that glues neighboring emoji into one: it is what makes
      👨 👩 👧 👦 a single family.{/if}
  </p>
</div>

<style>
  .zwj-demo {
    font-family: var(--display, serif);
    font-size: 0.75em;
    letter-spacing: 0.03em;
  }
  .presets {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    margin-bottom: 0.65rem;
  }
  .presets button {
    font: inherit;
    font-size: 0.82rem;
    color: var(--ink-soft);
    background: var(--parchment-light);
    border: 1px solid var(--line);
    border-radius: 3px;
    padding: 0.3rem 0.55rem;
    cursor: pointer;
  }
  /* One selected state across the page: the ink fill of §5 and §7. */
  .presets button[aria-pressed='true'] {
    color: var(--parchment-light);
    background: var(--ink);
    border-color: var(--ink);
  }
  .field {
    display: block;
  }
  .label {
    display: block;
    font-weight: 600;
    margin-bottom: 0.25rem;
  }
  textarea {
    width: 100%;
    font: inherit;
    padding: 0.5rem;
    box-sizing: border-box;
  }
  .group-label {
    font-size: 0.82rem;
    font-weight: 600;
    font-variant: small-caps;
    letter-spacing: 0.04em;
    color: var(--ink-soft);
    margin: 1rem 0 0;
  }
  .columns {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1rem;
    margin-top: 0.4rem;
  }
  @media (min-width: 900px) {
    .columns {
      grid-template-columns: repeat(4, minmax(0, 1fr));
    }
  }
  .column {
    min-width: 0;
    border: 1px solid rgba(0, 0, 0, 0.15);
    border-radius: 4px;
    padding: 0.55rem;
  }
  /* Name above count: a four-across column is too narrow for
     "GPT-4o/GPT-5 23 tokens" on one line, and stacking every header keeps
     the chip rows of neighbouring columns level. */
  .col-head {
    display: flex;
    flex-direction: column;
    margin-bottom: 0.5rem;
    gap: 0.05rem;
  }
  .model {
    font-weight: 600;
    overflow-wrap: anywhere;
  }
  .count {
    font-size: 0.78rem;
    color: var(--ink-soft);
    white-space: nowrap;
  }
  /* Tighter chips than elsewhere, so each column holds the default text.
     A block, so its height can be observed (see scrollShade). */
  .column :global(.tokenized) {
    display: block;
    font-size: 0.85rem;
    line-height: 1.75;
  }
  /* A pasted page must not stretch §4: every column scrolls in its own box.
     The cap clears the longest default column (GPT-2, 52 tokens), whose
     chips wrap to about 24 rem where the columns are narrowest. */
  .column :global([data-testid='chips-box']) {
    max-height: 26rem;
    overflow-y: auto;
    padding: 2px;
  }
  /* The box clips whatever leaves it, so a chip's focus ring goes inside. */
  .column :global([role='option']:focus-visible) {
    outline-offset: -2px;
  }
  /* The shading at the edges of an overflowing column shows there is more to
     scroll to. */
  .column:global([data-scrolls]) :global([data-testid='chips-box']) {
    background:
      linear-gradient(var(--parchment), transparent) top / 100% 1.4rem no-repeat local,
      linear-gradient(transparent, var(--parchment)) bottom / 100% 1.4rem no-repeat local,
      linear-gradient(var(--line), transparent) top / 100% 0.5rem no-repeat scroll,
      linear-gradient(transparent, var(--line)) bottom / 100% 0.5rem no-repeat scroll;
  }
  .unfold {
    display: none;
    font: inherit;
    font-size: 0.82rem;
    color: var(--ink-soft);
    background: var(--parchment-light);
    border: 1px solid var(--line);
    border-radius: 3px;
    padding: 0.3rem 0.55rem;
    margin-top: 0.4rem;
    cursor: pointer;
  }
  @media (max-width: 600px) {
    .unfold {
      display: inline-block;
    }
    .columns.folded {
      display: none;
    }
  }
  .bars {
    margin: 0.5rem 0 0.6rem;
  }
  /* Room for the summary while it waits for the last count. */
  .bars figcaption {
    min-height: 2.8em;
  }
  .bar-row {
    display: grid;
    grid-template-columns: 7rem 1fr;
    gap: 0.5rem;
    align-items: center;
    font-size: 0.85rem;
    padding: 0.1rem 0;
  }
  .bar-track {
    display: flex;
    align-items: center;
    min-width: 0;
  }
  .bar {
    position: relative;
    display: block;
    width: calc((100% - var(--reserve)) * var(--share));
    height: 0.7rem;
    background: var(--rust-soft, var(--rust));
    border: 1px solid var(--rust);
    border-radius: 2px;
    box-sizing: border-box;
    flex-shrink: 0;
  }
  .bar--none {
    visibility: hidden;
  }
  .bar-count {
    font-family: var(--serif);
    font-size: 0.7rem;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    flex-shrink: 0;
    margin-left: 4px;
    color: var(--ink-soft);
  }
  .bars figcaption {
    margin-top: 0.3rem;
    min-height: 1.45em;
    font-size: 0.85rem;
    line-height: 1.45;
    color: var(--ink-soft);
  }
  /* On a phone the summary takes two lines: hold both while loading. */
  @media (max-width: 600px) {
    .bars figcaption {
      min-height: 2.9em;
    }
  }
  .legend {
    font-size: 0.85rem;
    line-height: 1.5;
  }
  .chip-demo {
    border: 1px dashed var(--rust);
    border-radius: 3px;
    padding: 0 0.25em;
    color: var(--rust);
    font-family: var(--mono, monospace);
  }
</style>
