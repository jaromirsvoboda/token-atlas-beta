// Shareable demo state: the §4 comparison text and the §8 calculator text.
// A share link carries its text in the #fragment (#comparison&text=…), which
// browsers never send to a server, neither in the request nor in a Referer.
// Nothing is written while the reader types; CopyTextLink builds the link on
// request. Older links used ?text=… and ?cost=…: those are still read, then
// stripped from the address bar (kept in history.state, so a reload works).

const DEBOUNCE_MS = 300
/** Maximum imported or shareable demo text, measured as it appears in the
 *  URL (form-encoded). A character count is not enough: 5,000 CJK
 *  characters encode to 45 kB, past the 8 KB URL limit of the CDN in front
 *  of GitHub Pages. Two params at this size stay well under it. */
export const MAX_TEXT_PARAM_LENGTH = 2_000
/** The cap for fragment links. No server sees a fragment, so this only keeps
 *  links short enough to paste around. */
export const MAX_SHARE_LENGTH = 8_000
export type ShareKey = 'text' | 'cost'
const KEYS: readonly ShareKey[] = ['text', 'cost']
const timers = new Map<string, ReturnType<typeof setTimeout>>()

/** Whether `value` fits in a link, encoded the way URLSearchParams writes it
 *  (spaces as `+`, everything else percent-encoded). */
function fits(value: string, max = MAX_TEXT_PARAM_LENGTH): boolean {
  return (
    value.length <= max &&
    new URLSearchParams({ v: value }).toString().length - 'v='.length <= max
  )
}

/** The section and text a fragment share link carries, or null for an empty
 *  hash, a plain #anchor or anything else. */
export function parseShareHash(
  hash: string,
): { section: string; key: ShareKey; value: string } | null {
  const amp = hash.indexOf('&')
  if (amp < 0) return null
  const params = new URLSearchParams(hash.slice(amp + 1))
  for (const key of KEYS) {
    const value = params.get(key)
    if (value !== null && fits(value, MAX_SHARE_LENGTH)) {
      return { section: hash.slice(1, amp), key, value }
    }
  }
  return null
}

/** A link to `section` of the page at `href` that carries `value` in its
 *  fragment, or null when the text is empty or too long for a link. */
export function shareLink(
  key: ShareKey,
  section: string,
  value: string,
  href = window.location.href,
): string | null {
  if (value === '' || !fits(value, MAX_SHARE_LENGTH)) return null
  const url = new URL(href)
  for (const k of KEYS) url.searchParams.delete(k)
  url.hash = `${section}&${new URLSearchParams({ [key]: value })}`
  return url.href
}

/** Move an old ?text= or ?cost= out of the address bar into history.state, so
 *  later requests cannot carry it in their Referer. */
function stripQuery(): void {
  const url = new URL(window.location.href)
  const present = KEYS.filter((k) => url.searchParams.has(k))
  if (present.length === 0) return
  const shared: Partial<Record<ShareKey, string>> = {}
  for (const key of present) {
    const value = url.searchParams.get(key)!
    if (fits(value)) shared[key] = value
    url.searchParams.delete(key)
  }
  try {
    history.replaceState({ ...history.state, atlasShared: shared }, '', url)
  } catch {
    // Private browsing and sandboxed frames can reject history writes.
  }
}

/** The shared text for `key` that this page was opened with, or null. */
export function readTextParam(key: string): string | null {
  if (typeof window === 'undefined') return null
  stripQuery()
  const fragment = parseShareHash(window.location.hash)
  if (fragment?.key === key) return fragment.value
  // The query is still there only if the history write above was refused.
  const query = new URLSearchParams(window.location.search).get(key)
  if (query !== null) return fits(query) ? query : null
  return history.state?.atlasShared?.[key] ?? null
}

// On import, before any component mounts or any lazy file is requested.
if (typeof window !== 'undefined') stripQuery()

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
