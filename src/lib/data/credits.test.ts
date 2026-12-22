import { describe, it, expect } from 'vitest'
import { readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { IMAGE_CREDITS } from './credits'

describe('IMAGE_CREDITS', () => {
  it('lists exactly the images that ship in public/imagery', () => {
    const dir = join(dirname(fileURLToPath(import.meta.url)), '../../../public/imagery')
    const shipped = readdirSync(dir).map((f) => `/imagery/${f}`)
    expect(IMAGE_CREDITS.flatMap((c) => c.srcs).sort()).toEqual(shipped.sort())
  })

  // Re-grade 3 P3-23/24: the meta line joins source and license with " · ",
  // so a closing period printed ". ·"; two titles ended in a period, three not.
  it('ends no title, source or license with a period', () => {
    for (const c of IMAGE_CREDITS) {
      for (const field of [c.work, c.source, c.license]) expect(field, c.work).not.toMatch(/\.$/)
    }
  })

  it('links each entry to the Commons file page that carries its license text', () => {
    // A category page has no license statement (ledger C-077), so a reader
    // following the link could not check the quote.
    for (const c of IMAGE_CREDITS) {
      expect(c.sourceUrl, c.work).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/)
    }
  })

  it('quotes license text whole, or marks the cut', () => {
    // The colophon promises the license text word for word, so an omission
    // shows as an ellipsis instead of two sentences silently joined (C-115).
    const amman = IMAGE_CREDITS.find((c) => c.work.includes('Buchdrucker'))!
    expect(amman.licenseQuote).toMatch(/or fewer\. … This file/)
    const rose = IMAGE_CREDITS.find((c) => c.work.includes('Compass rose'))!
    expect(rose.licenseQuote).toMatch(
      /under copyright law, including all related and neighboring rights, to the extent allowed by law\.$/,
    )
  })
})
