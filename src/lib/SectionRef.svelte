<script lang="ts">
  // An in-text "§N" reference, always a link to that section. The aria-label
  // names the section, so a screen reader's links list reads more than "§8".
  import { SECTIONS } from './AtlasNav.svelte'

  let { n }: { n: number } = $props()
  const s = $derived(SECTIONS[n - 1])
</script>

<a class="sect-ref" href={'#' + s.id} aria-label={`Section ${n}: ${s.title}`}>§{n}</a>
