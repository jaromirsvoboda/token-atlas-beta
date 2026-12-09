import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/svelte'
import TokenInspector from './TokenInspector.svelte'

const token = { id: 73700, text: ' strawberry', bytes: [32, 115] }

describe('TokenInspector', () => {
  it('keeps the idle hint out of the live region (a11y P3-3)', () => {
    const { container, getByText } = render(TokenInspector, { token: null })
    const hint = getByText(/arrow keys/)
    expect(hint.closest('[aria-live]')).toBeNull()
    expect(container.querySelector('[role="status"]')).toBeNull()
  })

  // Re-grade 3 P3-22: the page has nine strips, and the full instruction
  // printed under every one of them. Only the first strip on the page spells
  // it out; the rest show a short cue.
  it('spells out the hint on the first strip only', () => {
    const first = render(TokenInspector, { token: null })
    const second = render(TokenInspector, { token: null })
    expect(first.container.querySelector('.hint')?.textContent).toMatch(/arrow keys/)
    expect(second.container.querySelector('.hint')?.textContent).toBe('Hover or tap a token.')
    first.unmount()
    second.unmount()
    const again = render(TokenInspector, { token: null })
    expect(again.container.querySelector('.hint')?.textContent).toMatch(/arrow keys/)
  })

  it('announces the readout once, from one live region', async () => {
    const { container, getByTestId, rerender } = render(TokenInspector, { token: null })
    await rerender({ token })
    const tip = getByTestId('token-tooltip')
    expect(tip.closest('[aria-live="polite"]')).not.toBeNull()
    expect(container.querySelectorAll('[aria-live], [role="status"]')).toHaveLength(1)
    expect(tip).toHaveTextContent('73700')
  })

  it('marks the strip while a token is shown, so phones can pin it in view (design P2-3)', async () => {
    const { container, rerender } = render(TokenInspector, { token: null })
    const strip = container.querySelector('.inspector') as HTMLElement
    expect(strip).not.toHaveClass('has-token')
    await rerender({ token })
    expect(strip).toHaveClass('has-token')
  })
})
