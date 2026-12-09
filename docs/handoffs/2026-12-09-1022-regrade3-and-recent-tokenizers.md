# Handoff: token-atlas third re-grade fixes + recent-tokenizer research (2026-12-09 10:22)

> **Status: DONE (2026-12-09, afternoon).** Everything below is complete and deployed:
> - Re-grade-3 fixes: commit 6e7e4d8.
> - gpt-tokenizer 4.1.2: d0a531f.
> - Gemma 4 / Qwen 3.5+ / DeepSeek V4 across §4, §7, §8: 63158c5.
> - Editor round 2: c20369a.
> - Editor round 3: fixes in the commit after c20369a.
>
> Decisions and the Claude-tokenizer findings (no exact open tokenizer; ctok is the best unofficial reconstruction) are in `research/recent-tokenizers-2026-12.md`. Open items: `TODO.md` § "Recent tokenizers (2026-12-09)". Do not resume from the steps below; they are kept as a record.

## Objective and scope
1. Finish the **third editor re-grade round** of §5, §7, §9: the fixes are applied in the working tree but **unchecked, unledgered, uncommitted**. Then run checks, update the ledger, commit, and deploy.
2. **New owner request (2026-12-09, verbatim intent):** "please have some sonnets and qwens investigate whether there might be some recent tokenizers we could add to our analysis/text. it would help if people could read about something they actually use day to day, not something they used years ago". Delegate the research to Sonnet subagents and qwen (`qwen_research` / `qwen-scout`), then report findings and a recommendation. Don't build anything until the findings are in.

Rules that still apply:
- Owner: technical detail only where it makes a point, shown as a figure; controls next to their visual; each fact once; no mythical creatures. The prose bar is grade A from an independent editor (memories `prose-bar-human-editor`, `figures-over-technicalities`).
- Reviews go to Claude subagents, because agy is blocked (memory `agy-blocked-use-claude-reviews`). Codex is nearly out of quota until 2026-12-12.
- Deploy is authorised once checks pass: `git push origin HEAD:main` (branch `pass-10`; main fast-forwards). Update `research/editorial/claims-ledger.md` for every fact-bearing line changed.
- The CLAUDE.md hard constraints hold: client-side only, and no tokenizer whose JS port is inaccurate (the Claude tokenizer was cut for this reason, ~68% accurate). Any new tokenizer must have an exact, open, JS-loadable vocabulary.

## Current state (observed 10:22)
- Repo `~/Projects/token-atlas`, branch `pass-10`, HEAD `9b10105`, which equals `origin/main`. It is deployed, and its Pages run succeeded.
- **11 files are uncommitted**, all of them third-round fixes: `src/App.svelte` and `src/lib/{ByteVsSubword,FrontierTimeline,MultilingualTax,NfcFigure,RegexPlayground,TokenizerInternals,VocabTradeoff,WholeVsPieces}.svelte`, plus the tests `ByteVsSubword.test.ts` and `TokenizerInternals.test.ts`.
- The owner interrupted the last tool call by mistake. The two `ByteVsSubword.test.ts` edits in it **did land** (checked with `git diff`). `npm run check` and `vitest` were **not run** after them.
- Worktrees are cleaned up: only the main checkout remains. The archive of the removed ones is at `~/.cache/token-atlas-worktree-archive-2026-12-09/`. The preview servers are stopped.

## What the third-round edits do (all uncommitted)
- **§5:**
  - `don't` uses a straight apostrophe: in `<code>` in TokenizerInternals, and as the RegexPlayground default (`isn't`, now in a double-quoted JS string). This is a FACT fix: o200k splits the curly `don’t` into ␣don|’t and keeps only the straight one whole. Verified with pretokenize.
  - "nearly 100,000 extra slots …, among them …" (99,742).
  - The side-effect lead-in now starts "One side effect: token counts do not add up."
  - New WholeVsPieces caption.
  - Regex note: "Every chunk becomes at least one token, so …"
  - VocabTradeoff: the ● note is shortened, and `<strong>` is removed from "makes the model bigger".
- **§7:**
  - The lede drops the money/context clause. The plate caption drops "plate XIV …".
  - Intro: "Switch tokenizer with the buttons, and select a row …" (the count is removed).
  - Readout: "as much content in X as in English".
  - Studies sentence: "The same text can need up to 15 times as many tokens in one language as in another (Petrov); speakers of many of the costlier languages pay more for poorer results (Ahia); and across 16 African languages …". Petrov's abstract reads "differences up to 15 times in some cases" (per the editor's report; quote it in the ledger after re-checking it).
  - NFC paragraph: "Normalized to Unicode NFC, which merges each mark into its letter, the text looks no different on screen, …". NfcFigure label "As stored" → "Source", and the caption now says "as the Unicode UDHR project stores them (above)".
