// The reviewer's verdicts and "seen" marks, kept in this browser.
import type { Change } from './schema'

export type Verdict = 'keep' | 'undo' | 'discuss'
export const VERDICTS: { id: Verdict; label: string }[] = [
  { id: 'keep', label: 'Keep' },
  { id: 'undo', label: 'Undo' },
  { id: 'discuss', label: 'Discuss' },
]

export interface Decision {
  verdict?: Verdict
  note?: string
}

export interface Notes {
  decisions: Record<string, Decision>
  seen: string[]
}

const KEY = 'token-atlas-revisions'

export function loadNotes(): Notes {
  try {
    const stored = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    return { decisions: stored?.decisions ?? {}, seen: stored?.seen ?? [] }
  } catch {
    return { decisions: {}, seen: [] }
  }
}

export function saveNotes(notes: Notes): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(notes))
    return true
  } catch {
    return false
  }
}

/** Compact text to paste back to an assistant; null when nothing is decided. */
export function decisionsText(changes: Change[], decisions: Notes['decisions']): string | null {
  const lines: string[] = []
  for (const c of changes) {
    const d = decisions[c.id]
    const note = d?.note?.trim().replace(/\s+/g, ' ')
    if (!d?.verdict && !note) continue
    const verdict = VERDICTS.find((v) => v.id === d.verdict)?.label ?? 'No verdict'
    lines.push(`${c.id} ${verdict}: ${c.title}${note ? ` | note: ${note}` : ''}`)
  }
  if (!lines.length) return null
  return [`Token Atlas revision decisions (${lines.length} of ${changes.length} changes)`, ...lines].join('\n')
}
