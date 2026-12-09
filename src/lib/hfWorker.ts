// Web Worker: builds one Hugging Face tokenizer off the main thread (it takes
// seconds of CPU) and answers encode requests with ids and per-token bytes.
import { buildHfTokenizer, fetchVocabJson, type HfRequest } from './hfCore'

let core: Awaited<ReturnType<typeof buildHfTokenizer>> | null = null

self.onmessage = async (ev: MessageEvent<HfRequest & { reqId: number }>) => {
  const msg = ev.data
  try {
    if (msg.type === 'load') {
      core = await buildHfTokenizer(msg.id, await fetchVocabJson(msg.url), msg.config)
      self.postMessage({ reqId: msg.reqId })
    } else {
      if (!core) throw new Error('tokenizer not loaded')
      const ids = core.encode(msg.text)
      self.postMessage({ reqId: msg.reqId, ids, bytes: ids.map((i) => core!.bytesOf(i)) })
    }
  } catch (e) {
    self.postMessage({ reqId: msg.reqId, error: e instanceof Error ? e.message : String(e) })
  }
}
