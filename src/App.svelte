<script lang="ts">
  import PriceSpread from './lib/PriceSpread.svelte'
  import SectionRef from './lib/SectionRef.svelte'
  import StrawberryHook from './lib/StrawberryHook.svelte'
  import SpellItOut from './lib/SpellItOut.svelte'
  import WhatIsAToken from './lib/WhatIsAToken.svelte'
  import BpeAnimation from './lib/BpeAnimation.svelte'
  import TokenizerComparison from './lib/TokenizerComparison.svelte'
  import NumberTokens from './lib/NumberTokens.svelte'
  import TokenizerInternals from './lib/TokenizerInternals.svelte'
  import RegexPlayground from './lib/RegexPlayground.svelte'
  import VocabTradeoff from './lib/VocabTradeoff.svelte'
  import MultilingualTax from './lib/MultilingualTax.svelte'
  import GlitchTokens from './lib/GlitchTokens.svelte'
  import CostCalculator from './lib/CostCalculator.svelte'
  import RequestLedger from './lib/RequestLedger.svelte'
  import CachingSimulator from './lib/CachingSimulator.svelte'
  import CostReference from './lib/CostReference.svelte'
  import ImageTokens from './lib/ImageTokens.svelte'
  import FormatCost from './lib/FormatCost.svelte'
  import ContextRot from './lib/ContextRot.svelte'
  import ChatMeter from './lib/ChatMeter.svelte'
  import { O200K_BAND } from './lib/taxStats'
  import { priceSpread } from './lib/data/pricing'
  import { livePriceRows } from './lib/data/livePrices.svelte'
  import FrontierTimeline from './lib/FrontierTimeline.svelte'
  import Plate from './lib/Plate.svelte'
  import Credits from './lib/Credits.svelte'
  import AtlasNav from './lib/AtlasNav.svelte'
  import FieldGuide from './lib/FieldGuide.svelte'
  import EmbeddingCloud from './lib/EmbeddingCloud.svelte'
  import { asset } from './lib/asset'
  import { scrollToSharedSection } from './lib/sharedLink'
  import { onMount } from 'svelte'

  // The §8 lede's spread, at the rates the §8 table shows (live once the
  // refresh lands), so the two never quote different numbers.
  const PRICE_SPREAD = $derived(priceSpread(livePriceRows()))

  onMount(scrollToSharedSection)

  // A "copy link" control beside each section heading. The link is the page plus the
  // section id: no query, so nothing the reader typed travels with it. Where
  // the clipboard is refused, the same link goes in the address bar instead.
  let linked = $state<{ id: string; message: string } | null>(null)
  let linkTimer: ReturnType<typeof setTimeout> | undefined
  async function copySectionLink(id: string) {
    let message = 'link copied'
    try {
      await navigator.clipboard.writeText(`${location.origin}${location.pathname}#${id}`)
    } catch {
      history.replaceState(history.state, '', `${location.pathname}#${id}`)
      message = 'link is in the address bar'
    }
    linked = { id, message }
    clearTimeout(linkTimer)
    linkTimer = setTimeout(() => (linked = null), 4000)
  }

  // The §3 side expedition ships ~140 kB of trained-tokenizer tables, so its
  // chunk is fetched the first time the reader opens the disclosure, not with
  // the entry script.
  let FourAlgorithms = $state<typeof import('./lib/FourAlgorithms.svelte').default | null>(null)
  let algorithmsRequested = false
  let algorithmsFailed = $state(false)
  // try/catch, not a rejection handler on import(): Vite wraps the import in
  // its preload helper, whose own failures reject around such a handler.
  // Reopening the disclosure after a failure tries again (the chunk carries
  // its styles, so a retry cannot come up unstyled; see FourAlgorithms).
  async function loadAlgorithms() {
    if (algorithmsRequested) return
    algorithmsRequested = true
    algorithmsFailed = false
    try {
      FourAlgorithms = (await import('./lib/FourAlgorithms.svelte')).default
    } catch {
      algorithmsRequested = false
      algorithmsFailed = true
    }
  }
</script>

