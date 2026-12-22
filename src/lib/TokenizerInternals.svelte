<script lang="ts">
  import SectionRef from './SectionRef.svelte'
  import TokenizedTextComponent from './TokenizedText.svelte'
  import { whenSectionNear } from './inView'
  import TokenInspector from './TokenInspector.svelte'
  import { countTokens, isEncodingLoaded, type Token } from './tokenize'
  import { intent } from './intent'
  import { INTERNALS_DEFAULT } from './data/defaultTexts'
  import { sharedPin } from './sharedPin.svelte'
  import PatternFigure from './PatternFigure.svelte'
  import WholeVsPieces from './WholeVsPieces.svelte'
  import Announce from './Announce.svelte'

  let visible = $state(false)
  let TokenizedText = $state<typeof TokenizedTextComponent | null>(null)
  $effect(() => whenSectionNear('internals', () => {
    visible = true
    TokenizedText = TokenizedTextComponent
  }))

  // Vocabulary sizes = tiktoken n_vocab (the embedding-matrix dimension),
  // verified against Python tiktoken: cl100k_base = 100,277, o200k_base = 200,019.
  // (The merge-rank tables have 100,256 / 199,998 entries; n_vocab adds the
  // special tokens / id range.)
  const VOCAB = { cl100k: 100_277, o200k: 200_019 }

  // Default: a short multilingual string (Cyrillic word + emoji + CJK) chosen
  // because it makes the mechanism vivid — cl100k falls back to raw bytes where
  // o200k has whole tokens.
  let text = $state(INTERNALS_DEFAULT)

  // One shared inspector strip for both splits (see TokenizedText), and
  // so one pin across them.
  let active = $state<Token | null>(null)
  const pin = sharedPin()

  // null while counting: "…", then "?" if a tokenizer never arrives.
  let clCount = $state<number | null>(null)
  let oCount = $state<number | null>(null)
  // Per tokenizer: one blocked chunk must not blank the other's count.
  let failed = $state<{ cl100k?: boolean; o200k?: boolean }>({})
  const shownCount = (n: number | null, enc: 'cl100k' | 'o200k') => n ?? (failed[enc] ? '?' : '…')
  const spoken = $derived(clCount === null || oCount === null ? '' : `GPT-4 ${clCount} tokens, GPT-4o ${oCount} tokens`)
  $effect(() => {
    if (!visible) return
    const t = text
    let cancelled = false
    if (!isEncodingLoaded('cl100k', t)) clCount = null
    if (!isEncodingLoaded('o200k', t)) oCount = null
    Promise.allSettled([countTokens(t, 'cl100k'), countTokens(t, 'o200k')]).then(([cl, o]) => {
      if (cancelled) return
      clCount = cl.status === 'fulfilled' ? cl.value : null
      oCount = o.status === 'fulfilled' ? o.value : null
      failed = { cl100k: cl.status === 'rejected', o200k: o.status === 'rejected' }
    })
    return () => {
      cancelled = true
    }
  })
</script>

<div class="internals">
  <p>
    On the sample below, GPT-4’s tokenizer needs almost twice as many tokens as
    GPT-4o’s, and the hatched chips show where each ran out of whole tokens.
    Edit the text to compare.
  </p>

  <label class="field">
    <span class="sr-only">Text to tokenize</span>
    <textarea data-testid="internals-input" rows="2" bind:value={text} use:intent={['o200k', 'cl100k']}></textarea>
  </label>

  <div class="split">
    <div class="enc">
      <p class="enc-head">
        <span class="enc-name">cl100k_base</span>
        <span class="muted">GPT-3.5 / GPT-4</span>
        <span class="token-count"><strong data-testid="count-cl100k">{shownCount(clCount, 'cl100k')}</strong> token{clCount === 1 ? '' : 's'}</span>
      </p>
      <div data-testid="split-cl100k">
        <TokenizedText {text} encoding="cl100k" inspector={false} label="cl100k_base, GPT-4" {pin} onhover={(t) => (active = t)} />
      </div>
    </div>
    <div class="enc">
      <p class="enc-head">
        <span class="enc-name">o200k_base</span>
        <span class="muted">GPT-4o / GPT-5</span>
        <span class="token-count"><strong data-testid="count-o200k">{shownCount(oCount, 'o200k')}</strong> token{oCount === 1 ? '' : 's'}</span>
      </p>
      <div data-testid="split-o200k">
        <TokenizedText {text} encoding="o200k" inspector={false} label="o200k_base, GPT-4o" {pin} onhover={(t) => (active = t)} />
      </div>
    </div>
  </div>
  <TokenInspector token={active} />
  <Announce text={spoken} />

  <p data-testid="vocab-sizes">
    <code>o200k_base</code> has {VOCAB.o200k.toLocaleString('en-US')} tokens to
    <code>cl100k_base</code>’s {VOCAB.cl100k.toLocaleString('en-US')}. Of the
    tokens only <code>o200k_base</code> has, about half are in the Latin
    alphabet, and much of the rest is Cyrillic, Chinese, Japanese, Korean,
    Arabic and other scripts, so the unpublished text it was trained on was
    probably more multilingual. Plain English barely changes.
  </p>

  <h3>How both work: a regex, then merges</h3>
  <p>
    First, a handwritten <strong>pre-tokenization regex</strong> cuts the text
    into chunks (words, digit groups, punctuation runs). Then the merges learned
    in training (the process <SectionRef n={3} /> animates) are applied inside
    each chunk, so no merge ever crosses from one chunk into the next. The
    tokens those merges build, the 256 single bytes they start from and a few
    special tokens make up the vocabulary.
  </p>
  {#if visible}<PatternFigure />{/if}
  <p>
    One side effect: token counts do not add up. Punctuation takes the line
    breaks after it, so a document cut into pieces, as retrieval systems cut
    it, can cost more than the same document counted whole.
  </p>
  {#if visible}<WholeVsPieces />{/if}
</div>

<style>
  /* Minimal, neutral styling — cohesive cartography pass comes later. */
  .internals p {
    line-height: 1.6;
  }
  /* No local h3 rule: the page's subheads share one style (design P2-7). */
  .field {
    display: block;
    margin: 1rem 0;
  }
  textarea {
    width: 100%;
    font: inherit;
    padding: 0.5rem;
    box-sizing: border-box;
  }
  .split {
    display: grid;
    gap: 1rem;
    margin: 1rem 0 0.5rem;
  }
  @media (min-width: 680px) {
    .split {
      grid-template-columns: 1fr 1fr;
    }
  }
  /* A long paste scrolls inside its box instead of stretching the page. */
  .enc :global(.chips) {
    max-height: 14rem;
    overflow-y: auto;
  }
  .enc {
    min-width: 0;
    border: 1px solid var(--line);
    border-radius: 5px;
    padding: 0.6rem 0.7rem;
  }
  .enc-head {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 0.4rem;
    margin: 0 0 0.5rem;
    font-size: 0.9rem;
  }
  .enc-name {
    font-family: var(--mono, monospace);
    font-weight: 700;
  }
  .token-count {
    margin-left: auto;
    white-space: nowrap;
  }
  /* Small enough that name, models and count share one line per column. */
  .enc-head .muted {
    font-size: 0.82rem;
  }
  .enc-head strong {
    font-variant-numeric: tabular-nums;
  }
  .muted {
    color: var(--ink-soft);
  }
</style>
