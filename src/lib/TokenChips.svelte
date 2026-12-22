<script lang="ts">
  import { untrack } from 'svelte'
  import type { Token } from './tokenize'
  import type { SharedPin } from './sharedPin.svelte'
  import { speakInvisibles, splitInvisibles } from './invisibles'

  // The site-wide token chip row: flush chips (no inter-chip gap),
  // alternating parchment fills marking the boundaries. The parent supplies
  // the tokens and feeds the inspected one into a TokenInspector strip.
  // `label` names the row for screen readers (tokenizer or sample); the
  // token count is appended. Chips inherit `lang` from their container, so
  // a passage tagged lang="ko" is drawn and voiced as Korean.
  // `total` is the full token count when the parent draws only the first
  // part of a long text, so the row's name states the real count.
  // Byte fragments that together spell characters are drawn as one group: the
  // characters once, over a bracket of one hatched segment per token. Each
  // segment is still its own chip, so counts, pins and keys are unchanged.
  // `pin` comes from a parent whose rows share one inspector: the rows then
  // share one pin (sharedPin.svelte.ts) instead of keeping one each.
  let {
    tokens,
    label,
    total,
    pin,
    onhover,
  }: {
    tokens: Token[]
    label?: string
    total?: number
    pin?: SharedPin
    onhover?: (token: Token | null) => void
  } = $props()

  const me = Symbol('chip row')
  let hovered = $state<number | null>(null)
  let localPin = $state<number | null>(null)
  let focusIndex = $state(0)
  const pinned = $derived(pin ? (pin.owner === me ? pin.index : null) : localPin)
  const inspected = $derived(hovered ?? pinned)
  // What the inspector returns to when a hover ends: this row's pin, or with
  // a shared pin, the token pinned in whichever row holds it.
  function pinnedToken(): Token | null {
    if (pin) return pin.token
    return localPin === null ? null : (tokens[localPin] ?? null)
  }
  function setPin(i: number | null) {
    if (!pin) localPin = i
    else if (i !== null) Object.assign(pin, { owner: me, index: i, token: tokens[i] ?? null })
    else if (pin.owner === me) Object.assign(pin, { owner: null, index: null, token: null })
  }
  // The one chip in the tab order. Clamped: after the text gets shorter,
  // focusIndex can point past the end, and then no chip would be tabbable.
  const tabStop = $derived(Math.min(focusIndex, Math.max(tokens.length - 1, 0)))
  const count = $derived(total ?? tokens.length)
  const rowName = $derived(
    `${label ? `${label}: ` : ''}${count.toLocaleString('en-US')} token${count === 1 ? '' : 's'}`,
  )

  // A new text means a new token list, and a pin on chip i would then
  // describe a token that is no longer there. Compared by id sequence, so a
  // parent that re-creates an equal list keeps the pin.
  let lastIds: string | null = null
  $effect(() => {
    const ids = tokens.map((t) => t.id).join(',')
    untrack(() => {
      if (lastIds !== null && ids !== lastIds && (pinned !== null || hovered !== null)) {
        setPin(null)
        hovered = null
        onhover?.(pinnedToken())
      }
      lastIds = ids
    })
  })

  // A row that goes away (a deleted §1 line) takes its shared pin with it,
  // or the inspector would keep describing a chip no longer on the page.
  $effect(() => () => {
    untrack(() => {
      if (pin?.owner !== me) return
      setPin(null)
      onhover?.(null)
    })
  })

  function setHovered(i: number | null) {
    hovered = i
    onhover?.(i === null ? pinnedToken() : (tokens[i] ?? null))
  }
  function togglePin(i: number) {
    setPin(pinned === i ? null : i)
    hovered = null
    onhover?.(pinnedToken())
  }
  // Runs of fragments up to the next character boundary. A fragment that never
  // reaches one (a row cut short by MAX_DRAWN) stays a chip on its own.
  const utf8 = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true })
  type Item = { start: number; size: number; text: string; joinBefore: boolean; joinAfter: boolean }
  function charactersFrom(start: number): { size: number; text: string } | null {
    const bytes: number[] = []
    for (let i = start; i < tokens.length; i++) {
      const t = tokens[i]
      if (i > start && t.text !== '') return null
      bytes.push(...t.bytes)
      try {
        return { size: i - start + 1, text: utf8.decode(Uint8Array.from(bytes)) }
      } catch {
        // Not at a boundary yet.
      }
    }
    return null
  }

  // Arabic-script letters change shape to join their neighbors, and a chip
  // border stops the shaping. A zero-width joiner on each side of a split word
  // restores it. It is added by CSS, so copied text and textContent lack it.
  // These letters join only the letter before them (and hamza joins neither).
  const JOINS_BEFORE_ONLY = /[\u0622-\u0625\u0627\u0629\u062F-\u0632\u0648\u0671-\u0677\u0688-\u0699\u06C0\u06C3-\u06CB\u06CD\u06CF\u06D2\u06D3\u06D5\u06EE\u06EF]/
  const ARABIC_LETTER = /^(?=[\p{Script=Arabic}\u0640])[\p{L}]$/u
  const joins = (c: string) => ARABIC_LETTER.test(c) && c !== '\u0621' && c !== '\u0674'
  /** Whether a word continues with joined letters across `before`|`after`. */
  function joined(before: string, after: string): boolean {
    const a = before.replace(/\p{Mn}+$/u, '').slice(-1)
    const b = after.replace(/^\p{Mn}+/u, '').slice(0, 1)
    return joins(a) && !JOINS_BEFORE_ONLY.test(a) && joins(b)
  }

  const items = $derived.by(() => {
    const out: Item[] = []
    for (let i = 0; i < tokens.length; ) {
      const t = tokens[i]
      const group = t.text === '' && t.bytes.length > 0 ? charactersFrom(i) : null
      const item = { start: i, size: group?.size ?? 1, text: group?.text ?? t.text, joinBefore: false, joinAfter: false }
      const last = out.at(-1)
      if (last && joined(last.text, item.text)) last.joinAfter = item.joinBefore = true
      out.push(item)
      i += item.size
    }
    return out
  })

  // Right-to-left text lays its chips right to left, decided as dir="auto"
  // would: by the first letter.
  const RTL_LETTER = /(?=\p{L})[\p{Script=Arabic}\p{Script=Hebrew}\p{Script=Syriac}\p{Script=Thaana}\p{Script=Nko}\p{Script=Adlam}]/u
  const rtl = $derived(RTL_LETTER.test(items.map((item) => item.text).join('').match(/\p{L}/u)?.[0] ?? ''))

  // Text running against its row keeps its own order: a Latin word or a
  // number cut into several chips inside an Arabic sentence still reads left
  // to right, and an Arabic phrase inside an English one reads right to left.
  // Numbers count whichever digits they use, Arabic-Indic and Persian too.
  const LTR_LETTER = /[\p{Script=Latin}\p{Script=Greek}\p{Script=Cyrillic}]/u
  const LTR = /[\p{Script=Latin}\p{Script=Greek}\p{Script=Cyrillic}0-9\u0660-\u0669\u06F0-\u06F9]/u
  type Run = { start: number; dir?: 'ltr' | 'rtl'; parts: (Item | Run)[] }

  // In a right-to-left row or phrase: gather the left-to-right stretches.
  function withLtrRuns(list: Item[]): (Item | Run)[] {
    const out: (Item | Run)[] = []
    for (let i = 0; i < list.length; ) {
      let end = i
      if (LTR.test(list[i].text) && !RTL_LETTER.test(list[i].text)) {
        // Take in the punctuation and spaces up to the last such chip.
        let lettered = false
        for (let j = i; j < list.length && !RTL_LETTER.test(list[j].text) && !list[j].text.includes('\n'); j++) {
          if (!LTR.test(list[j].text)) continue
          // Two numbers with a space between them follow the row's order
          // unless a Latin word comes before them.
          const gap = list.slice(end, j + 1).map((item) => item.text).join('')
          if (end > i && !lettered && /\s/.test(gap.slice(0, gap.search(LTR)))) break
          lettered ||= LTR_LETTER.test(list[j].text)
          end = j + 1
        }
      }
      if (end > i) out.push({ start: list[i].start, dir: 'ltr', parts: list.slice(i, end) })
      else out.push(list[i])
      i = Math.max(end, i + 1)
    }
    return out
  }

  // In a left-to-right row: gather the right-to-left phrases, each from its
  // first such letter to its last with no left-to-right letter between.
  function withRtlRuns(list: Item[]): (Item | Run)[] {
    const out: (Item | Run)[] = []
    for (let i = 0; i < list.length; ) {
      let end = i
      if (RTL_LETTER.test(list[i].text)) {
        for (let j = i; j < list.length && !LTR_LETTER.test(list[j].text); j++) {
          if (RTL_LETTER.test(list[j].text)) end = j + 1
          if (list[j].text.includes('\n')) break
        }
      }
      if (end > i) out.push({ start: list[i].start, dir: 'rtl', parts: withLtrRuns(list.slice(i, end)) })
      else out.push(list[i])
      i = Math.max(end, i + 1)
    }
    return out
  }

  const parts = $derived(rtl ? withLtrRuns(items) : withRtlRuns(items))
  // Most rows have nothing running against them and are drawn flat: a long
  // row drawn through the nested snippet was several times slower in tests.
  const flat = $derived(parts.every((part) => !('parts' in part)))

  function moveFocus(event: KeyboardEvent, i: number) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      togglePin(i)
      return
    }
    let next = i
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown': next = Math.min(i + 1, tokens.length - 1); break
      case 'ArrowLeft':
      case 'ArrowUp': next = Math.max(i - 1, 0); break
      case 'Home': next = 0; break
      case 'End': next = tokens.length - 1; break
      default: return
    }
    event.preventDefault()
    focusIndex = next
    const row = (event.currentTarget as HTMLElement).closest('[role="listbox"]')
    row?.querySelectorAll<HTMLElement>('[role="option"]')[next]?.focus()
  }

  // Show whitespace as glyphs so each token reads as one chip (a bordered box
  // around a bare space looks empty, and a real space would let a chip wrap
  // at it). A chip still wraps inside itself when it is wider than its row:
  // see `.token` below.
  const vis = (t: string) => t.replaceAll(' ', '␣').replaceAll('\n', '⏎')

  // Screen readers trim the spaces a name starts or ends with, so " the" and
  // "the" would sound the same, and the essay's point is that they differ.
  // Say the whitespace in words instead: "leading space", "2 spaces", "tab".
  const WS_NAMES: Record<string, [string, string]> = {
    ' ': ['space', 'spaces'],
    '\n': ['newline', 'newlines'],
    '\t': ['tab', 'tabs'],
    '\r': ['carriage return', 'carriage returns'],
    '\ufeff': ['byte order mark', 'byte order marks'],
  }
  function speakWhitespace(run: string): string {
    const parts: string[] = []
    for (const m of run.matchAll(/(\s)\1*/g)) {
      const [one, many] = WS_NAMES[m[1]] ?? ['whitespace', 'whitespace']
      parts.push(m[0].length === 1 ? one : `${m[0].length} ${many}`)
    }
    return parts.join(', ')
  }
  function chipName(token: Token): string {
    const t = token.text
    if (t === '') return `Token ${token.id}: partial UTF-8 byte sequence`
    if (/^\s+$/.test(t)) return `Token ${token.id}: ${speakWhitespace(t)}`
    const lead = t.match(/^\s+/)?.[0]
    const trail = t.match(/\s+$/)?.[0]
    const before = lead ? `, leading ${speakWhitespace(lead)}` : ''
    const after = trail ? `, trailing ${speakWhitespace(trail)}` : ''
    return `Token ${token.id}${before}: ${speakInvisibles(t.trim())}${after}`
  }
