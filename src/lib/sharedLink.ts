import { parseShareHash, readTextParam } from './urlState'

// A shared link restores a widget's text deep in the page. Opening it at the
// top would leave the reader to find the result, so the page scrolls to the
// input that holds the text (pass 11 final QA P3-12, pass 13 F139). A plain
// #anchor wins: the sender chose that place.

const TARGETS = {
  text: { section: 'comparison', input: 'compare-input' },
  cost: { section: 'cost', input: 'cost-input' },
} as const

/** The section a shared link should open at, or null. */
export function sharedLinkSection(hash = window.location.hash): string | null {
  const fragment = parseShareHash(hash)
  if (fragment) return TARGETS[fragment.key].section
  if (hash) return null
  if (readTextParam('text') !== null) return TARGETS.text.section
  if (readTextParam('cost') !== null) return TARGETS.cost.section
  return null
}

/** The input's labelled wrapper, or the section if it is not on the page. */
function target(id: string): HTMLElement | null {
  const { input } = id === TARGETS.cost.section ? TARGETS.cost : TARGETS.text
  const field = document.querySelector<HTMLElement>(`[data-testid="${input}"]`)
  const wrapper = field?.closest('label') ?? field
  if (wrapper) wrapper.style.scrollMarginTop = '1rem'
  return wrapper ?? document.getElementById(id)
}

/** Scroll there once the page has rendered. Web fonts and images above it
 *  change the layout as they arrive, so the jump is repeated when the fonts
 *  are ready and when the page has loaded, unless the reader has scrolled
 *  since. */
export function scrollToSharedSection(reload = () => window.location.reload()): () => void {
  // A share link pasted into a tab that already shows the page only changes
  // the fragment, which the widgets have already read: load it afresh. The
  // fragment the page opened with also returns on Back from an in-page
  // anchor, and a reload then would throw away what the reader has typed.
  const opened = window.location.hash
  const reopen = () => {
    const { hash } = window.location
    if (hash !== opened && parseShareHash(hash)) reload()
  }
  window.addEventListener('hashchange', reopen)
  const unlisten = () => window.removeEventListener('hashchange', reopen)
  const id = sharedLinkSection()
  if (!id) return unlisten
  let landed = -1
  let stopped = false
  const jump = () => {
    if (stopped) return
    target(id)?.scrollIntoView?.({ block: 'start' })
    landed = window.scrollY
  }
  const settle = () => {
    if (window.scrollY === landed) jump()
  }
  const frame = requestAnimationFrame(() => {
    jump()
    if (document.readyState !== 'complete') window.addEventListener('load', settle, { once: true })
    document.fonts?.ready.then(settle, () => {})
  })
  // For onMount: an unmount cancels the frame and the later re-jumps.
  return () => {
    stopped = true
    cancelAnimationFrame(frame)
    window.removeEventListener('load', settle)
    unlisten()
  }
}
