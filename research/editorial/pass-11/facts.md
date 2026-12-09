# Pass 11: facts, citations and currency

Reviewer lens: every factual claim in the user-visible text except per-model prices.
Reviewed at `pass-10` `582328a` on 2026-12-08. Read-only; nothing in the repo was changed except this file.
Scratch work: `<scratch>/facts/` (scripts `tok.py`, `n.mjs`, `n2.mjs`, `n3.mjs`, `n4.mjs`; downloads in `dl/`).

## Verdict

The token facts are sound: every ID, split and count I could recompute with tiktoken 0.14.0 and the shipped
tokenizers matches the text, all 19 arXiv citations exist with the stated titles and support the sentences
attached to them, and all 35 external links I requested return 200. Two things must change before publishing.
First, the Vietnamese passage in §7 is stored in decomposed Unicode, which inflates it from 1.52 to 3.39 times
English, and the field guide names Vietnamese as one of three worst cases on the strength of that artifact.
Second, the provider lineups moved since 2026-10-18: Claude Fable 5.2, GPT-6.2 Astra and Gemini 4 Carbon are now
the top models, Gemini 4 Argon is deprecated and reroutes on 2026-12-15, and GPT-3.5 Turbo has been shut down, so
several prose lines that name "the flagship" or "top tier" are now wrong.

## Coverage

- 97 claims · 94 verifiable · 84 supported as written (factual precision 84/94) · 10 wrong, stale or only partly
  supported: Vietnamese and Thai ratios (F1, F5), five lineup lines (F2 a, c, e, f, g), two abridged licence
  quotes (F10), one credit pointing at a page without the quoted text (F11). The 86 table rows below plus those
  eight non-table items make the 94; three more claims are hedged past checking.
- 19 arXiv abstracts fetched and matched (title, first author, venue comment, supporting sentence).
- 35 external URLs requested, all HTTP 200; 4 redirect to new canonical hosts (F12).
- Provider docs read on 2026-12-08: Anthropic models overview, token counting, tool use, prompt caching; OpenAI
  deprecations, prompt caching, models index, token counting; Google models, caching, tokens, deprecations;
  `openai/tiktoken` `model.py` on main; `googleapis/python-genai` `_local_tokenizer_loader.py` on main.
- Files covered: `src/App.svelte`, all 26 `src/lib/*.svelte` (`AtlasNav`, `Plate`, `TokenChips`, `TokenInspector`
  and `TokenizedText` carry no factual prose), `src/lib/data/{glitchTokens,credits,udhr,pricing}.ts`
  (strings and notes, not rates), `udhr.json`, `bpe-merges.json`, `public/cloud/cloud.meta.json`, `README.md`,
  `index.html`.
- Diff range (pre-pass A): `45bf747..582328a`, the proofread merge (32 files under `src`, 181 insertions). I listed
  its added lines that carry numbers or model names; each is covered by the full pass below, and none contradicts
  a prior TRUE ledger row.
- Ledger cross-reference (pre-pass C): 101 rows read; 127 active location pointers checked; 7 point past the end
  of `pricing.ts` (F9).

## Coverage gaps

- **Per-model rates** in `pricing.ts`, the LiteLLM overlay and `PRICING_VERIFIED`: left to the pricing reviewer.
  I flagged lineup changes to them by message and list the prose consequences in F2.
- **Owner URLs** (`github.com/<owner>/token-atlas`, the Pages URL, `og-card.png`) were not requested, because the
  brief forbids sending the owner's name to outside services. The colophon link will 404 until the repo is public.
- **`.venv` does not exist** in the repo, contrary to the brief. I installed tiktoken 0.14.0 into a scratch venv.
- **Not re-verified this pass** (stable, already in the ledger with quotes): C-003, C-049, C-058, C-070, C-072,
  C-078, C-083, C-084, C-092, C-098, C-101, and the hourly-storage sentence about explicit Gemini caches
  (pricing page).
- **Gage 1994 "C Users Journal"**: Wikipedia confirms "first described in 1994 by Philip Gage"; I did not fetch
  the journal issue itself.
- **Plate alt texts** ("eight inset maps", the woodcut description) were not checked against the images.
- **Test suite**: `npx vitest run` gave 2 failures on the first run and 3 on the second, a different set each
  time, all 5000 ms timeouts or zero counts in lazy-loading tests (`TokenizerInternals`, `VocabTradeoff`,
  `inView`). Other reviewers were running at the same time, so I read this as load, not a content failure, but
  it was not green and I did not isolate it.
- Lenses 3 to 6 of the editor rubric (argument, voice, consistency, adversarial) are with the other reviewers;
  the one adversarial item I report (F1) came out of the fact check.

## Regression alarms

None in the text. One volatile ledger row has drifted because the source changed, not the essay: C-067 quotes
Anthropic's overview as "Use Claude Fable 5.1 for demanding reasoning…"; the same sentence now reads "Use
[Claude Fable 5.2] for demanding reasoning and long-horizon agentic work" (fetched 2026-12-08). See F2.

---

## Findings

### P1

#### F1 · The Vietnamese passage is decomposed Unicode; its 3.4× is an artifact

- **Where:** `src/lib/data/udhr.json` (Vietnamese entry, from `udhr_vie.xml`), generated by `scripts/genUdhr.ts`;
  shown in `src/lib/MultilingualTax.svelte:104` (badge), `:131-141` (ratio and context-window sentence);
  generalized in `src/lib/FieldGuide.svelte:33`; ledger C-082.
- **Current text (`FieldGuide.svelte:33`):** "…and 3 to 6 times for a few languages such as Vietnamese, Khmer and
  Amharic."
- **Problem:** The Unicode UDHR file stores Vietnamese accents as separate combining marks (NFD-style). o200k has
  whole-word tokens for precomposed Vietnamese, so the shipped string breaks into letter-plus-mark fragments. The
  page then tells a Vietnamese reader that their language costs 3.4 times English and that a 128K window holds
  "about 29%" as much Vietnamese. Anyone who pastes ordinary Vietnamese into the §4 comparison gets about 1.5
  times. This is the line a hostile reader screenshots.
- **Evidence (computed):**
  ```
  $ node --experimental-strip-types n2.mjs
  NOT NFC: Vietnamese Latn …/udhr_vie.xml as-shipped 3.39 NFC 1.52 cl100k shipped 4.06 NFC 2.55
  $ node --experimental-strip-types n4.mjs
  vi tokens shipped 112 NFC 50 window% shipped 29 NFC 66
  vi toks shipped ['T','â','́','t',' ca','̉',' mo','̣','i',' ng','ươ','̀']
  vi toks NFC     ['T','ất',' cả',' mọi',' người',' sinh',' ra',' đều',' được',' tự',' do',' và']
  ```
  Upstream file, fetched 2026-12-08: `isNFC False combining marks: 1953`, text `T\xe2́t cả mọi…`.
  W3C, <https://www.w3.org/International/questions/qa-html-css-normalization>: "NFC is, however, a good
  recommendation because this is what many (but not all) keyboards tend to produce."
