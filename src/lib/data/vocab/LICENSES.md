# Vocabulary files: provenance and licences

`gemma4`, `qwen35` and `deepseek4` are the upstream `tokenizer.json` and
`tokenizer_config.json` files, minified and gzipped by `scripts/fetchVocabs.py`
(whitespace removed; `chat_template` dropped from the config; nothing else
changed). The script downloads at the pinned revision and refuses any file whose
sha256 differs from the hashes below. `reference-ids.json` holds token ids from
the Python `tokenizers` reference, made by `scripts/genVocabFixture.py`.

| id | repo | pinned revision | licence |
| --- | --- | --- | --- |
| `gemma4` | [google/gemma-4-E4B-it](https://huggingface.co/google/gemma-4-E4B-it) | `4ecc2ba63bcac23ba4a767fc87025b1450f84c9c` | Apache-2.0 |
| `qwen35` | [Qwen/Qwen3.6-27B](https://huggingface.co/Qwen/Qwen3.6-27B) | `1cda14dd71a3f47115850eb790f416f165da1cb5` | Apache-2.0 |
| `deepseek4` | [deepseek-ai/DeepSeek-V4.1-Flash](https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash) | `314113f8a7dadb388215396ba5fbee2c610a04d6` | MIT |

## sha256 of the upstream files (before minifying)

| id | tokenizer.json | tokenizer_config.json |
| --- | --- | --- |
| `gemma4` | `91d9cf86906f78e197021fda88214d448e5c120665d0243a8e776e046986c6bc` | `9f4fec4b1dc6ecddf8f4a92e9caea5971c0e67d81309f3f9066a2bee8c362633` |
| `qwen35` | `5f9e4d4901a92b997e463c1f46055088b6cca5ca61a6522d1b9f64c4bb81cb42` | `a39230de929388c748904265340616449f3bdeeb324d99385c6243d0577f98ed` |
| `deepseek4` | `c90dfa01249db1be4245780a052ede752e1361c612ac6d08e2bdada7d599476b` | `6ac8c8dc065ed118161d02dd532749ae3f52c243deac27872134fae2f50d8547` |

## Licence texts

- **Gemma 4 (Apache-2.0).** The repository has no LICENSE file; its model card
  declares `license: apache-2.0` (front matter of
  [README.md at the pinned revision](https://huggingface.co/google/gemma-4-E4B-it/blob/4ecc2ba63bcac23ba4a767fc87025b1450f84c9c/README.md)).
  Licence link given there: <https://ai.google.dev/gemma/docs/gemma_4_license>.
  Apache-2.0 text: <https://www.apache.org/licenses/LICENSE-2.0.txt>.
- **Qwen 3.6 (Apache-2.0).** Full text in the repository at the pinned revision:
  <https://huggingface.co/Qwen/Qwen3.6-27B/blob/1cda14dd71a3f47115850eb790f416f165da1cb5/LICENSE>
  (sha256 `50cbab8a892c5f2993b8c7351a99182507472def3b1374558308605d99b86b32`).
- **DeepSeek V4.1 (MIT).** Text of the repository's LICENSE at the pinned
  revision (sha256 `f2c6c602815669d292889e5be8c802f2ed950653b77999b1584e8e6aed25d040`):

    MIT License

    Copyright (c) 2023 DeepSeek

    Permission is hereby granted, free of charge, to any person obtaining a copy
    of this software and associated documentation files (the "Software"), to deal
    in the Software without restriction, including without limitation the rights
    to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
    copies of the Software, and to permit persons to whom the Software is
    furnished to do so, subject to the following conditions:

    The above copyright notice and this permission notice shall be included in all
    copies or substantial portions of the Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
    IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
    FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
    AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
    LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
    OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
    SOFTWARE.