# token-atlas — TODO

The single source of truth for open work. (CLAUDE.md's "Current status" is the
snapshot; this is the action list.) Last updated 2026-12-22.

## Pass 13 (2026-12-22)

**Done** (branch `pass-13`): page frame, ledes and print; §1 to §10 revised, then a regrade
with fixes in packages A to F; all tokenizers in the worker, defaults precomputed (a plain read
downloads 1.7 MB, was 14.8 MB); §8 prices of 2026-12-22 with GPT-6.1 Terra and Gemini Helium,
long-prompt tiers; link preview, citation, credits, licences; revision browser; ledger to C-213.

**Owner decisions (2026-12-22):**
- The cost section keeps its structure and order.
- Claude counts stay estimates.
- Working handoffs stay off the public repo.
- Licences are shipped in full.
- Beta site first; live only after the owner's review.

**Open:**
- [ ] Owner's Keep / Undo / Discuss decisions in the revision browser.
- [ ] Deploy to `main` after that review.
- [ ] Re-verify prices before deploying (`PRICING_VERIFIED`).
- [ ] §8 ledger statements marked "being re-checked 2026-12-22" (C-198, C-209, C-211, the
      Helium write charge in C-201).
- [ ] Safari and Firefox on a phone.
- [ ] A real screen reader.
- [ ] Context Arena figure: add newer models when it covers them.

---

## Everyday-user additions (2026-12-11, owner: "please do 1., 2. … 3., 4. … and 5.")

From `research/editorial/everyday-user-proposals-2026-12-11.md`; ledger C-177…C-182.

- [x] §8 chat meter (`ChatMeter.svelte`, `chatCost.ts`; built by qwen, cache-minimum fix by Claude).
- [x] §8 image figure, four fixed example images, no picker (owner) (`ImageTokens.svelte`, `imageTokens.ts`;
      rules ported from `research/editorial/image-token-rules-2026-12-11/`).
- [x] §8 same table in six formats + HTML vs text (`FormatCost.svelte`, `formats.ts`; Wikipedia revision pinned).
- [x] §8 long-context accuracy with current-model numbers (`ContextRot.svelte`, `data/longContext.ts`;
      Context Arena snapshot `research/editorial/contextarena-mrcr8-2026-12-11.json`, Gemini 4 Argon card).
- [x] §8 thinking shares the output cap (`RequestLedger.svelte` `ledger-thinking`).
- [x] §5 TokSuite checked (ICML 2026 oral, PMLR v306, undisputed); paragraph now leads with the corroborated
      finding and drops the authors' speculative mechanism.
- [x] §10 Field Guide: nine rules (new "Start a new chat…", "Send the leanest form…" replaces "Compact JSON").
- [ ] Re-check the long-context figure when Context Arena (or another independent board) covers Opus 5.5,
      Fable 5.2, GPT-6.x or Gemini 4; numbers are volatile.
- Deploy waits for the owner (push to main deploys Pages): see Pass 13.

## Beta changes integrated (2026-12-11)

- [x] §5 samples (English, German, Arabic, Korean) and two figures, §6 phone strip: drafted by
      opencode (qwen) on 2026-12-09/10 and shown on the separate beta site
      (`jaromirsvoboda/token-atlas-beta`); fixed after two Claude reviews (chart ticks, false
      caption, missing creature on phones, illegible chart text) and merged.
- [x] opencode's two FALSE flags (C-175 petertodd crypto poems, C-176 'senal') re-checked on
      full page text: both SUPPORTED, essay unchanged.