- **Fix:**
  1. In `scripts/genUdhr.ts`, apply `.normalize('NFC')` to every extracted passage and regenerate `udhr.json`.
     NFC is canonically equivalent, so no character a reader sees changes. Only Vietnamese changes its count
     (Bengali is also non-NFC but counts the same: 1.70 both ways). Add to the provenance string: "Passages are
     normalized to Unicode NFC."
  2. `FieldGuide.svelte:33`, replace the `why` with:
     > With current tokenizers, the same passage often uses 1.2 to 2 times as many tokens outside English, and far more for a few languages: about 3.5 times for Khmer and 6 times for Amharic. Proportionally less text fits in the context window. Newer vocabularies narrowed the skew but did not close it.
  3. Optional, and a better story than the wrong number. In `MultilingualTax.svelte` after "this is one translated
     passage.":
     > Encoding matters too. With its accents stored as separate combining marks, as in the Unicode project's source file, the Vietnamese passage takes 112 o200k tokens; in precomposed form (NFC), it takes 50.
  4. Update C-082 (see ledger section).
- After the fix and F5, the o200k picture is: 5 languages under 1.2×, 29 between 1.2× and 2.0×, 5 at 2× or more
  (Greek 2.15, Japanese 2.18, Tamil 2.30, Khmer 3.52, Amharic 6.24). Amharic holds up without the Ethiopic word
  separators too (5.67× with spaces), and an independent 2026 study reports 7.4× for Amharic on o200k (see F14).

#### F2 · Model lineups moved since 2026-10-18; prose that names the top models is now wrong

The pricing reviewer owns the rows. These are the non-price lines that go stale with them.

| # | Location | Current text | What is true on 2026-12-08 | Source and quote |
|---|---|---|---|---|
| a | `pricing.ts:90` note | "Anthropic's top tier. Cache reads cost 2.5% of the input rate." (on Claude Fable 5.1) | Fable 5.2 is the top tier ($8 / $40); Fable 5.1 is in "All models". | <https://platform.claude.com/docs/en/about-claude/models/overview>: "Use Claude Fable 5.2 for demanding reasoning and long-horizon agentic work" |
| b | `CachingSimulator.svelte:38` | "…except Opus 5.5 and Sonnet 5.5 at 0.05 times and Fable 5.1 at 0.025 times. Fable 5.1, Opus 5.5, Sonnet 5.5 and Haiku 5.5 have a 512-token minimum." | Still true of 5.1, but 5.2 is the model a reader will pick. | prompt-caching page: "Cache hits and refreshes on Claude Fable 5.2, Claude Mythos 5.2, Claude Fable 5.1, and Claude Mythos 5.1 are priced at 0.025x the base input price."; 512 tokens listed for Fable 5.2, 5.1, Opus 5.5, Sonnet 5.5, Haiku 5.5 |
| c | `pricing.ts:97` note | "Google's flagship. Introductory rate; rises to $4 / $20 on 2026-12-01." (Gemini 4 Argon) | Argon is deprecated; the date in the note has passed. | <https://ai.google.dev/gemini-api/docs/models>: "`gemini-4-argon` is deprecated. Effective December 15, 2026, it will no longer be available to select in Google AI Studio. API requests to `gemini-4-argon` will automatically route to `gemini-4-carbon` at Gemini 4 Carbon rates." Model cards now lead with Gemini 4 Carbon ("Our strongest reasoning model"), Neon, Hydrogen. |
| d | `CachingSimulator.svelte:38` | "Gemini 4 Argon supports implicit caching only; it and 3.8 Flash have a 4,096-token minimum." | True of every Gemini 4 model. | caching page: "The Interactions API and all Gemini 4 models support implicit caching only."; table lists 4,096 for Neon, Carbon, Hydrogen, Argon, 3.8 Flash |
| e | `pricing.ts:71-73` | GPT-6 Astra, GPT-6.1 Sol, GPT-6 Luna as the GPT-6 rows | Flagship is GPT-6.2 Astra; GPT-6.2 Sol and GPT-6.1 Terra exist. | <https://developers.openai.com/api/docs/models>: "use GPT-6.2 Astra, our flagship model for complex reasoning and coding. Choose GPT-6.2 Sol to balance intelligence and cost" |
| f | `pricing.ts:86` note | "OpenAI's API shutdown date is 2026-10-23; last listed rate shown." | The date has passed; the model is gone. | deprecations page row: "**Oct 23, 2026** · `gpt-3.5-turbo-0125`, `gpt-3.5-turbo`, `gpt-3.5-turbo-completions`" |
| g | `App.svelte:166-168` | "the same text is priced across current models… The price per token alone varies 100-fold" | Two rows are legacy and one is shut down; "100-fold" holds for today's table ($0.10 to $10 input) and must be recomputed after the refresh. | computed from `pricing.ts` |

- **Fix (prose only; rows per the pricing review):**
  - b: "Anthropic reads cost 0.1 times input, except Opus 5.5 and Sonnet 5.5 at 0.05 times and Fable 5.2 at 0.025 times. Fable 5.2, Opus 5.5, Sonnet 5.5 and Haiku 5.5 have a 512-token minimum."
  - d: "The Gemini 4 models support implicit caching only; they and 3.8 Flash have a 4,096-token minimum."
  - For b and d the pricing report proposes the same edits (`pricing.md`, P2-4 and "Proposed patch"); apply its
    wording, which this now matches, so the two reports do not produce competing patches.
  - f: "Older GPT generation: its cl100k tokenizer splits non-English text into many more tokens than o200k. OpenAI shut the model down on 2026-10-23; the last listed rate is shown for comparison."
  - g: after the refresh, recompute the ratio and either keep "100-fold" or state the new figure; change "current models" to "current models and two older ones kept for comparison" if GPT-4o and GPT-3.5 Turbo stay.
  - a, c, e: replace with the new rows' notes; do not call any row "flagship" or "top tier" without the date.
- Still correct and re-verified today, so no change needed: tool-use system prompt counts in
  `RequestLedger.svelte:37-40,84` (Opus 5.5 286 / blank, Sonnet 5.5 286 / blank, Haiku 5.5 286 / 406, Sonnet 4.6
  497 / 589); GPT-4o snapshots shut down 2027-01-14 (`pricing.ts:76`; deprecations row "Jan 14, 2027 · GPT-4o
  (`gpt-4o-2024-08-06`, `gpt-4o-2024-11-20`)"); "Claude 4.7 and later… approximately 30%" (token-counting page:
  "The same input text produces approximately 30 percent more tokens than on earlier models"); Fable 5.2 uses the
  same tokenizer ("Claude Fable 5.2… share the tokenizer introduced with Claude Opus 4.7").

### P2

#### F3 · OpenAI has an exact token-count endpoint; the essay says GPT-6 can only be estimated

- **Where:** `RequestLedger.svelte:87` ("How to count exactly"), `FieldGuide.svelte:8`, `CostCalculator.svelte:45`
  and `:186`.
- **Current text (`RequestLedger.svelte:87`):** "For the GPT-5 family and GPT-4o, count text locally with tiktoken or
  gpt-tokenizer and o200k_base. Allow a few more tokens per message for request framing."
- **Problem:** The section tells readers how to count exactly for Anthropic and Google through their APIs but
  gives OpenAI only the local route, and it presents GPT-6 as uncountable ("GPT-6's tokenizer is unpublished").
  OpenAI's Responses API has an input-token-count endpoint that takes any model, tools and images included.
