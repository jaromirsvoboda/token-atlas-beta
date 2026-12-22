// When to start a vocabulary download: before the first keystroke needs it.
import { preload, type EncodingName } from './tokenize'

/**
 * A hand near the control (mouse moving over it, or a touch) starts the first
 * table only, since a finger scrolling past does that too. Focus starts all of
 * them; tokenize.ts loads them in order.
 */
export function intent(node: HTMLElement, names: readonly EncodingName[]) {
  let wanted = names
  const near = () => preload(wanted[0])
  const focus = () => preload(...wanted)
  const weak = ['pointermove', 'pointerdown', 'touchstart'] as const
  for (const type of weak) node.addEventListener(type, near, { passive: true })
  node.addEventListener('focusin', focus)
  return {
    update: (next: readonly EncodingName[]) => (wanted = next),
    destroy() {
      for (const type of weak) node.removeEventListener(type, near)
      node.removeEventListener('focusin', focus)
    },
  }
}

const DWELL_MS = 500

/** Fetch one table once the control has been on screen for a moment and the
 *  page is idle, unless the reader asked to save data. */
export function preloadOnScreen(node: HTMLElement, name: EncodingName) {
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
  if (saveData || typeof IntersectionObserver === 'undefined') return
  let timer: ReturnType<typeof setTimeout> | undefined
  let idle: number | undefined
  const cancel = () => {
    clearTimeout(timer)
    if (idle !== undefined) window.cancelIdleCallback(idle)
  }
  const load = () => {
    observer.disconnect()
    preload(name)
  }
  const observer = new IntersectionObserver((entries) => {
    cancel()
    if (!entries.some((entry) => entry.isIntersecting)) return
    timer = setTimeout(() => {
      // Safari has no requestIdleCallback: the dwell has to do.
      if (typeof window.requestIdleCallback !== 'function') load()
      else idle = window.requestIdleCallback(load, { timeout: 2000 })
    }, DWELL_MS)
  })
  observer.observe(node)
  return {
    destroy() {
      cancel()
      observer.disconnect()
    },
  }
}
