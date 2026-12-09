<!-- §8 reference panel (pass 11, wave 3): the provider rules for counting
     tokens and for prompt caching, set apart from the essay text as two
     compact blocks, so the section's prose can argue and this can be looked
     up. Each fact here is stated once in §8 (RequestLedger.test.ts checks the
     counting caveats); the read percentages are checked against the price
     data in CostReference.test.ts. -->
<aside class="reference cartouche" aria-labelledby="cost-reference-head" data-testid="cost-reference">
  <p class="cartouche-head" id="cost-reference-head">Reference: counting and caching</p>
  <p class="lead">The provider rules behind the counts and the caching estimate above.</p>

  <h4 class="sub">How to count exactly</h4>
  <ul class="count" data-testid="count-reference">
    <li><strong>OpenAI:</strong> tiktoken or gpt-tokenizer with o200k_base counts GPT-5 and GPT-4o on your machine, and <code>POST /v1/responses/input_tokens</code> returns the exact count for GPT-6, whose tokenizer is unpublished, and for any request with tools or images.</li>
    <li><strong>Anthropic:</strong> with no published tokenizer, <code>POST /v1/messages/count_tokens</code> gives a free, rate-limited count that Anthropic calls an estimate; Anthropic says Claude 4.7 and later produce approximately 30% more tokens for the same text than earlier Claude models, a comparison with Claude rather than with o200k, so our counts do not add it.</li>
    <li><strong>Google:</strong> use the Gemini API’s count_tokens call, since the open Gemma tokenizers cover only some earlier Gemini models, none of them priced here.</li>
    <li><strong>DeepSeek:</strong> the tokenizer is open (DeepSeek also offers it as a download), so this page counts your text exactly; the API’s usage field reports the billed count, which includes the chat-format tokens.</li>
  </ul>
  <p class="sources">Sources: <a href="https://developers.openai.com/api/docs/guides/token-counting">OpenAI token counting</a>, <a href="https://platform.claude.com/docs/en/build-with-claude/token-counting">Anthropic token counting</a>, <a href="https://aistudio.google.com/docs/tokens">Gemini token counting</a>, <a href="https://github.com/googleapis/python-genai/blob/main/google/genai/_local_tokenizer_loader.py">google-genai local tokenizer</a>, <a href="https://api-docs.deepseek.com/quick_start/token_usage">DeepSeek token usage</a>.</p>

  <!-- svelte-ignore a11y_no_noninteractive_tabindex --><!-- The region must receive focus when its table overflows. -->
  <div class="table-scroll" tabindex="0" role="region" aria-label="Prompt caching rules">
    <table data-testid="cache-reference">
      <caption>Prompt caching rules</caption>
      <thead>
        <tr><th scope="col">Models</th><th scope="col">Reading</th><th scope="col">Writing</th><th scope="col">Minimum prefix</th></tr>
      </thead>
      <tbody>
        <tr>
          <th scope="row">OpenAI GPT-6 models (rules from GPT-5.6 on)</th>
          <td>5% of input on GPT-6.2 Astra and Sol, 10% on GPT-6 Luna</td>
          <td>1.25× input; 2.5× for the 12-hour lifetime</td>
          <td>1,024 tokens</td>
        </tr>
        <tr>
          <th scope="row">OpenAI, earlier models</th>
          <td>10% of input; 50% on GPT-4o (legacy)</td>
          <td>No extra charge</td>
          <td>Varies with request settings; we assume 1,024 tokens</td>
        </tr>
        <tr>
          <th scope="row">Anthropic</th>
          <td>10% of input; 5% on Opus 5.5 and Sonnet 5.5; 2.5% on Fable 5.2</td>
          <td>1.25× input (the rate we use); 2× for the one-hour cache</td>
          <td>512 tokens on Fable 5.2, Opus 5.5, Sonnet 5.5 and Haiku 5.5; 1,024 on Sonnet 4.6</td>
        </tr>
        <tr>
          <th scope="row">Google</th>
          <td>5% of input on the Gemini 4 models, 10% on 3.8 Flash and 3.5 Flash-Lite</td>
          <td>Implicit caching only on the Gemini 4 models; explicit caches on 3.8 Flash and 3.5 Flash-Lite add an hourly storage fee, left out of our estimate</td>
          <td>4,096 tokens on the Gemini 4 models and 3.8 Flash; none listed for 3.5 Flash-Lite</td>
        </tr>
        <tr>
          <th scope="row">DeepSeek</th>
          <td>2% of input, on by default</td>
          <td>No extra charge</td>
          <td>None listed; a request hits only a whole cached prefix</td>
        </tr>
      </tbody>
    </table>
  </div>
  <p class="usage" data-testid="cache-usage">OpenAI responses report how many input tokens came from the cache in <code>usage.input_tokens_details.cached_tokens</code>.</p>
  <details data-testid="cache-lifetimes">
    <summary>How long a cache lives</summary>
    <ul>
      <li><strong>OpenAI GPT-6:</strong> at least 30 minutes; 12 hours on request in the Responses API.</li>
      <li><strong>OpenAI, earlier models:</strong> GPT-5.5 typically about 30 minutes, at most 24 hours. Older models: 5 to 10 minutes of inactivity in memory, or up to 24 hours with extended retention.</li>
      <li><strong>Anthropic:</strong> 5 minutes by default, refreshed each time the cache is used; one hour optional.</li>
      <li><strong>DeepSeek:</strong> cleared once unused, usually within a few hours to a few days.</li>
    </ul>
  </details>
  <p class="sources">Sources: <a href="https://developers.openai.com/api/docs/guides/prompt-caching">OpenAI prompt caching</a>, <a href="https://developers.openai.com/api/reference/resources/responses">OpenAI response usage</a>, <a href="https://platform.claude.com/docs/en/build-with-claude/prompt-caching">Anthropic prompt caching</a>, <a href="https://aistudio.google.com/docs/caching">Gemini context caching</a>, <a href="https://aistudio.google.com/docs/pricing">Gemini pricing</a>, <a href="https://api-docs.deepseek.com/guides/kv_cache">DeepSeek context caching</a>, <a href="https://api-docs.deepseek.com/quick_start/pricing">DeepSeek pricing</a>.</p>
