<script lang="ts">
  import Announce from './Announce.svelte'
  import TokenizedText from './TokenizedText.svelte'
  import { isEncodingLoaded, tokenize, type Token } from './tokenize'

  // The famous prompt. "strawberry" appears mid-sentence (preceded by a
  // space) so it is the single cl100k token #73700 — see DESIGN.md §1.
  const DEFAULT_PROMPT = 'How many R’s are in the word strawberry?'

  let prompt = $state(DEFAULT_PROMPT)

  // Tokenizing is async (cl100k lazy-loads); recompute on prompt change.
  // Until the tokens are known (`ready`), and if the tokenizer fails to
  // load, no callout shows: it would describe the previous prompt or claim
  // a split nobody has computed. The chip row below says which it is.
  let tokens = $state<Token[]>([])
  let ready = $state(false)
  $effect(() => {
    const current = prompt
    let cancelled = false
    if (!isEncodingLoaded('cl100k')) {
      tokens = []
      ready = false
    }
    tokenize(current, 'cl100k').then(
      (t) => {
        if (cancelled) return
        tokens = t
        ready = true
      },
      () => {
        if (cancelled) return
        tokens = []
        ready = false
      },
    )
    return () => {
      cancelled = true
    }
  })

  // The single token covering the word "strawberry", if present as one unit.
  const strawberryToken = $derived(
    tokens.find((t) => t.text.trim().toLowerCase() === 'strawberry') ?? null,
  )

  // The split callout only makes sense when the prompt still mentions the
  // word and its tokens are known.
  const mentionsStrawberry = $derived(ready && /strawberry/i.test(prompt))

  // How many R's live inside that one indivisible token (the model can't see them).
  const hiddenRs = $derived(
    strawberryToken ? (strawberryToken.text.match(/r/gi) ?? []).length : 0,
  )
</script>

<section class="hook">
  <label class="field">
    <span class="label">Type a prompt. This is how GPT-4’s tokenizer cuts it, one chip per token:</span>
    <textarea data-testid="prompt-input" rows="2" bind:value={prompt}></textarea>
  </label>

  <div class="display">
    <TokenizedText text={prompt} encoding="cl100k" label="Your prompt, GPT-4" />
    <!-- First chips on the page, so the symbols are explained here (pass 11,
         fresh-reader P1); every later widget relies on this key. -->
    <p class="key" data-testid="chip-key">
      ␣ marks a space and ⏎ a line break. The alternating shades only show
      where one token ends and the next begins.
    </p>
  </div>

  {#if strawberryToken}
    <p class="callout" data-testid="hook-callout">
      Here GPT-4 packs ␣strawberry, leading space included, into
      <strong>one token</strong> (ID {strawberryToken.id}). The model receives
      that number. It cannot see the {hiddenRs} R’s inside. It can count them only if it learned the word’s spelling somewhere
      else in training.
    </p>
  {:else if mentionsStrawberry}
    <p class="callout" data-testid="hook-callout-split">
      Written this way, strawberry splits into several multi-letter pieces,
      and the R’s still sit inside them.
    </p>
  {/if}
  <!-- Spoken ~700 ms after typing stops (a11y P2-4). -->
  <Announce
    text={tokens.length
      ? `${tokens.length} token${tokens.length === 1 ? '' : 's'}.${strawberryToken ? ` Strawberry, with its leading space, is one token, number ${strawberryToken.id}.` : mentionsStrawberry ? ' Strawberry splits into several pieces.' : ''}`
      : ''}
  />
</section>

<style>
  /* Minimal, neutral styling — cohesive cartography pass comes later. */
  .field {
    display: block;
  }
  .label {
    display: block;
    font-weight: 600;
    margin-bottom: 0.25rem;
  }
  textarea {
    width: 100%;
    font: inherit;
    padding: 0.5rem;
    box-sizing: border-box;
  }
  .display {
    margin: 1rem 0;
  }
  .key {
    margin: 0.5rem 0 0;
    font-size: 0.85rem;
    color: var(--ink-soft);
  }
  .callout {
    margin: 0;
    line-height: 1.5;
  }
</style>