- **§9:**
  - The ByteVsSubword note no longer claims a 2023 start: "The patch-based byte models on the timeline above shrink this cost by reading bytes in groups." This is a FACT fix: Charformer (arXiv:2106.12672, 2021) downsampled bytes, and CANINE downsampled characters.
  - The multiplier line now reads "ByT5, a plain byte-level transformer, reads one position per byte, …".
  - Caption: "A byte-level model reads the bottom bar, which is never shorter than the other two." The bytes bar is last in `lanes`.
  - CANINE card: "The price is a much longer input; CANINE shortens it before its main layers." This is a FACT fix, per the abstract: "combines downsampling, which reduces the input sequence length".
  - The 2021 cite shows the arXiv year with "(TACL 2022)", and HAT now "beat … on most benchmarks".
  - The editor's proposed note also named MEGABYTE. I left the name out on purpose, because a test guards keeping MEGABYTE, BLT and H-Net out of the widget.

## Grades so far
- Round 1 (morning): all three sections B+.
- Round 2 (on 970be4c): all three still B+, with real factual errors found (byte-fragment legend, "regex causes none", ByT5 "no vocabulary", CANINE contradiction) and fixed in 9b10105.
- Round 3 (on 9b10105): **§5 B+** (the curly-apostrophe fact plus style; all of it now applied), **§7 A−** (style only; applied), **§9 A−** (two facts plus style; applied).
- A fourth re-grade would confirm A. It's optional, but every round so far has found at least one factual error.

## Remaining work (in order)
1. Verify: `npm run check`, `npx vitest run` (expect 546 or more; log to a file, because vitest hides console.log), and `VITE_BASE=/token-atlas/ npm run build`. Fix any test that still pins old wording. The caption test in `ByteVsSubword.test.ts` now anchors `^…$` on whitespace-collapsed text; if the leading or trailing space breaks it, add `.trim()`.
2. Ledger history lines ("2026-12-09 pass-12 re-grade 3"):
   - C-139: curly vs straight apostrophe; `pretokenize(o200k, " don’t")` = [" don","’t"], `" don't"` = [" don't"].
   - C-126: the playground default is now a straight `isn't`.
   - C-113 or C-050: 99,742 extra slots.
   - C-035: the "up to 15 times" quote; re-fetch arXiv 2305.15425 to quote it word for word.
   - C-036: wording.
   - C-102: NFC wording, "Source" label.
   - C-163: caption trimmed.
   - C-125: add Charformer (2106.12672) as the counter-evidence, plus the new note wording.
   - C-043/C-044: CANINE downsampling sentence, cite format.
   - C-165: "beat … on".
3. Commit only these files plus the ledger and TODO. Push `HEAD:main` and check that `gh run list --limit 1` succeeds.
4. Optional: a fourth re-grade (three Claude `editor` subagents, the same briefs as before, mark each finding FACT or STYLE).
5. **Recent-tokenizer research (owner's new request):** find tokenizers people use day to day in late 2026 that could be added, with an exact open vocabulary loadable client-side. Candidates to check include, among others: newer OpenAI encodings (anything after o200k, e.g. o200k_harmony for gpt-oss), Llama 4, Qwen 3.x, Gemma 3/4, DeepSeek V3/R1, Mistral (Tekken), Kimi, and GLM.
   - For each, check: is the vocabulary public (HF `tokenizer.json`)? What is its licence? Is there an exact JS implementation (e.g. `@huggingface/transformers` / tokenizers.js, `gpt-tokenizer` encodings), and how big is the bundle? Is there a test fixture to prove exactness? Which popular products use it?
   - Recommend where it would fit (§4 comparison, §7 multilingual chart, §8 cost rows; the §8 Claude, Gemini and GPT-6 rows are o200k-proxy estimates today).
   - Lanes: `qwen_research` (one focused question per call) and Sonnet subagents (`claude` / `general-purpose` with model sonnet), in parallel. qwen is free and goes first. Claude judges the results.

First command: `cd ~/Projects/token-atlas && git status --short && git log --oneline -1 && npm run check 2>&1 | tail -1`

## Artifacts
- Ledger: `research/editorial/claims-ledger.md` (C-163, C-164 and C-165 are new today).
- TODO: `TODO.md` § Pass 12 (its open items: the optional third re-grade, now done, so tick it; and the Gage primary-text check).
- Previous handoff: `docs/handoffs/2026-12-09-0831-pass12-followups.md`.
- Screenshot and geometry scripts (ephemeral): `/tmp/claude-1001/s/395982897854/scratchpad/pw/{shot.cjs,geo.cjs}`. Playwright is installed there; pass `executablePath` `~/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome`. `geo.cjs` takes `W=<px>` and checks chip/count overlap and short-name truncation (start `vite preview --port 4811` first; kill it by PID afterwards).
- Traps:
  - `cp` is aliased to `cp -i`.
  - Never use `pkill -f`.
  - Straight apostrophes inside single-quoted JS/TS strings break compilation.
  - Reading big images or logs triggers the context-bomb hook; hand visual checks to qwen or a geometry script.
