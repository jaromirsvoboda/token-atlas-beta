// Shape and validation of the change log. Shared with scripts/revisions.ts,
// so: no imports and erasable syntax only.

/** The essay's sections in page order; a test holds this to App.svelte. */
export const SECTIONS = [
  { id: 'strawberry', title: 'The strawberry' },
  { id: 'what-is-a-token', title: 'What is a token?' },
  { id: 'bpe', title: 'Where tokens come from' },
  { id: 'comparison', title: 'The same text, seven mapmakers' },
  { id: 'internals', title: 'Why the counts differ' },
  { id: 'anomalous', title: 'Terra incognita: glitch tokens' },
  { id: 'multilingual', title: 'The multilingual tax' },
  { id: 'cost', title: 'What it costs you' },
  { id: 'frontier', title: 'Is tokenization on its way out?' },
  { id: 'field-guide', title: 'The field guide' },
  { id: 'global', title: 'Whole page' },
] as const

export const KINDS = ['cut', 'fact', 'prose', 'structure', 'visual', 'interaction', 'mobile', 'a11y', 'perf', 'bug', 'new'] as const
export type Kind = (typeof KINDS)[number]

export interface Version {
  id: string
  label: string
  date: string
  /** Full commit sha, or null for the current page. */
  commit: string | null
  summary: string
}

export interface Locator {
  selector?: string
  text?: string
}

export interface Change {
  id: string
  section: string
  kind: Kind
  title: string
  why: string
  before?: string
  after?: string
  from: string
  to: string
  find: { before?: Locator; after?: Locator }
  /** The earlier owner decision this departs from. */
  departs?: string
}

export interface Log {
  versions: Version[]
  changes: Change[]
}

/** Version ids become URL path segments. */
export const VERSION_ID = /^[a-z0-9][a-z0-9._-]*$/i
export const FULL_SHA = /^[0-9a-f]{40}$/

type Obj = Record<string, unknown>
const isObj = (x: unknown): x is Obj => typeof x === 'object' && x !== null && !Array.isArray(x)

/** Every problem found, empty when the log is valid. */
export function validateLog(input: unknown): string[] {
  const errors: string[] = []
  if (!isObj(input) || !Array.isArray(input.versions) || !Array.isArray(input.changes)) {
    return ['the log must be an object with "versions" and "changes" arrays']
  }

  const strings = (o: Obj, where: string, required: string[], optional: string[] = []) => {
    for (const k of required) if (typeof o[k] !== 'string' || !o[k]) errors.push(`${where}: "${k}" must be a non-empty string`)
    for (const k of optional) if (o[k] !== undefined && typeof o[k] !== 'string') errors.push(`${where}: "${k}" must be a string`)
  }
  const known = (o: Obj, where: string, keys: string[]) => {
    for (const k of Object.keys(o)) if (!keys.includes(k)) errors.push(`${where}: unknown field "${k}"`)
  }

  const versions = new Set<string>()
  let current = 0
  input.versions.forEach((v: unknown, i) => {
    if (!isObj(v)) return void errors.push(`version ${i}: not an object`)
    const where = `version ${String(v.id ?? i)}`
    known(v, where, ['id', 'label', 'date', 'commit', 'summary'])
    strings(v, where, ['id', 'label', 'date', 'summary'])
    if (typeof v.id === 'string') {
      if (!VERSION_ID.test(v.id)) errors.push(`${where}: id is not safe as a path segment`)
      if (versions.has(v.id)) errors.push(`${where}: duplicate id`)
      versions.add(v.id)
    }
    if (v.commit === null) current++
    else if (typeof v.commit !== 'string' || !FULL_SHA.test(v.commit)) errors.push(`${where}: commit must be a full sha or null`)
  })
  if (current > 1) errors.push('only one version may be the current page (commit null)')

  const ids = new Set<string>()
  const sections: readonly string[] = SECTIONS.map((s) => s.id)
  input.changes.forEach((c: unknown, i) => {
    if (!isObj(c)) return void errors.push(`change ${i}: not an object`)
    const where = `change ${String(c.id ?? i)}`
    known(c, where, ['id', 'section', 'kind', 'title', 'why', 'before', 'after', 'from', 'to', 'find', 'departs'])
    strings(c, where, ['id', 'section', 'kind', 'title', 'why', 'from', 'to'], ['before', 'after', 'departs'])
    if (typeof c.id === 'string') {
      if (ids.has(c.id)) errors.push(`${where}: duplicate id`)
      ids.add(c.id)
    }
    if (typeof c.section === 'string' && !sections.includes(c.section)) errors.push(`${where}: unknown section "${c.section}"`)
    if (typeof c.kind === 'string' && !(KINDS as readonly string[]).includes(c.kind)) errors.push(`${where}: unknown kind "${c.kind}"`)
    for (const end of ['from', 'to']) {
      const v = c[end]
      if (typeof v === 'string' && !versions.has(v)) errors.push(`${where}: "${end}" names unknown version "${v}"`)
    }
    if (!isObj(c.find)) return void errors.push(`${where}: "find" must be an object`)
    known(c.find, `${where} find`, ['before', 'after'])
    for (const side of ['before', 'after']) {
      const loc = c.find[side]
      if (loc === undefined) continue
      if (!isObj(loc)) {
        errors.push(`${where}: find.${side} must be an object`)
        continue
      }
      known(loc, `${where} find.${side}`, ['selector', 'text'])
      strings(loc, `${where} find.${side}`, [], ['selector', 'text'])
    }
  })
  return errors
}
