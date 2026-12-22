<script lang="ts">
  import { livePriceRows } from './data/livePrices.svelte'
  import { outputRange } from './data/pricing'

  // §10 closer: a one-screen checklist. Every rule is one action and the
  // section that backs it (the §-refs are guarded by the editorial-invariants
  // cross-reference test); the figures stay in those sections, except the
  // output multiple, computed from the §8 rows. The last rule is also the last
  // line of the essay.
  const RULES: { rule: string; why: string; ref: string }[] = $derived([
    {
      rule: 'Choose the model by cost per finished task.',
      why: 'With retries or longer answers, a model that is cheaper per token may cost more.',
      ref: '§8',
    },
    {
      rule: 'Trim answers, and turn reasoning effort down, if quality holds.',
      why: `Thinking is billed as output, and output costs about ${outputRange(livePriceRows())} times as much as input.`,
      ref: '§8',
    },
    {
      rule: 'Batch what can wait.',
      why: 'OpenAI, Anthropic and Google charge half through their Batch APIs.',
      ref: '§8',
    },
    {
      rule: 'Cache your prompt; keep its start identical.',
      why: 'One changed byte near the top, such as a timestamp, costs you the discount on everything after it.',
      ref: '§8',
    },
    {
      rule: 'Price the whole request.',
      why: 'System prompts and tool definitions are billed again on every call.',
      ref: '§8',
    },
    {
      rule: 'New topic, new chat.',
      why: 'Every message resends the history, and very long chats lose details.',
      ref: '§8',
    },
    {
      rule: 'Send the leanest format.',
      why: 'Paste text, not HTML; send CSV or compact JSON; shrink photos.',
      ref: '§8',
    },
    {
      rule: 'Budget more for non-English text.',
      why: 'Four characters a token is an English rule of thumb; Chinese, Japanese, Thai or Amharic get far fewer.',
      ref: '§7',
    },
    {
      rule: 'Count tokens, and recount on a new model.',
      why: 'A new tokenizer changes counts: tiktoken counts GPT-4o and GPT-5 locally; OpenAI, Anthropic and Google have token-count endpoints.',
      ref: '§4, §8',
    },
  ])

  // Target and heading of each §-reference. The title gives the bare "§8"
  // link a name that makes sense out of context (a links list); the test
  // checks both against App.svelte's sections and headings.
  const SECTIONS: Record<string, { id: string; title: string }> = {
    '§4': { id: 'comparison', title: 'The same text, seven mapmakers' },
    '§7': { id: 'multilingual', title: 'The multilingual tax' },
    '§8': { id: 'cost', title: 'What it costs you' },
  }
</script>

<div class="guide" data-testid="field-guide-list">
  <ol>
    {#each RULES as r, i (i)}
      <li data-testid={`rule-${i}`}>
        <p class="rule">{r.rule}</p>
        <p class="why"><span class="line">{r.why}</span>&nbsp;<span class="ref">{#each r.ref.split(', ') as ref, j (ref)}{#if j > 0}{', '}{/if}<a
            href={'#' + SECTIONS[ref].id}
            aria-label={`Section ${ref.slice(1)}: ${SECTIONS[ref].title}`}>{ref}</a
          >{/each}</span></p>
      </li>
    {/each}
  </ol>
</div>

<style>
  ol {
    margin: 0;
    padding-left: 1.4rem;
  }
  /* Ruled like a ledger, so nine short entries read as one list. */
  li {
    padding: 0.15rem 0;
    border-top: 1px solid var(--line);
  }
  li:last-child {
    border-bottom: 1px solid var(--line);
  }
  li::marker {
    font-family: var(--display, serif);
    color: var(--rust);
  }
  .rule {
    margin: 0 0 0.1rem;
    line-height: 1.25;
    font-size: 0.95rem;
    font-weight: 700;
  }
  /* The explanation is the content: full ink, not faded (design P3-6). */
  .why {
    margin: 0;
    color: var(--ink);
    font-size: 0.85rem;
    line-height: 1.32;
  }
  .ref {
    font-family: var(--display, serif);
    font-size: 0.78rem;
    color: var(--rust);
    white-space: nowrap;
  }
  /* A finger-sized target around the short "§8" (design P3-13). Inline, so
     the reference never wraps onto a line of its own. */
  .ref a {
    color: inherit;
    padding: 0.3rem 0.35rem;
    margin: 0 -0.1rem;
  }
</style>