</aside>

<style>
  .reference {
    margin: 2.5rem 0 1rem;
  }
  .lead {
    margin: 0 0 0.8rem;
    line-height: 1.5;
  }
  .table-scroll {
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
  }
  table {
    border-collapse: collapse;
    width: 100%;
    font-size: 0.86rem;
    line-height: 1.45;
  }
  /* On a phone the cells would wrap to a word a line, so the table keeps a
     minimum width and its region scrolls. Not on wider screens: there the
     minimum was 17 px wider than the column and cut the last column off
     (pass 11 final QA P2-2). */
  @media (max-width: 640px) {
    table {
      min-width: 34rem;
    }
  }
  caption {
    text-align: left;
    font-family: var(--display, serif);
    color: var(--rust);
    letter-spacing: 0.02em;
    padding: 0.4rem 0;
  }
  th,
  td {
    text-align: left;
    vertical-align: top;
    padding: 0.35rem 0.5rem;
    border-bottom: 1px solid var(--line);
  }
  tbody th {
    font-weight: 600;
  }
  code {
    overflow-wrap: anywhere;
    font-size: 0.82rem;
  }
  .sub { margin: 0.6rem 0 0.3rem; font-family: var(--display, serif); font-weight: normal; color: var(--rust); }
  .usage { font-size: 0.86rem; line-height: 1.45; margin: 0.6rem 0 0; }
  .count, details ul { font-size: 0.86rem; line-height: 1.45; margin: 0.3rem 0; padding-left: 1.2rem; }
  details { margin: 0.6rem 0 0; font-size: 0.86rem; }
  summary { cursor: pointer; }
  .sources {
    font-size: 0.8rem;
    color: var(--ink-soft);
    margin: 0.4rem 0 1.2rem;
  }
  .sources:last-child {
    margin-bottom: 0;
  }
</style>
