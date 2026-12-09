import { describe, it, expect } from 'vitest'
import { render, waitFor } from '@testing-library/svelte'
import NfcFigure, { splitTones } from './NfcFigure.svelte'
import { UDHR_ARTICLE1 } from './data/udhr'
import { countTokens } from './tokenize'

describe('NfcFigure', () => {
  // Ledger: §7 NFC claim. The whole passage, split the way the Unicode UDHR
  // project stores it, costs 112 o200k tokens against 50 in NFC.
  it('backs the prose’s 112 vs 50 for the whole Vietnamese passage', async () => {
    const vi = UDHR_ARTICLE1.find((l) => l.code === 'vi')!.text
    const stored = splitTones(vi)
    expect(stored.normalize('NFC')).toBe(vi)
    expect([...stored].filter((c) => /\p{M}/u.test(c))).toHaveLength(32)
    expect(await countTokens(stored, 'o200k')).toBe(112)
    expect(await countTokens(vi, 'o200k')).toBe(50)
  })

  it('draws the opening words both ways with their counts', async () => {
    const { getByTestId } = render(NfcFigure)
    await waitFor(() => {
      expect(getByTestId('nfc-stored').textContent).toBe('26 tokens')
      expect(getByTestId('nfc-nfc').textContent).toBe('11 tokens')
    })
  })
})
