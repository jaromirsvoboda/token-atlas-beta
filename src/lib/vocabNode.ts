// Test-only: read a gzipped vocab file straight from disk. The browser path
// fetches the hashed asset URL; under vitest (jsdom) there is no server to
// fetch from. tokenize.ts imports this module only when
// `import.meta.env.MODE === 'test'`, so node:fs never reaches the browser bundle.
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { gunzipSync } from 'node:zlib'

export async function readVocabJson(file: string): Promise<object> {
  const path = join(import.meta.dirname, 'data', 'vocab', file)
  return JSON.parse(gunzipSync(await readFile(path)).toString('utf8'))
}
