// Keep a frame scrolled to its change while the essay settles: sections load
// their figures as they come into view, which moves everything below.
import { findTarget, openEnclosing, type Found } from './find'
import type { Locator } from './schema'

const TICK = 150
const WATCH = 10_000
/** Figures behind a large download can take longer than that to appear. */
const WATCH_FOR_LATE = 30_000
const PATIENCE = 2_500
/** Room above the target, clear of the essay's contents button. */
const HEADROOM = 90
const SCROLL_KEYS = ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End']

const STYLE = `[data-rev-mark]{outline:3px solid var(--rust,#9e391a)!important;outline-offset:6px;border-radius:2px}`

export interface Alignment {
  /** How far the reader has scrolled from the change; null before the first
   *  alignment. */
  offset(): number | null
  setOffset(delta: number): void
  stop(): void
}

export function alignFrame(
  win: Window,
  section: string,
  locator: Locator | undefined,
  onStatus: (how: Found['how']) => void,
): Alignment {
  const doc = win.document
  if (!doc.getElementById('rev-mark-style')) {
    const style = doc.createElement('style')
    style.id = 'rev-mark-style'
    style.textContent = STYLE
    doc.head.append(style)
  }
  doc.querySelectorAll('[data-rev-mark]').forEach((el) => el.removeAttribute('data-rev-mark'))

  const started = Date.now()
  let timer: ReturnType<typeof setTimeout> | undefined
  let marked: Element | null = null
  let lastTop = NaN
  let steady = 0
  let reported: Found['how'] | null = null
  let openedSection = false

  const topOf = (el: Element) => Math.max(0, Math.round(el.getBoundingClientRect().top + win.scrollY - HEADROOM))

  const userScrolls = (e: Event) => {
    if (e.type === 'keydown' && !SCROLL_KEYS.includes((e as KeyboardEvent).key)) return
    stop()
  }
  const events = ['wheel', 'touchstart', 'pointerdown', 'keydown']
  events.forEach((t) => win.addEventListener(t, userScrolls, { passive: true }))

  function stop() {
    clearTimeout(timer)
    events.forEach((t) => win.removeEventListener(t, userScrolls))
    // The reader took over before the page settled: still say what was found.
    if (marked && !reported) report(findTarget(doc, section, locator).how)
  }

  function report(how: Found['how']) {
    if (how !== reported) {
      reported = how
      onStatus(how)
    }
  }

  function tick() {
    const { el, how } = findTarget(doc, section, locator)
    const waited = Date.now() - started
    // A disclosure that renders only once opened hides its text from the search.
    if (how !== 'exact' && locator && !openedSection && waited > PATIENCE / 2) {
      openedSection = true
      doc.getElementById(section)?.querySelectorAll('details').forEach((d) => (d.open = true))
    }
    if (el) {
      openEnclosing(el)
      if (marked !== el) {
        marked?.removeAttribute('data-rev-mark')
        el.setAttribute('data-rev-mark', '')
        marked = el
      }
      const top = topOf(el)
      steady = top === lastTop ? steady + 1 : 0
      lastTop = top
      if (Math.abs(win.scrollY - top) > 1) win.scrollTo({ top, behavior: 'instant' })
    }
    // Do not call a change lost while its section may still be loading.
    if (how === 'exact' || !locator ? steady >= 2 : waited > PATIENCE) report(how)
    if (waited < (how === 'exact' || !locator ? WATCH : WATCH_FOR_LATE)) timer = setTimeout(tick, TICK)
    else {
      report(how)
      stop()
    }
  }
  tick()

  return {
    offset: () => (marked ? Math.round(win.scrollY - topOf(marked)) : null),
    setOffset(delta) {
      if (!marked) return
      stop()
      win.scrollTo({ top: Math.max(0, topOf(marked) + delta), behavior: 'instant' })
    },
    stop,
  }
}