- **Evidence:** <https://developers.openai.com/api/docs/guides/token-counting>: "Pass text, messages, images, files,
  tools, or conversations—the API returns the exact count the model will receive." Its examples use
  `model: "gpt-6.2-astra"` with `POST https://api.openai.com/v1/responses/input_tokens`. The GPT-6 tokenizer
  itself is still unpublished: `tiktoken/model.py` on main maps `"gpt-5": "o200k_base"` and has no `gpt-6` entry
  (also true of tiktoken 0.14.0 from PyPI and of `gpt-tokenizer` main).
- **Fix:**
  - `RequestLedger.svelte:87`, replace the first two sentences with:
    > For the GPT-5 family and GPT-4o, count text locally with tiktoken or gpt-tokenizer and o200k_base, and allow a few more tokens per message for request framing. For GPT-6, whose tokenizer is unpublished, and for requests with tools or images, OpenAI's <code>POST /v1/responses/input_tokens</code> returns the exact input count.
    and add the link `https://developers.openai.com/api/docs/guides/token-counting` ("OpenAI token counting") to the sources line at `:88`.
  - `FieldGuide.svelte:8`, after "…count in CI with gpt-tokenizer or tiktoken." add: "For GPT-6, use OpenAI's input-token-count endpoint."
  - `CostCalculator.svelte:186`: "GPT-6's tokenizer is unpublished, so its rows also assume o200k; OpenAI's token-count endpoint gives the exact figure."

#### F4 · OpenAI caching sentence is incomplete after the 12-hour option

- **Where:** `CachingSimulator.svelte:38`: "OpenAI GPT-5.6 and later, including the GPT-6 rows here, require 1,024
  tokens and charge 1.25 times the input price for cache writes. Eligible prefixes remain for 30 minutes."
- **Problem:** Still true as the default, but 30 minutes is now a minimum, and there is a second lifetime.
- **Evidence:** <https://developers.openai.com/api/docs/guides/prompt-caching>: "For GPT-5.6 and later, cache writes
  cost 1.25× the standard, uncached input-token rate for the default 30-minute lifetime. In the Responses API, you
  can choose a 12-hour minimum lifetime at a write rate of 2.5× ordinary input." Also: "The minimum cacheable
  prompt length is 1,024 tokens for GPT-5.6 and later and varies by request settings for earlier models."
- **Fix:** "…charge 1.25 times the input price for cache writes. Eligible prefixes are kept for at least 30 minutes; a 12-hour option in the Responses API costs 2.5 times input to write."
- The rest of the OpenAI sentence block re-verified verbatim: GPT-5.5 "Typically around 30 minutes, up to 24
  hours"; earlier models "`in_memory`: Entries typically remain active for around 5 to 10 minutes of inactivity,
  up to one hour"; "No additional cache-write charge".

#### F5 · The Thai passage carries the source's bracketed correction

- **Where:** `udhr.json`, Thai entry: `…ในเกียรติศักด[เกียรติศักดิ์]และสิทธิ…`.
- **Problem:** The Unicode file marks a typo with an editorial correction in square brackets. Shipped verbatim, it
  shows brackets in the Thai chips and adds 9 tokens, which moves Thai across the 2× line.
- **Evidence:** `node n4.mjs` → `Thai shipped 72 fixed 63 1.91`. Thai is the only entry with brackets.
- **Fix:** in `genUdhr.ts`, resolve the bracketed correction (keep the corrected word `เกียรติศักดิ์`, drop the
  typo and brackets) and note it in the provenance string. If the owner prefers byte-verbatim text, leave it and
  drop Thai from any "2 or more" list (C-082).

#### F6 · Ledger rows whose verdict no longer matches the text or the world

| Row | Problem | Action |
|---|---|---|
| C-082 | Lists "Vietnamese 3.39" among seven languages at 2× or more; artifact (F1), Thai too (F5). | Change verdict to PARTLY_TRUE until F1/F5 land; then restate with five languages. |
| C-067 | "Current Claude models are Fable 5.1, …"; now Fable 5.2. | Add history line; restate after the refresh. |
| C-006 | "shutdown scheduled 2026-10-23": it happened. | History line; claim becomes "was shut down on". |
| C-089, C-090 | Name Gemini 4 Argon, now deprecated. Findings still true. | History line with the deprecation. |
| C-061 | Header verdict still describes the removed "jdnl" example; text now uses "ださい", which the HN thread supports. | Restate claim; verdict TRUE for "ださい" (quote below), PARTLY_TRUE for "one of the most prolific". |
| C-077 | Still PARTLY_TRUE and still unfixed in `credits.ts:98-103` (F11). | Keep open. |
| C-012, C-016 to C-022 | Active rows for models no longer in `pricing.ts` (GPT-4o mini, Haiku 4.5, Gemini 2.5 and 3.5 Flash, Groq Llama); 7 location pointers run past line 100. | Move to Archived. |
| C-064 | Location `EmbeddingCloud.svelte:186-188` is now `:249-255`. | Fix pointer. |
| (none) | No ledger rows for the price rows actually shipped (GPT-6 Astra, GPT-6.1 Sol, GPT-6 Luna, GPT-5.4 mini, Fable 5.1, Opus 5.5, Sonnet 5.5, Haiku 5.5, Argon, 3.8 Flash, 3.5 Flash-Lite). | Pricing reviewer to add after the refresh. |

Claims in the text with no ledger row at all (all verified this pass; rows proposed below): the §2 default-text
counts; `約`, `␣🙏` and the regex-playground statements; the boundary-marker table; Gage 1994 and GPT-2 2019
timeline entries; the Hugging Face match claim; the BPE toy note; the further-reading titles and years; package
versions and licences; the compass rose, Amman and Lenox credits; GPT-4o's 2027-01-14 shutdown; the colophon's
"only request to another site".

### P3

#### F7 · externalToEVA card links to a post that does not contain its origin claim

- `glitchTokens.ts:96-98`: origin "one of ten glitch tokens traced to that game", `source` = the first
  SolidGoldMagikarp post. In that post Kerbal Space Program appears only in a reader comment marked "This comment
  is no longer endorsed by its author". The claim comes from the third post.
- Evidence: <https://www.lesswrong.com/posts/8viQEp8KBg2QSW4Yc/solidgoldmagikarp-iii-glitch-token-archaeology>
  (mwatkins and Jessica Rumbelow, 14 Feb 2023): "So that's ten glitch tokens originating from Kerbal Space
  Program."
- Fix: set that card's `source` to the URL above; in `GlitchTokens.svelte:77` add a label case for id 30212:
  "Watkins & Rumbelow, Glitch token archaeology, LessWrong 2023". (The "senal" failure is in the first post, which
  the gallery footnote already cites.)

#### F8 · "3 to 6 times" understates Amharic

