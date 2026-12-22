<script lang="ts">
  import { kindedChunks, type PartKind } from './patternParts'

  // The cl100k pre-tokenization regex as a legend of its alternatives, named
  // in plain words, and a sample sentence cut by that regex, each chunk
  // coloured by the alternative that cut it. Chunks come from the same
  // pattern pretokenize.ts ships; the caption quotes chunks of this sample.
  const SAMPLE = "It's 2024: don't pay $12345.\n  Done"

  const KINDS: { kind: PartKind; label: string }[] = [
    { kind: 'contraction', label: 'Contractions' },
    { kind: 'letters', label: 'Letters, with at most one space or symbol before them' },
    { kind: 'digits', label: 'Digits, at most three' },
    { kind: 'punctuation', label: 'Punctuation and symbols, with an optional space before and line breaks after' },
    { kind: 'whitespace', label: 'Whitespace' },
  ]

  const chunks = kindedChunks(SAMPLE)
  // The legend's order doubles as a number printed on each chunk, so the
  // kinds stay apart without colour.
  const numberOf = (kind: PartKind) => KINDS.findIndex((k) => k.kind === kind) + 1
  const vis = (c: string) => c.replaceAll(' ', '␣').replaceAll('\n', '⏎').replaceAll('\t', '⇥')
  // Spoken form for the label: a screen reader should say "line break",
  // not read out an escaped "\n".
  const say = (c: string) => `“${c.replaceAll('\n', ' [line break] ')}”`
  const alt = `The sentence ${say(SAMPLE)} cut into ${chunks.length} chunks: ${chunks
    .map((c) => `${say(c.text)} (${c.kind})`)
    .join(', ')}.`
</script>

<figure class="pat" data-testid="pattern-figure">
  <ul class="legend">
    {#each KINDS as k, i (k.kind)}
      <li>
        <span class="swatch k-{k.kind}" aria-hidden="true">{i + 1}</span>
        <span class="lname">{k.label}</span>
      </li>
    {/each}
  </ul>
  <div class="sample" role="img" aria-label={alt} data-testid="pattern-chunks">
    {#each chunks as c, i (i)}<span class="chunk k-{c.kind}" data-kind={c.kind} aria-hidden="true">{vis(c.text)}<sup>{numberOf(c.kind)}</sup></span>{#if c.text.includes('\n')}<br />{/if}{/each}
  </div>
  <figcaption>
    How cl100k cuts a sentence; the small number on each chunk is the rule
    that cut it. Digit runs are cut from the left (12345 becomes 123|45), and
    a word keeps the space in front of it (␣don).
  </figcaption>
</figure>

<style>
  .pat {
    margin: 1rem 0;
    padding: 0.7rem 0.8rem;
    border: 1px solid var(--line);
    border-radius: 5px;
    background: var(--parchment-light);
  }
  .legend {
    list-style: none;
    margin: 0 0 0.8rem;
    padding: 0;
    display: grid;
    gap: 0.35rem;
    font-size: 0.85rem;
  }
  .legend li {
    display: grid;
    grid-template-columns: auto 1fr;
    column-gap: 0.5rem;
    align-items: baseline;
    min-width: 0;
  }
  .swatch {
    width: 1.2em;
    height: 1.2em;
    border: 1px solid var(--ink-faded);
    border-radius: 2px;
    align-self: center;
    font-size: 0.75rem;
    line-height: 1.1em;
    text-align: center;
  }
  .lname {
    color: var(--ink);
  }
  .sample {
    font-family: var(--mono, monospace);
    line-height: 2.1;
  }
  .chunk {
    display: inline-block;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    max-width: 100%;
    padding: 0.05em 0.25em;
    border: 1px solid var(--ink-faded);
    border-radius: 3px;
  }
  /* Muted washes in the map's inks, faint enough to read on parchment and on
     the dark page; the number on each chunk carries the rule without them. */
  .k-contraction { background: hsl(12 60% 42% / 0.28); }
  .k-letters { background: hsl(200 35% 42% / 0.28); }
  .k-digits { background: hsl(40 75% 45% / 0.35); }
  .k-punctuation { background: hsl(95 30% 38% / 0.3); }
  .k-whitespace { background: hsl(35 8% 48% / 0.2); }
  sup {
    font-size: 0.6em;
    margin-left: 0.1em;
    color: var(--ink);
  }
  figcaption {
    margin-top: 0.6rem;
    font-size: 0.85rem;
    color: var(--ink-soft);
    line-height: 1.5;
  }
</style>
