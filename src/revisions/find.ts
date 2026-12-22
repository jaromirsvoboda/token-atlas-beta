// Finding a change inside a loaded version of the essay.
import type { Locator } from './schema'

export interface Found {
  el: Element | null
  /** 'exact': the locator matched. 'section': it did not, so this is the
   *  section heading. 'missing': the version has no such section either. */
  how: 'exact' | 'section' | 'missing'
}

const normalise = (s: string) =>
  s
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()

const skipped = (el: Element) => el.closest('script, style, template, .sr-only, [data-version-banner]') !== null

/** The innermost element under `root` whose text contains `needle`. */
function innermost(root: Element, needle: string): Element | null {
  if (skipped(root) || !normalise(root.textContent ?? '').includes(needle)) return null
  for (const child of root.children) {
    const hit = innermost(child, needle)
    if (hit) return hit
  }
  return root
}

function match(scope: Element, { selector, text }: Locator): Element | null {
  const needle = text ? normalise(text) : ''
  if (selector) {
    let hits: Element[]
    try {
      hits = [...scope.querySelectorAll(selector)]
      if (scope.matches(selector)) hits.unshift(scope)
    } catch {
      return null // a selector the browser cannot parse finds nothing
    }
    return hits.find((el) => !needle || normalise(el.textContent ?? '').includes(needle)) ?? null
  }
  return needle ? innermost(scope, needle) : null
}

export function findTarget(doc: Document, section: string, locator?: Locator): Found {
  const home = section === 'global' ? doc.body : doc.getElementById(section)
  if (locator && (locator.selector || locator.text)) {
    // The section first; then the whole page, since passages move.
    const el = (home && match(home, locator)) || match(doc.body, locator)
    if (el) return { el, how: 'exact' }
  }
  const heading = section === 'global' ? doc.querySelector('h1') : (home?.querySelector('h2') ?? home)
  return heading ? { el: heading, how: 'section' } : { el: null, how: 'missing' }
}

/** Open every <details> around `el`, so that it can be scrolled to. A
 *  <details> target itself is opened too. */
export function openEnclosing(el: Element): void {
  for (let d = el.closest('details'); d; d = d.parentElement?.closest('details') ?? null) d.open = true
}
