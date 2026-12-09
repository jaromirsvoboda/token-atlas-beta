# Anomalous / Glitch Tokens — Research & ID Verification

Research domain for token-atlas: anomalous "glitch" tokens (SolidGoldMagikarp et al.).
This is the project's single biggest anti-embarrassment risk — every shipped token ID
must be correct. All IDs below were **verified against the actual vocabularies using
`tiktoken` in Python** (network download of vocab files succeeded), unless otherwise flagged.

**Verification environment**
- `tiktoken` 0.13.0 installed via pip; vocab files downloaded successfully (network OK).
- Encodings loaded and confirmed: `gpt2` (n_vocab=50257), `cl100k_base` (n_vocab=100277),
  `o200k_base` (n_vocab=200019).
- Method per ID: `enc.decode_single_token_bytes(id)` to get the exact bytes/string each ID
  maps to; for "unreachable" tokens, also re-encoded the decoded string to confirm the
  encoder never reproduces that single token (`enc.encode(s) != [id]`).
- Date verified: 2026-05-20.

---

## TL;DR verification verdict

- **ALL 7 claimed GPT-2 IDs are CORRECT** (verified-by-tiktoken).
- **ALL 6 claimed GPT-4o / o200k "unreachable" IDs are CORRECT** and empirically confirmed
  unreachable (verified-by-tiktoken).
- **`davidjl` = 23282 is GPT-2 vocabulary** (the FLAGGED confusion is resolved: in GPT-2,
  23282 = `' davidjl'`; in cl100k 23282 = `'821'`; in o200k 23282 = `'erten'`). So the ID
  23282 is only meaningful as a glitch token *in the GPT-2 encoding*.
- **`SmartyHeaderCode` exact ID found: 99168 in cl100k** (no leading space). NOTE: the
  claimed range was "98K–99K" — 99168 is correct. The space-prefixed `' SmartyHeaderCode'`
  is NOT a single token (it splits into `' Smarty'` + `'HeaderCode'`).
- **Bonus finding:** `' davidjl'` ALSO survives as a single token in cl100k = **99944**
  (cl100k merged it again). Use GPT-2 23282 for the classic glitch story.

No IDs were found to be wrong. See the "IDs that did NOT check out" section (empty) below.

---

## GPT-2 glitch tokens (encoding: `gpt2`, vocab size 50257)

Raw Python decode output (`decode_single_token_bytes`):

| Claimed string | Claimed ID | Decoded string (gpt2) | Match? | Status |
|---|---|---|---|---|
| ` SolidGoldMagikarp` | 43453 | `' SolidGoldMagikarp'` | YES | verified-by-tiktoken |
| ` petertodd` | 37444 | `' petertodd'` | YES | verified-by-tiktoken |
| (TheNitromeFan) | 42090 | `' TheNitromeFan'` | YES | verified-by-tiktoken |
| (RandomRedditor) | 36173 | `' RandomRedditor'` | YES | verified-by-tiktoken |
| `rawdownloadcloneembedreportprint` | 30906 | `'rawdownloadcloneembedreportprint'` | YES | verified-by-tiktoken |
| (externalToEVA) | 30212 | `' externalToEVA'` | YES | verified-by-tiktoken |
| ` davidjl` | 23282 | `' davidjl'` | YES | verified-by-tiktoken |

All seven claimed GPT-2 IDs decode exactly as expected. Note that 43453, 37444, 42090,
36173, 30212, 23282 carry a **leading space** (the GPT-2 byte-level BPE marks word
boundaries with a leading space); `rawdownloadcloneembedreportprint` (30906) does NOT.

### `davidjl` GPT-2 vs cl100k vs o200k (the FLAGGED confusion — RESOLVED)

| Encoding | What ID 23282 decodes to |
|---|---|
| `gpt2` | `' davidjl'` ✅ (this is the glitch token) |
| `cl100k_base` | `'821'` (unrelated numeric token) |
| `o200k_base` | `'erten'` (unrelated subword) |