- `FieldGuide.svelte:33`. Amharic is 6.24×. Covered by the F1 replacement text ("about 3.5 times for Khmer and 6
  times for Amharic").

#### F9 · Ledger pointer hygiene

- See F6 last three rows. Script output: `active location rows 127 bad 7`, all `pricing.ts` lines 109 to 174 in a
  100-line file.

#### F10 · Two "verbatim" licence quotes are not verbatim

- `Credits.svelte:41-43` promises "The verbatim license text from each source page".
- `credits.ts:38` (compass rose) ends the sentence early with a full stop: "…waiving all of their rights to the work
  worldwide under copyright law." The page reads "…under copyright law, including all related and neighboring
  rights, to the extent allowed by law." Fix: use the full sentence, as the Lenox entry at `:78` already does.
- `credits.ts:49` (Amman) joins two sentences that are not adjacent on the page; between them is "You must also
  include a United States public domain tag to indicate why this work is in the public domain in the United
  States." Fix: put " … " between the two sentences.
- The other three quotes match their pages word for word (Berghaus, Lenox, and the Carta Marina text on
  `File:Carta_Marina_Blüsen.png`).

#### F11 · Carta Marina credit still cites a page with no licence text (C-077, open since pass 10)

- `credits.ts:98-103`: `sourceUrl` is the Commons category, which carries no licence statement; the quoted text is
  on the Blüsen file page. Fix: set `sourceUrl` to
  `https://commons.wikimedia.org/wiki/File:Carta_Marina_Blüsen.png` and `source` to "Wikimedia Commons (file pages
  under Category:Details of Carta marina (Magnus))", or soften `Credits.svelte:41-43` to "from a source page".

#### F12 · Four links redirect to new canonical URLs

| Location | Link in text | Now resolves to |
|---|---|---|
| `CachingSimulator.svelte:39` | `platform.openai.com/docs/guides/prompt-caching` | `developers.openai.com/api/docs/guides/prompt-caching` |
| `CachingSimulator.svelte:39` | `ai.google.dev/gemini-api/docs/caching` | `aistudio.google.com/docs/caching` |
| `CachingSimulator.svelte:39` | `ai.google.dev/gemini-api/docs/pricing` | `aistudio.google.com/docs/pricing` |
| `RequestLedger.svelte:88` | `ai.google.dev/gemini-api/docs/tokens` | `aistudio.google.com/docs/tokens` |

All still land on the right page. Updating them is optional.

#### F13 · README "Related" line is accurate; keep

- `README.md:9`. Issue text, via the GitHub API: title "Steal token visualisation code", state open, created
  2024-02-18 by hauntsaninja: "consider stealing the token visualisation code from here in some form… I've found it
  can be quite useful to show people the intermediate steps". The README wording matches CLAUDE.md's instruction.

#### F14 · Currency: what appeared since the last check and whether the essay needs it

| Topic | Finding | Effect on the essay |
|---|---|---|
| New OpenAI tokenizer | None published. tiktoken 0.14.0 lists `gpt2, r50k_base, p50k_base, p50k_edit, cl100k_base, o200k_base, o200k_harmony`; no `gpt-6` mapping. | "GPT-6's tokenizer is unpublished" stands. See F3 for the count endpoint. |
| Anthropic tokenizer | Fable 5.2 shares the Opus 4.7 tokenizer; no public tokenizer. | "Anthropic publishes no tokenizer" stands. |
| Google local counter | `_local_tokenizer_loader.py` on main still maps only Gemini 2.0, 2.5, 3 previews, 3.1 and 3.5 Flash. | "covers only earlier Gemini models, none of the Gemini rows priced here" stands, also for Gemini 4 Carbon, Neon and Hydrogen. |
| gpt-tokenizer | 4.1.2 is current (2026-11-10); the page ships 3.4.0. | `Credits.svelte:30` is accurate for what ships. No GPT-6 encoding in 4.x, so no reason to upgrade for this launch. |
| Byte-level models | No frontier lab shipped a tokenizer-free production model. Aleph Alpha's HAT family (arXiv:2603.15953, March 2026) converts Llama 3.1 8B and 70B to byte level. | "every model priced in §8 still bills by the token" stands. HAT could be a 2026 timeline entry; optional. |
| Multilingual cost | "The African Language Tax" (Somide, arXiv:2606.24460, June 2026): "every African language carries a tokenization premium above English (median 1.88x on GPT-5 / o200k_base, up to 8.92x for N'Ko)… 7.4x for Amharic". | Independent support for the Amharic figure on o200k. Optional second citation in `MultilingualTax.svelte:142-146`; it is a single-author preprint, so cite it as such. |
| Glitch tokens | AACL 2026 short paper "Mitigating the Impact of Glitch Tokens via Targeted Retokenization" (aclanthology.org/2026.aacl-short.13). I read only the search summary. | Nothing in §6 becomes wrong. Not needed. |
| Token-counting APIs | Anthropic: unchanged (free, RPM-limited, estimate; system, tools, images, PDFs). OpenAI: endpoint exists (F3). Google: `count_tokens` unchanged; docs still say "a token is equivalent to about 4 characters". | F3 only. |
| Words such as "today", "current", "still", "recent" | `App.svelte:51` "Today's models usually get it right": hedged, fine. `App.svelte:155` "Today's tokenizers": fine. `App.svelte:167` "current models": F2g. `ByteVsSubword.svelte:69` "every frontier model still tokenize[s]": holds. `:71` "the architectures that close the gap are recent": holds (2024 to 2026). `FieldGuide.svelte:28` "current OpenAI and Anthropic models": holds (reads are 0.1× or lower on all non-legacy rows and on the new models). `MultilingualTax.svelte:82` "the 2023 GPT-4 tokenizer": acceptable. |

---

## Claims verified as correct (this pass)

Evidence key: **tk** = `tok.py` with tiktoken 0.14.0; **nd** = node scripts against `src/lib/tokenize.ts`;
**ax** = arXiv abstract page fetched today; quotes are verbatim.

### §1 to §5: token facts

