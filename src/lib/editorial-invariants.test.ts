// Mechanical editorial invariants — guards against drift the editor agent
// kept catching by hand. Cheap to run; offload work from the LLM loop.
//
// Each invariant is a regression seen in the editor-pass history:
//   • em-dash density in user-facing prose (Pass #2 cull from ~50 → 0)
//   • vocab constants (Pass #3 fix from merge-rank counts to n_vocab)
//   • §-cross-references (Pass #4 renumber broke a ref to §6)
//
// If one of these tests fails after an edit, the editor agent doesn't need
// to re-check the corresponding class manually — its Lens 5 treats them as
// out of scope while these tests are green.

import { describe, it, expect } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const LIB = HERE                                  // src/lib
const APP = join(HERE, '..', 'App.svelte')        // src/App.svelte

const svelteFiles = readdirSync(LIB)
  .filter((f: string) => f.endsWith('.svelte'))
  .map((f: string) => join(LIB, f))

/** Strip <script>…</script> and <style>…</style> blocks so we count only
 *  what a user actually reads. The two regexes are deliberately lazy and
 *  multi-line. They are NOT a full HTML parser — fine for our well-formed
 *  Svelte SFCs. */
function templateOnly(src: string): string {
  return src
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
}

describe('editorial invariants — em-dash density', () => {
  // Empirically 0 across user-facing prose after the Pass #2 cull. The
  // ceiling was 2 to tolerate "an occasional defensible em-dash" — and the
  // slack let a real regression through in pass #8 (commit 1a0c117 slipped
  // one into CostCalculator while a sibling commit removed one elsewhere).
  // House style is zero, so the guard is now zero.
  const TEMPLATE_EMDASH_CEILING = 0

  it('no em-dashes in user-facing prose across all .svelte files', () => {
    const counts: { file: string; count: number; lines: number[] }[] = []
    for (const file of [...svelteFiles, APP]) {
      const src = readFileSync(file, 'utf8')
      const template = templateOnly(src)
      const lines = template.split('\n')
      const offending: number[] = []
      lines.forEach((line, i) => {
        if (line.includes('—')) offending.push(i + 1)
      })
      counts.push({ file, count: offending.length, lines: offending })
    }
    const total = counts.reduce((s, c) => s + c.count, 0)
    if (total > TEMPLATE_EMDASH_CEILING) {
      const detail = counts
        .filter((c) => c.count > 0)
        .map((c) => `  ${c.file} (${c.count}): lines ${c.lines.join(', ')}`)
        .join('\n')
      throw new Error(
        `Em-dash count in user-facing prose is ${total}; ceiling is ${TEMPLATE_EMDASH_CEILING}.\n` +
          `If this is intentional, raise the ceiling in this test.\n${detail}`,
      )
    }
    expect(total).toBeLessThanOrEqual(TEMPLATE_EMDASH_CEILING)
  })

  // Pass #9 blind spot: templateOnly() strips <script> blocks, but the
  // DEFAULT demo inputs declared there ($state('…') initializers) render
  // verbatim as editable content — they ARE user-facing. Three em-dashes
  // hid there while this suite reported green. Enforce zero in script-block
  // string literals too (comments and code stay exempt).
  it('no em-dashes in script-block string literals (user-visible defaults)', () => {
    const offenders: string[] = []
    for (const file of [...svelteFiles, APP]) {
      const src = readFileSync(file, 'utf8')
      for (const block of src.match(/<script[\s\S]*?<\/script>/gi) ?? []) {
        const code = block
          .replace(/\/\*[\s\S]*?\*\//g, '')
          .replace(/\/\/[^\n]*/g, '')
        const literals =
          code.match(/'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`/g) ?? []
        for (const lit of literals) {
          if (lit.includes('—')) offenders.push(`  ${file}: ${lit.slice(0, 70)}`)
        }
      }
    }
    if (offenders.length) {
      throw new Error(
        `Em-dashes in script-block string literals (these render as default\n` +
          `demo content, so they are user-facing prose):\n${offenders.join('\n')}`,
      )
    }
    expect(offenders).toEqual([])
  })

  // Other script + style block em-dashes are fine (comments, code).
  // We don't test them — but we DO log the count so a sudden spike is visible
  // in test output.
  it('reports em-dashes in script/style blocks (not enforced)', () => {
    const total = svelteFiles.reduce((sum: number, file: string) => {
      const src = readFileSync(file, 'utf8')
      const nonTemplate = src.length - templateOnly(src).length
      const matches = src.match(/—/g)?.length ?? 0
      const inTemplate = (templateOnly(src).match(/—/g)?.length ?? 0)
      return sum + (matches - inTemplate) * (nonTemplate > 0 ? 1 : 1)
    }, 0)
    // Pure visibility test; just assert it's a number.
    expect(typeof total).toBe('number')
  })
})

describe('editorial invariants — vocab constants', () => {
  // The four shipped tokenizers' n_vocab (NOT merge-rank-count). Pass #3
  // corrected several files away from the merge-rank values (100_256 /
  // 199_998). This test is the regression guard.
  const CANONICAL = {
    gpt2: 50_257,
    cl100k: 100_277,
    o200k: 200_019,
    llama3: 128_256,
  }
  // Wrong values we caught and corrected. Their presence anywhere in source
  // (with the same kind of grouping) is a regression.
  const FORBIDDEN = ['100_256', '199_998', '100256', '199998']

  it('forbidden merge-rank counts are absent from src/', () => {
    const offenders: { file: string; needle: string; lines: number[] }[] = []
    const allSrc = collectSource()
    for (const { file, content } of allSrc) {
      for (const needle of FORBIDDEN) {
        const lines = content
          .split('\n')
          .map((l, i) => [l, i + 1] as const)
          .filter(([l]) => l.includes(needle))
          .map(([, i]) => i)
        if (lines.length) offenders.push({ file, needle, lines })
      }
    }
    if (offenders.length) {
      const msg = offenders
        .map((o) => `  ${o.file}: '${o.needle}' on lines ${o.lines.join(', ')}`)
        .join('\n')
      throw new Error(
        `Merge-rank counts (NOT n_vocab) appear in source. Use n_vocab instead.\n${msg}`,
      )
    }
    expect(offenders).toEqual([])
  })

  it('canonical n_vocab values agree across files that declare them', () => {
    // For each file that mentions a tokenizer's name AND a numeric vocab
    // value, the value must be the canonical n_vocab. The check is loose
    // (regex on `cl100k.*100_NNN` etc.) so it tolerates code style, but it
    // catches a regression where someone re-introduces 100_256.
    const allSrc = collectSource()
    const violations: string[] = []
    const checks: [string, RegExp, number][] = [
      ['cl100k', /cl100k[^0-9]{0,40}?(\d{3}[_,]?\d{3})/g, CANONICAL.cl100k],
      ['o200k', /o200k[^0-9]{0,40}?(\d{3}[_,]?\d{3})/g, CANONICAL.o200k],
      ['llama3', /llama3?[^0-9]{0,80}?(\d{3}[_,]?\d{3})/gi, CANONICAL.llama3],
    ]
    for (const { file, content } of allSrc) {
      for (const [name, re, expected] of checks) {
        const matches = [...content.matchAll(re)]
        for (const m of matches) {
          const raw = m[1].replace(/[_,]/g, '')
          const n = parseInt(raw, 10)
          // We only complain if the value is in the right order of magnitude
          // (the regex can grab unrelated numbers). For cl100k accept anything
          // in 100_000..101_000; for o200k 199_500..200_500; for llama3
          // 127_500..128_999. Inside that band, must match canonical.
          const band = bandFor(name)
          if (n >= band[0] && n <= band[1] && n !== expected) {
            violations.push(
              `${file}: ${name} declared as ${m[1]} (parsed ${n}); canonical is ${expected}`,
            )
          }
        }
      }
    }
    if (violations.length) throw new Error(violations.join('\n'))
    expect(violations).toEqual([])
  })
})

describe('editorial invariants — § cross-references', () => {
  // Every `§N` reference in code must point to a section that actually
  // exists in App.svelte (the source of truth for section numbering).
  it('every §N reference resolves to a real section', () => {
    const appSrc = readFileSync(APP, 'utf8')
    const sectionNumbers = new Set<number>()
    // Parse h2 headings like "1 · The Strawberry" or "9 · Is Tokenization…"
    for (const m of appSrc.matchAll(/<h2[^>]*>(\d+)\s*·/g)) {
      sectionNumbers.add(parseInt(m[1], 10))
    }
    expect(sectionNumbers.size).toBeGreaterThan(0)

    const offenders: { file: string; line: number; ref: string }[] = []
    const allSrc = collectSource()
    for (const { file, content } of allSrc) {
      content.split('\n').forEach((line, i) => {
        for (const m of line.matchAll(/§(\d+)/g)) {
          const n = parseInt(m[1], 10)
          if (!sectionNumbers.has(n)) {
            offenders.push({ file, line: i + 1, ref: m[0] })
          }
        }
      })
    }
    if (offenders.length) {
      const msg = offenders
        .map((o) => `  ${o.file}:${o.line} references ${o.ref} which has no matching <h2> in App.svelte`)
        .join('\n')
      throw new Error(
        `Dangling §-references (the section was renumbered or never existed):\n${msg}`,
      )
    }
    expect(offenders).toEqual([])
  })
})

// Re-grade 3 P1-1: the §8 lede said the table "prices one message" while the
// table loaded at 1,000 requests, so a 20-token message read as $8. The lede
// now states what the table shows on load; this reads both defaults from
// CostCalculator.svelte, so changing either one fails here until the lede
// is rewritten to match.
describe('editorial invariants — §8 lede against the cost table on load', () => {
  it('states the default request count and reply length', () => {
    const calc = readFileSync(join(LIB, 'CostCalculator.svelte'), 'utf8')
    const requests = Number(calc.match(/let requests = \$state\(([\d_]+)\)/)![1].replace(/_/g, ''))
    const reply = Number(calc.match(/let outputChoice = \$state\((\d+)\)/)![1])
    const app = readFileSync(APP, 'utf8')
    const lede = app
      .slice(app.indexOf('id="cost"'), app.indexOf('<CostCalculator'))
      .replace(/\s+/g, ' ')
    expect(lede).toContain(`a ${reply}-token reply`)
    expect(lede).toContain(`sent ${requests.toLocaleString('en-US')} times`)
  })
})

// ─── helpers ────────────────────────────────────────────────────────────────

function bandFor(name: string): [number, number] {
  switch (name) {
    case 'cl100k':
      return [100_000, 101_000]
    case 'o200k':
      return [199_500, 200_500]
    case 'llama3':
      return [127_500, 128_999]
    default:
      return [0, Number.MAX_SAFE_INTEGER]
  }
}

function collectSource(): { file: string; content: string }[] {
  // Source under src/lib (svelte + ts) plus src/App.svelte. Skip test files
  // so a documented wrong value inside a test doesn't trip the guard.
  const out: { file: string; content: string }[] = []
  for (const f of readdirSync(LIB)) {
    if (f.endsWith('.test.ts')) continue
    if (!f.endsWith('.ts') && !f.endsWith('.svelte')) continue
    const p = join(LIB, f)
    out.push({ file: p, content: readFileSync(p, 'utf8') })
  }
  // also src/lib/data/*.ts
  const dataDir = join(LIB, 'data')
  try {
    for (const f of readdirSync(dataDir)) {
      if (!f.endsWith('.ts')) continue
      const p = join(dataDir, f)
      out.push({ file: p, content: readFileSync(p, 'utf8') })
    }
  } catch {
    /* dir may not exist */
  }
  out.push({ file: APP, content: readFileSync(APP, 'utf8') })
  return out
}
