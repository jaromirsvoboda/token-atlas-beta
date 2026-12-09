// Shareable demo state: the interactive inputs mirror themselves into URL
// query params (?text=… for the §4 comparison, ?cost=… for the §8
// calculator), so "look how this tokenizes" is a copyable link. Uses
// history.replaceState — no history spam, no navigation, hash anchors
// (#cost etc.) unaffected.

const DEBOUNCE_MS = 300
/** Maximum imported or shareable demo text, measured as it appears in the
 *  URL (form-encoded). A character count is not enough: 5,000 CJK
 *  characters encode to 45 kB, past the 8 KB URL limit of the CDN in front
 *  of GitHub Pages. Two params at this size stay well under it. */
export const MAX_TEXT_PARAM_LENGTH = 2_000
const timers = new Map<string, ReturnType<typeof setTimeout>>()

/** Whether `value` fits in a share link, encoded the way URLSearchParams
 *  writes it (spaces as `+`, everything else percent-encoded). */
function fits(value: string): boolean {
  return (
    value.length <= MAX_TEXT_PARAM_LENGTH &&
    new URLSearchParams({ v: value }).toString().length - 'v='.length <= MAX_TEXT_PARAM_LENGTH
  )
}

/** The ?key= value present at page load, or null. */
export function readTextParam(key: string): string | null {
  if (typeof window === 'undefined') return null
  const value = new URLSearchParams(window.location.search).get(key)
  return value !== null && fits(value) ? value : null
}

/** Debounced mirror of `value` into ?key=. At the default (or empty) value
 *  the param is removed, so untouched demos keep the URL clean; so is a
 *  value too long to share. */
export function syncTextParam(key: string, value: string, defaultValue: string): void {
  if (typeof window === 'undefined' || typeof history === 'undefined') return
  clearTimeout(timers.get(key))
  timers.set(
    key,
    setTimeout(() => {
      const url = new URL(window.location.href)
      if (value === defaultValue || value === '' || !fits(value)) {
        url.searchParams.delete(key)
      } else {
        url.searchParams.set(key, value)
      }
      try {
        history.replaceState(history.state, '', url)
      } catch {
        // Private browsing and sandboxed frames can reject history writes.
      }
    }, DEBOUNCE_MS),
  )
}
