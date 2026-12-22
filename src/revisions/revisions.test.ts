// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { ITERATIONS, seal, unseal, WrongPassword } from './sealed'
import { SECTIONS, validateLog, type Log } from './schema'

const log: Log = {
  versions: [
    { id: 'v0', label: 'Old', date: '2026-12-13', commit: 'a'.repeat(40), summary: 's' },
    { id: 'now', label: 'Now', date: '2026-12-22', commit: null, summary: 's' },
  ],
  changes: [
    { id: '1.01', section: 'cost', kind: 'fact', title: 't', why: 'w', from: 'v0', to: 'now', find: { after: { text: 'x' } } },
  ],
}
const broken = (edit: (l: any) => void) => {
  const copy = structuredClone(log)
  edit(copy)
  return validateLog(copy).join('\n')
}

describe('sealed log', () => {
  it('round-trips, without the plaintext in the sealed form', async () => {
    const text = JSON.stringify({ note: 'Žluťoučký kůň, SECRETWORD' })
    const sealed = await seal(text, 'correct horse')
    expect(sealed.iterations).toBe(ITERATIONS)
    expect(ITERATIONS).toBe(600_000)
    expect(JSON.stringify(sealed)).not.toContain('SECRETWORD')
    expect(await unseal(sealed, 'correct horse')).toBe(text)
  })

  it('uses a fresh salt and iv each time', async () => {
    const [a, b] = [await seal('x', 'p'), await seal('x', 'p')]
    expect(a.salt).not.toBe(b.salt)
    expect(a.iv).not.toBe(b.iv)
    expect(a.data).not.toBe(b.data)
  })

  it('rejects a wrong password and a tampered file', async () => {
    const sealed = await seal('hello', 'right')
    await expect(unseal(sealed, 'wrong')).rejects.toBeInstanceOf(WrongPassword)
    const data = (sealed.data[0] === 'A' ? 'B' : 'A') + sealed.data.slice(1)
    await expect(unseal({ ...sealed, data }, 'right')).rejects.toBeInstanceOf(WrongPassword)
  })
})

describe('validateLog', () => {
  it('accepts a valid log', () => expect(validateLog(log)).toEqual([]))

  it.each([
    ['duplicate change id', (l: any) => l.changes.push(l.changes[0]), 'change 1.01: duplicate id'],
    ['duplicate version id', (l: any) => l.versions.push(l.versions[0]), 'version v0: duplicate id'],
    ['unknown version', (l: any) => (l.changes[0].from = 'v9'), 'unknown version "v9"'],
    ['unknown section', (l: any) => (l.changes[0].section = 'prices'), 'unknown section "prices"'],
    ['unknown kind', (l: any) => (l.changes[0].kind = 'tweak'), 'unknown kind "tweak"'],
    ['misspelled field', (l: any) => (l.changes[0].depart = 'x'), 'unknown field "depart"'],
    ['missing why', (l: any) => delete l.changes[0].why, '"why" must be'],
    ['short sha', (l: any) => (l.versions[0].commit = '4d1275f'), 'full sha or null'],
    ['path in version id', (l: any) => (l.versions[0].id = '../x'), 'not safe'],
    ['two current pages', (l: any) => (l.versions[0].commit = null), 'only one version'],
    ['bad locator', (l: any) => (l.changes[0].find.after = { css: 'a' }), 'unknown field "css"'],
    ['no find', (l: any) => delete l.changes[0].find, '"find" must be'],
  ])('reports a %s', (_name, edit, message) => expect(broken(edit)).toContain(message))

  it('rejects a non-log', () => expect(validateLog([])).toHaveLength(1))

  it('knows exactly the sections of the essay', () => {
    const app = readFileSync(new URL('../App.svelte', import.meta.url), 'utf8')
    const ids = [...app.matchAll(/<section id="([^"]+)"/g)].map((m) => m[1])
    expect(SECTIONS.map((s) => s.id)).toEqual([...ids, 'global'])
  })
})
