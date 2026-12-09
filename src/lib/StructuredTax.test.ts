import { describe, it, expect } from 'vitest'
import { render, fireEvent, waitFor } from '@testing-library/svelte'
import StructuredTax from './StructuredTax.svelte'
import { countTokens } from './tokenize'

const n = (el: HTMLElement) => Number(el.textContent)

describe('StructuredTax', () => {
  // Re-grade 6 P3-8: an emptied box read "−34 tokens (100% fewer)".
  it('claims no saving when the box is emptied', async () => {
    const { getByTestId, findByTestId } = render(StructuredTax)
    await waitFor(async () => expect(n(await findByTestId('struct-tokens'))).toBeGreaterThan(0))
    await fireEvent.click(getByTestId('minify-btn'))
    await waitFor(() => expect(getByTestId('struct-savings')).toBeInTheDocument())
    await fireEvent.input(getByTestId('struct-input'), { target: { value: '' } })
    await waitFor(() => expect(n(getByTestId('struct-tokens'))).toBe(0))
    expect(document.querySelector('[data-testid="struct-savings"]')).toBeNull()
  })

  it('shows a token count for the default pretty JSON', async () => {
    const { findByTestId } = render(StructuredTax)
    const c = await findByTestId('struct-tokens')
    await waitFor(() => expect(n(c)).toBeGreaterThan(0))
  })

  it('minifying reduces the token count', async () => {
    const { getByTestId, findByTestId } = render(StructuredTax)
    const c = await findByTestId('struct-tokens')
    await waitFor(() => expect(n(c)).toBeGreaterThan(0))
    const before = n(getByTestId('struct-tokens'))
    await fireEvent.click(getByTestId('minify-btn'))
    await waitFor(() => expect(n(getByTestId('struct-tokens'))).toBeLessThan(before))
  })

  it('reports the savings once minified', async () => {
    const { getByTestId, findByTestId } = render(StructuredTax)
    await findByTestId('struct-tokens')
    await fireEvent.click(getByTestId('minify-btn'))
    await waitFor(() =>
      expect(getByTestId('struct-savings').textContent).toMatch(/\d/),
    )
  })

  // Pass 12: the badge shows what compacting saves (−14, 41% fewer); the
  // note adds only the tabs fact the Field Guide cites.
  it('adds only the tabs comparison below the widget', () => {
    const { getByTestId } = render(StructuredTax)
    expect(getByTestId('struct-note').textContent?.trim()).toBe('Indented with tabs instead of four spaces, the same payload takes 36 tokens rather than 34.')
  })

  it('leaves invalid JSON unchanged when compacting', async () => {
    const { getByTestId, getByRole } = render(StructuredTax)
    const input = getByTestId('struct-input') as HTMLTextAreaElement
    await fireEvent.input(input, { target: { value: 'let a=1\nlet b=2' } })
    await fireEvent.click(getByRole('button', { name: 'Compact JSON' }))
    expect(input.value).toBe('let a=1\nlet b=2')
    expect(getByTestId('struct-invalid').textContent).toBe('Not valid JSON; nothing to compact.')
  })

  it('shows the measured o200k chips before and after compacting', async () => {
    const { getByTestId } = render(StructuredTax)
    await waitFor(() => expect(getByTestId('struct-chips').querySelectorAll('.token').length).toBe(34))
    await fireEvent.click(getByTestId('minify-btn'))
    await waitFor(() => expect(getByTestId('struct-chips').querySelectorAll('.token').length).toBe(20))
  })

  // Editor-in-chief P2-4: the result is the payoff under the widget, not a
  // spoiler above it.
  // Pass 12: one statement per fact. The saving is the badge's alone.
  it('states the measured saving in the badge, not in the prose', async () => {
    const { getByTestId, container } = render(StructuredTax)
    const note = getByTestId('struct-note').textContent ?? ''
    expect(note).not.toMatch(/41%|\b20\b|\b14\b/)
    const intro = container.querySelector('h3 + p')?.textContent ?? ''
    expect(intro).not.toMatch(/41%|\b34\b/)
    await waitFor(() => expect(getByTestId('struct-tokens').textContent).toBe('34'))
    await fireEvent.click(getByTestId('minify-btn'))
    await waitFor(() => expect(getByTestId('struct-savings').textContent?.replace(/\s+/g, ' ').trim()).toBe('−14 tokens (41% fewer)'))
  })

  // The badge's 34, 20 and 41% and the note's 36 are measured, not typed from memory.
  it('backs the numbers in the note with the real tokenizer', async () => {
    const { getByTestId } = render(StructuredTax)
    const pretty = (getByTestId('struct-input') as HTMLTextAreaElement).value
    const before = await countTokens(pretty, 'o200k')
    const after = await countTokens(JSON.stringify(JSON.parse(pretty)), 'o200k')
    expect([before, after]).toEqual([34, 20])
    expect(Math.round(((before - after) / before) * 100)).toBe(41)
    // FieldGuide cites this: tabs for indentation give 36 tokens against 34.
    expect(await countTokens(pretty.replace(/^( {4})+/gm, (m) => '\t'.repeat(m.length / 4)), 'o200k')).toBe(36)
  })

  // a11y P3-4: the status region is mounted before it has anything to say,
  // so screen readers announce the message when it appears.
  it('keeps an empty status region mounted until there is a message', async () => {
    const { getByRole, getByTestId } = render(StructuredTax)
    const status = getByTestId('struct-invalid')
    expect(status.getAttribute('role')).toBe('status')
    expect(status.textContent).toBe('')
    await fireEvent.input(getByTestId('struct-input'), { target: { value: 'not json' } })
    await fireEvent.click(getByRole('button', { name: 'Compact JSON' }))
    expect(getByTestId('struct-invalid')).toBe(status)
    expect(status.textContent).toBe('Not valid JSON; nothing to compact.')
  })
})
