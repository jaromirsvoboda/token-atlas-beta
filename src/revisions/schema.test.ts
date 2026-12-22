// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { SECTIONS } from './schema'

describe('revision section titles', () => {
  it('are the headings of the page, in its order', () => {
    const app = readFileSync(join(import.meta.dirname, '../App.svelte'), 'utf8')
    const headings = [...app.matchAll(/<h2>\d+ · (.*?)<\/h2>\{@render sectionLink\('([\w-]+)'/g)]
    expect(headings.map(([, title, id]) => ({ id, title }))).toEqual(SECTIONS.filter((s) => s.id !== 'global'))
  })
})
