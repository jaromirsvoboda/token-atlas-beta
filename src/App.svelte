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

  <article>
    <section id="strawberry" data-testid="section-strawberry">
      <h2>1 · The strawberry</h2>
      <p class="lede">
        API bills and context limits are counted in tokens, a unit most
        developers never see. Before a model reads your text, a tokenizer
        cuts it into tokens (whole words, pieces of words, single characters)
        and hands the model a number for each. The question in the box below
        reaches GPT-4 as ten such numbers, and one of them helps explain why
        models used to miscount the R’s in strawberry.
      </p>
      <StrawberryHook />
      <SpellItOut />
      <p data-testid="bridge">
        The strawberry is a curiosity; the count is what you pay for. How many
        tokens a text becomes depends on the tokenizer and on the language. The same sentence can need several times as many tokens in
        one language as in another, and each extra token uses up context
        window and adds to the bill. <SectionRef n={2} /> to
        <SectionRef n={7} /> explain where those
        differences come from. If you came only for the bill,
        <SectionRef n={8} /> has the prices and
        <SectionRef n={10} /> the rules.
      </p>
    </section>

    <section id="what-is-a-token" data-testid="section-what">
      <h2>2 · What is a token?</h2>
      <p class="lede">
        Each token is one entry in a tokenizer’s vocabulary, and an entry can
        be smaller than a character. Any text has three sizes: its characters,
        the UTF-8 bytes a computer stores it as, and its tokens. You are billed
        for the tokens.
      </p>
      <WhatIsAToken />
    </section>

    <section id="bpe" data-testid="section-bpe">
      <h2>3 · Where tokens come from</h2>
      <p class="lede">
        Nobody writes a vocabulary by hand. Byte-pair encoding (BPE), the
        method behind the GPT and Llama 3 tokenizers on this page, learns one
        from text. It starts from the smallest pieces of the text (single
        characters in the demonstration below, bytes in the real tokenizers)
        and keeps fusing the most frequent adjacent pair into a new token. Below, it does that to the
        first eight lines of Shakespeare’s Sonnet 18, one merge at a time.
      </p>
      <Plate
        mode="hero"
        src={asset('imagery/amman-buchdrucker.webp')}
        alt="Sixteenth-century woodcut of a printer in his workshop selecting individual metal letters from a type case and assembling them on a composing stick."
        caption="A compositor sets words from single pieces of metal type. Printers also cast some frequent letter pairs, such as fi and fl, as one piece (ligatures). A ligature is a merge cast in lead."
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
      <h2>4 · The same text, seven mapmakers</h2>
      <p class="lede">
        The first group holds the tokenizers of models in use today: OpenAI’s
        (GPT-4o and GPT-5), Google’s Gemma 4, Alibaba’s Qwen and DeepSeek’s; the
        second, earlier generations. On
        the default three-language text, today’s four land within two tokens of
        each other, and GPT-2, the oldest, needs more than twice as many. The
        presets show where today’s four part ways: emoji sequences and IDs full
        of digits.
      </p>
      <TokenizerComparison />
      <NumberTokens />
    </section>

    <section id="internals" data-testid="section-internals">
      <h2>5 · Why the counts differ</h2>
      <p class="lede">
        The counts in <SectionRef n={4} /> differ even between two tokenizers from the same lab,
        GPT-4’s and GPT-4o’s. The two share an algorithm and differ mostly in
        vocabulary: a word or character one of them never learned falls back to
        smaller pieces, down to single bytes, and costs two or more tokens
        instead of one.
      </p>
      <TokenizerInternals />
      <details class="expedition" data-testid="regex-expedition">
        <summary>Side expedition: the pre-tokenization regex</summary>
        <RegexPlayground />
      </details>
      <VocabTradeoff />
    </section>

    <section id="anomalous" data-testid="section-anomalous">
      <h2>6 · Terra incognita: glitch tokens</h2>
      <p class="lede">
        Until a February 2023 patch, ChatGPT asked to repeat “TheNitromeFan”
        answered “182”. Strings like this one are glitch tokens: entries in a
        model’s own vocabulary that the model mishandles. We tested a published
        observation, that many glitch tokens sit near the center of a model’s
        embedding space; the map below shows how well it held
        up.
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
      <h2>7 · The multilingual tax</h2>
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
      <h2>8 · What it costs you</h2>
      <p class="lede">
        Amharic, the most expensive language in <SectionRef n={7} /> for GPT-4o, needs 6.2
        times as many tokens as English. Between models, the price of a token
        varies far more. The chart below sets the current models from OpenAI,
        Anthropic and Google beside a few older ones: the most expensive model
        charges {PRICE_SPREAD} times as much per input token as the cheapest.
        The table under the chart opens on a short message and a 200-token
        reply, sent 1,000 times, and prices them on each of those models.
      </p>
      <PriceSpread />
      <CostCalculator />
      <RequestLedger />
      <ImageTokens />
      <FormatCost />
      <CachingSimulator />
      <ChatMeter />
      <ContextRot />
      <CostReference />
    </section>

    <section id="frontier" data-testid="section-frontier">
      <h2>9 · Is tokenization on its way out?</h2>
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
      <h2>10 · The field guide</h2>
      <p class="lede">
        Nine rules for the token bill, each with the section that backs it.
      </p>
      <FieldGuide />
    </section>

  </article>
</main>

<Credits />

<style>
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
