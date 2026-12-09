import { describe, it, expect, vi } from 'vitest'
import { render, fireEvent } from '@testing-library/svelte'
import TokenChips from './TokenChips.svelte'
import type { Token } from './tokenize'

const tokens: Token[] = [
  { id: 1, text: 'a', bytes: [97] },
  { id: 2, text: '', bytes: [240] },
  { id: 3, text: 'b', bytes: [98] },
]

const many = (n: number, offset = 100): Token[] =>
  Array.from({ length: n }, (_, i) => ({ id: offset + i, text: `t${i}`, bytes: [116] }))

describe('TokenChips', () => {
  it('has one tab stop and roves with arrows, Home and End', async () => {
    const { getAllByRole } = render(TokenChips, { tokens })
    const chips = getAllByRole('option') as HTMLElement[]
    expect(chips.map((chip) => chip.tabIndex)).toEqual([0, -1, -1])
    chips[0].focus()
    await fireEvent.keyDown(chips[0], { key: 'ArrowRight' })
    expect(document.activeElement).toBe(chips[1])
    expect(chips.map((chip) => chip.tabIndex)).toEqual([-1, 0, -1])
    await fireEvent.keyDown(chips[1], { key: 'End' })
    expect(document.activeElement).toBe(chips[2])
    await fireEvent.keyDown(chips[2], { key: 'Home' })
    expect(document.activeElement).toBe(chips[0])
    await fireEvent.keyDown(chips[0], { key: 'ArrowLeft' })
    expect(document.activeElement).toBe(chips[0])
  })

  it('also moves with ArrowDown and ArrowUp, as a horizontal listbox', async () => {
    const { getByRole, getAllByRole } = render(TokenChips, { tokens })
    expect(getByRole('listbox')).toHaveAttribute('aria-orientation', 'horizontal')
    const chips = getAllByRole('option') as HTMLElement[]
    chips[0].focus()
    await fireEvent.keyDown(chips[0], { key: 'ArrowDown' })
    expect(document.activeElement).toBe(chips[1])
    await fireEvent.keyDown(chips[1], { key: 'ArrowUp' })
    expect(document.activeElement).toBe(chips[0])
  })

  it('keeps exactly one tab stop when the row gets shorter (a11y P1-1)', async () => {
    const { getAllByRole, rerender } = render(TokenChips, { tokens: many(12) })
    const chips = getAllByRole('option') as HTMLElement[]
    chips[0].focus()
    await fireEvent.keyDown(chips[0], { key: 'End' })
    expect(document.activeElement).toBe(chips[11])
    await rerender({ tokens: many(1, 500) })
    const after = getAllByRole('option') as HTMLElement[]
    expect(after).toHaveLength(1)
    expect(after.filter((chip) => chip.tabIndex === 0)).toHaveLength(1)
  })

  it('names the row by its label and token count (a11y P2-2)', async () => {
    const { getByRole, rerender } = render(TokenChips, { tokens, label: 'GPT-4o' })
    expect(getByRole('listbox')).toHaveAccessibleName('GPT-4o: 3 tokens')
    await rerender({ tokens: tokens.slice(0, 1), label: 'GPT-4o' })
    expect(getByRole('listbox')).toHaveAccessibleName('GPT-4o: 1 token')
    await rerender({ tokens, label: undefined })
    expect(getByRole('listbox')).toHaveAccessibleName('3 tokens')
  })

  it('speaks the whitespace a token carries (a11y P2-1)', () => {
    const ws: Token[] = [
      { id: 73700, text: ' strawberry', bytes: [] },
      { id: 198, text: '\n', bytes: [10] },
      { id: 256, text: '  ', bytes: [32, 32] },
      { id: 197, text: '\t', bytes: [9] },
      { id: 9, text: 'x ', bytes: [] },
      { id: 5, text: '    return', bytes: [] },
      { id: 2, text: '', bytes: [240] },
      { id: 7, text: 'plain', bytes: [] },
    ]
    const { getAllByRole } = render(TokenChips, { tokens: ws })
    const names = getAllByRole('option').map((chip) => chip.getAttribute('aria-label'))
    expect(names).toEqual([
      'Token 73700, leading space: strawberry',
      'Token 198: newline',
      'Token 256: 2 spaces',
      'Token 197: tab',
      'Token 9: x, trailing space',
      'Token 5, leading 4 spaces: return',
      'Token 2: partial UTF-8 byte sequence',
      'Token 7: plain',
    ])
  })

  it('toggles a pinned token on tap and marks partial bytes', async () => {
    const onhover = vi.fn()
    const { getAllByRole } = render(TokenChips, { tokens, onhover })
    const chips = getAllByRole('option') as HTMLElement[]
    expect(chips[1]).toHaveClass('token--bytes')
    await fireEvent.click(chips[1])
    expect(onhover).toHaveBeenLastCalledWith(tokens[1])
    expect(chips[1]).toHaveAttribute('aria-selected', 'true')
    await fireEvent.click(chips[1])
    expect(onhover).toHaveBeenLastCalledWith(null)
    await fireEvent.keyDown(chips[2], { key: 'Enter' })
    expect(onhover).toHaveBeenLastCalledWith(tokens[2])
  })

  it('drops the pin when the text changes (a11y P2-3)', async () => {
    const onhover = vi.fn()
    const { getAllByRole, rerender } = render(TokenChips, { tokens, onhover })
    await fireEvent.click(getAllByRole('option')[2])
    expect(onhover).toHaveBeenLastCalledWith(tokens[2])
    const other: Token[] = [
      { id: 40, text: 'x', bytes: [120] },
      { id: 41, text: 'y', bytes: [121] },
      { id: 42, text: 'z', bytes: [122] },
    ]
    await rerender({ tokens: other, onhover })
    expect(onhover).toHaveBeenLastCalledWith(null)
    expect(getAllByRole('option').filter((c) => c.getAttribute('aria-selected') === 'true')).toHaveLength(0)
  })

  it('keeps the pin when the parent passes an equal token list again', async () => {
    const onhover = vi.fn()
    const { getAllByRole, rerender } = render(TokenChips, { tokens, onhover })
    await fireEvent.click(getAllByRole('option')[2])
    await rerender({ tokens: tokens.map((t) => ({ ...t })), onhover })
    expect(onhover).toHaveBeenLastCalledWith(tokens[2])
    expect(getAllByRole('option')[2]).toHaveAttribute('aria-selected', 'true')
  })
})
