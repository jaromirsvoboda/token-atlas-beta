# Editorial loop infrastructure

This directory holds the **persistent claims ledger** and supporting docs for
the iterative editorial process on `token-atlas`. The custom `editor` subagent
(at `.claude/agents/editor.md`) reads and updates `claims-ledger.md` on every
pass.

## Why this exists

Iterative editing produces a recurring failure mode: the fix that introduces a
new error. Across passes #1–#5 (Apr–May 2026), roughly 4 of every 5 multi-file
fix batches introduced at least one new error. Most of those errors were
*paraphrase drift on a claim a prior pass had already verified* — a number
gets updated in one paragraph but the opening still cites the old version, or
a citation gets corrected to a *different* wrong attribution.

A persistent ledger turns drift from "next-pass-may-or-may-not-catch-it" into
"flagged immediately as a regression alarm".

## The loop

```
       edit         diff-reviewer (≤1 min)
   ─────────────▶ ─────────────────────────▶ commit
                          │
                          ▼ (escalate if ≥2 issues)
                   editor agent
                          │
                          ├─ Pre-pass A: diff vs <since-ref>
                          ├─ Pre-pass B: linear first-reader pass
                          ├─ Pre-pass C: read & cross-reference claims-ledger.md
                          ├─ Lenses 1–2: exhaustive verification (verbatim evidence)
                          ├─ Lens 3: Alexander argumentative discipline
                          ├─ Lens 4: concision + AI tells (cluster gate)
                          ├─ Lens 5: consistency (mechanical invariants → tests)
                          ├─ Lens 6: adversarial reader
                          ▼
                   Report + Persistent-ledger delta
                          │
                          ▼
                   author applies fixes
                          │
                          └─ loop back to diff-reviewer
```

Periodic, independent of the loop:
- **`pricing-freshness`**: run before a deploy; re-verifies `pricing.ts`
  against provider pricing/deprecation pages. (A weekly cloud routine ran it
  from 2026-06 until it was disabled on 2026-10-18.)

Mechanical invariants (em-dash count in user-facing prose, vocab constants,
§-cross-refs) are guarded by `src/lib/editorial-invariants.test.ts` and run
on every `npm test`. The editor agent treats these as out-of-scope when the
test suite is green.

## Ledger schema

Each claim lives in its own block. Append-only history; never delete entries
even if the underlying claim is removed from the prose (mark as `archived`
instead so the audit trail survives).

```markdown
## C-NNN · short title (≤80 chars)
- claim: <self-contained sentence stating exactly what is being asserted>
- locations:
  - <file:line>
  - <file:line>
- type: factual | statistical | causal | attribution | temporal | comparative
- verdict: TRUE | MOSTLY_TRUE | PARTLY_TRUE | MOSTLY_FALSE | FALSE | UNVERIFIABLE
- confidence: HIGH | MEDIUM | LOW
- volatility: stable | volatile  # volatile = pricing, deprecation, benchmarks
- source: <URL or "computed locally">
- quote: |
    <verbatim quote from the source, ≤2 sentences>
    <or: command + literal output, for computed evidence>
- history:
  - <YYYY-MM-DD> pass-N · <verdict> · <one-line note>
  - <YYYY-MM-DD> pass-N · <verdict> · <one-line note>
```

Rules:
- **Verbatim quotes only.** Paraphrase is forbidden in the `quote:` field. If
  no single sentence supports the claim, the verdict is at best
  `PARTLY_TRUE` and the closest-match sentence goes in `quote:` with a
  `note:` explaining the gap.
- **One claim per block.** Compound assertions get split into multiple `C-NNN`
  entries.
- **IDs are append-only.** Re-use only when consolidating duplicates (rare).
- **Archived entries stay in the file** under a `## Archived` heading at the
  bottom, with their history preserved.

## Verdict colour-key

| Verdict | Meaning |
|---|---|
| `TRUE` | Source contains a sentence that exactly supports the claim. |
| `MOSTLY_TRUE` | Source supports the claim with a small caveat (units, scope, rounding). |
| `PARTLY_TRUE` | Source supports a weaker version of the claim. |
| `MOSTLY_FALSE` | Source contradicts the claim except for a narrow sub-case. |
| `FALSE` | Source contradicts the claim. |
| `UNVERIFIABLE` | After a documented search/compute attempt, no source found. |

## When to bypass the loop

- **Pure formatting fixes** (whitespace, apostrophe normalization, css). Run
  the test suite and commit; no editor pass needed.
- **Test additions** that test existing behavior. The TDD workflow is the
  invariant here; editor only enters if the test names or descriptions are
  user-facing.
- **Dependency bumps with green CI.** Editor only enters if user-facing
  version strings change.

Everything else: diff-reviewer minimum; editor pass if the diff touches prose,
numbers, or citations.
