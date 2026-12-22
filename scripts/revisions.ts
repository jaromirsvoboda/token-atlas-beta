// Seal and unseal the revision log that revisions/index.html opens.
//
//   npm run revisions:seal     revisions/log.json -> src/revisions/log.sealed.json
//   npm run revisions:unseal   the reverse (add -- --force to overwrite)
//
// The password comes from TOKEN_ATLAS_REVISIONS_PASSWORD or, failing that,
// ~/.config/token-atlas/revisions-password. It is never printed.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { seal, unseal, type Sealed } from '../src/revisions/sealed.ts'
import { validateLog, type Log } from '../src/revisions/schema.ts'

const root = join(import.meta.dirname, '..')
const PLAIN = join(root, 'revisions/log.json')
const SEALED = join(root, 'src/revisions/log.sealed.json')
const VERSIONS = join(root, 'revisions/versions.json')

function password(): string {
  const file = join(homedir(), '.config/token-atlas/revisions-password')
  const value =
    process.env.TOKEN_ATLAS_REVISIONS_PASSWORD ?? (existsSync(file) ? readFileSync(file, 'utf8').replace(/\r?\n$/, '') : '')
  if (!value) throw new Error(`no password: set TOKEN_ATLAS_REVISIONS_PASSWORD or write ${file}`)
  return value
}

/** Every older version in the log must be one that the site build builds. */
export function unbuiltVersions(log: Log, built: { id: string; commit: string }[]): string[] {
  return log.versions
    .filter((v) => v.commit !== null && !built.some((b) => b.id === v.id && b.commit === v.commit))
    .map((v) => `version ${v.id}: not in revisions/versions.json with this commit`)
}

async function main([command, flag]: string[]) {
  if (command === 'seal') {
    const text = readFileSync(PLAIN, 'utf8')
    const log = JSON.parse(text)
    let errors = validateLog(log)
    if (!errors.length) errors = unbuiltVersions(log, JSON.parse(readFileSync(VERSIONS, 'utf8')))
    if (errors.length) throw new Error(`the log is not valid:\n  ${errors.join('\n  ')}`)
    writeFileSync(SEALED, JSON.stringify(await seal(JSON.stringify(log), password()), null, 2) + '\n')
    console.log(`sealed ${log.changes.length} changes in ${log.versions.length} versions`)
  } else if (command === 'unseal') {
    const opened = JSON.parse(await unseal(JSON.parse(readFileSync(SEALED, 'utf8')) as Sealed, password()))
    const text = JSON.stringify(opened, null, 2) + '\n'
    if (flag !== '--force' && existsSync(PLAIN) && JSON.stringify(JSON.parse(readFileSync(PLAIN, 'utf8'))) !== JSON.stringify(opened)) {
      throw new Error('revisions/log.json differs from the sealed log; pass --force to overwrite it')
    }
    writeFileSync(PLAIN, text)
    console.log('wrote revisions/log.json')
  } else {
    throw new Error('usage: revisions.ts seal | unseal [--force]')
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  main(process.argv.slice(2)).catch((e: Error) => {
    console.error(e.message)
    process.exitCode = 1
  })
}
