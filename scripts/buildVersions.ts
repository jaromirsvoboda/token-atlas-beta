// After `vite build`: rebuild each older commit listed in
// revisions/versions.json and publish it at dist/versions/<id>/. Its hashed
// assets join dist/assets, so versions share the tokenizer data they have in
// common. Builds are cached by commit and base path.
import { execFileSync } from 'node:child_process'
import {
  copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, symlinkSync, writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, dirname, join, relative } from 'node:path'
import { pathToFileURL } from 'node:url'
import { FULL_SHA, VERSION_ID } from '../src/revisions/schema.ts'

const root = join(import.meta.dirname, '..')

/** Unhashed public files that only describe the current site. */
const WARN_ONLY = /^(og-[^/]*|robots\.txt|sitemap[^/]*|[^/]*manifest[^/]*)$/

const files = (dir: string): string[] =>
  readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile())
    .map((e) => relative(dir, join(e.parentPath, e.name)))

/** The line across the top of an older page. In the normal flow, so it covers
 *  nothing; the room on the right is for that page's fixed Contents button.
 *  Marked so the revision browser's finder passes over it. */
const banner = (date: string) =>
  '<div data-version-banner style="padding:0.5rem 8.5rem 0.5rem 1rem;min-height:2.6rem;font:0.85rem/1.4 Georgia,serif;' +
  'background:#efe0bd;color:#3b2a14;border-bottom:1px solid #8a6d3b">' +
  `Superseded version of ${date}. Some facts have since been corrected. ` +
  '<a href="../../" target="_top" style="color:#7a2e12">Read the current page</a> · ' +
  '<a href="../../third-party-licenses.txt" target="_top" style="color:#7a2e12">Licenses</a></div>'

/** Merge one built version into the site. Nothing is written if any public
 *  file conflicts. */
export function mergeVersion(built: string, dist: string, id: string, date: string): { added: number; warnings: string[] } {
  const copies: string[] = []
  const warnings: string[] = []
  const conflicts: string[] = []
  for (const file of files(built)) {
    if (file === 'index.html') continue
    const target = join(dist, file)
    if (!existsSync(target)) copies.push(file)
    else if (!readFileSync(target).equals(readFileSync(join(built, file)))) {
      if (!file.startsWith('assets/') && WARN_ONLY.test(basename(file))) {
        warnings.push(`version ${id}: ${file} differs; keeping the current one`)
      } else conflicts.push(file)
    }
  }
  if (conflicts.length) {
    throw new Error(
      `version ${id} needs a different ${conflicts.join(', ')} than the current page. ` +
        'Its page would load the current bytes: give the changed public file a new name.',
    )
  }
  for (const file of copies) {
    mkdirSync(dirname(join(dist, file)), { recursive: true })
    copyFileSync(join(built, file), join(dist, file))
  }
  const html = readFileSync(join(built, 'index.html'), 'utf8')
  const hidden = html.replace(/<head[^>]*>/, (head) => `${head}\n    <meta name="robots" content="noindex" />`)
  if (hidden === html) throw new Error(`version ${id}: index.html has no <head>`)
  const marked = hidden.replace(/<body[^>]*>/, (body) => `${body}\n    ${banner(date)}`)
  if (marked === hidden) throw new Error(`version ${id}: index.html has no <body>`)
  mkdirSync(join(dist, 'versions', id), { recursive: true })
  writeFileSync(join(dist, 'versions', id, 'index.html'), marked)
  return { added: copies.length, warnings }
}

function buildCommit(id: string, commit: string): string {
  const base = process.env.VITE_BASE ?? '/'
  const cache = join(root, 'node_modules/.cache/token-atlas-versions', `${commit}-${encodeURIComponent(base)}`)
  if (existsSync(join(cache, 'index.html'))) {
    console.log(`version ${id}: cached`)
    return cache
  }
  const work = mkdtempSync(join(tmpdir(), 'token-atlas-version-'))
  try {
    const source = join(work, 'source')
    mkdirSync(source)
    const tar = join(work, 'source.tar')
    execFileSync('git', ['-C', root, 'archive', '--format=tar', '-o', tar, commit])
    execFileSync('tar', ['-xf', tar, '-C', source])
    const lock = (dir: string) => readFileSync(join(dir, 'package-lock.json'))
    if (lock(source).equals(lock(root))) symlinkSync(join(root, 'node_modules'), join(source, 'node_modules'))
    else execFileSync('npm', ['ci', '--no-audit', '--no-fund'], { cwd: source, stdio: 'inherit' })
    console.log(`version ${id}: building ${commit.slice(0, 7)}`)
    execFileSync(process.execPath, [join(source, 'node_modules/vite/bin/vite.js'), 'build', '--logLevel', 'warn'], {
      cwd: source,
      stdio: 'inherit',
    })
    // Publish to the cache only once complete. The temp dir may be on another
    // filesystem, so copy beside the final name and then rename.
    const staging = `${cache}.tmp-${process.pid}`
    const out = join(source, 'dist')
    for (const file of files(out)) {
      mkdirSync(dirname(join(staging, file)), { recursive: true })
      copyFileSync(join(out, file), join(staging, file))
    }
    rmSync(cache, { recursive: true, force: true })
    renameSync(staging, cache)
    return cache
  } finally {
    rmSync(work, { recursive: true, force: true })
  }
}

function main() {
  const dist = join(root, 'dist')
  if (!existsSync(join(dist, 'index.html'))) throw new Error('run `vite build` first: dist/index.html is missing')
  const versions = JSON.parse(readFileSync(join(root, 'revisions/versions.json'), 'utf8')) as { id: string; commit: string; date: string }[]
  rmSync(join(dist, 'versions'), { recursive: true, force: true })
  for (const { id, commit, date } of versions) {
    if (!VERSION_ID.test(id) || !FULL_SHA.test(commit) || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      throw new Error(`versions.json: bad entry ${id} ${commit} ${date}`)
    }
    const { added, warnings } = mergeVersion(buildCommit(id, commit), dist, id, date)
    warnings.forEach((w) => console.warn(w))
    console.log(`version ${id}: published, ${added} new files`)
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  try {
    main()
  } catch (e) {
    console.error((e as Error).message)
    process.exitCode = 1
  }
}
