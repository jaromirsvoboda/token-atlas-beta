import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/svelte'
import { readFileSync, readdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import SectionRefText from './SectionRefText.svelte'

const LIB = dirname(fileURLToPath(import.meta.url))

describe('§ references', () => {
  it('SectionRefText links every §N to its section', () => {
    const { container } = render(SectionRefText, { text: 'see §2 and §10, then §7’s table' })
    const links = [...container.querySelectorAll('a')]
    expect(links.map((a) => [a.textContent, a.getAttribute('href')])).toEqual([
      ['§2', '#what-is-a-token'],
      ['§10', '#field-guide'],
      ['§7', '#multilingual'],
    ])
    expect(container.textContent).toBe('see §2 and §10, then §7’s table')
  })

  it('no page markup leaves a bare §N unlinked', () => {
    const files = [join(LIB, '..', 'App.svelte'), ...readdirSync(LIB).filter((f) => f.endsWith('.svelte')).map((f) => join(LIB, f))]
    const bare: string[] = []
    for (const f of files) {
      const markup = readFileSync(f, 'utf8')
        .replace(/<script[\s\S]*?<\/script>/g, '')
        .replace(/<style[\s\S]*?<\/style>/g, '')
        .replace(/<!--[\s\S]*?-->/g, '')
        .replace(/\/\*[\s\S]*?\*\//g, '')
      for (const m of markup.matchAll(/§\d+/g)) bare.push(`${f.split('/').pop()}: ${m[0]}`)
    }
    expect(bare).toEqual([])
  })
})
