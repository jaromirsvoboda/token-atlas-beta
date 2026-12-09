import { describe, it, expect } from 'vitest'
import { render, waitFor } from '@testing-library/svelte'
import MultilingualTax from './MultilingualTax.svelte'
import { O200K_BAND } from './taxStats'

// The §7 lede (App.svelte) says how many of the translations cost
// O200K_BAND.low to O200K_BAND.high times the English on GPT-4o. A reader
// checks that sentence by counting the buttons under it, which show the ratio
// rounded to one decimal. Count the rendered labels, not the exact ratios:
// German and Spanish are 1.152 and display as 1.2×.
describe('§7 lede count against the language buttons', () => {
  it('equals the number of buttons whose label is in the stated band', async () => {
    const { container } = render(MultilingualTax)
    await waitFor(() => {
      const rated = container.querySelectorAll('button[data-testid^="lang-"][data-ratio]')
      expect(rated.length).toBe(40)
    })
    const labels = [...container.querySelectorAll('button[data-testid^="lang-"] .badge')].map(
      (b) => Number(b.textContent!.replace('×', '')),
    )
    expect(labels).toHaveLength(40)
    const inBand = labels.filter((v) => v >= O200K_BAND.low && v <= O200K_BAND.high)
    expect(inBand).toHaveLength(O200K_BAND.count)
  })
})
