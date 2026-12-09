<script lang="ts">
  // Plain text from data (field-guide reasons, timeline entries, credits)
  // with every "§N" in it rendered as a SectionRef link.
  import SectionRef from './SectionRef.svelte'

  let { text }: { text: string } = $props()
  const parts = $derived(text.split(/(§\d+)/))
</script>

{#each parts as part, i (i)}{#if i % 2 === 1}<SectionRef n={Number(part.slice(1))} />{:else}{part}{/if}{/each}
