// Stale chunks after a redeploy: every deploy renames the hashed tokenizer
// chunks, so a reader who opened the page before it and scrolls afterwards
// asks for files that no longer exist. Vite announces the failed import with
// a `vite:preloadError` event on window; reloading fetches the new
// index.html and its new chunk names. One reload only: if the chunk still
// fails (or we are offline), the widget's own "could not be loaded" state
// is better than a reload loop or the browser's offline page.

export const RELOAD_KEY = 'token-atlas:chunk-reload'
/** A second failure within this window means the reload did not help. */
const RETRY_AFTER_MS = 60_000

interface Deps {
  reload: () => void
  storage: Pick<Storage, 'getItem' | 'setItem'>
  now: () => number
  online: boolean
}

/** Handle one `vite:preloadError`; returns whether the page is reloading. */
export function recoverFromStaleChunk(event: Event, deps: Deps): boolean {
  const { reload, storage, now, online } = deps
  if (!online) return false
  try {
    const last = Number(storage.getItem(RELOAD_KEY))
    if (last && now() - last < RETRY_AFTER_MS) return false
    storage.setItem(RELOAD_KEY, String(now()))
  } catch {
    return false // cannot remember the reload, so it could loop
  }
  event.preventDefault()
  reload()
  return true
}

/** Wire the handler to the real window (called once from main.ts). */
export function installChunkReload(): void {
  window.addEventListener('vite:preloadError', (event) => {
    let storage: Storage
    try {
      storage = window.sessionStorage
    } catch {
      return
    }
    recoverFromStaleChunk(event, {
      reload: () => window.location.reload(),
      storage,
      now: () => Date.now(),
      online: navigator.onLine !== false,
    })
  })
}
