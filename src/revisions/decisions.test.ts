import { describe, expect, it, beforeEach } from 'vitest'
import { decisionsText, loadNotes, saveNotes } from './decisions'
import type { Change } from './schema'

const changes = [
  { id: '1.01', title: 'First' },
  { id: '1.02', title: 'Second' },
  { id: '1.03', title: 'Third' },
] as Change[]

beforeEach(() => localStorage.clear())

describe('decisions', () => {
  it('survive a reload', () => {
    saveNotes({ decisions: { '1.01': { verdict: 'undo' } }, seen: ['1.01'] })
    expect(loadNotes()).toEqual({ decisions: { '1.01': { verdict: 'undo' } }, seen: ['1.01'] })
  })

  it('copy as compact text, only for marked changes', () => {
    const text = decisionsText(changes, { '1.01': { verdict: 'keep' }, '1.03': { note: ' too\nlong ' }, '1.02': {} })
    expect(text).toBe(
      'Token Atlas revision decisions (2 of 3 changes)\n1.01 Keep: First\n1.03 No verdict: Third | note: too long',
    )
    expect(decisionsText(changes, {})).toBeNull()
  })
})
