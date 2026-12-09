<script lang="ts">
  import SectionRefText from './SectionRefText.svelte'
  // §10 closer: the essay's practical payoff, collected in one place. Every
  // rule restates a result demonstrated in an earlier section (the §-refs
  // are guarded by the editorial-invariants cross-reference test). The last
  // rule is also the last line of the essay.
  import { priceSpread as spreadOf } from './data/pricing'
  import { livePriceRows } from './data/livePrices.svelte'
  import { O200K_BAND } from './taxStats'

  // Rule 3's spread is the same figure the §8 lede computes from the rates
  // the §8 table shows, so a live price refresh cannot leave the sections
  // disagreeing. The rules are rebuilt when it changes.
  const RULES = $derived.by(() => rulesAt(spreadOf(livePriceRows())))

  const rulesAt = (priceSpread: number): { rule: string; why: string; ref: string }[] => [
    {
      rule: 'Count tokens before you send.',
      why: 'The rule of thumb of roughly 4 characters per token does not carry across languages. In §7 the English passage averages about 5 characters per GPT-4o token, the Hindi passage 3.5 and the Amharic passage half a character. GPT-4o and the GPT-5 family use o200k, an open lookup table; gpt-tokenizer or tiktoken can count with it in CI. The GPT-6, Claude and Gemini models in §8 have no tokenizer you can run yourself, but OpenAI, Anthropic and Google each offer a token-count endpoint.',
      ref: '§7, §8',
    },
    {
      rule: 'Price the whole request, output included.',
      why: 'Output tokens cost several times as much as input on every model in §8, and reasoning models bill their thinking as output. System prompts, tool definitions and conversation history are billed again on every call.',
      ref: '§8',
    },
    {
      rule: 'Choose the model by cost per finished task.',
      why: `The most expensive input token in §8 costs ${priceSpread} times as much as the cheapest, a far wider spread than token counts show between tokenizers. This page does not measure quality, and a cheap model that needs retries or longer answers can still cost more per finished task.`,
      ref: '§4, §8',
    },
    {
      rule: 'Compact machine-to-machine JSON.',
      why: 'Indentation and newlines are billed like any other text. Runs of spaces often share a token, and the saving varies with the payload: in the §8 example, compact JSON uses 41% fewer tokens than the same data pretty-printed.',
      ref: '§8',
    },
    {
      rule: 'Keep your prompt prefix identical, and cache it.',
      why: 'A cache hit needs the same tokens in the same order: one changed byte near the top of the prompt, such as a timestamp, breaks the match, and everything after it is billed at full price. Past each model’s minimum cacheable length, cache reads cost 10% or less of fresh input on all current models in §8, and 2.5% on Anthropic’s top tier.',
      ref: '§8',
    },
    {
      rule: 'Budget more tokens for non-English text.',
      why: `For the passage in §7, most languages need ${O200K_BAND.low} to ${O200K_BAND.high} times as many o200k tokens as English, Khmer 3.5 times and Amharic 6.2. A context window holds proportionally less text in those languages, and the same content costs that much more to send.`,
      ref: '§7',
    },
    {
      rule: 'Measure numbers and whitespace; do not estimate them.',
      why: 'Tokenizers disagree on digits: 1234567 is three tokens for GPT-4, GPT-4o, DeepSeek V4 and Llama 3 and seven for Gemma 4 and Qwen. Whitespace is just as hard to guess: in the §8 example, indenting with tabs takes 36 tokens against 34 for four spaces. Run your own payloads through the tokenizer.',
      ref: '§4, §8',
    },
    {
      rule: 'Recount when you switch models.',
      why: 'A new model can bring a new tokenizer. Anthropic says the one it has used since Claude 4.7 produces about 30% more tokens for the same text than earlier Claude models. A prompt that fit one model’s window or budget may not fit the next.',
      ref: '§8',
    },
  ]

  // Target and heading of each §-reference. The title gives the bare "§8"
  // link a name that makes sense out of context (a links list); the test
  // checks both against App.svelte's sections and headings.
  const SECTIONS: Record<string, { id: string; title: string }> = {
    '§2': { id: 'what-is-a-token', title: 'What is a token?' },
    '§4': { id: 'comparison', title: 'The same text, seven mapmakers' },
    '§6': { id: 'anomalous', title: 'Terra incognita: glitch tokens' },
    '§7': { id: 'multilingual', title: 'The multilingual tax' },
    '§8': { id: 'cost', title: 'What it costs you' },
  }
</script>

<div class="guide" data-testid="field-guide-list">
  <ol>
    {#each RULES as r, i (i)}
      <li data-testid={`rule-${i}`}>
        <p class="rule">{r.rule}</p>
        <p class="why"><SectionRefText text={r.why} /> <span class="ref">{#each r.ref.split(', ') as ref, j (ref)}{#if j > 0}{', '}{/if}<a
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
  li {
    margin-bottom: 1rem;
  }
  li::marker {
    font-family: var(--display, serif);
    color: var(--rust);
  }
  .rule {
    margin: 0 0 0.2rem;
    font-weight: 700;
  }
  /* The explanation is the content: full ink, not faded (design P3-6). */
  .why {
    margin: 0;
    color: var(--ink);
    font-size: 0.92rem;
    line-height: 1.55;
  }
  .ref {
    font-family: var(--display, serif);
    font-size: 0.78rem;
    color: var(--rust);
    white-space: nowrap;
  }
  /* A finger-sized target around the short "§8" (design P3-13). */
  .ref a {
    color: inherit;
    display: inline-block;
    padding: 0.3rem 0.35rem;
    margin: -0.3rem -0.1rem;
  }
</style>