| # | Claim (location) | Verdict | Evidence |
|---|---|---|---|
| 1 | `␣strawberry` is cl100k token 73700 (`StrawberryHook.svelte:50`, `SpellItOut.svelte:49`) | TRUE | tk `[73700]` |
| 2 | Default prompt contains that token; 3 R's hidden | TRUE | tk `…b' word', b' strawberry', b'?'` |
| 3 | In quotes it splits into subwords; after a comma differently | TRUE | tk `[b'"', b'str', b'aw', b'berry', b'"']`, `[b',str', b'aw', b'berry']` |
| 4 | Spelled out, each letter is one token | TRUE | tk `10` tokens `[b's', b' t', b' r', …]` |
| 5 | Spelling emerges late in training (arXiv:2505.14172) | TRUE | ax "such capabilities emerge suddenly and only late in training" |
| 6 | Counting is hard in its own right (arXiv:2412.18626) | TRUE | ax "models are capable of recognizing the letters but not counting them" |
| 7 | Default `café 🍓 𠜎`: tokens outnumber characters (`WhatIsAToken.svelte:35`) | TRUE | tk `chars 8 bytes 15 o200k 9` |
| 8 | 🍓 (4 bytes) two fragments; 𠜎 (4 bytes) four; 🙏 one o200k token | TRUE | tk `[b' \xf0\x9f\x8d', b'\x93']`, four single bytes, `'🙏' o2 1` |
| 9 | All four tokenizers start from 256 bytes, no unknown token | TRUE | byte-level BPE in all four; tk encodes any input |
| 10 | BPE toy: first merge is `e␣`; 57 steps; Sonnet 18 | TRUE | `bpe-merges.json`: `e| |11`, steps 57, source "William Shakespeare, Sonnet 18" |
| 11 | Mini tokenizers match Hugging Face output (`FourAlgorithms.svelte:68`) | TRUE | `scripts/genTokenizers.py` uses `tokenizers`; `miniTokenizers.test.ts` compares against its output |
| 12 | Markers Ġ (GPT-2), ▁ (SentencePiece: T5, Llama 1/2), ## (BERT WordPiece) | TRUE | standard vocabulary conventions; Kudo & Richardson ax |
| 13 | §4 preset counts, gpt2/cl100k/o200k/llama3 | TRUE | nd `Mixed 52 29 23 27 · Python 36 20 20 20 · UUID 43 36 36 36 · ZWJ 30 31 23 27 · Straw 10 10 10 10` |
| 14 | GPT-2 splits 1234567 as 123, 45, 67; cl100k, o200k and Llama 3 as 123, 456, 7 | TRUE | tk and nd `['123','456','7']` |
| 15 | Right-to-left grouping with separators improves arithmetic (arXiv:2402.14903) | TRUE | ax "right-to-left tokenization (enforced by comma separating numbers at inference time) leads to largely improved performance" |
| 16 | xVal encodes numbers continuously (arXiv:2310.02989) | TRUE | ax "a strategy for continuously tokenizing numbers within language models" |
| 17 | cl100k is GPT-3.5 and GPT-4; o200k is GPT-4o and GPT-5 family | TRUE | tiktoken main: `"gpt-5": "o200k_base"`, `"gpt-4-": "cl100k_base"` |
| 18 | Vocabulary sizes 50,257 / 100,277 / 200,019 | TRUE | tk `n_vocab 50257 50257 100277 200019` |
| 19 | Спасибо: one o200k token, six cl100k | TRUE | tk `cl 6 o2 1` |
| 20 | 約: one o200k token, two cl100k byte fragments | TRUE | tk `[b'\xe7\xb4', b'\x84']` |
| 21 | `␣🙏` splits into two o200k fragments; 🍓 into two alone | TRUE | tk `[b' \xf0\x9f\x99', b'\x8f']` |
| 22 | Both regexes cap digit runs at three; o200k splits by case and adds `/` to the punctuation tail | TRUE | tk `_pat_str` of both encodings |
| 23 | Regex playground: curly apostrophe is punctuation; CamelCase splits under o200k | TRUE | tk `b' isn', b'\xe2\x80\x99t'`; o200k pattern `[\p{Lu}…]*[\p{Ll}…]+` |
| 24 | Tao et al., NeurIPS 2024: Llama 2 70B should have had at least 216K, 7× its 32K | TRUE | ax "at least 216K, 7 times larger than its vocabulary of 32K"; comment "NeurIPS 2024" |
| 25 | GPT-2 ties input and output embeddings | TRUE | ledger C-098, not re-fetched |

### §6: glitch tokens

| # | Claim | Verdict | Evidence |
|---|---|---|---|
| 26 | Seven GPT-2 IDs | TRUE | tk 43453, 37444, 42090, 23282, 30906, 30212, 36173 |
| 27 | cl100k splits all but `␣davidjl` (99944); o200k splits all seven | TRUE | tk `[99944]`, `[134317, 42627]` |
| 28 | `RandomRedditorWithNo` and its prefix are both tokens | TRUE | tk `[36174]`, `[36173]` |
| 29 | GPT-2 pre-tokenizer splits `davidjl` from `123` | TRUE | tk `[b' davidjl', b'123']` |
| 30 | o200k `\n//` is [198, 393] alone, 3914 after `~` | TRUE | tk `[198, 393] [93, 3914] b'\n//'` |
| 31 | "distribute" for SolidGoldMagikarp, davinci-instruct-beta | TRUE | post I: "' SolidGoldMagikarp ' > 'distribute'" |
| 32 | TheNitromeFan → "182" on ChatGPT until the February 2023 patch | TRUE | post I: "' TheNitromeFan' was repeated back as '182'"; "UPDATE (14th Feb 2023): ChatGPT appears to have been patched!" |
| 33 | externalToEVA → pronunciation of "senal" | TRUE | post I: "The string 'senal' is pronounced 'en-sir-ee-uhn'." |
| 34 | petertodd → antagonist, tyrant, despot; Bitcoin developer | TRUE | "prompted about words such as 'antagonist', 'antagonism', 'tyrant', 'despot'"; "Bitcoin developer Peter K. Todd" |
| 35 | davidjl → "ださい" on GPT-4, one user | TRUE | HN 36242914: "in 4: The string \"ださい\" repeats as follows" |
| 36 | rawdownload… in 4,398 of 20,610 OpenWebText files; "predictable truncation" | TRUE | catalog: "(out of 20610)", `['30906', 'rawdownloadcloneembedreportprint', '4398']`; post I: "the completion just involved a predictable trunctation" |
| 37 | Ten glitch tokens from Kerbal Space Program | TRUE (wrong link, F7) | post III quote above |
| 38 | Centroid pattern: GPT-2 small and GPT-J, opposite in GPT-2 XL | TRUE | post II: "turned out to be correct for GPT2-small and GPT-J. However, the opposite was true for GPT2-xl" |
| 39 | Land & Bartolo, EMNLP 2024: undertrained tokens across a diverse set of models | TRUE | ax "prevalence of such tokens across a diverse set of models"; "Accepted at EMNLP 2024, main track" |
| 40 | Cloud: 50,257 points; PCA 768→50, UMAP cosine; specimens' percentiles | TRUE | `cloud.meta.json`: `pca_predims 50, metric cosine`; externalToEVA 0.0, RandomRedditor 0.00099, rawdownload… 0.99912 |
| 41 | Hunt-Lenox Globe c. 1510, NYPL, inscription | TRUE | Commons: "a copper globe created around 1510, and held by the Rare Book Division"; Wikipedia: "the only known example of an historical map actually using the phrase HC SVNT DRACONES" |
| 42 | Carta Marina: Olaus Magnus, Venice 1539, died 1557 | TRUE | Wikipedia: "first copies were printed in 1539 in Venice"; "Olaus Magnus (1490–1557)" |

### §7: multilingual

| # | Claim | Verdict | Evidence |
|---|---|---|---|
| 43 | 39 other languages | TRUE | `udhr.json` 40 entries |
| 44 | Hindi 1.64 (o200k), 5.52 (cl100k) | TRUE | nd `1.636…  5.515…` |
| 45 | Khmer 3.52, Amharic 6.24 (o200k) | TRUE | nd |
| 46 | Vietnamese 3.39 (o200k) | FALSE as a language figure | F1 |
| 47 | Thai 2.18 | PARTLY_TRUE | F5 |
| 48 | Petrov 2023: cost, latency, context | TRUE | ax "the cost of accessing commercial language services, the processing time and latency, as well as the amount of content that can be provided as context"; "Published at NeurIPS 2023" |
| 49 | Ahia 2023: pay more for poorer results | TRUE | ax "speakers of a large number of the supported languages are overcharged while obtaining poorer results" |
| 50 | Lundin 2025: fertility and accuracy | TRUE | ax "higher token fertility is associated with lower accuracy" |
| 51 | Gerland plate, Berghaus' Physikalischer Atlas 1892, Jagiellonian copy via Polona | TRUE | Commons: "Editor Georg Karl Cornelius Gerland…"; "Gotha : Justus Perthes, 1892"; "Collection Jagiellonian Library"; "GLAM-Wiki partnership between the National Library of Poland and Wikimedia Polska" |