</script>

{#snippet chip(i: number, item: Item, part: string)}<span
    class="token"
    class:token--alt={i % 2 === 1}
    class:token--hover={inspected === i}
    class:token--bytes={tokens[i].text === ''}
    class:join-before={item.joinBefore && !part}
    class:join-after={item.joinAfter && !part}
    data-token-id={tokens[i].id}
    role="option"
    aria-selected={inspected === i}
    tabindex={i === tabStop ? 0 : -1}
    aria-label={chipName(tokens[i]) + part}
    onkeydown={(event) => moveFocus(event, i)}
    onclick={() => togglePin(i)}
    onmouseenter={() => setHovered(i)}
    onmouseleave={() => {
      if (hovered === i) setHovered(null)
    }}
    onfocus={() => { focusIndex = i; setHovered(i) }}
    onblur={() => {
      if (hovered === i) setHovered(null)
    }}>{@render visible(tokens[i].text)}</span>{/snippet}

{#snippet visible(text: string)}{#each splitInvisibles(text) as seg, j (j)}{#if seg.invisible}<span class="inv" aria-hidden="true">{seg.invisible.abbr}</span>{:else}{vis(seg.text)}{/if}{/each}{/snippet}

{#snippet ordered(list: (Item | Run)[])}{#each list as part (part.start)}{#if 'parts' in part}<span
        dir={part.dir}
        role="presentation">{@render ordered(part.parts)}</span>{:else}{@render entry(part)}{/if}{/each}{/snippet}

{#snippet entry(item: Item)}{#if item.size === 1}{@render chip(item.start, item, '')}{:else}<span
    class="group"
    role="presentation"><span
      class="group-text"
      class:join-before={item.joinBefore}
      class:join-after={item.joinAfter}
      aria-hidden="true">{@render visible(item.text)}</span><span
      class="group-parts"
      role="presentation">{#each { length: item.size } as _, k (k)}{@render chip(item.start + k, item, `, part ${k + 1} of ${item.size} of ${speakInvisibles(item.text.trim() || speakWhitespace(item.text))}`)}{/each}</span><span
      class="group-count"
      data-count={`${item.size} tokens`}
      aria-hidden="true"></span></span>{/if}{#if item.text.includes('\n')}<br />{/if}{/snippet}

<span
  class="tokenized"
  data-testid="tokenized"
  dir={rtl ? 'rtl' : 'ltr'}
  role="listbox"
  aria-orientation="horizontal"
  aria-label={rowName}>{#if flat}{#each items as item (item.start)}{@render entry(item)}{/each}{:else}{@render ordered(parts)}{/if}</span>

<style>
  .tokenized {
    display: inline;
    font-family: var(--mono, ui-monospace, monospace);
    line-height: 2.1;
  }
  .tokenized[dir='rtl'] {
    display: block;
  }
  /* Each chip takes its own direction from its text, so a Latin word inside
     an Arabic sentence keeps its punctuation where it belongs. */
  .tokenized[dir='rtl'] .token,
  .tokenized[dir='rtl'] .group-text,
  .tokenized [dir='rtl'] .token,
  .tokenized [dir='rtl'] .group-text {
    unicode-bidi: plaintext;
  }
  .join-before::before {
    content: '\200D';
  }
  .join-after:not(.token--bytes)::after {
    content: '\200D';
  }
  /* A character (or a few) stored as several byte tokens: the text once, then
     one hatched segment per token, then how many. The baseline is the text's,
     so it lines up with the chips beside it. */
  .group {
    display: inline-flex;
    flex-direction: column;
    max-width: 100%;
    vertical-align: baseline;
    text-align: center;
    line-height: 1.5;
    /* Wider than the gap between a group's segments, which is none, so each
       pair and its label read as one. */
    padding: 0 0.3em;
  }
  .group-text {
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }
  .group-parts {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
  }
  .group-parts .token {
    position: relative;
    flex: 1 0 auto;
    min-width: 1em;
    height: 0.8em;
    padding: 0;
    line-height: 0.7em;
    font-size: 0.85em;
  }
  /* The segment is small: let a tap on the character above it count. */
  .group-parts .token::before {
    content: '';
    position: absolute;
    inset: -1.9em 0 -0.2em;
  }
  .group-count::after {
    content: attr(data-count);
    content: attr(data-count) / '';
    display: block;
    /* "2 tokens" reads left to right inside a right-to-left row too. */
    direction: ltr;
    unicode-bidi: isolate;
    font-family: var(--serif, serif);
    font-style: italic;
    font-size: 0.66em;
    line-height: 1.4;
    white-space: nowrap;
    color: var(--ink-soft);
  }
  .token {
    display: inline-block;
    /* A token longer than its column (" telecommunications" in a 150 px §4
       column, a row of 32 "=", 20 spaces of indent) breaks inside the chip
       instead of widening the page on phones (pass 11 final QA P2-1). */
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    max-width: 100%;
    box-sizing: border-box;
    border-radius: 3px;
    padding: 0.05em 0.2em;
    /* No inter-chip gap: with margins here, the chip row read as spaced
       buttons and amplified the hover wobble. Alternating backgrounds and
       borders keep the boundaries legible. */
    margin: 0;
    background: var(--parchment-light);
    border: 1px solid var(--control-line); /* the token boundary: 3:1 */
    cursor: pointer;
  }
  .token--alt {
    background: var(--parchment-dark);
  }
  /* Byte-fallback fragment: a token whose bytes don't form a whole character on
   * their own (the tokenizer had no merge for this char, so it spilled to raw
   * UTF-8 bytes). Marked so the fragmentation is visible. */
  .token--bytes {
    min-width: 0.7em;
    background: repeating-linear-gradient(
      45deg,
      var(--parchment-dark),
      var(--parchment-dark) 3px,
      transparent 3px,
      transparent 6px
    );
    border-style: dashed;
    border-color: var(--rust);
  }
  .token--bytes::after {
    /* Decoration only: the chip's name already says "partial UTF-8 byte". */
    content: '◌';
    content: '◌' / '';
    color: var(--rust);
    opacity: 0.7;
  }
  /* An invisible character (zero-width joiner, variation selector) as a
     small label, so its chip is not an empty sliver. */
  .inv {
    font-family: var(--display, serif);
    font-size: 0.62em;
    letter-spacing: 0.03em;
    color: var(--ink-soft);
    vertical-align: 0.15em;
  }
  .token--hover {
    border-color: var(--rust);
    box-shadow: 0 0 0 1px var(--rust);
  }
</style>
