# Pass 11, wave 3: prose round 2 and leftovers (parent decisions, 2026-12-08)

Waves 1 and 2 are merged on `pass-10`. An independent re-grade (`regrade-1.md`) put every
section at B+ or A- except §8 (B-). The owner's bar is **A in every section**. A fact check of
the rewrite (`facts-delta.md`, including its Addendum A1-A4) found five sentences to fix and six
P3 items. Wave 3 has two lanes.

## Rules (both lanes)

- Your worktree may start from an old commit: run `git merge --ff-only pass-10` first (clean tree).
- `node_modules`: `cp -al node_modules node_modules`.
- Run `npm run check` and the tests of the files you touched (`npx vitest run <files>`); update
  tests that assert text you changed on purpose, never weaken an invariant.
- Do not commit or stage. Report: every change (file:line, why), fact-bearing lines changed, items
  skipped and why, bounded check output.

## Lane P: prose round 2 (one writer for the whole essay, so it reads in one voice)

Read `regrade-1.md` (all of it), `facts-delta.md` (P2s, P3s, Addendum A1-A4),
`voice-second-read.md` §4 (the binding 15-rule style sheet), `REWRITE-BRIEF.md` (decisions that
still bind), the owner's rules `the owner's writing rules (writing.md)` and the
TEXT section of `<scratch>/ai-tells-digest.md`. Then read the
whole essay in page order before changing anything, as one writer taking ownership of it.

Apply:
1. Every P1, P2 and P3 in `regrade-1.md`, using its replacements as drafts (improve them if you
   can; keep every fact, number, link and widget reference).
2. Every fact fix in `facts-delta.md`: P2-1 (byte-level models since 2015, Gillick et al.; also
   the FrontierTimeline intro echo), P2-2 = A1 (MEGABYTE 2023), P2-3 (regex contraction rule vs
   o200k), A2 (FieldGuide cache-read wording), A3 (§6 lede: "many glitch tokens", and
   EmbeddingCloud "found many glitch tokens crowding"), A4 (Hunt-Lenox caption), and the P3s
   (unsourced "often spell the word out": source it from the page's citations or cut it; "3 to 8
   times" vs 8.33; `PRICING_SOURCES` final Google URL; udhr provenance "unaltered").
3. **§8 reference blocks set apart** (the re-grade says §8 reaches A only this way): "How to count
   exactly" and the per-provider cache rules become compact tables inside one visually distinct
   reference panel (use the existing `.cartouche` style) placed after the essay text of §8, with
   a one-line lead-in. Every fact and link in those paragraphs survives in the tables; the §8
   essay prose then reads as argument, not spec sheet. Lane C2's tests that check each caveat
   appears exactly once must still pass (update selectors if the markup changes).
4. Cross-section decisions:
   - **Multipliers:** in running prose write "N times" ("2.3 times as many"); use "×" only in
     tables, widget readouts and compact labels; no "-fold"; "%" only for percentages.
   - **"X, so Y"**: currently 24 times; leave at most 8, each where the causal link is the point.
   - **Byte fallback** explained once (§2), elsewhere a pointer clause at most.
   - **One name for the glitch gallery:** "specimen catalog" (§6 heading label already uses it).
   - **"we"** for what the authors chose or measured, in every section including §8.
   - **Transitions:** give §3→§4 and §7→§8 a hand-off as good as §6→§7.
   - Make the §1 bridge's "§8" and "§10" real links (`<a href="#cost">`, `#field-guide`).
5. Final pass: reread the whole essay top to bottom and fix anything that still reads like a
   committee, a scanner-dodger or a different writer.

Files: all prose in `src/App.svelte` and `src/lib/*.svelte`, user-facing strings in
`src/lib/data/*.ts`, `README.md`. Do not change behaviour or styling beyond what item 3 needs.

## Lane Q: code leftovers

Files and items (do not edit prose sentences; Lane P owns them):
- `src/lib/TokenizedText.svelte`: add an optional `label` prop forwarded to `TokenChips`; pass it
  from `MultilingualTax`, `TokenizerComparison`, `StrawberryHook`, `GlitchTokens`; remove the
  group wrappers lane Z added only as a stand-in (keep named groups that serve another purpose).
- Load states (technical P2-1.3): `SpellItOut` rejection handler; counters in `ByteVsSubword`,
  `StructuredTax`, `RequestLedger` show "…" while loading and "?" on failure, never 0.
- Entry bundle: make `mini-tokenizers.json` (and other large data only needed by optional
  expeditions) lazy so the entry script shrinks; measure entry size before/after.
- `src/App.svelte` structure only: move `<Credits />` out of `<main>` into a `<footer>` (a11y P3-8).
- `index.html`: a dark `theme-color` (`media="(prefers-color-scheme: dark)"`, the dark body colour).
- `src/app.css` has `.sr-only`; delete the local copies in components.
- `src/lib/inView.test.ts:37`: assert with `queryByRole('listbox')`, not a name that can no longer
  occur.
- `vite.config.ts`: keep `allowedHosts` only if needed; reword its comment without naming private
  hosts or networks.
- Run the full suite once at the end (`npx vitest run`) and report the exact result.
