<!-- §8 reference panel (pass 11, wave 3): the provider rules for counting
     tokens and for prompt caching, folded away from the essay text. Each fact
     here is stated once in §8 (RequestLedger.test.ts checks the counting
     caveats); the read percentages are checked against the price data in
     CostReference.test.ts. -->
<script lang="ts">
  import { pricesOn, todayIso } from './data/pricing'
  const hasGpt4o = pricesOn(todayIso()).some((m) => m.id === 'gpt-4o')
</script>

<aside class="reference cartouche" aria-label="Counting and caching rules" data-testid="cost-reference">
<details data-testid="cost-reference-fold">
  <summary>How to count exactly, and each provider’s cache rules</summary>

  <h4 class="sub">How to count exactly</h4>
  <ul class="count" data-testid="count-reference">
    <li><strong>OpenAI:</strong> tiktoken or gpt-tokenizer with o200k_base counts GPT-5 and GPT-4o on your machine, and <code>POST /v1/responses/input_tokens</code> returns the exact count for GPT-6, whose tokenizer is unpublished, and for any request with tools or images.</li>
    <li><strong>Anthropic:</strong> with no published tokenizer, <code>POST /v1/messages/count_tokens</code> gives a free, rate-limited count that Anthropic calls an estimate; Anthropic says Claude 4.7 and later produce approximately 30% more tokens for the same text than earlier Claude models, a comparison with Claude rather than with o200k, so the counts here do not add it.</li>
    <li><strong>Google:</strong> use the Gemini API’s count_tokens call, since the open Gemma tokenizers cover only some earlier Gemini models, none of them priced here.</li>
    <li><strong>DeepSeek:</strong> the tokenizer is open (DeepSeek also offers it as a download), so this page counts your text exactly; the API’s usage field reports the billed count, which includes the chat-format tokens.</li>
  </ul>
  <p class="sources">Sources: <a href="https://developers.openai.com/api/docs/guides/token-counting">OpenAI token counting</a>, <a href="https://platform.claude.com/docs/en/build-with-claude/token-counting">Anthropic token counting</a>, <a href="https://aistudio.google.com/docs/tokens">Gemini token counting</a>, <a href="https://github.com/googleapis/python-genai/blob/main/google/genai/_local_tokenizer_loader.py">google-genai local tokenizer</a>, <a href="https://api-docs.deepseek.com/quick_start/token_usage">DeepSeek token usage</a>.</p>

  <div class="table-scroll">
    <table data-testid="cache-reference">
      <caption>Prompt caching rules</caption>
      <thead>
        <tr><th scope="col">Models</th><th scope="col">Reading</th><th scope="col">Writing</th><th scope="col">Minimum prefix</th></tr>
      </thead>
      <tbody>
        <tr>
          <th scope="row">OpenAI GPT-6 models (rules from GPT-5.6 on)</th>
          <td data-label="Reading">5% of input on GPT-6.3 Astra, GPT-6.2 Sol and GPT-6.1 Terra, 10% on GPT-6 Luna</td>
          <td data-label="Writing">1.25× input; 2.5× for the 12-hour lifetime</td>
          <td data-label="Minimum prefix">1,024 tokens</td>
        </tr>
        <tr>
          <th scope="row">OpenAI, earlier models</th>
          <td data-label="Reading">10% of input{hasGpt4o ? '; 50% on GPT-4o (legacy)' : ''}</td>
          <td data-label="Writing">No extra charge</td>
          <td data-label="Minimum prefix">Varies with request settings; we assume 1,024 tokens</td>
        </tr>
        <tr>
          <th scope="row">Anthropic</th>
          <td data-label="Reading">10% of input; 5% on Opus 5.6 and Sonnet 5.6; 2.5% on Fable 5.2</td>
          <td data-label="Writing">1.25× input (the rate used here); 2× for the one-hour cache</td>
          <td data-label="Minimum prefix">512 tokens on Fable 5.2, Opus 5.6, Sonnet 5.6 and Haiku 5.5; 1,024 on Sonnet 4.6</td>
        </tr>
        <tr>
          <th scope="row">Google</th>
          <td data-label="Reading">5% of input on the Gemini 4 models (Helium among them), 10% on 3.8 Flash and 3.5 Flash-Lite. On Gemini 4, a turn that adds under 2,050 tokens pays full price for the last 2,050 of the turn before</td>
          <td data-label="Writing">Gemini 4: no extra charge until 2027-01-12, then 1.25× input (Batch jobs stay free for now, and you can opt out). Explicit caches on 3.8 Flash and 3.5 Flash-Lite add an hourly storage fee, left out of the estimate</td>
          <td data-label="Minimum prefix">4,096 tokens on the Gemini 4 and Gemini 3 models</td>
        </tr>
        <tr>
          <th scope="row">DeepSeek</th>
          <td data-label="Reading">2% of input, on by default</td>
          <td data-label="Writing">No extra charge</td>
          <td data-label="Minimum prefix">None listed; a request hits only a whole cached prefix</td>
        </tr>
      </tbody>
    </table>
  </div>
  <p class="usage" data-testid="cache-usage">OpenAI responses report cache hits in <code>usage.input_tokens_details.cached_tokens</code>, and Anthropic’s in <code>usage.cache_read_input_tokens</code> (writes in <code>usage.cache_creation_input_tokens</code>). If the read count stays at zero over repeated calls, check that caching is switched on, that the prompt is long enough to cache and that nothing near its start changes.</p>
  <div data-testid="cache-lifetimes">
    <h4 class="sub">How long a cache lives</h4>
    <ul>
      <li><strong>OpenAI GPT-6:</strong> at least 30 minutes; 12 hours on request in the Responses API.</li>
      <li><strong>OpenAI, earlier models:</strong> GPT-5.5 typically about 30 minutes, at most 24 hours. Older models: 5 to 10 minutes of inactivity in memory (an hour at most), or up to 24 hours with extended retention.</li>
      <li><strong>Anthropic:</strong> 5 minutes by default, refreshed each time the cache is used; one hour optional.</li>
      <li><strong>Google Gemini 4:</strong> kept on a best-effort basis for up to 24 hours; from 2027-01-12, at least 5 minutes.</li>
      <li><strong>DeepSeek:</strong> cleared once unused, usually within a few hours to a few days.</li>
    </ul>
  </div>
  <p class="sources">Sources: <a href="https://developers.openai.com/api/docs/guides/prompt-caching">OpenAI prompt caching</a>, <a href="https://developers.openai.com/api/reference/resources/responses">OpenAI response usage</a>, <a href="https://platform.claude.com/docs/en/build-with-claude/prompt-caching">Anthropic prompt caching</a>, <a href="https://aistudio.google.com/docs/caching">Gemini context caching</a>, <a href="https://aistudio.google.com/docs/pricing">Gemini pricing</a>, <a href="https://api-docs.deepseek.com/guides/kv_cache">DeepSeek context caching</a>, <a href="https://api-docs.deepseek.com/quick_start/pricing">DeepSeek pricing</a>.</p>
</details>
</aside>

<style>
  .reference {
    margin: 2.5rem 0 1rem;
  }
  summary { cursor: pointer; font-family: var(--display, serif); color: var(--rust); line-height: 1.4; }
  table {
    border-collapse: collapse;
    width: 100%;
    font-size: 0.86rem;
    line-height: 1.45;
  }
  /* On a phone a four-column table would wrap to a word a line, so each
     provider becomes a block with its cells labelled. */
  @media (max-width: 600px) {
    table, caption, tbody, tr, tbody th, td { display: block; }
    thead { display: none; }
    tr { padding: 0.4rem 0; border-bottom: 1px solid var(--line); }
    tbody th, td { border-bottom: 0; padding: 0.15rem 0; }
    td::before { content: attr(data-label) ': '; color: var(--ink-soft); }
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
  .count, ul { font-size: 0.86rem; line-height: 1.45; margin: 0.3rem 0; padding-left: 1.2rem; }
  .sources {
    font-size: 0.8rem;
    color: var(--ink-soft);
    margin: 0.4rem 0 1.2rem;
  }
  .sources:last-child {
    margin-bottom: 0;
  }
</style>
