import { mount } from 'svelte'
// Period typefaces (self-hosted — no CDN, keeps the static/$0/offline constraint).
import '@fontsource/eb-garamond/400.css'
import '@fontsource/eb-garamond/400-italic.css'
import '@fontsource/eb-garamond/500.css'
import '@fontsource/cinzel/600.css'
import '@fontsource/cinzel/700.css'
// The original files, not a subset: the name is reserved under the OFL.
import './fonts/im-fell-english.css'
import './app.css'
import App from './App.svelte'
import { installChunkReload } from './lib/chunkReload'

// A redeploy renames the lazy tokenizer chunks; reload once to pick up the new ones.
installChunkReload()

const app = mount(App, {
  target: document.getElementById('app')!,
})

export default app
