import { readTextParam } from './urlState'

// A shared ?text= or ?cost= link restores a widget's text deep in the page.
// Opening it at the top would leave the reader to find the result, so the
// page scrolls to the section that reads the parameter (pass 11 final QA
// P3-12). A #fragment in the link wins: the sender chose that place.

/** The section a shared link should open at, or null. */
export function sharedLinkSection(hash = window.location.hash): string | null {
  if (hash) return null
  if (readTextParam('text') !== null) return 'comparison'
  if (readTextParam('cost') !== null) return 'cost'
  return null
}

/** Scroll to that section once the page has rendered. Web fonts and images
 *  above it change the layout as they arrive, so the jump is repeated when
 *  the fonts are ready and when the page has loaded, unless the reader has
 *  scrolled since. */
export function scrollToSharedSection(): () => void {
  const id = sharedLinkSection()
  if (!id) return () => {}
  let landed = -1
  let stopped = false
  const jump = () => {
    if (stopped) return
    document.getElementById(id)?.scrollIntoView?.({ block: 'start' })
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
  }
}