- [x] Pricing re-verified 2026-12-11 (all 18 rows match).
- [ ] Open: `research/editorial/addition-proposals-2026-12-10.md` (qwen's proposals, unreviewed).
- [x] Beta repo kept: the beta site comes first (owner, 2026-12-22).

## Recent tokenizers (2026-12-09)

Owner: readers should see tokenizers they use day to day. Research and decisions:
`research/recent-tokenizers-2026-12.md`; ledger C-166 to C-174.

- [x] gpt-tokenizer 4.1.2 (3.4.0 split a byte-order mark where tiktoken does not).
- [x] Gemma 4, Qwen 3.5+, DeepSeek V4 shipped (pinned HF files, `scripts/fetchVocabs.py`,
      Web Worker); §4 seven columns in two groups, NumberTokens, §7 buttons (axis from 0.5×),
      o200k labelled GPT-4o/GPT-5.
- [x] §8: DeepSeek V4.1 Flash row (exact); Gemini rows estimated with Gemma 4 instead of o200k.
- [x] Editor round 1 on the new prose (B− to C+; two fact errors fixed); qwen refute-checks.
- [x] Editor round 2 (no fact errors; one overreach narrowed; style fixes applied).
- [x] Editor round 3 (A to B+ on wording; two stale facts in §8 fixed: Gemini "o200k stand-in" label, "All three providers" batch line).
- Dropped: offline Claude counts for §7 (owner, 2026-12-22: Claude counts stay estimates).
- [x] §4 download weight and the main-thread tokenizer setup: defaults precomputed, all
      tokenizers in the worker (pass 13).

## Pass 12 (2026-12-08): fewer technicalities, more figures (deployed)

Owner: keep technical asides only where they make a point, show them as figures,
put controls next to their visuals (`research/editorial/pass-12/worklist.md`).
Deployed as 5b4d3d2 + 5185ce8. Every section was reviewed and editor-graded
(final A to B+, no factual errors); ledger has pass-12 history and C-157..C-162.
Open:
- [x] Ledger C-160/C-161 verified TRUE (Anthropic pricing page re-fetched
      2026-12-09; caption numbers now tested); C-144 freshnessNote re-read, TRUE;
      C-159(c) place-value worths TRUE.
- [x] ByteVsSubword note no longer says "that cost" (it now stands alone when
      the multiplier line is hidden).
- [x] §5, §7, §9 editor round (2026-12-09, three Claude editors, all B+ before):
      fixes applied (§5 mechanism and case rule, WholeVsPieces moved; §7 map
      caption, studies wording, NFC figure; §9 ByT5/MEGABYTE/H-Net/Bolmo card
      accuracy, 2018 card cut, o200k/BLT split, short tab names). Ledger
      C-163/C-164 new.
- [x] Re-graded §5, §7, §9 (all still B+ on the first round's text) and applied
      the re-grade: §5 byte-fragment legend and regex claim corrected; §7 lede
      count, Ethiopic readout, NFC paragraph; §9 HAT 2026 card (C-165), CANINE
      contradiction fixed, card titles unified.
- [x] Third re-grade (2026-12-09): §5 B+, §7 A−, §9 A−. All findings applied, among them
      three fact fixes: o200k splits a curly don’t, so the page shows a straight one;
      Charformer (2021) disproves "byte models date from 2023"; CANINE shortens its input.
- [ ] Optional: a fourth re-grade of §5, §7, §9 to confirm A (each round so far found a fact error).
- [ ] Gage 1994 card (ledger C-114): check the primary text of "A New
      Algorithm for Data Compression" (drdobbs.com unreachable 2026-12-09).

---

## Pass 11 (2026-12-08): pre-publication review and launch

Six independent Fable reviews (AI tells, editor-in-chief, facts/currency, pricing/lineup,
design/QA, technical/deploy): `research/editorial/pass-11/` (brief: `BRIEF.md`).
Owner decisions (2026-12-08):
- **Go live autonomously** once fixes are applied and checks pass (tests, build, QA, leak
  scan): fast-forward `main`, push, make the repo public, enable Pages, verify the live URL.
- **Structural edits allowed** where reviewers converge; report each in the summary.
- **Refresh the pricing lineup** to the models a reader would use on launch day.
- **Prose bar:** every section at A from an independent editor, not just "passes a tell scanner".

**State 2026-12-08 evening:** final round applied on `pass-10`. A code lane fixed every
`code-review.md` and `final-qa.md` item, and a Codex review of it raised 8 more, all fixed and
verified. Five prose rounds were each graded by a fresh independent editor (`regrade-3.md` to
`regrade-7.md`) and fact-checked adversarially (ledger to C-154). Regrade-6 had 22 parts at A
and 6 at A-; round 5 rewrote those six, and `regrade-7.md` grades them. Final QA 2 (Chromium,
1440/768/390/320, light and dark): no P1 or P2, 0 overflow, 0 axe violations. Checks: svelte-check
0 errors, 462/462 tests, Pages build OK.

**Remaining:** launch (fast-forward `main`, push, make the repo public, enable Pages, set
description/homepage/topics, verify the live URL). After launch: a look in Safari and Firefox on
a phone; re-verify pricing before any later deploy (`PRICING_VERIFIED`).

---

## Pass 10 (2026-10-17/18): decisions and plan

Ten reviews and a synthesis: `research/editorial/pass-10/` (start with SYNTHESIS.md).
Owner decisions (2026-10-18):
- **Structure: "hook + swap".** Cost promise on screen one (subtitle, lede, a bridge paragraph
  naming the bill, the window and the multilingual multiplier); swap §6/§7 (glitch tokens
  follow their §5 setup, multilingual leads into cost); FourAlgorithms and the decoder ring
  become optional expeditions; cut the duplicated explanations; §9 trimmed to an epilogue;
  colophon before the credits.
- **§8: full ledger.** Input + output + reasoning; what a request really contains (system
  prompt, chat template, tool schemas, history); how to count for Claude/Gemini; a multimodal
  note; caching with hit rate and current per-model rules.
- **Pricing:** show today's price plus "rises to X on <date>" for Gemini 4 Argon / 3.8 Flash;
  drop the Groq Llama rows (no public price).
- **Glitch tokens stay on the main path**, corrected (mechanism as hypothesis, 768-D vs 2-D),
  with the two specimen pickers synced and the neighbours labelled.
Hosting: public repo with its own Pages deploy at jaromirsvoboda.github.io/token-atlas/.

**State 2026-10-20:** pass 10 implemented on branch `pass-10` (not yet on `main`): all
review findings applied, §8 full ledger, §6 linked selection, §4 presets, byline
"Created by Jaromír Svoboda and Claude". Checks: svelte-check clean, 256 tests, base-path
build, browser QA (1440/1150/390, light/dark: no overflow, no console errors, no failed
requests, 0 axe violations), leak scan + gitleaks over all 95 commits clean. Waiting for
the owner's read-through on the private preview. Launch steps after the owner's go:
fast-forward `main` to `pass-10` and push; make the repo public; enable Pages
(`build_type=workflow`); verify the live URL. No HN post for now (owner).

---

## Done 2026-06-11 (for context)

- Editor pass-8 fixes: em-dashes to zero (ceiling 0 + invariant), §1 lede
  reframed past-tense + SpellItOut explains why modern models pass the
  strawberry test, README citations corrected.
- Pricing: Mythos preview → **Claude Fable 5 GA $10/$50** (primary-source
  verified; Fable 5 = GA of Mythos, Mythos 5 = unrestricted SKU, same price).
  New guard test: PRICING_SOURCES date must match PRICING_VERIFIED.
- **Uniform pricing source decided:** LiteLLM cost map
  (`raw.githubusercontent.com/BerriAI/litellm/main/model_prices_and_context_window.json`)
  as primary + OpenRouter `/api/v1/models` as cross-check. Caveats: treat
  LiteLLM `0`-price entries as "unknown"; Gemini tiers need `*_above_200k`
  fields. (The weekly cloud drift routine that used them was disabled
  2026-10-18 at the owner's request.)
- App.test §1 flake fixed (15s timeouts).
- New: AtlasNav (sticky section rail), shareable URL state (?text= / ?cost=),
  §10 Field Guide, §5 RegexPlayground behind a "side expedition" disclosure.
- **Embedding cloud SHIPPED**: precompute ran (disk was freed), artifacts in
  public/cloud/ (~800 KB), Canvas viz in §7 with per-specimen neighbors.
  NOTE the honest finding (ledger C-058): the "glitch tokens crowd the
  centroid" legend reproduces only partly on GPT-2 small; prose reports our
  own measurements.
- verify_tokens.py finally executed (.venv tiktoken): all IDs verified.

---

## Done 2026-06-11 (later the same day)

- Token chips: hover no longer shifts layout; tooltip redesigned as a
  reserved one-line inspector strip below the chips (no overlay over prose).
- **Live pricing overlay shipped**: §8 fetches the LiteLLM cost map at view
  time (static JSON, keyless, CORS-open) and overlays rates over the baked
  snapshot, which stays as the offline/failure fallback. All 18 model ids
  mapped (3 aliases). src/lib/data/livePricing.ts + tests.
- Editor pass-9 (prose flow): verdict "reads as one continuous piece".
  Fixed: 3 em-dashes hiding in user-visible DEFAULT demo strings (invariant
  blind spot closed with a new enforced check), FieldGuide multilingual
  rule no longer caps at 2-3×, the 40%-JSON figure framed identically in
  §8 and §10.
- Mobile: §3 BPE chip row now wraps (was a 1166px line forcing 800px page
  overflow at 390px), §8 pricing table scrolls within its own box.

## Now

- **Mobile:** still untested by a human on a real phone (tap targets, the canvas cloud on touch).
- ~~Weekly pricing routine~~: the cloud routine "token-atlas weekly pricing
  drift check" was **disabled 2026-10-18** (owner's request); its issue #2 is
  closed. Pricing is now re-verified by hand (or with the `pricing-freshness`
  agent) before a deploy; the live LiteLLM overlay covers the gap in between.

## Launch

- [x] Pages `base` and deploy workflow; link-preview meta tags and image.
- No HN post for now (owner, 2026-10-18); DESIGN §11 has the plan if that changes.

## Smaller / parked

- Claude Fable 5 tokenizer: presumably inherits the Opus 4.7+ tokenizer
  (Anthropic's pricing-page note covers "Opus 4.7 and later"); not separately
  confirmed for Fable — re-check when Anthropic documents it.
- Embedding-cloud niceties (optional): hover-nearest-token lookup, zoom,
  draw the projected centroid marker.
- `.venv/` is local-only (gitignored); precompute env documented in
  precompute/requirements.txt.
