// Web Worker: builds one tokenizer off the main thread (parsing its tables
// takes seconds of CPU on a phone) and answers requests about it.
import { createHandler, type TokenizerRequest } from './hfCore'

const handle = createHandler()

self.onmessage = async (ev: MessageEvent<TokenizerRequest & { reqId: number }>) => {
  self.postMessage({ reqId: ev.data.reqId, ...(await handle(ev.data)) })
}
