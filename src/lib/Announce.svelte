<script lang="ts">
  import { untrack } from 'svelte'

  // A polite live region for results that change as the reader types or picks.
  // It speaks a short summary ~700 ms after the last change, never on every
  // keystroke. The first non-empty value is the baseline and stays silent, so
  // a section loading its tokenizer does not talk on scroll; empty values
  // (still loading) are never spoken.
  // `baseline` marks changes the reader did not make: when it changes, the
  // value that comes with it is a new silent baseline (the live price
  // overlay landing re-prices the caching estimate unprompted).
  let {
    text,
    delay = 700,
    baseline,
  }: { text: string; delay?: number; baseline?: unknown } = $props()

  let spoken = $state('')
  let armed = false
  // A reader's change is waiting out the delay (cleared once spoken).
  let queued = false
  // The value at mount, not a change: read once, deliberately untracked.
  let lastBaseline: unknown = untrack(() => baseline)

  $effect(() => {
    const t = text
    if (baseline !== lastBaseline) {
      lastBaseline = baseline
      // Re-baseline silently, unless the reader's own change is still
      // queued: then the latest value is spoken rather than swallowed.
      if (!queued) armed = false
    }
    if (!t) {
      queued = false // an empty value cancels what was waiting
      return
    }
    if (!armed) {
      armed = true
      return
    }
    queued = true
    const id = setTimeout(() => {
      spoken = t
      queued = false
    }, delay)
    return () => clearTimeout(id)
  })
</script>

<span class="sr-only" role="status" aria-live="polite" aria-atomic="true">{spoken}</span>

<style>
</style>
