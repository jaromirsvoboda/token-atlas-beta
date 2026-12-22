<script module lang="ts">
  // The list must mirror App.svelte's <section id>/<h2> pairs, as guarded by
  // AtlasNav.test.ts, which parses App.svelte and cross-checks every entry.
  // Exported so other components (the field guide's § links) can name a
  // section without keeping their own copy.
  export const SECTIONS: { id: string; title: string }[] = [
    { id: 'strawberry', title: 'The strawberry' },
    { id: 'what-is-a-token', title: 'What is a token?' },
    { id: 'bpe', title: 'Where tokens come from' },
    { id: 'comparison', title: 'The same text, seven mapmakers' },
    { id: 'internals', title: 'Why the counts differ' },
    { id: 'anomalous', title: 'Terra incognita: glitch tokens' },
    { id: 'multilingual', title: 'The multilingual tax' },
    { id: 'cost', title: 'What it costs you' },
    { id: 'frontier', title: 'Is tokenization on its way out?' },
    { id: 'field-guide', title: 'The field guide' },
  ]
</script>

<script lang="ts">
  // Section contents for the ~20-minute read: jump anywhere, see where you
  // are. One list, two layouts. From 1,240 px it is a sticky rail in the
  // left margin of the 720 px column; below that there is no margin, so the
  // same list opens from a small "Contents" button in the top corner.

  let active = $state<string>(SECTIONS[0].id)
  let open = $state(false)
  let nav = $state<HTMLElement>()
  let toggle = $state<HTMLButtonElement>()

  $effect(() => {
    // jsdom has no IntersectionObserver; the nav degrades to plain anchors.
    if (typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) active = e.target.id
        }
      },
      // A narrow horizontal band ~1/3 down the viewport: the section whose
      // content crosses it is "current". More stable than top-of-viewport.
      { rootMargin: '-30% 0px -60% 0px' },
    )
    for (const s of SECTIONS) {
      const el = document.getElementById(s.id)
      if (el) observer.observe(el)
    }
    return () => observer.disconnect()
  })

  // Scrolling. Back near the top, §1 is current: the observer band sits a
  // third of the way down, so it never meets §1 at scroll 0 and Home would
  // leave the last section lit (final QA P3-1). And on a phone the fixed
  // Contents button covers the end of a line, so it tucks away while the
  // reader scrolls down and comes back on the way up or near the top
  // (P3-10); CSS applies `tucked` only in the compact layout.
  let tucked = $state(false)
  $effect(() => {
    let lastY = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      if (y < 200) active = SECTIONS[0].id
      if (Math.abs(y - lastY) < 8) return
      tucked = y > lastY && y > 120 && !open
      lastY = y
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  })

  // While the compact menu is open, a click anywhere else closes it.
  $effect(() => {
    if (!open) return
    const onDocClick = (event: MouseEvent) => {
      if (!nav?.contains(event.target as Node)) open = false
    }
    document.addEventListener('click', onDocClick)
    return () => document.removeEventListener('click', onDocClick)
  })

  function onKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape' && open) {
      open = false
      toggle?.focus()
    }
  }
</script>

<svelte:window onkeydown={onKeydown} />

<a class="skip" href="#strawberry">Skip to content</a>
<!-- Tabbing out of the open menu closes it, or it would cover what has focus.
     A null relatedTarget is a click on plain text: the click handler's case. -->
<nav
  class="atlas-nav"
  class:tucked={tucked && !open}
  aria-label="Sections"
  data-testid="atlas-nav"
  bind:this={nav}
  onfocusout={(e) => {
    if (open && e.relatedTarget && !nav?.contains(e.relatedTarget as Node)) open = false
  }}
