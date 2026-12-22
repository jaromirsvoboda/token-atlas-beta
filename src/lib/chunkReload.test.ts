import { describe, it, expect, vi } from 'vitest'
import { installChunkReload, recoverFromStaleChunk, RELOAD_KEY } from './chunkReload'

// Every deploy renames the hashed tokenizer chunks; a reader who opened the
// page before it and scrolls afterwards asks for files that are gone (pass
// 11, technical P2-1). Vite fires `vite:preloadError`; the page reloads once.

function memoryStorage(): Storage {
  const data = new Map<string, string>()
  return {
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
    removeItem: (k) => void data.delete(k),
    clear: () => data.clear(),
    key: (i) => [...data.keys()][i] ?? null,
    get length() {
      return data.size
    },
  }
}

const preloadError = () => new Event('vite:preloadError', { cancelable: true })

describe('recoverFromStaleChunk', () => {
  it('reloads the page once and stops the error from propagating', () => {
    const reload = vi.fn()
    const event = preloadError()
    const storage = memoryStorage()
    expect(recoverFromStaleChunk(event, { reload, storage, now: () => 1_000, online: true })).toBe(true)
    expect(reload).toHaveBeenCalledTimes(1)
    expect(event.defaultPrevented).toBe(true)
    expect(storage.getItem(RELOAD_KEY)).toBe('1000')
  })

  it('does not reload again right after a reload, so the failed state can show', () => {
    const reload = vi.fn()
    const storage = memoryStorage()
    recoverFromStaleChunk(preloadError(), { reload, storage, now: () => 1_000, online: true })
    const second = preloadError()
    expect(recoverFromStaleChunk(second, { reload, storage, now: () => 20_000, online: true })).toBe(false)
    expect(reload).toHaveBeenCalledTimes(1)
    expect(second.defaultPrevented).toBe(false)
  })

  it('reloads again after a later deploy', () => {
    const reload = vi.fn()
    const storage = memoryStorage()
    recoverFromStaleChunk(preloadError(), { reload, storage, now: () => 1_000, online: true })
    recoverFromStaleChunk(preloadError(), { reload, storage, now: () => 1_000 + 3_600_000, online: true })
    expect(reload).toHaveBeenCalledTimes(2)
  })

  it('never reloads while offline: the essay must not turn into an error page', () => {
    const reload = vi.fn()
    expect(
      recoverFromStaleChunk(preloadError(), { reload, storage: memoryStorage(), now: () => 1, online: false }),
    ).toBe(false)
    expect(reload).not.toHaveBeenCalled()
  })

  it('never reloads when it cannot remember having reloaded (no loop)', () => {
    const reload = vi.fn()
    const storage = memoryStorage()
    storage.setItem = () => {
      throw new DOMException('blocked', 'SecurityError')
    }
    expect(recoverFromStaleChunk(preloadError(), { reload, storage, now: () => 1, online: true })).toBe(false)
    expect(reload).not.toHaveBeenCalled()
  })
})

describe('installChunkReload', () => {
  // Pass 13 regrade R76: a reload throws away what the reader typed.
  it('reloads an untouched page, and leaves a page the reader has typed into alone', () => {
    const reload = vi.fn()
    sessionStorage.clear()
    installChunkReload(reload)
    window.dispatchEvent(preloadError())
    expect(reload).toHaveBeenCalledTimes(1)

    sessionStorage.clear() // the minute has passed: only the typing holds it back
    const box = document.body.appendChild(document.createElement('textarea'))
    // a widget that stops the event still counts as typing
    box.addEventListener('input', (e) => e.stopPropagation())
    box.dispatchEvent(new Event('input', { bubbles: true }))
    const late = preloadError()
    window.dispatchEvent(late)
    expect(reload).toHaveBeenCalledTimes(1)
    // not swallowed, so the widget shows its own "could not be loaded" line
    expect(late.defaultPrevented).toBe(false)
    box.remove()
  })
})
