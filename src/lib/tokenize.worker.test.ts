// The browser path: tokenizers run in a Web Worker. jsdom has none, so a fake
// Worker runs the worker's own message handler, asynchronously as a real one does.
import { describe, it, expect, vi, afterEach } from 'vitest'
import { createHandler, type TokenizerRequest } from './hfCore'

type Fail = 'script' | 'import' | null
let failNext: Fail = null
let workers: FakeWorker[] = []

class FakeWorker {
  onmessage: ((ev: { data: unknown }) => void) | null = null
  onerror: ((ev: { message?: string }) => void) | null = null
  terminated = false
  seen: string[] = []
  private handle = createHandler()
  private fail = failNext
  constructor() {
    failNext = null
    workers.push(this)
  }
  postMessage(request: TokenizerRequest & { reqId: number }) {
    // Copy on the way in, as a real Worker does: it throws on what it cannot clone.
    const msg = structuredClone(request)
    this.seen.push(msg.type)
    void Promise.resolve().then(async () => {
      if (this.terminated) return
      if (this.fail === 'script') return this.onerror?.({})
      const reply =
        this.fail === 'import'
          ? { error: 'Failed to fetch dynamically imported module: /assets/gone.js' }
          : await this.handle(msg)
      this.onmessage?.({ data: structuredClone({ reqId: msg.reqId, ...reply }) })
    })
  }
  terminate() {
    this.terminated = true
  }
}

async function load() {
  vi.resetModules()
  workers = []
  vi.stubGlobal('Worker', FakeWorker)
  return import('./tokenize')
}

afterEach(() => vi.unstubAllGlobals())

describe('tokenizers in a worker', () => {
  it.each(['gpt2', 'llama3'] as const)('%s is built and run there', async (name) => {
    const { tokenize, countTokens, tokenTexts } = await load()
    const tokens = await tokenize('Hello, world', name)
    expect(tokens.map((t) => t.text).join('')).toBe('Hello, world')
    expect(await countTokens('Hello, world', name)).toBe(tokens.length)
    expect(await tokenTexts([tokens[0].id], name)).toEqual([tokens[0].text])
    expect(workers).toHaveLength(1)
    expect(workers[0].seen).toEqual(['load', 'encode', 'count', 'bytes'])
  })

  // Svelte 5 $state arrays are proxies, which postMessage cannot clone.
  it('takes ids from a proxied array', async () => {
    const { tokenTexts } = await load()
    expect(await tokenTexts(new Proxy([15496, 995], {}), 'gpt2')).toEqual(['Hello', ' world'])
  })

  it.each(['script', 'import'] as const)(
    'a failed load (%s) rejects, asks for a reload and can be retried',
    async (kind) => {
      const { loadEncoding, isEncodingLoaded } = await load()
      const stale = vi.fn()
      window.addEventListener('vite:preloadError', stale)
      failNext = kind
      await expect(loadEncoding('gpt2')).rejects.toThrow()
      expect(stale).toHaveBeenCalledTimes(1)
      expect(workers[0].terminated).toBe(true)
      expect(isEncodingLoaded('gpt2')).toBe(false)
      await loadEncoding('gpt2')
      expect(workers).toHaveLength(2)
      expect(isEncodingLoaded('gpt2')).toBe(true)
      window.removeEventListener('vite:preloadError', stale)
    },
  )

  it('a worker that dies later is replaced on the next call', async () => {
    const { countTokens, isEncodingLoaded } = await load()
    await countTokens('a', 'gpt2')
    workers[0].onerror?.({ message: 'out of memory' })
    expect(isEncodingLoaded('gpt2')).toBe(false)
    expect(await countTokens('a', 'gpt2')).toBe(1)
    expect(workers).toHaveLength(2)
  })
})
