import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/svelte'
import Credits from './Credits.svelte'
import { asset } from './asset'

describe('Credits', () => {
  it('ends with one link to the revision log', () => {
    render(Credits)
    const link = screen.getByRole('link', { name: 'Revisions' })
    expect(link.getAttribute('href')).toBe(asset('revisions/'))
    const footer = screen.getByTestId('credits')
    expect(footer.lastElementChild).toBe(link.parentElement)
  })
})
