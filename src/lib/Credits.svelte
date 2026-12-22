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

  const PAGE_URL = 'https://jaromirsvoboda.github.io/token-atlas/'
  const TITLE = 'Token Atlas: how language models cut text into tokens, and what tokens cost'
  // The same authors, title, year and URL as CITATION.cff and the JSON-LD in index.html.
  const BIBTEX = `@misc{svoboda2026tokenatlas,
  author = {Svoboda, Jaromír and {Claude}},
  title  = {{Token Atlas}: how language models cut text into tokens, and what tokens cost},
  year   = {2026},
  url    = {${PAGE_URL}}
}`

  let copied = $state<boolean | null>(null)

  async function copyBibtex() {
    // Emptied first, so a second press is announced again.
    copied = null
    try {
      await navigator.clipboard.writeText(BIBTEX)
      copied = true
    } catch {
      copied = false
    }
  }
</script>

<footer class="credits" data-testid="credits">
  <h2>About this atlas</h2>
  <p data-testid="colophon">
    Every tokenizer on this page runs in your browser, and the page does not send
    what you type anywhere. Your text travels only if you press “Copy link to this
    text” and pass the link on: the link carries the text after the #, a part
    browsers do not send to servers. The one request to another site fetches a
    public price file (LiteLLM’s cost map) from GitHub when you reach
    <SectionRef n={8} />. The source code and the editorial record, including every
    review and the claims ledger behind the facts, are on
    <a href="https://github.com/jaromirsvoboda/token-atlas" target="_blank" rel="noreferrer">GitHub</a>.
    Created by Jaromír Svoboda and Claude.
  </p>
  <div class="cite">
    <p data-testid="cite">
      Cite this atlas: Svoboda, J. and Claude (2026). <em>{TITLE}</em>.
      <a href={PAGE_URL}>{PAGE_URL}</a>
    </p>
    <button type="button" onclick={copyBibtex}>Copy BibTeX</button>
    <span class="status" aria-live="polite" data-testid="cite-status"
      >{copied === null ? '' : copied ? 'BibTeX copied.' : 'Could not copy. Select the entry below.'}</span
    >
    {#if copied === false}
      <textarea
        readonly
        rows="9"
        aria-label="BibTeX entry"
        value={BIBTEX}
        onfocus={(event) => event.currentTarget.select()}></textarea>
    {/if}
  </div>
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
    Seven tokenizers: GPT-2, GPT-4 (cl100k) and GPT-4o (o200k) through
    gpt-tokenizer 4.1.2, Llama 3 through llama3-tokenizer-js 1.2.0 (both MIT), and
    the published tokenizer files of Google’s Gemma 4 and Alibaba’s Qwen3.6
    (Apache-2.0) and of DeepSeek V4.1 (MIT), run by @huggingface/tokenizers 0.2.0
    (Apache-2.0). Type: EB Garamond, Cinzel and IM Fell English (SIL Open Font
    License 1.1).
    <a href={asset('third-party-licenses.txt')}>Licenses for the bundled code, vocabularies and type</a>.
  </p>
  <p data-testid="built-with-llama">
    <strong>Built with Meta Llama 3</strong> (<a href={asset('licenses/llama-3-community-license.txt')}>license</a>,
    <a href={asset('licenses/Notice.txt')}>notice</a>)
  </p>
  <p class="muted">
    Translations of Article 1 of the Universal Declaration of Human Rights:
    <a href="https://www.ohchr.org/" target="_blank" rel="noreferrer">Office of the UN High Commissioner for Human Rights<span class="sr-only"> (opens in a new tab)</span></a>,
    through the UDHR in Unicode project. Training texts for <SectionRef n={3} />:
    <em>Alice’s Adventures in Wonderland</em> and Shakespeare’s Sonnet 18 (public
    domain). Glitch-token specimens for <SectionRef n={6} />:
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
  .cite {
    border-block: 1px solid var(--line);
    padding: 0.6rem 0;
    margin: 1rem 0;
    font-size: 0.9rem;
    overflow-wrap: anywhere;
  }
  .cite p {
    margin: 0 0 0.5rem;
  }
  .cite button {
    font: inherit;
    color: var(--ink);
    background: var(--parchment-light);
    border: 1px solid var(--line);
    border-radius: 3px;
    padding: 0.3rem 0.7rem;
    cursor: pointer;
  }
  .cite button:hover {
    border-color: var(--rust);
  }
  .status {
    font-style: italic;
    color: var(--ink-soft);
    margin-left: 0.5rem;
  }
  textarea {
    display: block;
    width: 100%;
    box-sizing: border-box;
    margin-top: 0.5rem;
    font-family: ui-monospace, monospace;
    font-size: 0.75rem;
    color: var(--ink);
    background: var(--parchment-light);
    border: 1px solid var(--control-line, var(--line));
    border-radius: 3px;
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
