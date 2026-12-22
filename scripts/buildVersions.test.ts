// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { mergeVersion } from './buildVersions'

let dir: string
const write = (path: string, text: string) => {
  mkdirSync(dirname(join(dir, path)), { recursive: true })
  writeFileSync(join(dir, path), text)
}
const read = (path: string) => readFileSync(join(dir, path), 'utf8')
const merge = () => mergeVersion(join(dir, 'old'), join(dir, 'dist'), 'v0', '2026-12-13')

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'merge-test-'))
  write('dist/index.html', 'current')
  write('dist/imagery/a.svg', 'same')
  write('old/index.html', '<html><head><title>old</title></head><body><div id="app"></div></body></html>')
  write('old/imagery/a.svg', 'same')
  write('old/assets/x-123.js', 'old chunk')
  write('old/cloud/only-old.json', 'gone since')
})
afterEach(() => rmSync(dir, { recursive: true, force: true }))

describe('mergeVersion', () => {
  it('adds missing files and publishes a noindex page, leaving the current one', () => {
    expect(merge().added).toBe(2)
    expect(read('dist/assets/x-123.js')).toBe('old chunk')
    expect(read('dist/cloud/only-old.json')).toBe('gone since')
    expect(read('dist/index.html')).toBe('current')
    expect(read('dist/versions/v0/index.html')).toContain('<meta name="robots" content="noindex" />')
  })

  it('marks the old page as superseded, above the app, with a way to the current one', () => {
    merge()
    const page = read('dist/versions/v0/index.html')
    expect(page).toContain('Superseded version of 2026-12-13. Some facts have since been corrected.')
    expect(page).toContain('<a href="../../" target="_top"')
    expect(page).not.toMatch(/position:\s*(fixed|absolute|sticky)/)
    expect(page.indexOf('data-version-banner')).toBeLessThan(page.indexOf('id="app"'))
    expect(read('dist/index.html')).toBe('current')
  })

  it('fails, writing nothing, when a public file differs', () => {
    write('old/imagery/a.svg', 'other')
    expect(merge).toThrow(/imagery[/]a\.svg/)
    expect(existsSync(join(dir, 'dist/assets/x-123.js'))).toBe(false)
    expect(existsSync(join(dir, 'dist/versions'))).toBe(false)
  })

  it('only warns about files that describe the current site', () => {
    for (const name of ['og-card.png', 'robots.txt', 'sitemap.xml', 'site.webmanifest']) {
      write(`dist/${name}`, 'new')
      write(`old/${name}`, 'old')
    }
    expect(merge().warnings).toHaveLength(4)
    expect(read('dist/og-card.png')).toBe('new')
  })
})