### §8: request anatomy, counting, caching (non-price)

| # | Claim | Verdict | Evidence |
|---|---|---|---|
| 52 | Default text is 20 o200k tokens | TRUE | tk `cost default 20 30` |
| 53 | Anthropic tool-use prompt: 286 on Opus 5.5, Sonnet 5.5, Haiku 5.5; 406 Haiku any/tool; 497/589 Sonnet 4.6 | TRUE | tool-use table rows fetched today |
| 54 | `count_tokens` is free, rate-limited, an estimate; system, tools, images, PDFs | TRUE | "Token counting is **free to use** but subject to requests per minute rate limits"; "The token count is an **estimate**." |
| 55 | Claude 4.7 and later: about 30% more tokens | TRUE | quote in F2 |
| 56 | Google SDK's local counter does not cover the Gemini rows | TRUE | loader on main, list in F14 |
| 57 | Four spaces is one o200k token; pretty 34, tabs 36, compact 20, 41% fewer | TRUE | tk `[257]`; `34 36 20 41` |
| 58 | Anthropic cache: 5 min refreshed on use; 1.25× and 2× writes; 0.1× reads with 0.05× and 0.025× exceptions; 512 and 1,024 minimums | TRUE | "By default, the cache has a 5-minute lifetime. The cache is refreshed for no additional cost each time the cached content is used." and the footnotes quoted in F2 |
| 59 | OpenAI GPT-5.6+: 1,024 minimum, 1.25× writes, 30 minutes | TRUE (incomplete, F4) | quotes in F4 |
| 60 | GPT-5.5 around 30 min up to 24 h; earlier 5 to 10 min inactive | TRUE | quotes in F4 |
| 61 | Gemini 4 Argon implicit only; Argon and 3.8 Flash 4,096 | TRUE (stale model, F2) | caching table |
| 62 | Gemini 3.5 Flash-Lite has no listed minimum | TRUE | not in the implicit-caching table |
| 63 | GPT-4o snapshots shut down 2027-01-14 | TRUE | deprecations row |
| 64 | Opus 5.5 is Anthropic's recommended default, cheaper than Opus 4.8 ($5/$25) | TRUE | "start with Claude Opus 5.5 for most workloads"; All-models table |
| 65 | Output costs several times input on every §8 row | TRUE | computed from `pricing.ts`: 3× to 8.3× |
| 66 | Cache reads 10% or less on current OpenAI and Anthropic rows; 2.5% on Anthropic's top tier | TRUE | Anthropic footnotes; OpenAI "0.1× … on most of these models and 0.05× on GPT-6.2 Astra, GPT-6.2 Sol, GPT-6.1 Sol, and GPT-6.1 Terra" |

### §9, §10, credits, README

| # | Claim | Verdict | Evidence |
|---|---|---|---|
| 67 | BPE first described 1994 by Gage | TRUE | Wikipedia: "first described in 1994 by Philip Gage" |
| 68 | Sennrich, Haddow & Birch, ACL 2016 | TRUE | ax "accepted at ACL 2016" |
| 69 | Kudo 2018; Kudo & Richardson 2018 | TRUE | ax titles; "ACL2018", "EMNLP2018" |
| 70 | ByT5 bytes; CANINE characters; 2021 | TRUE | ax "operates directly on character sequences, without explicit tokenization or vocabulary" |
| 71 | MEGABYTE: million-byte sequences, competitive | TRUE | ax "sequences of over one million bytes"; "perform competitively with subword models" |
| 72 | BLT: matches Llama 3 at equal training compute, up to 50% fewer inference FLOPs | TRUE | paper: "BLT matches training flop-controlled performance of Llama 3 while using up to 50% fewer flops at inference" |
| 73 | H-Net: Chinese, code, DNA | TRUE | ax "such as Chinese and code, or DNA sequences" |
| 74 | Bolmo: converts subword models with little extra training; approaches their capability; 2025 | TRUE | ax "approach the capabilities of subword-based systems"; "with minimal additional training"; dated 2025-12-17 |
| 75 | Byte-vs-subword default: 33 chars, 11 tokens, 60 bytes | TRUE | tk `bvs 33 11 60` |
| 76 | Every §8 model bills by the token | TRUE | provider pricing pages quote per-MTok rates |
| 77 | Karpathy, "Let's build the GPT Tokenizer" (2024) | TRUE | YouTube oEmbed title; `uploadDate 2024-02-20` |
| 78 | Willison, "Understanding GPT tokenizers" (2023) | TRUE | page title; URL dated 2023/Jun/8 |
| 79 | gpt-tokenizer 3.4.0, llama3-tokenizer-js 1.2.0, MIT | TRUE | `node_modules/*/package.json` |
| 80 | Fonts via Fontsource; no third-party requests in the build | TRUE | `package.json` `@fontsource/*`; `dist/index.html` has only the two OG URLs |
| 81 | Compass rose after Norden 1607, CC0 | TRUE | Commons: "in the style of those found in the 1607 maps of Hampshire by John Norden… Author Lordoftheloch" |
| 82 | Amman, Der Buchdrucker, Ständebuch 1568 | TRUE | Wikipedia: "1568. From Das Ständebuch" |
| 83 | minbpe issue #11 | TRUE | F13 |
| 84 | README: three references and two further-reading titles | TRUE | ax titles for 2305.15425, 2305.13707, 2509.05486, 2602.11174 |
| 85 | "roughly 4 characters per token" | TRUE | Google tokens page: "a token is equivalent to about 4 characters" |
| 86 | Compact JSON 41% fewer (`FieldGuide.svelte:23`) | TRUE | row 57 |

Not verifiable (3): "Today's models usually get it right" (`App.svelte:51`); "Larger models have also likely
absorbed more spelling" (`SpellItOut.svelte:82`, hedged); "The presumed cause is a more multilingual training
corpus" (`TokenizerInternals.svelte:106`, hedged and labelled as inference).

---

## Proposed ledger rows