>
  <button
    type="button"
    class="toggle"
    aria-expanded={open}
    aria-controls="atlas-nav-list"
    bind:this={toggle}
    onclick={() => (open = !open)}>Contents</button
  >
  <ol id="atlas-nav-list" class:open>
    {#each SECTIONS as s, i (s.id)}
      <li>
        <a
          href={'#' + s.id}
          class:active={active === s.id}
          data-testid={`nav-${s.id}`}
          aria-current={active === s.id ? 'location' : undefined}
          onclick={() => (open = false)}
        >
          <span class="num">{i + 1}</span>
          <span class="title">{s.title}</span>
        </a>
      </li>
    {/each}
  </ol>
</nav>

<style>
  /* Skip link: off screen until a keyboard user tabs to it. */
  .skip {
    position: fixed;
    top: 0.6rem;
    left: 0.6rem;
    z-index: 20;
    padding: 0.35rem 0.7rem;
    background: var(--parchment-light);
    border: 1px solid var(--line);
    color: var(--ink);
    font-family: var(--display, serif);
    font-size: 0.8rem;
    letter-spacing: 0.04em;
    transform: translateY(-200%);
  }
  .skip:focus {
    transform: none;
  }

  /* ── Compact layout (below 1,240 px): a cartouche-style button that opens
     the list as a small panel under it. ── */
  .atlas-nav {
    position: fixed;
    top: 0.6rem;
    right: 0.6rem;
    z-index: 10;
    font-size: 0.85rem;
    line-height: 1.35;
  }
  /* Out of the way while the reader scrolls down; keyboard focus brings it
     back. Slides only when the reader has not asked for reduced motion. */
  .atlas-nav.tucked:not(:focus-within) {
    transform: translateY(calc(-100% - 0.8rem));
  }
  @media (prefers-reduced-motion: no-preference) {
    .atlas-nav {
      transition: transform 0.2s ease;
    }
  }
  .toggle {
    display: block;
    margin-left: auto;
    padding: 0.35rem 0.75rem;
    font-family: var(--display, serif);
    font-size: 0.72rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--ink);
    background: var(--parchment-light);
    border: 1px solid var(--line);
    border-radius: 2px;
    /* the double hairline of the atlas cartouche (app.css .cartouche) */
    box-shadow:
      inset 0 0 0 1px var(--parchment-light),
      inset 0 0 0 2px var(--line);
    cursor: pointer;
  }
  .toggle[aria-expanded='true'] {
    background: var(--parchment-dark);
  }
  ol {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  ol:not(.open) {
    display: none;
  }
  ol.open {
    position: absolute;
    right: 0;
    top: calc(100% + 0.35rem);
    width: min(19rem, calc(100vw - 1.2rem));
    max-height: calc(100vh - 4.5rem);
    overflow-y: auto;
    padding: 0.5rem 0.6rem;
    background: var(--parchment-light);
    border: 1px solid var(--line);
    border-radius: 2px;
    box-shadow:
      inset 0 0 0 1px var(--parchment-light),
      inset 0 0 0 2px var(--line);
  }
  li {
    margin: 0;
  }
  a {
    display: flex;
    gap: 0.5rem;
    align-items: baseline;
    padding: 0.4rem 0.5rem;
    color: var(--ink-soft);
    text-decoration: none;
  }
  a:hover {
    color: var(--ink);
  }
  a.active {
    color: var(--ink);
  }
  .num {
    font-family: var(--display, serif);
    font-size: 0.8em;
    min-width: 1.1rem;
    color: var(--rust);
    font-feature-settings: 'lnum' 1;
  }
  .title {
    font-family: var(--display, serif);
    letter-spacing: 0.02em;
  }
  /* Finger-sized targets on touch screens (final QA P3-13). */
  @media (pointer: coarse) {
    a {
      min-height: 44px;
      align-items: center;
      box-sizing: border-box;
    }
  }

  /* ── Rail layout: 720px column + 11.5rem rail + 2rem gap fits from 1240px up. ── */
  @media (min-width: 1240px) {
    .atlas-nav {
      top: 7rem;
      right: auto;
      left: max(0.75rem, calc(50% - 360px - 13.5rem));
      width: 11.5rem;
      font-size: 0.78rem;
    }
    .toggle {
      display: none;
    }
    .atlas-nav.tucked:not(:focus-within) {
      transform: none;
    }
    ol,
    ol:not(.open),
    ol.open {
      display: block;
      position: static;
      width: auto;
      max-height: none;
      overflow: visible;
      padding: 0;
      background: none;
      border: 0;
      border-left: 1px solid var(--line);
      border-radius: 0;
      box-shadow: none;
    }
    a {
      padding: 0.28rem 0 0.28rem 0.75rem;
      border-left: 2px solid transparent;
      margin-left: -1.5px;
    }
    a.active {
      border-left-color: var(--rust);
    }
    .num {
      font-size: 0.7rem;
      min-width: 1rem;
    }
  }

  /* Fixed controls would repeat on every printed page. */
  @media print {
    .skip,
    .atlas-nav {
      display: none;
    }
  }
</style>
