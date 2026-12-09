<script module lang="ts">
  // Strips currently on the page. The first one spells out how to inspect a
  // token; the rest show a short cue, so the sentence is not printed under
  // each of the page's nine chip rows (re-grade 3, P3-22).
  let live = 0
</script>

<script lang="ts">
  import { onDestroy } from 'svelte'
  import type { Token } from './tokenize'

  // Specimen-label strip for the chip rows: a one-line caption slot that is
  // ALWAYS part of the layout (min-height reserves it), so hovering never
  // shifts the page and never covers the prose below. Idle, it shows a
  // muted hint. Only the readout sits in the live region: inside it, the
  // hint would be announced again every time focus leaves a chip.
  let { token }: { token: Token | null } = $props()

  const first = live++ === 0
  onDestroy(() => live--)

  const toHex = (bytes: number[]) =>
    bytes.map((b) => b.toString(16).toUpperCase().padStart(2, '0')).join(' ')
</script>

<div class="inspector" class:has-token={token !== null}>
  <span aria-live="polite"
    >{#if token}
      <span data-testid="token-tooltip">
        <span class="f"><span class="k">ID</span> <strong>{token.id}</strong></span>
        <span class="f"
          ><span class="k">{token.bytes.length} byte{token.bytes.length === 1 ? '' : 's'}</span>
          <code>{toHex(token.bytes)}</code></span
        >
        <span class="f"
          ><span class="k">Text</span>
          {#if token.text !== ''}<code>{JSON.stringify(token.text)}</code
            >{:else}<span class="frag">partial UTF-8 byte sequence</span>{/if}</span
        >
      </span>
    {/if}</span
  >
  {#if !token}
    <span class="hint"
      >{first ? 'Hover, tap or use the arrow keys on a token to see its ID and bytes.' : 'Hover or tap a token.'}</span
    >
  {/if}
</div>

<style>
  .inspector {
    min-height: 1.5em;
    margin-top: 0.35rem;
    font-size: 0.85rem;
    line-height: 1.5;
    color: var(--ink, #3a3226);
    overflow-wrap: anywhere;
  }
  /* On a phone the strip often sits a screen below the chip you tapped.
     While it shows a token, let it ride along the bottom of the viewport
     (within its own widget). The padded frame is a box-shadow spread
     rather than padding and a border, which would change the layout. */
  @media (max-width: 640px) {
    .inspector.has-token {
      position: sticky;
      bottom: 0.5rem;
      z-index: 2;
      background: var(--parchment-light);
      box-shadow:
        0 0 0 0.35rem var(--parchment-light),
        0 0 0 calc(0.35rem + 1px) var(--line);
    }
  }
  .inspector .hint {
    color: var(--ink-faded, #8a7d68);
    font-style: italic;
  }
  /* Map-legend structure: each field gets a small-caps label, fields are
     separated by thin vertical rules so id / bytes / text read as three
     distinct columns rather than one run-on line. */
  .inspector .f {
    white-space: nowrap;
  }
  .inspector .f + .f {
    margin-left: 0.9em;
    padding-left: 0.9em;
    border-left: 1px solid var(--line, rgba(0, 0, 0, 0.2));
  }
  .inspector .k {
    font-family: var(--display, serif);
    font-size: 0.72rem;
    letter-spacing: 0.07em;
    text-transform: uppercase;
    color: var(--ink-faded, #8a7d68);
  }
  .inspector .frag {
    font-style: italic;
    color: var(--ink-faded, #8a7d68);
  }
  /* The monospace/bold inline boxes have taller font metrics than the idle
     hint line; cap them so swapping hint <-> details never changes the line
     box height (even 1px of drift reads as a hover wobble). */
  .inspector code,
  .inspector strong,
  .inspector .k {
    line-height: 1;
  }
  code {
    font-family: ui-monospace, monospace;
  }
</style>