<!-- The slot has no width, so it stays on the heading's last line, as long as
     no space separates it from the </h2>. -->
{#snippet sectionLink(id: string, n: number)}
  <span class="section-link-slot">
    <button
      type="button"
      class="section-link"
      data-testid={`copy-link-${id}`}
      aria-label={`Copy link to section ${n}`}
      title="Copy link"
      onclick={() => copySectionLink(id)}
    >
      <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false">
        <path
          d="M10 14a4 4 0 0 0 6 .4l3-3a4 4 0 0 0-5.7-5.7l-1.6 1.6M14 10a4 4 0 0 0-6-.4l-3 3a4 4 0 0 0 5.7 5.7l1.6-1.6"
          fill="none"
          stroke="currentColor"
          stroke-width="1.6"
          stroke-linecap="round"
        />
      </svg>
    </button>
  </span>
{/snippet}

<AtlasNav />

<main class="atlas">
  <header class="masthead">
    <img
      class="compass"
      src={asset('imagery/compass-rose-1607.svg')}
      alt=""
      aria-hidden="true"
      width="56"
      height="56"
    />
    <h1>Token Atlas</h1>
    <p class="subtitle">How language models cut your text into tokens and what each token costs you.</p>
    <p class="byline" data-testid="byline">
      By Jaromír Svoboda and Claude · <time datetime="2026-12">December 2026</time>
    </p>
  </header>

  <p class="link-toast" class:shown={linked} role="status" data-testid="copy-link-status">{linked?.message ?? ''}</p>

  <article>
    <section id="strawberry" data-testid="section-strawberry">
      <div class="section-head">
        <h2>1 · The strawberry</h2>{@render sectionLink('strawberry', 1)}
      </div>
      <p class="lede">
        API bills are counted in tokens. So is the context window, the limit
        on how much text a model can handle at once, your prompt and its reply
        together. Most developers never see a token. Before a model reads your
        text, a tokenizer cuts it into tokens (whole words, pieces of words,
        single characters) and hands the model a number for each. The question
        in the box below becomes ten such numbers for GPT-4, and one of them
        helps explain why models used to miscount the R’s in strawberry.
      </p>
      <StrawberryHook />
      <SpellItOut />
      <p data-testid="bridge">
        How many tokens a text becomes depends on the tokenizer and on the
        language: the same sentence can need several times as many in one
        language as in another. If you came only for the bill,
        <SectionRef n={8} /> has the prices and <SectionRef n={10} /> the
        rules.
      </p>
    </section>

    <section id="what-is-a-token" data-testid="section-what">
      <div class="section-head">
        <h2>2 · What is a token?</h2>{@render sectionLink('what-is-a-token', 2)}
      </div>
      <p class="lede">
        Each token is one entry in a tokenizer’s vocabulary, and an entry can
        be smaller than a character. Every entry has an ID, which picks out one
        row in a table of learned numbers. That row is the token’s embedding,
        and it is what the model works with. The model never sees the letters.
        Any text has three sizes: its characters, the UTF-8 bytes a computer
        stores it as, and its tokens.
      </p>
      <WhatIsAToken />
    </section>

    <section id="bpe" data-testid="section-bpe">
      <div class="section-head">
        <h2>3 · Where tokens come from</h2>{@render sectionLink('bpe', 3)}
      </div>
      <p class="lede">
        Nobody writes a vocabulary by hand. Byte-pair encoding (BPE), the
        method behind the GPT and Llama 3 tokenizers on this page, learns one
        from text. It starts from the smallest pieces of the text and keeps
        fusing the most frequent adjacent pair into a new token. The
        demonstration below runs it on the first eight lines of Shakespeare’s
        Sonnet 18, one merge at a time, starting from single characters where
        GPT’s and Llama 3’s tokenizers start from bytes.
      </p>
      <Plate
        mode="hero"
        src={asset('imagery/amman-buchdrucker.webp')}
        alt="Woodcut of a sixteenth-century print shop. In front, two pressmen work the press, one handling a sheet and one inking the type; behind them, compositors set type at their cases."
        caption="A compositor (at the back) sets words from single pieces of metal type. Some letter pairs, such as fi and fl, came from the type founder as one piece (a ligature): a merge cast in lead."
        credit="Jost Amman, Der Buchdrucker (1568), from Das Ständebuch. Public domain."
        width={600}
        height={702}
        maxWidth={420}
        lineArt
      />
      <BpeAnimation />
      <details class="expedition" data-testid="algorithms-expedition" ontoggle={(e) => e.currentTarget.open && loadAlgorithms()}>
        <summary>Side expedition: BPE, WordPiece and Unigram</summary>
        {#if FourAlgorithms}
          <FourAlgorithms />
        {:else}
          <p class="muted" role="status" data-testid="algorithms-status">{algorithmsFailed
              ? 'The tokenizers could not be loaded. Reload the page to try again.'
              : 'Loading the tokenizers…'}</p>
        {/if}
      </details>
    </section>

    <section id="comparison" data-testid="section-comparison">
      <div class="section-head">
        <h2>4 · The same text, seven mapmakers</h2>{@render sectionLink('comparison', 4)}
      </div>
      <p class="lede">
        The four newer tokenizers here (Gemma 4, Qwen, DeepSeek and OpenAI’s
        o200k, used by GPT-4o and GPT-5) land within two tokens of each other on
        the default three-language text; the three older ones need more. GPT-6,
        Claude and the newest Gemini models are missing because their
        tokenizers are not public. The presets show where the newer four part
        ways: emoji sequences and IDs full of digits.
      </p>
      <TokenizerComparison />
      <NumberTokens />
    </section>

    <section id="internals" data-testid="section-internals">
      <div class="section-head">
        <h2>5 · Why the counts differ</h2>{@render sectionLink('internals', 5)}
      </div>
      <p class="lede">
        The counts in <SectionRef n={4} /> differ even between two tokenizers from the same lab,
        GPT-4’s and GPT-4o’s. The two share an algorithm and differ mostly in
        vocabulary: a word or character one of them never learned falls back to
        smaller pieces, down to single bytes, and costs two or more tokens
        instead of one.
      </p>
      <TokenizerInternals />
      <details class="expedition" data-testid="regex-expedition">
        <summary>Side expedition: where the two regexes differ</summary>
        <RegexPlayground />
      </details>
      <VocabTradeoff />
    </section>

    <section id="anomalous" data-testid="section-anomalous">
      <div class="section-head">
        <h2>6 · Terra incognita: glitch tokens</h2>{@render sectionLink('anomalous', 6)}
      </div>
      <p class="lede">
        Until a February 2023 patch, ChatGPT asked to repeat “TheNitromeFan”
        answered “182”. Strings like this one are glitch tokens: entries in a
        model’s own vocabulary that the model mishandles. Rumbelow and Watkins
        found many of them near the center of a model’s embedding space. Of the
        seven specimens collected below, only two lie near that center in GPT-2
        small.
      </p>
      <Plate
        mode="hero"
        src={asset('imagery/lenox-dragons.webp')}
        alt="Detail of the Hunt-Lenox Globe (c. 1510) showing the inscription HC SVNT DRACONES (Latin for “here are dragons”) along the eastern coast of Asia."
        caption="The Hunt-Lenox Globe (c. 1510). Of the early maps and globes generally accepted as authentic, it is the only one inscribed HC SVNT DRACONES (Latin for “here are dragons”), on the eastern coast of Asia."
        credit="NYPL Rare Book Division. CC0."
        width={365}
        height={253}
      />
      <GlitchTokens />
      <EmbeddingCloud />
    </section>

    <section id="multilingual" data-testid="section-multilingual">
      <div class="section-head">
        <h2>7 · The multilingual tax</h2>{@render sectionLink('multilingual', 7)}
      </div>
      <p class="lede">
        The same passage needs more tokens in some languages than in others. On
        GPT-4o’s tokenizer, all 39 translations of the passage below need more
        tokens than the English. Most ({O200K_BAND.count}) need {O200K_BAND.low}
        to {O200K_BAND.high} times as many; the costliest, Khmer and Amharic,
        need 3.5 and 6.2 times.
      </p>
      <Plate
        mode="hero"
        src={asset('imagery/berghaus-sprachen-1892.webp')}
        alt="An 1892 thematic world map titled Die Sprachen der Erde bis um 1890, showing the global distribution of languages in colored regions across an elliptical world projection, surrounded by eight inset maps of language-dense regions."
        caption="Die Sprachen der Erde bis um 1890, Georg Gerland’s language map for Berghaus’ Physikalischer Atlas (1892). The cartographer spent detail where languages crowd together: eight insets enlarge such regions, from the Bering Strait to Melanesia. A tokenizer spends its detail where its training text is, and most of that text is in a few languages."
        credit="Polona / Biblioteka Jagiellońska. Public domain."
        width={1600}
        height={1121}
      />
      <MultilingualTax />
    </section>

    <section id="cost" data-testid="section-cost">
      <div class="section-head">
        <h2>8 · What it costs you</h2>{@render sectionLink('cost', 8)}
      </div>
      <p class="lede">
        Amharic, the costliest language in <SectionRef n={7} /> for GPT-4o,
        takes 6.2 times as many tokens as English. Your choice of model moves
        the bill much further: the priciest input token below costs
        {PRICE_SPREAD} times as much as the cheapest.
      </p>
      <PriceSpread />
      <CostCalculator />
      <RequestLedger />
      <CachingSimulator />
      <ChatMeter />
      <ContextRot />
      <FormatCost />
      <ImageTokens />
      <CostReference />
    </section>

    <section id="frontier" data-testid="section-frontier">
      <div class="section-head">
        <h2>9 · Is tokenization on its way out?</h2>{@render sectionLink('frontier', 9)}
      </div>
      <p class="lede">
        Not for the models you pay for. Every model priced in <SectionRef n={8} /> still reads
        its input as tokens and bills by them. Research models have read raw
        bytes, with no tokenizer at all, since at least 2015 (<a
          href="https://arxiv.org/abs/1512.00103"
          target="_blank"
          rel="noreferrer">Gillick et al.<span class="sr-only"> (opens in a new tab)</span></a
        >).
      </p>
      <FrontierTimeline />
    </section>

    <section id="field-guide" data-testid="section-field-guide">
      <div class="section-head">
        <h2>10 · The field guide</h2>{@render sectionLink('field-guide', 10)}
      </div>
      <p class="lede">
        The rules for the token bill, each with the section that backs it.
      </p>
      <FieldGuide />
    </section>

  </article>
</main>

<Credits />

<style>
  /* The link control follows the heading's last word. The padding is its
     room, so it never drops to a line of its own. */
  .section-head {
    margin: 1.42rem 0 0.6rem;
    padding-right: 2rem;
  }
  .section-head h2 {
    display: inline;
    margin: 0;
  }
  /* Phones: the control may overhang into the page's side margin, so it
     costs the heading little width. */
  @media (max-width: 480px) {
    .section-head {
      padding-right: 0.5rem;
    }
  }
  .section-link-slot {
    display: inline-block;
    position: relative;
    width: 0;
    white-space: nowrap;
    vertical-align: 0.15em;
  }
  .section-link {
    margin-left: 0.25rem;
    padding: 0.25rem 0.3rem;
    min-height: 0;
    background: none;
    border: 0;
    line-height: 1;
    color: var(--ink-soft);
    cursor: pointer;
  }
  .section-link svg {
    display: block;
    opacity: 0.75;
  }
  .section-link:hover {
    color: var(--rust);
  }
  /* The confirmation floats over the page, so nothing moves when it appears.
     The element stays in the tree for screen readers. */
  .link-toast {
    position: fixed;
    bottom: 1rem;
    left: 50%;
    transform: translateX(-50%);
    z-index: 20;
    margin: 0;
    white-space: nowrap;
    font-family: var(--hand, serif);
    font-style: italic;
    font-size: 0.85rem;
    color: var(--ink);
    opacity: 0;
    pointer-events: none;
  }
  .link-toast.shown {
    padding: 0.3rem 0.8rem;
    background: var(--parchment-light);
    border: 1px solid var(--line);
    opacity: 1;
  }

  /* §5 side-expedition disclosure: deep-dive content stays on the path but
     off the default read. */
  .expedition {
    margin: 1.5rem 0;
    border: 1px solid var(--line);
    border-radius: 5px;
    padding: 0 1rem;
  }
  .expedition summary {
    cursor: pointer;
    padding: 0.7rem 0;
    font-family: var(--display, serif);
    color: var(--rust);
    letter-spacing: 0.02em;
  }
  .expedition[open] summary {
    border-bottom: 1px solid var(--line);
    margin-bottom: 0.8rem;
  }
</style>