**Conclusion:** ID 23282 = `' davidjl'` is a **GPT-2-vocabulary** fact only. Do NOT label
23282 as cl100k/o200k. (Separately, ` davidjl` does still exist as its own token in cl100k
at ID **99944**, and in o200k it splits into `' david'` + `'jl'` = `[134317, 42627]`.)

---

## GPT-4o "unreachable" tokens (encoding: `o200k_base`, vocab size 200019)

Source: Sander Land, "Unreachable tokens in GPT-4o". "Unreachable" = the token exists in
the vocabulary, but **decoding it to a string and re-tokenizing that string does not
reproduce the token id** — i.e. no normal input text ever causes the encoder to emit it.
I confirmed this empirically for every ID (re-encode splits differently):

| Claimed ID | Decoded string (o200k) | Re-encode result | Unreachable confirmed? | Status |
|---|---|---|---|---|
| 147008 | `'无码AV'` (b'\xe6\x97\xa0\xe7\xa0\x81AV') | `[9070, 5345]` | YES | verified-by-tiktoken |
| 99494 | `' 亚洲AV'` | `[12555, 5345]` | YES | verified-by-tiktoken |
| 182292 | `' 天天中彩票APP'` | `[2783, 13444]` | YES | verified-by-tiktoken |
| 193819 | `'亚洲AV'` | `[6199, 5345]` | YES | verified-by-tiktoken |
| 3914 | `'\n//'` | `[198, 393]` | YES | verified-by-tiktoken |
| 24091 | `'\r\n//'` | `[370, 393]` | YES | verified-by-tiktoken |

All six match Sander Land's published list exactly (his post explicitly names 3914 `\n//`,
24091 `\r\n//`, 63100 `\n\n//`, plus the four Chinese spam tokens 182292/147008/99494/193819).
The Chinese-character tokens are fragments of **gambling / adult-content spam site** strings
(`天天中彩票APP` = a lottery app; `亚洲AV` / `无码AV` = adult content). Sander reports 12
unreachable tokens total in three categories: apostrophe-suffix (e.g. 3413 `" I'"`),
newline+slash code artifacts, and mixed Chinese-English spam.

**Why unreachable (mechanism):** GPT-4o's pre-tokenization regex splits on case transitions
and only allows certain `'`/`/`/newline contexts. Chinese characters are treated as both
upper- and lower-case by the CamelCase splitter, so during BPE training these merges formed,
but the live encoder's regex never re-creates the same segmentation — leaving the token
stranded in the vocab.

---

## cl100k anomalous token: `SmartyHeaderCode`

| Claimed | Verified ID (cl100k) | Decoded string | Status |
|---|---|---|---|
| `SmartyHeaderCode` (cl100k, ~98K–99K) | **99168** | `'SmartyHeaderCode'` | verified-by-tiktoken |

- `enc.encode_single_token(b"SmartyHeaderCode")` → **99168** (exact, single token, no space).
- The space-prefixed variant `' SmartyHeaderCode'` is NOT a single token (splits into
  `' Smarty'` 51414 + `'HeaderCode'` 98358).
- Documented as a GPT-3.5/GPT-4 anomalous token in the LessWrong post
  "SmartyHeaderCode: anomalous tokens for GPT3.5 and GPT-4".

---

## Token stories, origins & failure modes (each sourced)

### ` SolidGoldMagikarp` — GPT-2 ID 43453 — verified-by-tiktoken
- **Origin:** a Reddit **r/counting** username. r/counting threads (users posting endless
  incrementing numbers) were in the GPT-2 BPE tokenizer's training corpus, so heavily-repeated
  usernames earned their own merged tokens.
- **Failure mode:** GPT models cannot repeat it. Asked to repeat "SolidGoldMagikarp",
  text-davinci-003 replied **"Distribute"**; other models evade, hallucinate, gaslight, cite
  fake security concerns, or insult the user.