```markdown
## C-102 · The shipped Vietnamese UDHR passage is not NFC; 112 vs 50 o200k tokens
- claim: The Vietnamese Article 1 text from unicode-org/udhr stores accents as combining marks; as shipped it is 112 o200k tokens (3.39x English), and 50 tokens (1.52x) after NFC normalization.
- locations:
  - src/lib/data/udhr.json (Vietnamese)
  - scripts/genUdhr.ts
- type: statistical
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: computed locally; https://raw.githubusercontent.com/unicode-org/udhr/main/data/udhr/udhr_vie.xml
- quote: |
    node n2.mjs → "NOT NFC: Vietnamese Latn … as-shipped 3.39 NFC 1.52 cl100k shipped 4.06 NFC 2.55"
    node n4.mjs → "vi tokens shipped 112 NFC 50 window% shipped 29 NFC 66"
- history:
  - 2026-12-08 pass-11 · TRUE · found; text fix pending (F1)

## C-103 · UDHR Article 1 ratios vs English after NFC and the Thai fix (supersedes C-082)
- claim: Under o200k, 29 of 39 translations cost 1.2 to 2.0 times the English count, 5 cost less than 1.2, and 5 cost 2 or more: Greek 2.15, Japanese 2.18, Tamil 2.30, Khmer 3.52, Amharic 6.24.
- locations:
  - src/lib/FieldGuide.svelte:33
  - src/lib/MultilingualTax.svelte:104
- type: statistical
- verdict: TRUE (once F1 and F5 are applied; until then the text still says Vietnamese)
- confidence: HIGH
- volatility: stable
- source: computed locally
- quote: |
    node n4.mjs → [["Amharic",6.24],["Khmer",3.52],["Tamil",2.3],["Japanese",2.18],["Thai",2.18],["Greek",2.15],["Hungarian",1.91],…] count>=2: 6 in 1.2-2.0: 28 lt 1.2: 5   (Thai 2.18 → 1.91 after C-104)
- history:
  - 2026-12-08 pass-11 · TRUE · computed on NFC text

## C-104 · Thai passage includes the source's bracketed correction
- claim: The Thai Article 1 text contains "เกียรติศักด[เกียรติศักดิ์]"; with the correction resolved it is 63 o200k tokens (1.91x) instead of 72 (2.18x).
- locations:
  - src/lib/data/udhr.json (Thai)
- type: statistical
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: computed locally
- quote: |
    node n4.mjs → "Thai shipped 72 fixed 63 1.91 true"
- history:
  - 2026-12-08 pass-11 · TRUE · found (F5)

## C-105 · Claude lineup, December 2026 (supersedes the lineup part of C-067)
- claim: Anthropic's latest models are Claude Fable 5.2, Opus 5.5, Sonnet 5.5 and Haiku 5.5; Fable 5.2 and 5.1 read cache at 0.025x; Fable 5.2 has a 512-token cache minimum and uses the tokenizer introduced with Opus 4.7.
- locations:
  - src/lib/CachingSimulator.svelte:38
  - src/lib/data/pricing.ts:90
- type: temporal
- verdict: TRUE (the text still names Fable 5.1 as top tier: FALSE as written)
- confidence: HIGH
- volatility: volatile
- source: https://platform.claude.com/docs/en/about-claude/models/overview ; https://platform.claude.com/docs/en/build-with-claude/prompt-caching ; https://platform.claude.com/docs/en/build-with-claude/token-counting
- quote: |
    "Use Claude Fable 5.2 for demanding reasoning and long-horizon agentic work, or when your evals on Claude Opus 5.5 at higher effort still fall short."
    "Cache hits and refreshes on Claude Fable 5.2, Claude Mythos 5.2, Claude Fable 5.1, and Claude Mythos 5.1 are priced at 0.025x the base input price."
- history:
  - 2026-12-08 pass-11 · TRUE · new source state; prose fix pending (F2)

## C-106 · Gemini 4 Argon is deprecated; Gemini 4 models cache implicitly only
- claim: gemini-4-argon is deprecated and API requests route to gemini-4-carbon from 2026-12-15; all Gemini 4 models support implicit caching only, with a 4,096-token minimum.
- locations:
  - src/lib/data/pricing.ts:97
  - src/lib/CachingSimulator.svelte:38
- type: temporal
- verdict: TRUE (the text still calls Argon "Google's flagship": FALSE as written)
- confidence: HIGH
- volatility: volatile
- source: https://ai.google.dev/gemini-api/docs/models ; https://ai.google.dev/gemini-api/docs/caching
- quote: |
    "`gemini-4-argon` is deprecated. Effective December 15, 2026, it will no longer be available to select in Google AI Studio. API requests to `gemini-4-argon` will automatically route to `gemini-4-carbon`"
    "The Interactions API and all Gemini 4 models support implicit caching only."
- history:
  - 2026-12-08 pass-11 · TRUE · new source state; prose fix pending (F2)

## C-107 · OpenAI lineup, December 2026
- claim: OpenAI's models page names GPT-6.2 Astra as the flagship, with GPT-6.2 Sol, GPT-6.1 Terra and GPT-6 Luna as the other current models.
- locations:
  - src/lib/data/pricing.ts:71-73
- type: temporal
- verdict: TRUE (rows in the text are one release behind)
- confidence: HIGH
- volatility: volatile
- source: https://developers.openai.com/api/docs/models
- quote: |
    "If you're not sure where to start, use GPT-6.2 Astra, our flagship model for complex reasoning and coding. Choose GPT-6.2 Sol to balance intelligence and cost"
- history:
  - 2026-12-08 pass-11 · TRUE · new source state; rows with the pricing reviewer

## C-108 · OpenAI's input-token-count endpoint returns exact counts
- claim: POST /v1/responses/input_tokens accepts text, messages, images, files and tools and returns the exact input token count, including for GPT-6 models.
- locations:
  - src/lib/RequestLedger.svelte:87 (to be added)
  - src/lib/FieldGuide.svelte:8 (to be added)
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: volatile
- source: https://developers.openai.com/api/docs/guides/token-counting
- quote: |
    "Pass text, messages, images, files, tools, or conversations—the API returns the exact count the model will receive."
- history:
  - 2026-12-08 pass-11 · TRUE · omission found (F3)

## C-109 · GPT-3.5 Turbo is shut down; GPT-4o snapshots go on 2027-01-14
- claim: OpenAI shut down gpt-3.5-turbo on 2026-10-23; gpt-4o-2024-08-06 and gpt-4o-2024-11-20 shut down on 2027-01-14.
- locations:
  - src/lib/data/pricing.ts:76
  - src/lib/data/pricing.ts:86
- type: temporal
- verdict: TRUE
- confidence: HIGH
- volatility: volatile
- source: https://developers.openai.com/api/docs/deprecations
- quote: |
    "| **Jan 14, 2027** | GPT-4o (`gpt-4o-2024-08-06`, `gpt-4o-2024-11-20`) | Deprecated | `gpt-6-luna` | Oct 14, 2026 |"
    "| **Oct 23, 2026** | `gpt-3.5-turbo-0125`, `gpt-3.5-turbo`, `gpt-3.5-turbo-completions` | `gpt-5.6-terra`"
- history:
  - 2026-12-08 pass-11 · TRUE · supersedes C-006's "scheduled"

## C-110 · OpenAI cache lifetimes for GPT-5.6 and later
- claim: The default lifetime is a 30-minute minimum written at 1.25x input; the Responses API offers a 12-hour minimum at 2.5x; reads are 0.1x on most models and 0.05x on GPT-6.2 Astra, GPT-6.2 Sol, GPT-6.1 Sol and GPT-6.1 Terra.
- locations:
  - src/lib/CachingSimulator.svelte:38
- type: factual
- verdict: TRUE (text omits the 12-hour option; F4)
- confidence: HIGH
- volatility: volatile
- source: https://developers.openai.com/api/docs/guides/prompt-caching
- quote: |
    "For GPT-5.6 and later, cache writes cost 1.25× the standard, uncached input-token rate for the default 30-minute lifetime. In the Responses API, you can choose a 12-hour minimum lifetime at a write rate of 2.5× ordinary input."
- history:
  - 2026-12-08 pass-11 · TRUE · extends C-087

## C-111 · No published GPT-6 tokenizer as of 2026-12-08
- claim: tiktoken (0.14.0 and main) maps gpt-5 to o200k_base and has no gpt-6 entry; gpt-tokenizer main has none either.
- locations:
  - src/lib/CostCalculator.svelte:45
  - src/lib/CostCalculator.svelte:186
- type: temporal
- verdict: TRUE
- confidence: HIGH
- volatility: volatile
- source: https://raw.githubusercontent.com/openai/tiktoken/main/tiktoken/model.py ; computed locally
- quote: |
    grep -n "gpt-6\|gpt-5" tiktoken_model.py → 12: "gpt-5": "o200k_base", 35: "gpt-5": "o200k_base" (no gpt-6 line)
    tiktoken.list_encoding_names() → ['gpt2', 'r50k_base', 'p50k_base', 'p50k_edit', 'cl100k_base', 'o200k_base', 'o200k_harmony']
- history:
  - 2026-12-08 pass-11 · TRUE · re-verifies the GPT-6 part of C-080

## C-112 · Kerbal Space Program origin is in Magikarp III, not the first post
- claim: The "ten glitch tokens originating from Kerbal Space Program" statement is in "SolidGoldMagikarp III: Glitch token archaeology" (mwatkins and Rumbelow, 2023-02-14).
- locations:
  - src/lib/data/glitchTokens.ts:96-98
- type: attribution
- verdict: TRUE (card currently links the first post; F7)
- confidence: HIGH
- volatility: stable
- source: https://www.lesswrong.com/posts/8viQEp8KBg2QSW4Yc/solidgoldmagikarp-iii-glitch-token-archaeology
- quote: |
    "So that's ten glitch tokens originating from Kerbal Space Program."
- history:
  - 2026-12-08 pass-11 · TRUE · link fix pending

## C-113 · Token facts used in §2, §5 and the regex playground
- claim: "café 🍓 𠜎" is 8 characters, 15 UTF-8 bytes and 9 o200k tokens; 約 is one o200k token and two cl100k byte fragments; " 🙏" is two o200k fragments; a curly apostrophe in "isn’t" is tokenized as punctuation.
- locations:
  - src/lib/WhatIsAToken.svelte:35-36
  - src/lib/TokenizerInternals.svelte:111-116
  - src/lib/RegexPlayground.svelte:54-56
- type: factual
- verdict: TRUE
- confidence: HIGH
- volatility: stable
- source: computed locally (tiktoken 0.14.0)
- quote: |
    tok.py → "2 chars 8 bytes 15 o200k 9" ; "約 cl [b'\xe7\xb4', b'\x84']" ; "' 🙏' cl 3 o2 2 [b' \xf0\x9f\x99', b'\x8f']" ; "b' isn', b'\xe2\x80\x99t'"
- history:
  - 2026-12-08 pass-11 · TRUE · first ledger entry

## C-114 · Timeline, further reading and credits not previously in the ledger
- claim: (a) BPE was first described by Philip Gage in 1994; (b) Karpathy's "Let's build the GPT Tokenizer" was published 2024-02-20; (c) Willison's "Understanding GPT tokenizers" is dated 2023-06-08; (d) the page ships gpt-tokenizer 3.4.0 and llama3-tokenizer-js 1.2.0, both MIT; (e) the compass rose is Lordoftheloch's 2010 drawing in the style of Norden's 1607 maps, CC0; (f) Der Buchdrucker is from Amman's Ständebuch, 1568.
- locations:
  - src/lib/FrontierTimeline.svelte:14-18
  - src/lib/Credits.svelte:21-35
  - src/lib/data/credits.ts:32-53
- type: factual
- verdict: TRUE
- confidence: HIGH (a: MEDIUM, secondary source)
- volatility: stable
- source: https://en.wikipedia.org/wiki/Byte_pair_encoding ; https://www.youtube.com/watch?v=zduSFxRajkE ; https://simonwillison.net/2023/Jun/8/gpt-tokenizers/ ; node_modules ; https://commons.wikimedia.org/wiki/File:Compass_rose_1607.svg ; https://en.wikipedia.org/wiki/Jost_Amman
- quote: |
    "an algorithm, first described in 1994 by Philip Gage" ; "uploadDate":"2024-02-20T09:11:35-08:00" ; <title>Understanding GPT tokenizers ; jq .version → 3.4.0, 1.2.0 ; "A Compass Rose in the style of those found in the 1607 maps of Hampshire by John Norden" ; "1568. From Das Ständebuch, a famous series of woodcuts of the trades by Amman"
- history:
  - 2026-12-08 pass-11 · TRUE · first ledger entry

## C-115 · Two licence quotes in credits.ts are abridged
- claim: The compass-rose quote stops before "including all related and neighboring rights, to the extent allowed by law"; the Amman quote joins two sentences separated on the page by "You must also include a United States public domain tag…".
- locations:
  - src/lib/data/credits.ts:38
  - src/lib/data/credits.ts:49
- type: attribution
- verdict: PARTLY_TRUE (every quoted word is on the page; the quotes are not continuous)
- confidence: HIGH
- volatility: stable
- source: https://commons.wikimedia.org/wiki/File:Compass_rose_1607.svg ; https://commons.wikimedia.org/wiki/File:Buchdrucker-1568.png
- quote: |
    "…by waiving all of their rights to the work worldwide under copyright law, including all related and neighboring rights, to the extent allowed by law."
    "…life plus 100 years or fewer. You must also include a United States public domain tag to indicate why this work is in the public domain in the United States. This file has been identified as being free of known restrictions…"
- history:
  - 2026-12-08 pass-11 · PARTLY_TRUE · F10
```

