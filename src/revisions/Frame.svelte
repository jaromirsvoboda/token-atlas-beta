<script lang="ts">
  import { alignFrame, type Alignment } from './align'
  import type { Found } from './find'
  import type { Locator } from './schema'

  interface Props {
    src: string
    title: string
    hidden?: boolean
    /** Where to scroll; null leaves the page where the reader has it. */
    target?: { key: string; section: string; locator?: Locator } | null
    onKey: (e: KeyboardEvent) => void
    onStatus?: (key: string, how: Found['how'] | 'unbuilt') => void
    onScroll?: () => void
    onDrive?: () => void
  }
  let { src, title, hidden = false, target = null, onKey, onStatus, onScroll, onDrive }: Props = $props()

  let frame = $state<HTMLIFrameElement>()
  let loaded = $state.raw<Window | null>(null)
  let alignment: Alignment | null = null

  export const element = () => frame
  export const view = () => loaded
  export const offset = () => alignment?.offset() ?? null
  export const setOffset = (delta: number) => alignment?.setOffset(delta)
  /** Find the change again, `offset` from it: a frame that changes width
   *  reflows, often after its alignment has stopped watching. */
  export function realign(offset: number | null) {
    const goal = target
    if (!loaded || !goal) return
    alignment?.stop()
    alignment = alignFrame(loaded, goal.section, goal.locator, (how) => onStatus?.(goal.key, how))
    if (offset != null && Math.abs(offset) > 4) alignment.setOffset(offset)
  }

  function onload() {
    const win = frame?.contentWindow
    if (!win) return
    // A missing version is GitHub's (or the dev server's) 404 page.
    if (!win.document.getElementById('app')?.childElementCount) {
      loaded = null
      if (target) onStatus?.(target.key, 'unbuilt')
      return
    }
    win.addEventListener('keydown', onKey)
    win.addEventListener('scroll', () => onScroll?.(), { passive: true })
    for (const type of ['wheel', 'touchstart', 'pointerdown']) win.addEventListener(type, () => onDrive?.(), { passive: true })
    loaded = win
  }

  $effect(() => {
    const win = loaded
    const goal = target
    if (!win || !goal) return
    alignment = alignFrame(win, goal.section, goal.locator, (how) => onStatus?.(goal.key, how))
    return () => alignment?.stop()
  })

  // A new address means a new document; wait for its load.
  $effect.pre(() => {
    void src
    loaded = null
  })
</script>

<iframe bind:this={frame} {src} {title} {onload} class:hidden inert={hidden}></iframe>

<style>
  iframe {
    width: 100%;
    height: 100%;
    border: 0;
    display: block;
    background: var(--parchment);
  }
  /* Hidden, not removed: it keeps its layout and scroll, so a flip is instant. */
  .hidden {
    visibility: hidden;
  }
</style>
