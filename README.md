# Token Atlas

**Read it: https://jaromirsvoboda.github.io/token-atlas/**

An interactive essay on how language models cut text into tokens, and what tokens cost. You can type any text and see how GPT-4o, Gemma 4, Qwen, DeepSeek and older models split it, compare the same passage in English and 39 other languages, and look at the glitch tokens, such as ` SolidGoldMagikarp`, that made earlier GPT models misbehave. A cost calculator prices a request across current OpenAI, Anthropic and Google models, with output, tool definitions and caching included. The Claude, Gemini and GPT-6 rows in the cost table are estimates counted with o200k, because no tokenizer for those models can be run locally.

![Token Atlas title card: "How many R's are in the word strawberry?" cut into tokens](public/og-card.png)

Everything runs in your browser. The tokenizers are open lookup tables: GPT-2, GPT-4, GPT-4o and Llama 3 ship as JavaScript (`gpt-tokenizer`, `llama3-tokenizer-js`), and Gemma 4, Qwen and DeepSeek as their published `tokenizer.json` files, run by `@huggingface/tokenizers`. There is no backend, no API key and no signup. The one request to another site fetches public price data (the LiteLLM cost map) when you reach §8; if it fails, the page uses the prices built into it.

## How the facts are checked

Every factual claim on the page is tracked with its source, a verbatim quote and a verdict in [`research/editorial/claims-ledger.md`](research/editorial/claims-ledger.md). The reviews behind each editing pass are in [`research/editorial/`](research/editorial/). If you find an error, please open an issue.

## Running locally

```bash
npm install
npm run dev      # local dev server
npm run build    # production build; set VITE_BASE=/token-atlas/ for GitHub Pages
npm run check    # type checking
npm run test     # test suite
```

## Citing and licenses

To cite the piece, use [`CITATION.cff`](CITATION.cff) or the BibTeX button at the foot of the page. The code here is MIT licensed ([`LICENSE`](LICENSE)). The notices for the bundled libraries, vocabularies and fonts are in [`public/third-party-licenses.txt`](public/third-party-licenses.txt).

## References

The multilingual tax (§7) draws on:

- "Language Model Tokenizers Introduce Unfairness Between Languages", Petrov et al., arXiv:2305.15425 (2023).
- "Do All Languages Cost the Same?", Ahia et al., arXiv:2305.13707 (2023).
- "The Token Tax: Systematic Bias in Multilingual Tokenization", Lundin et al., arXiv:2509.05486 (2025).

The merge animation in §3:

- [minbpe issue #11](https://github.com/karpathy/minbpe/issues/11), "Steal token visualisation code" (open since February 2024), suggests that minbpe reuse tiktoken's token-visualisation code (`_educational.py`). The §3 animation shows the same intermediate steps for a toy BPE.

Further reading (not cited in the essay):

- "Tokenization efficiency of current foundational large language models for the Ukrainian language", Maksymenko & Turuta, Frontiers in AI (2025).
- "The Script Tax: Measuring Tokenization-Driven Efficiency and Latency Disparities in Multilingual Language Models", Dixit & Dixit, arXiv:2602.11174 (2026).

## License

MIT