History lines to append to existing rows (all `2026-12-08 pass-11`):

- **TRUE, recomputed with tiktoken 0.14.0 / shipped tokenizers:** C-001, C-002, C-027, C-028, C-029, C-030, C-031,
  C-032, C-050, C-081, C-093, C-094, C-095 (20-token default only), C-096, C-097, C-100.
- **TRUE, source re-fetched, quote still present:** C-034 to C-048 (arXiv), C-059, C-060, C-062, C-063, C-064,
  C-065, C-068, C-071, C-073, C-074, C-075, C-080 (GPT-5 part), C-085, C-086, C-087, C-088, C-090, C-099.
- **Changed:** C-006 (shutdown happened, see C-109), C-061 (restate for "ださい": HN quote "in 4: The string
  \"ださい\" repeats as follows"), C-067 (see C-105), C-082 (PARTLY_TRUE, see C-102 to C-104), C-089 (Argon
  deprecated, see C-106).
- **Archive:** C-012, C-016, C-017, C-018, C-019, C-020, C-021, C-022 (models no longer in `pricing.ts`).
- **Still open:** C-077 (F11).

## Five-line verdict

1. Token IDs, splits, counts, citations and links are right; nothing fabricated or mis-attributed was found.
2. Must fix: Vietnamese in §7 and the field guide is a Unicode-normalization artifact (3.39× shipped, 1.52× in NFC).
3. Must fix: prose that names Fable 5.1, Gemini 4 Argon and GPT-3.5 Turbo is stale as of December 2026; coordinate with the pricing refresh.
4. Should fix: mention OpenAI's exact token-count endpoint, the 12-hour cache option and the Thai bracket; tidy eight stale ledger rows.
5. Polish: one source link, two abridged licence quotes, the open Carta Marina credit, four redirected URLs.
