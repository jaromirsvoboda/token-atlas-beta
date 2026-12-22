import { mount } from 'svelte'
import '@fontsource/eb-garamond/400.css'
import '@fontsource/eb-garamond/400-italic.css'
import '@fontsource/eb-garamond/500.css'
import '@fontsource/cinzel/600.css'
import '../app.css'
import Revisions from './Revisions.svelte'

export default mount(Revisions, { target: document.getElementById('app')! })
