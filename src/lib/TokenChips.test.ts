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

describe('TokenChips invisible characters', () => {
  it('labels a zero-width joiner chip instead of leaving it empty', () => {
    const zwj: Token[] = [{ id: 102470, text: '‍', bytes: [226, 128, 141] }]
    const { getAllByRole } = render(TokenChips, { tokens: zwj })
    const chip = getAllByRole('option')[0]
    expect(chip.textContent).toBe('ZWJ')
    expect(chip.getAttribute('aria-label')).toBe('Token 102470: zero-width joiner')
  })
})

// Pass 13 F38, F142, F43: characters stored as byte fragments stay readable,
// right-to-left text reads right to left, split Arabic words stay joined.
describe('TokenChips scripts', () => {
  const frag = (id: number, ...bytes: number[]): Token => ({ id, text: '', bytes })
  const whole = (id: number, text: string): Token => ({ id, text, bytes: [...new TextEncoder().encode(text)] })

  it('shows a fragmented character once over one segment per token', () => {
    // ሰ is E1 88 B0 and ላ is E1 88 8B; then an ordinary token.
    const tokens = [frag(1, 0xe1, 0x88), frag(2, 0xb0), frag(3, 0xe1), frag(4, 0x88, 0x8b), whole(5, ' ok')]
    const { getAllByRole, container } = render(TokenChips, { tokens })
    const groups = [...container.querySelectorAll('.group')]
    expect(groups.map((g) => g.querySelector('.group-text')!.textContent)).toEqual(['ሰ', 'ላ'])
    expect(groups.map((g) => g.querySelectorAll('[role="option"]').length)).toEqual([2, 2])
    expect(groups[0].querySelector('.group-count')).toHaveAttribute('data-count', '2 tokens')
    // Every token is still a chip and an option, and the row's count is theirs.
    expect(getAllByRole('option')).toHaveLength(5)
    expect(getAllByRole('option')[1]).toHaveAccessibleName('Token 2: partial UTF-8 byte sequence, part 2 of 2 of ሰ')
    expect(container.querySelector('[role="listbox"]')!.textContent).toBe('ሰላ␣ok')
  })

  it('leaves a fragment that never completes a character as its own chip', () => {
    const { container } = render(TokenChips, { tokens: [frag(1, 0xe1, 0x88), whole(2, 'a'), frag(3, 0xf0)] })
    expect(container.querySelector('.group')).toBeNull()
    expect(container.querySelectorAll('.token--bytes')).toHaveLength(2)
  })

  it('moves the arrow keys across group boundaries and pins a segment', async () => {
    const tokens = [whole(1, 'a'), frag(2, 0xe1, 0x88), frag(3, 0xb0), whole(4, 'b')]
    const { getAllByRole } = render(TokenChips, { tokens })
    const chips = getAllByRole('option') as HTMLElement[]
    chips[0].focus()
    for (const next of [1, 2, 3]) {
      await fireEvent.keyDown(document.activeElement!, { key: 'ArrowRight' })
      expect(document.activeElement).toBe(chips[next])
    }
    await fireEvent.click(chips[2])
    expect(chips[2]).toHaveAttribute('aria-selected', 'true')
  })

  it('sets dir="rtl" when the first letter is right-to-left', async () => {
    const { getByRole, rerender } = render(TokenChips, { tokens: [whole(1, '12 '), whole(2, 'שלום'), whole(3, ' world')] })
    expect(getByRole('listbox')).toHaveAttribute('dir', 'rtl')
    await rerender({ tokens: [whole(4, 'hello '), whole(5, 'שלום')] })
    expect(getByRole('listbox')).toHaveAttribute('dir', 'ltr')
    // Arabic that reaches the row only as byte fragments counts too (س is D8 B3).
    await rerender({ tokens: [frag(6, 0xd8), frag(7, 0xb3)] })
    expect(getByRole('listbox')).toHaveAttribute('dir', 'rtl')
  })

  it('marks joins inside an Arabic word without adding U+200D to the text', () => {
    // مس|تش|فى are one word; دا|ر: alef and dal do not join what follows.
    const { getAllByRole, getByRole } = render(TokenChips, {
      tokens: [whole(1, 'مس'), whole(2, 'تش'), whole(3, 'فى'), whole(4, ' دا'), whole(5, 'ر')],
    })
    const chips = getAllByRole('option')
    const marks = chips.map((c) => [c.classList.contains('join-before'), c.classList.contains('join-after')])
    expect(marks).toEqual([[false, true], [true, true], [true, false], [false, false], [false, false]])
    expect(getByRole('listbox').textContent).not.toContain('\u200d')
    for (const chip of chips) expect(chip.getAttribute('aria-label')).not.toContain('\u200d')
  })

  it('keeps a split Latin word left to right inside a right-to-left row', () => {
    const { getByRole } = render(TokenChips, {
      tokens: [whole(1, 'שלום'), whole(2, ' G'), whole(3, '-'), whole(4, 'PT'), whole(5, ' עולם')],
    })
    const runs = getByRole('listbox').querySelectorAll('[dir="ltr"]')
    expect(runs).toHaveLength(1)
    expect(runs[0].textContent).toBe('␣G-PT')
  })

  // The text each directional span holds, outermost first.
  const spans = (list: string[]) => {
    const { getByRole, unmount } = render(TokenChips, { tokens: list.map((t, i) => whole(i + 1, t)) })
    const out = [...getByRole('listbox').querySelectorAll('[dir]')].map((s) => `${s.getAttribute('dir')}:${s.textContent}`)
    unmount()
    return out
  }

  it('keeps Arabic-Indic and Persian numbers left to right in a right-to-left row', () => {
    expect(spans(['السعر', ' ', '١٢٣', '٤٥٦', ' دولار'])).toEqual(['ltr:١٢٣٤٥٦'])
    expect(spans(['قیمت', ' ۱۲۳', '٫', '۴۵', ' تومان'])).toEqual(['ltr:␣۱۲۳٫۴۵'])
  })

  it('orders two spaced numbers as the row does, unless a Latin word leads them', () => {
    expect(spans(['שלום', ' 12', '3', ' 45'])).toEqual(['ltr:␣123', 'ltr:␣45'])
    expect(spans(['שלום', ' GPT', ' 45'])).toEqual(['ltr:␣GPT␣45'])
  })

  it('reads an Arabic or Hebrew phrase right to left inside a left-to-right row', () => {
    expect(spans(['He said', ' مرح', 'با', ' بكم', ' twice'])).toEqual(['rtl:␣مرحبا␣بكم'])
    // A number inside the phrase keeps its own order.
    expect(spans(['a ', 'שלום', ' 12', '34', ' עולם', ' b'])).toEqual(['rtl:שלום␣1234␣עולם', 'ltr:␣1234'])
  })
})
