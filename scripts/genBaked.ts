// `npm run gen:baked`: tokenize every default text, preset and fixed example
// with the real tokenizers and write src/lib/data/baked. Rerun after changing
// a default text, the UDHR passages, the cloud data or a tokenizer version.
import { writeFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const root = fileURLToPath(new URL('..', import.meta.url))
process.chdir(root)
const server = await createServer({ root, appType: 'custom', server: { middlewareMode: true, hmr: false } })
try {
  const { buildBaked } = await server.ssrLoadModule('/src/lib/bakedBuild.ts')
  mkdirSync(`${root}src/lib/data/baked`, { recursive: true })
  for (const [name, data] of Object.entries(await buildBaked())) {
    writeFileSync(`${root}src/lib/data/baked/${name}`, JSON.stringify(data) + '\n')
    console.log(name)
  }
} finally {
  await server.close()
}
