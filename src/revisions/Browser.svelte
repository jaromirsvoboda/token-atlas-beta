<script lang="ts">
  import { onMount, tick, untrack } from 'svelte'
  import Frame from './Frame.svelte'
  import { decisionsText, loadNotes, saveNotes, VERDICTS, type Verdict } from './decisions'
  import type { Found } from './find'
  import { KINDS, SECTIONS, type Change, type Kind, type Log } from './schema'
  import { asset } from '../lib/asset'

  let { log, onLock }: { log: Log; onLock: () => void } = $props()

  type Mode = 'before' | 'after' | 'side' | 'whole'
  type Status = Found['how'] | 'unbuilt'
  type Side = 'before' | 'after'

  const versions = untrack(() => new Map(log.versions.map((v) => [v.id, v])))
  // The order of the list, which is also the order of next and previous.
  const ordered: Change[] = untrack(() => SECTIONS.flatMap((s) => log.changes.filter((c) => c.section === s.id)))

  const url = (id: string) => (versions.get(id)?.commit === null ? asset('') : asset(`versions/${id}/`))
  const label = (id: string) => versions.get(id)?.label ?? id

  let notes = $state(loadNotes())
  let storageFailed = $state(false)
  let mode = $state<Mode>('after')
  let selected = $state.raw<Change | null>(null)
  let kind = $state<Kind | ''>('')
  let query = $state('')
  let linked = $state(true)
  let wholeVersion = $state(untrack(() => log.versions.at(-1)!.id))
  let status = $state<Record<string, Status>>({})
  let announcement = $state('')
  let copied = $state('')
  let manualCopy = $state('')
  let narrow = $state(false)
  // Open beside the stage; folded on a phone, where it covers the page.
  let aboutOpen = $state(true)
  $effect(() => {
    aboutOpen = !narrow
  })
  /** On a phone the list and the stage take turns. */
  let view = $state<'list' | 'stage'>('list')

  let frames = $state<Record<Side, ReturnType<typeof Frame> | undefined>>({ before: undefined, after: undefined })
  let driver: Side = 'after'
  let heading = $state<HTMLElement>()
  let listElement = $state<HTMLElement>()

  const shown = $derived(
    ordered.filter((c) => {
      if (kind && c.kind !== kind) return false
      const q = query.trim().toLowerCase()
      return !q || [c.id, c.title, c.why, c.before, c.after, c.departs].some((t) => t?.toLowerCase().includes(q))
    }),
  )
  const groups = $derived(
    SECTIONS.map((s, i) => ({
      id: s.id,
      title: s.id === 'global' ? s.title : `${i + 1} · ${s.title}`,
      changes: shown.filter((c) => c.section === s.id),
    })).filter((g) => g.changes.length),
  )
  const seenCount = $derived(ordered.filter((c) => notes.seen.includes(c.id)).length)
  const decidedCount = $derived(ordered.filter((c) => notes.decisions[c.id]?.verdict).length)
  const position = $derived(selected ? shown.indexOf(selected) : -1)

  const target = (change: Change, side: Side) => ({
    key: `${change.id}:${side}`,
    section: change.section,
    locator: change.find[side],
  })

  const statusText: Record<Status, string> = {
    exact: '',
    section: 'Location not found, showing the section.',
    missing: 'Location not found: this version has no such section.',
    unbuilt: 'This version has not been built. Run npm run build:site.',
  }

  function persist() {
    storageFailed = !saveNotes($state.snapshot(notes))
  }

  function announce() {
    if (!selected) return
    announcement =
      mode === 'side'
        ? 'Showing both versions side by side.'
        : mode === 'whole'
          ? `Browsing the whole page, ${label(wholeVersion)}.`
          : `Showing ${mode}: ${label(mode === 'before' ? selected.from : selected.to)}.`
  }

  async function select(change: Change, focus = true) {
    if (selected !== change) status = {}
    selected = change
    if (mode === 'whole') mode = 'after'
    if (!notes.seen.includes(change.id)) {
      notes.seen.push(change.id)
      persist()
    }
    view = 'stage'
    announcement = `Change ${change.id}: ${change.title}`
    await tick()
    if (narrow && focus) heading?.focus()
    listElement?.querySelector('[aria-current="true"]')?.scrollIntoView?.({ block: 'nearest' })
  }

  function step(by: 1 | -1) {
    if (!shown.length) return
    const at = position < 0 ? (by > 0 ? 0 : shown.length - 1) : (position + by + shown.length) % shown.length
    const inFrame = document.activeElement?.tagName === 'IFRAME'
    void select(shown[at], false).then(() => inFrame && focusStage())
  }

  const focusStage = () => frames[mode === 'before' ? 'before' : 'after']?.element()?.focus()

  async function setMode(next: Mode) {
    const from = mode
    if (next === from) return
    // Flipping keeps the reader's place, measured from the change.
    const isSide = (m: Mode): m is Side => m === 'before' || m === 'after'
    const measured = isSide(from) ? from : isSide(next) ? next : null
    const offset = measured ? frames[measured]?.offset() : null
    const inFrame = document.activeElement?.tagName === 'IFRAME'
    mode = next
    announce()
    await tick()
    // Into or out of side by side the frames change width.
    if (from === 'side' || next === 'side') for (const s of ['before', 'after'] as const) frames[s]?.realign(offset ?? null)
    else if (offset != null && Math.abs(offset) > 4) frames[next as Side]?.setOffset(offset)
    if (isSide(next) && inFrame) focusStage()
  }

  const flip = () => {
    if (selected && (mode === 'before' || mode === 'after')) void setMode(mode === 'before' ? 'after' : 'before')
  }

  async function back() {
    view = 'list'
    await tick()
    listElement?.querySelector<HTMLElement>('[aria-current="true"]')?.focus()
  }

  // One handler for this window and for the two documents in the frames.
  function onKey(e: KeyboardEvent) {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return
    const t = e.target as Element | null
    if (t?.closest?.('input, textarea, select, [contenteditable], [role="slider"], [role="tablist"], [role="radiogroup"]')) return
    const key = e.key.toLowerCase()
    const inList = !!t && !!listElement?.contains(t)
    if (key === ' ' && t?.closest?.('button, summary, a, [role="button"]')) return
    if (key === 'b' || key === ' ') flip()
    else if (key === 'j' || key === 'arrowright' || (inList && key === 'arrowdown')) step(1)
    else if (key === 'k' || key === 'arrowleft' || (inList && key === 'arrowup')) step(-1)
    else return
    e.preventDefault()
  }

  // ── Linked scrolling, side by side: same section, same fraction into it. ──
  function follow(source: Side) {
    if (mode !== 'side' || !linked || source !== driver) return
    const from = frames[source]?.view()
    const to = frames[source === 'before' ? 'after' : 'before']?.view()
    if (!from || !to) return
    const sections = [...from.document.querySelectorAll('section[id]')]
    const here = sections.filter((s) => s.getBoundingClientRect().top <= 1).at(-1)
    let top: number
    if (!here) {
      top = from.scrollY
    } else {
      const there = to.document.getElementById(here.id)
      if (!there) return
      const rect = here.getBoundingClientRect()
      const fraction = Math.min(1, -rect.top / Math.max(1, rect.height))
      const other = there.getBoundingClientRect()
      top = other.top + to.scrollY + fraction * other.height
    }
    to.scrollTo({ top, behavior: 'instant' })
  }

  // ── Verdicts ──
  function setVerdict(id: string, verdict: Verdict) {
    const d = (notes.decisions[id] ??= {})
    d.verdict = d.verdict === verdict ? undefined : verdict
    persist()
  }
  function setNote(id: string, note: string) {
    ;(notes.decisions[id] ??= {}).note = note
    persist()
  }

  async function copy() {
    manualCopy = ''
    const text = decisionsText(ordered, notes.decisions)
    if (!text) {
      copied = 'Nothing to copy yet: mark a change first.'
      return
    }
    try {
      await navigator.clipboard.writeText(text)
      copied = 'Copied.'
    } catch {
      copied = 'The browser refused the clipboard. Copy the text below.'
      manualCopy = text
    }
  }

  onMount(() => {
    const media = window.matchMedia?.('(max-width: 760px)')
    if (!media) return
    const update = () => (narrow = media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  })

  $effect(() => {
    if (narrow && mode === 'side') mode = 'after'
  })
</script>

<svelte:window onkeydown={onKey} />

<div class="revisions" class:stage-view={view === 'stage'}>
  <p class="sr-only" aria-live="polite" data-testid="announcement">{announcement}</p>

  <aside class="index" aria-label="Change list">
    <header>
      <h1>Revision log</h1>
      <button type="button" onclick={onLock}>Lock</button>
    </header>
    <div class="filters">
      <label>
        <span class="sr-only">Search changes</span>
        <input type="search" placeholder="Search changes" bind:value={query} />
      </label>
      <label>
        <span class="sr-only">Filter by kind</span>
        <select bind:value={kind}>
          <option value="">All kinds</option>
          {#each KINDS.filter((k) => log.changes.some((c) => c.kind === k)) as k}<option value={k}>{k}</option>{/each}
        </select>
      </label>
    </div>
    <p class="count" data-testid="count">
      {shown.length} of {ordered.length} changes · {seenCount} seen · {decidedCount} decided
    </p>
    <nav class="list" bind:this={listElement} aria-label="Changes by section">
      {#each groups as group (group.id)}
        <h2>{group.title}</h2>
        <ul>
          {#each group.changes as c (c.id)}
            <li>
              <button type="button" class="row" aria-current={selected === c} onclick={() => select(c)}>
                <span class="id">{c.id}</span>
                <span class="title">{c.title}</span>
                <span class="tags">
                  <span class="kind">{c.kind}</span>
                  {#if notes.decisions[c.id]?.verdict}<span class="verdict">{notes.decisions[c.id].verdict}</span>{/if}
                  {#if notes.seen.includes(c.id)}<span class="seen">seen</span>{/if}
                </span>
              </button>
            </li>
          {/each}
        </ul>
      {:else}
        <p class="empty">No change matches.</p>
      {/each}
    </nav>
    <div class="actions">
      <button type="button" onclick={copy}>Copy my decisions</button>
      <button
        type="button"
        onclick={() => {
          mode = 'whole'
          view = 'stage'
          announcement = `Browsing the whole page, ${label(wholeVersion)}.`
        }}>Browse whole page</button
      >
      <p role="status">{copied}</p>
      {#if manualCopy}<textarea readonly rows="4" aria-label="My decisions">{manualCopy}</textarea>{/if}
      {#if storageFailed}<p class="warn" role="alert">This browser will not store your verdicts. Copy them before leaving.</p>{/if}
    </div>
  </aside>

  <!-- Not a <section>: the essay's stylesheet spaces those apart. -->
  <div class="detail" role="region" aria-label="Selected change">
    {#if mode === 'whole'}
      <p class="hint">The page exactly as each version shipped. Scroll and try it.</p>
    {:else if selected}
      {@const change = selected}
      {@const decision = notes.decisions[change.id]}
      <h2 bind:this={heading} tabindex="-1">{change.id} · {change.title}</h2>
      <p class="meta">{change.kind} · {label(change.from)} to {label(change.to)}</p>
      {#each mode === 'side' ? (['before', 'after'] as const) : [mode] as side}
        {@const how = status[`${change.id}:${side}`]}
        {#if how && how !== 'exact'}
          <p class="warn" role="status" data-testid="not-found">{mode === 'side' ? `${side}: ` : ''}{statusText[how]}</p>
        {/if}
      {/each}
      {#if mode !== 'side' && !status[`${change.id}:${mode}`]}
        <p class="meta">Finding it on the page…</p>
      {/if}
      <details class="about" bind:open={aboutOpen}>
        <summary>Why, wording and your verdict{decision?.verdict ? `: ${decision.verdict}` : ''}</summary>
        <p>{change.why}</p>
        {#if change.departs}<p class="departs"><strong>Departs from an earlier decision.</strong> {change.departs}</p>{/if}
        {#if change.before}<h3>Before</h3>
          <blockquote>{change.before}</blockquote>{/if}
        {#if change.after}<h3>After</h3>
          <blockquote>{change.after}</blockquote>{/if}
        <div class="verdicts" role="group" aria-label="Your verdict">
          {#each VERDICTS as v}
            <button type="button" aria-pressed={decision?.verdict === v.id} onclick={() => setVerdict(change.id, v.id)}>{v.label}</button>
          {/each}
        </div>
        <label class="note">
          Note
          <textarea rows="2" value={decision?.note ?? ''} oninput={(e) => setNote(change.id, e.currentTarget.value)}></textarea>
        </label>
      </details>
    {:else}
      <p class="hint">Choose a change to see it on the page.</p>
      <dl>
        {#each log.versions as v}
          <dt>{v.label} · {v.date}</dt>
          <dd>{v.summary}</dd>
        {/each}
      </dl>
      <p class="hint keys">Keys: B or Space flips before and after; J and K, or the arrows, move through the changes.</p>
    {/if}
  </div>

  <main class="stage">
    <div class="bar">
      <button type="button" class="back" onclick={back}>Back to list</button>
      {#if mode === 'whole'}
        <label class="picker">
          Version
          <select bind:value={wholeVersion} onchange={() => (announcement = `Browsing the whole page, ${label(wholeVersion)}.`)}>
            {#each log.versions as v}<option value={v.id}>{v.label} ({v.date})</option>{/each}
          </select>
        </label>
        <button type="button" onclick={() => ((mode = 'after'), announce(), !selected && (view = 'list'))}>Return to changes</button>
      {:else}
        {#if !narrow}
        <div class="modes" role="group" aria-label="Which version">
          <button type="button" aria-pressed={mode === 'before'} disabled={!selected} onclick={() => setMode('before')}>Before</button>
          <button type="button" aria-pressed={mode === 'after'} disabled={!selected} onclick={() => setMode('after')}>After</button>
          <button type="button" aria-pressed={mode === 'side'} disabled={!selected} onclick={() => setMode('side')}>Side by side</button>
        </div>
        {/if}
        {#if mode === 'side'}
          <label class="linked"><input type="checkbox" bind:checked={linked} /> Scroll together by section</label>
        {/if}
        <div class="steps">
          <button type="button" onclick={() => step(-1)} aria-label="Previous change">←</button>
          <span>{position < 0 ? '–' : position + 1} / {shown.length}</span>
          <button type="button" onclick={() => step(1)} aria-label="Next change">→</button>
        </div>
      {/if}
    </div>

    <div class="frames" class:side={mode === 'side'}>
      {#if mode === 'whole'}
        <div class="pane"><Frame src={url(wholeVersion)} title={`Whole page, ${label(wholeVersion)}`} {onKey} /></div>
      {/if}
      {#if selected}
        {#each ['before', 'after'] as const as side}
          {@const id = side === 'before' ? selected.from : selected.to}
          {@const off = mode === 'whole' || (mode !== 'side' && mode !== side)}
          <div class="pane {side}" class:off>
            {#if mode === 'side'}<p class="caption">{side === 'before' ? 'Before' : 'After'}: {label(id)}</p>{/if}
            <Frame
              bind:this={frames[side]}
              src={url(id)}
              title={`${side === 'before' ? 'Before' : 'After'}: ${label(id)}`}
              hidden={off}
              target={target(selected, side)}
              {onKey}
              onStatus={(key, how) => (status[key] = how)}
              onScroll={() => follow(side)}
              onDrive={() => (driver = side)}
            />
          </div>
        {/each}
      {:else if mode !== 'whole'}
        <p class="hint placeholder">Nothing selected yet.</p>
      {/if}
    </div>

    {#if narrow && mode !== 'whole'}
      <div class="flipper" role="group" aria-label="Before or after">
        <button type="button" aria-pressed={mode === 'before'} disabled={!selected} onclick={() => setMode('before')}>Before</button>
        <button type="button" aria-pressed={mode === 'after'} disabled={!selected} onclick={() => setMode('after')}>After</button>
      </div>
    {/if}
  </main>
</div>

<style>
  .revisions {
    display: grid;
    grid-template-columns: 22rem minmax(0, 1fr);
    grid-template-rows: minmax(0, 1fr) fit-content(48%);
    grid-template-areas:
      'index stage'
      'detail stage';
    height: 100vh;
    height: 100dvh;
    font-size: 0.85rem;
    line-height: 1.45;
  }
  h1,
  .list h2 {
    font-family: var(--display);
    font-weight: 600;
  }
  button {
    min-height: 2.25rem;
    padding: 0.2rem 0.7rem;
    background: var(--parchment-light);
    border: 1px solid var(--line);
    border-radius: 4px;
    font-size: inherit;
    cursor: pointer;
  }
  button[aria-pressed='true'] {
    background: var(--ink);
    border-color: var(--ink);
    color: var(--parchment);
  }
  button:disabled {
    opacity: 0.5;
    cursor: default;
  }

  .index {
    grid-area: index;
    display: flex;
    flex-direction: column;
    min-height: 0;
    border-right: 1px solid var(--line);
  }
  .index header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0.5rem 0.75rem 0;
  }
  h1 {
    font-size: 1.1rem;
    margin: 0;
  }
  .filters {
    display: flex;
    gap: 0.4rem;
    padding: 0.5rem 0.75rem 0;
  }
  .filters label:first-child {
    flex: 1;
    min-width: 0;
  }
  .filters input {
    width: 100%;
  }
  .filters input,
  .filters select {
    min-height: 2.25rem;
  }
  .count {
    margin: 0;
    padding: 0.3rem 0.75rem;
    color: var(--ink-soft);
    border-bottom: 1px solid var(--line);
  }
  .list {
    flex: 1;
    overflow-y: auto;
    padding: 0 0.5rem 0.5rem;
  }
  .list h2 {
    font-size: 0.75rem;
    letter-spacing: 0.08em;
    margin: 0.8rem 0.25rem 0.25rem;
    color: var(--ink-soft);
  }
  ul {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .row {
    display: grid;
    grid-template-columns: 2.6rem minmax(0, 1fr);
    column-gap: 0.3rem;
    width: 100%;
    text-align: left;
    background: none;
    border-color: transparent;
    padding: 0.3rem 0.25rem;
  }
  .row[aria-current='true'] {
    background: var(--parchment-dark);
    border-color: var(--line);
  }
  .id {
    font-variant-numeric: lining-nums tabular-nums;
    color: var(--ink-soft);
  }
  .tags {
    grid-column: 2;
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    font-size: 0.75rem;
    color: var(--ink-soft);
  }
  .verdict {
    color: var(--rust);
    font-weight: 500;
  }
  .row[aria-current='true'] :is(.id, .tags, .verdict) {
    color: var(--ink);
  }
  .empty {
    padding: 0 0.25rem;
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    padding: 0.5rem 0.75rem;
    border-top: 1px solid var(--line);
  }
  .actions p {
    margin: 0;
    width: 100%;
  }
  .actions p:empty {
    display: none;
  }
  .actions textarea {
    width: 100%;
  }

  .detail {
    grid-area: detail;
    min-height: 0;
    overflow-y: auto;
    padding: 0.6rem 0.75rem 0.8rem;
    border-top: 1px double var(--line);
    border-right: 1px solid var(--line);
    background: var(--parchment-light);
  }
  .detail h2 {
    font-size: 1rem;
    margin: 0;
    line-height: 1.3;
  }
  .detail h3 {
    font-size: 0.8rem;
    margin: 0.6rem 0 0.15rem;
  }
  .detail p {
    margin: 0.4rem 0;
  }
  .meta,
  .hint,
  dd {
    color: var(--ink-soft);
  }
  dd {
    margin: 0 0 0.4rem;
  }
  blockquote {
    margin: 0;
    padding-left: 0.6rem;
    border-left: 2px solid var(--line);
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }
  .departs {
    border-left: 3px solid var(--rust);
    padding-left: 0.6rem;
  }
  .warn {
    color: var(--rust);
  }
  summary {
    cursor: pointer;
    color: var(--ink-soft);
    padding: 0.3rem 0;
  }
  .verdicts {
    display: flex;
    gap: 0.4rem;
    margin: 0.7rem 0 0.4rem;
  }
  .verdicts button {
    flex: 1;
  }
  .note textarea {
    display: block;
    width: 100%;
    resize: vertical;
  }

  .stage {
    grid-area: stage;
    display: flex;
    flex-direction: column;
    min-width: 0;
    min-height: 0;
  }
  .bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem 1rem;
    padding: 0.4rem 0.75rem;
    border-bottom: 1px solid var(--line);
  }
  .modes,
  .steps {
    display: flex;
    align-items: center;
    gap: 0.3rem;
  }
  .steps {
    margin-left: auto;
    font-variant-numeric: lining-nums tabular-nums;
  }
  .back {
    display: none;
  }
  .frames {
    flex: 1;
    min-height: 0;
    position: relative;
  }
  /* The two versions lie on top of each other, or next to each other. */
  .pane {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
  }
  .pane.off {
    visibility: hidden;
  }
  .side .pane.before {
    right: 50%;
    border-right: 2px solid var(--line);
  }
  .side .pane.after {
    left: 50%;
  }
  .caption {
    margin: 0;
    padding: 0.15rem 0.75rem;
    background: var(--parchment-light);
    border-bottom: 1px solid var(--line);
  }
  .placeholder {
    text-align: center;
    margin-top: 20vh;
  }

  @media (max-width: 760px) {
    .revisions {
      display: block;
      position: relative;
      overflow: hidden;
    }
    button,
    summary,
    .filters input,
    .filters select,
    .picker select {
      min-height: 44px;
    }
    summary {
      padding: 0.7rem 0;
    }
    .index {
      height: 100%;
      border: 0;
    }
    /* The stage keeps its size behind the list, so frames stay laid out. */
    .stage {
      position: absolute;
      inset: 0;
      visibility: hidden;
    }
    .stage-view .stage {
      visibility: visible;
    }
    .stage-view .index {
      visibility: hidden;
    }
    .detail {
      display: none;
    }
    .stage-view .detail {
      display: block;
      position: absolute;
      z-index: 1;
      left: 0;
      right: 0;
      bottom: 61px;
      max-height: 55%;
      border: 0;
      border-top: 1px solid var(--line);
      padding-bottom: 0.3rem;
    }
    .detail h2 {
      font-size: 0.9rem;
    }
    .detail .meta,
    .detail .hint {
      display: none;
    }
    .back {
      display: inline-block;
    }
    .steps button {
      min-width: 44px;
    }
    .flipper {
      display: flex;
      gap: 0.5rem;
      padding: 0.5rem 0.75rem;
      border-top: 1px solid var(--line);
      height: 61px;
    }
    .flipper button {
      flex: 1;
    }
  }
</style>
