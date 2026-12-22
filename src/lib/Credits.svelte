<script lang="ts">
  import SectionRefText from './SectionRefText.svelte'
  import SectionRef from './SectionRef.svelte'
  // Footer credits block listing every shipped image with verbatim license
  // text. CC0 / PD-old images don't legally require attribution; the project's
  // editorial standard still surfaces them as good citizenship and as the
  // audit trail for the licensing claim.
  import { IMAGE_CREDITS } from './data/credits'
  import { GLITCH_SOURCE, GLITCH_SOURCE_URL } from './data/glitchTokens'
  import { asset } from './asset'
</script>

<footer class="credits" data-testid="credits">
  <h2>About this atlas</h2>
  <p data-testid="colophon">
    Every tokenizer on this page runs in your browser, and nothing you type
    leaves it. The only request to another site fetches public price data
    (LiteLLM’s cost map) when you reach <SectionRef n={8} />. The source code and the editorial
    record, including every review and the claims ledger behind the facts,
    are on
    <a href="https://github.com/jaromirsvoboda/token-atlas" target="_blank" rel="noreferrer">GitHub</a>.
    Created by Jaromír Svoboda and Claude.
  </p>
  <p>
    Further reading: Andrej Karpathy,
    <a href="https://www.youtube.com/watch?v=zduSFxRajkE" target="_blank" rel="noreferrer">“Let’s build the GPT Tokenizer”</a>
    (2024) and
    <a href="https://github.com/karpathy/minbpe" target="_blank" rel="noreferrer">minbpe</a>;
    Simon Willison,
    <a href="https://simonwillison.net/2023/Jun/8/gpt-tokenizers/" target="_blank" rel="noreferrer">“Understanding GPT tokenizers”</a>
    (2023).
  </p>
  <p class="muted" data-testid="data-credits">
    Tokenizers: gpt-tokenizer 4.1.2 and llama3-tokenizer-js 1.2.0 (MIT);
    @huggingface/tokenizers 0.2.0 (Apache-2.0) running the published tokenizer
    files of Google’s Gemma 4 and Alibaba’s Qwen3.6 (Apache-2.0) and of
    DeepSeek V4.1 (MIT), as listed in the repository’s vocabulary licence notes.
    Type: EB Garamond, Cinzel and IM Fell English (SIL Open Font License 1.1,
    via Fontsource). Translations of Article 1 of the Universal Declaration of
    Human Rights: United Nations, via the Unicode UDHR project. Training texts
    for <SectionRef n={3} />: <em>Alice’s Adventures in Wonderland</em> and Shakespeare’s Sonnet
    18 (public domain). Glitch-token specimens for <SectionRef n={6} />:
    <a href={GLITCH_SOURCE_URL} target="_blank" rel="noreferrer">{GLITCH_SOURCE}<span class="sr-only"> (opens in a new tab)</span></a>.
    Live prices: the LiteLLM cost map.
  </p>

  <details class="image-credits">
    <summary>Image credits and licenses</summary>
    <p class="muted lede-credit">
      Every image on this page is in the public domain or released under CC0.
      Each entry quotes the license text of its source page word for word, with
      any skipped sentence marked “…”, so you can check the licensing without
      leaving the essay.
    </p>
    <ol>
      {#each IMAGE_CREDITS as c (c.srcs[0])}
        <li>
          <p class="work">
            <strong><SectionRefText text={c.work} /></strong>
          </p>
          <p class="meta">
            <a href={c.sourceUrl} target="_blank" rel="noreferrer">{c.source}</a>
            · {c.license} · verified {c.licenseVerified}
            {#if c.srcs.length > 1}
              · <span class="filecount">{c.srcs.length} files</span>
            {/if}
          </p>
          <blockquote>“{c.licenseQuote}”</blockquote>
        </li>
      {/each}
    </ol>
  </details>
  <p class="revisions"><a href={asset('revisions/')} target="_top">Revisions</a></p>
</footer>

<style>
  .image-credits summary {
    cursor: pointer;
    font-family: var(--display, serif);
    color: var(--rust);
    padding: 0.5rem 0;
  }
  /* Sits outside <main> (page footer landmark) but keeps the column width. */
  .credits {
    box-sizing: border-box;
    width: calc(100% - 2.5rem);
    max-width: calc(720px - 2.5rem);
    margin: 0 auto 7rem;
    padding-top: 2.5rem;
    border-top: 1px double var(--line);
    position: relative;
  }
  .credits::before {
    content: '✦';
    position: absolute;
    top: -0.5em;
    left: 50%;
    transform: translateX(-50%);
    background: var(--parchment);
    padding: 0 0.7em;
    color: var(--rust);
    font-size: 0.9rem;
    line-height: 1;
  }
  .credits h2 {
    font-family: var(--display, serif);
    font-size: 1.25rem;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    text-align: center;
    margin: 0 0 0.6rem;
  }
  .lede-credit {
    text-align: center;
    margin: 0 auto 1.5rem;
    max-width: 32rem;
    font-size: 0.92rem;
  }
  ol {
    list-style: none;
    counter-reset: credit;
    margin: 0;
    padding: 0;
  }
  li {
    counter-increment: credit;
    margin-bottom: 1.4rem;
    padding-left: 2rem;
    position: relative;
  }
  li::before {
    content: counter(credit, upper-roman) '.';
    position: absolute;
    left: 0;
    top: 0;
    font-family: var(--display, serif);
    color: var(--rust);
    font-size: 0.9rem;
    letter-spacing: 0.06em;
  }
  .work {
    margin: 0 0 0.15rem;
    font-size: 0.95rem;
  }
  .meta {
    margin: 0 0 0.4rem;
    font-size: 0.82rem;
    color: var(--ink-soft);
  }
  .filecount {
    font-variant-numeric: tabular-nums lining-nums;
    font-style: italic;
  }
  blockquote {
    margin: 0;
    padding-left: 0.8rem;
    border-left: 2px solid var(--line);
    font-size: 0.82rem;
    line-height: 1.5;
    color: var(--ink-soft);
    font-style: italic;
  }
  .revisions {
    text-align: right;
    font-size: 0.82rem;
  }
  .revisions a {
    display: inline-block;
    padding: 0.4rem 0;
    color: var(--ink-soft);
  }
  .muted {
    color: var(--ink-soft);
  }
  a {
    color: var(--rust);
  }
</style>