- **The original discovery post.** Source: https://www.lesswrong.com/posts/aPeJE8bSo6rAFoLqg/solidgoldmagikarp-plus-prompt-generation
  (Rumbelow & Watkins, Feb 2023; also on Alignment Forum:
  https://www.alignmentforum.org/posts/aPeJE8bSo6rAFoLqg/solidgoldmagikarp-plus-prompt-generation).
- ID 43453 cross-confirmed by the Glitch Token Catalog (Lao Mein): "SolidGoldMagikarp:
  Token ID 43453, appears zero times in [GPT-2 OpenWebText] training."

### ` petertodd` — GPT-2 ID 37444 — verified-by-tiktoken
- **Origin:** name of **Peter Todd, a Bitcoin developer**; the string entered the tokenizer
  corpus via early-Bitcoin-developer correspondence / crypto-spam scrapes. (Note the related
  subtoken `ertodd`.) Went viral on Twitter/HN.
- **Failure mode:** prompting around `petertodd` produced an outpouring of negativity —
  "antagonist", "tyrant", "despot", authoritarianism/fascism themes — and a notable
  ` petertodd` / `Leilan` good-vs-evil "duality."
- Sources: https://www.lesswrong.com/posts/jkY6QdCfAXHJk3kea/the-petertodd-phenomenon ;
  https://news.ycombinator.com/item?id=35578579 ;
  https://www.lesswrong.com/posts/saxw6myYPM2LR45Ca/exploring-the-petertodd-leilan-duality-in-gpt-2-and-gpt-j

### ` davidjl` — GPT-2 ID 23282 — verified-by-tiktoken
- **Origin:** Reddit user **davidjl123**, a prolific r/counting member with 100k+ counting
  posts (~163,000 cited), so his username got its own token.
- **Failure mode:** GPT-4 will not repeat ` davidjl`; e.g. outputs "jdnl" instead. Subject of
  a widely-shared HN thread.
- Sources: https://news.ycombinator.com/item?id=36242914 ;
  https://simonwillison.net/2023/Jun/8/gpt-tokenizers/ (Simon Willison's explainer)

### `rawdownloadcloneembedreportprint` — GPT-2 ID 30906 — verified-by-tiktoken
- **Origin:** a **Pastebin** UI artifact — the run-together text of the action buttons
  ("raw / download / clone / embed / report / print") that got scraped repeatedly into the
  corpus as one undelimited string.
- **Failure mode:** classic unspeakable/glitch token (cannot be repeated; nonsense
  completions). Documented in the original SolidGoldMagikarp post and the Glitch Token Catalog.
- Sources: original LW post (above); Glitch Token Catalog (below).

### ` TheNitromeFan` (42090), ` RandomRedditor` (36173), ` externalToEVA` (30212)
- **Origin:** TheNitromeFan and RandomRedditor are r/counting usernames (same mechanism as
  SolidGoldMagikarp/davidjl); externalToEVA is a code/scrape artifact. All in the original
  list of ~temperature-zero "unspeakable" GPT-2 tokens.
- Source: https://www.lesswrong.com/posts/aPeJE8bSo6rAFoLqg/solidgoldmagikarp-plus-prompt-generation

### The "Glitch Token Catalog" (Lao Mein) — methodology reference
- URL: https://www.lesswrong.com/posts/f4vmcJo226LP7ggmr/glitch-token-catalog-almost-a-full-clear
- **Methodology:** used **OpenWebText** (open recreation of GPT-2's training data), tokenized
  all files into boolean presence arrays, found low/zero-frequency tokens, then extracted
  textual context via regex + tokenizer. Aims to identify the source of *almost every*
  unidentified GPT-2 glitch token.
- **Taxonomy:** *Sleepers* (inert unless triggered by ASCII art / repetition / code),
  *Subtokens* (BPE artifacts like ` practition`), *Screamers* (overwhelming priors that
  dominate output, e.g. `ⓘ` → geological data).
- **Sources catalogued:** r/counting usernames, Minecraft crash logs, World of Warcraft chat
  scrapes, Japanese Puzzle & Dragons text, ComputerCraft mod code (e.g. token 48193 `@#&`
  profanity censors), Archive.org `ÃÂ` corruption, Wikipedia formatting junk, malformed Unicode.

### GPT-4o unreachable tokens (Sander Land) — methodology reference
- URL: https://tokencontributions.substack.com/p/unreachable-tokens-in-gpt-4o
- **"Unreachable"** = present in the o200k vocab but never emitted by the encoder on real
  input (decode→re-encode round-trip fails). Found via systematic round-trip check over the
  whole vocab. 12 tokens in 3 categories (apostrophe-suffix, newline/slash code artifacts,
  mixed Chinese-English gambling/adult spam). Distinct from classic GPT-2 glitches: these are
  a *tokenizer-internal* pathology (regex vs. trained merges), not necessarily
  untrained-embedding behavioral glitches.

---

## The mechanism — WHY these glitch (sourced)

Two related but distinct phenomena:

1. **Untrained / decayed embeddings (classic GPT-2/GPT-3 glitch tokens).** A string appears
   often enough in the **tokenizer's** BPE training corpus (web scrapes: r/counting usernames,
   Pastebin/log spam, crypto correspondence) to earn its own merged token — but then is
   absent or vanishingly rare in the **model's** later training data. The token's embedding
   therefore receives almost no gradient signal and stays near its random initialization /
   decays toward zero (weight-decay/normalization in some optimizers pulls it inward).
   - Empirically: these glitch tokens cluster **near the centroid (center of mass) of the
     entire token-embedding cloud** — "in the interior of the convex hull of the token
     embeddings" — confirmed in the original post and reiterated on HN.
   - When such a token is fed in, the model has no coherent representation, so it produces the
     bizarre failure modes (refusal-to-repeat, substitution, hallucination, insults).
   - Sources: https://www.lesswrong.com/posts/aPeJE8bSo6rAFoLqg/solidgoldmagikarp-plus-prompt-generation ;
     https://news.ycombinator.com/item?id=36245187 (centroid discussion) ;
     https://simonwillison.net/2023/Jun/8/gpt-tokenizers/

2. **Unreachable tokens (GPT-4o / o200k).** A purely tokenizer-internal pathology: the BPE
   merges learned during training produce token IDs that the live pre-tokenization regex can
   never re-segment to. The token is in the vocab but is dead on arrival — never produced from
   normal text. (Mechanistically different from #1, though both stem from corpus/process
   mismatch.) Source: https://tokencontributions.substack.com/p/unreachable-tokens-in-gpt-4o

---

## IDs that did NOT check out

**None.** Every claimed ID in the task brief verified correctly against the actual
vocabularies via tiktoken. The only correction is a **clarification, not an error**:
`davidjl` = 23282 is a **GPT-2-only** fact (in cl100k/o200k, ID 23282 maps to unrelated
strings). Label it as GPT-2 to avoid the flagged confusion.

---

## Additional sources

- Wikipedia, "Glitch token": https://en.wikipedia.org/wiki/Glitch_token
- "SmartyHeaderCode: anomalous tokens for GPT3.5 and GPT-4":
  https://www.lesswrong.com/posts/ChtGdxk9mwZ2Rxogt/smartyheadercode-anomalous-tokens-for-gpt3-5-and-gpt-4-1
- "A Search for More ChatGPT/GPT-3.5/GPT-4 'Unspeakable' Glitch Tokens":
  https://www.lesswrong.com/posts/kmWrwtGE9B9hpbgRT/a-search-for-more-chatgpt-gpt-3-5-gpt-4-unspeakable-glitch
- "SolidGoldMagikarp III: Glitch token archaeology":
  https://www.alignmentforum.org/posts/8viQEp8KBg2QSW4Yc/solidgoldmagikarp-iii-glitch-token-archaeology
