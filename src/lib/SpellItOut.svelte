<script lang="ts">
  import { tokenize, type Token } from './tokenize'
  import TokenChips from './TokenChips.svelte'
  import TokenInspector from './TokenInspector.svelte'
  import { MAX_DRAWN } from './TokenizedText.svelte'
  import { sharedPin } from './sharedPin.svelte'

  // §1 companion. The point of this demo is the SPLIT — how surrounding
  // characters re-cut the same word into different chunks. Each line of the
  // textarea is tokenized independently and rendered as its own row of chips
  // so the contrast is immediate: `"strawberry"` and ` strawberry` and
  // `,strawberry` end up as three visibly different chip patterns even though
  // they share every letter.
  //
  // Earlier versions of this component had a per-letter counter ("the letter r
  // appears N times") and a spell-it-out toggle. Both were dropped on user
  // feedback: the counter distracted from the split, and the toggle's point is
  // carried by the last default line (the word spelled out, one token per
  // letter), which the closing note refers back to.

  // Default-line order matches the order the opening paragraph introduces the
  // contexts (leading-space → quoted → comma). Putting the single-token
  // ␣strawberry row first makes the connection to StrawberryHook's #73700
  // hero visible immediately; rows 2-3 then show the same word re-split.
  let word = $state(' strawberry\n"strawberry"\n,strawberry\ns t r a w b e r r y')

  let lineTokens = $state<Token[][]>([])
  // The tokenizer chunk could not be fetched (a redeploy renamed it, the
  // connection dropped): say so instead of leaving the box empty.
  let failed = $state(false)
  $effect(() => {
    const lines = word.split('\n')
    let cancelled = false
    Promise.all(
      lines.map((l) =>
        l === '' ? Promise.resolve([] as Token[]) : tokenize(l, 'cl100k'),
      ),
    ).then(
      (results) => {
        if (!cancelled) {
          lineTokens = results
          failed = false
        }
      },
      () => {
        if (!cancelled) {
          lineTokens = []
          failed = true
        }
      },
    )
    return () => {
      cancelled = true
    }
  })

  // One shared inspector strip under the whole block: whichever chip is
  // hovered, on any line, reports here, and the lines share one pin.
  let active = $state<Token | null>(null)
  const pin = sharedPin()

  // A long paste draws at most MAX_DRAWN chips over all its lines, like a
  // single TokenizedText row, and scrolls inside its box (final QA P3-7).
  const total = $derived(lineTokens.reduce((n, t) => n + t.length, 0))
  const drawnLines = $derived.by(() => {
    if (total <= MAX_DRAWN) return lineTokens
    let budget = MAX_DRAWN
    const out: Token[][] = []
    for (const t of lineTokens) {
      if (budget <= 0) break
      out.push(t.slice(0, budget))
      budget -= t.length
    }
    return out
  })
</script>

<div class="spell">
  <p>
    Whether strawberry is one token depends on what comes before it. With a
    leading space it is the single token shown above. In quotes it falls into three
    pieces: <code>str</code>, <code>aw</code> and <code>berry</code>. With a
    comma in front, the comma fuses onto <code>str</code>. Spelled out with spaces,
    each letter finally gets a token of its own.
  </p>

  <label class="field">
    <span class="field-label">One version per line, each tokenized separately:</span>
    <textarea
      data-testid="spell-word"
      rows="4"
      bind:value={word}
      spellcheck="false"
    ></textarea>
  </label>

  <div class="split" data-testid="spell-split">
    {#if failed}
      <p role="status" data-testid="spell-failed">The tokenizer could not be loaded. Reload the page to try again.</p>
    {/if}
    <div class="lines" class:lines--capped={total > MAX_DRAWN} data-testid="spell-lines">
      {#each drawnLines as tokens, i (i)}
        <div class="line" data-testid="spell-line">
          <TokenChips
            {tokens}
            total={lineTokens[i].length}
            label={`Line ${i + 1}, GPT-4`}
            {pin}
            onhover={(t) => (active = t)}
          />
        </div>
      {/each}
    </div>
    {#if total > MAX_DRAWN}
      <p class="capped" data-testid="chips-capped">
        {`Showing the first ${MAX_DRAWN.toLocaleString('en-US')} of ${total.toLocaleString('en-US')} tokens.`}
      </p>
    {/if}
    <TokenInspector token={active} />
  </div>

  <p data-testid="spell-note">
    Counting letters is hard for models in other ways too: they learn
    spelling late in training
    (<a href="https://arxiv.org/abs/2505.14172" target="_blank" rel="noreferrer">arXiv:2505.14172<span class="sr-only"> (opens in a new tab)</span></a>),
    and counting itself is hard for them
    (<a href="https://arxiv.org/abs/2412.18626" target="_blank" rel="noreferrer">arXiv:2412.18626<span class="sr-only"> (opens in a new tab)</span></a>).
    Reasoning models write out intermediate steps before they answer, and
    there they can do what the last line of the box does: spell the word out
    and count the letters.
  </p>
</div>

<style>
  .spell p {
    line-height: 1.6;
  }
  .field {
    display: block;
    margin: 1rem 0;
  }
  .field-label {
    display: block;
    font-size: 0.85rem;
    color: var(--ink-soft);
    margin-bottom: 0.35rem;
  }
  textarea {
    width: 100%;
    font: inherit;
    padding: 0.45rem 0.6rem;
    resize: vertical;
    box-sizing: border-box;
  }
  .split {
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
    margin: 0.5rem 0 1rem;
  }
  .lines {
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
  }
  .lines--capped {
    max-height: 60vh;
    overflow-y: auto;
  }
  .capped {
    margin: 0;
    font-size: 0.85rem;
    font-style: italic;
    color: var(--ink-soft);
  }
  /* Each tokenized line is its own row of chips (TokenChips wraps and
     spaces itself). */
  .line {
    min-height: 1.6em; /* an empty input line still occupies a row */
  }
</style>
