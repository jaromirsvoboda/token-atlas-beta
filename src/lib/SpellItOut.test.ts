import { describe, it, expect } from 'vitest'
import { render, fireEvent, waitFor } from '@testing-library/svelte'
import SpellItOut from './SpellItOut.svelte'
import { MAX_DRAWN } from './TokenizedText.svelte'

describe('SpellItOut (§1 companion)', () => {
  it('renders one chip row per input line (4 versions by default)', async () => {
    const { findAllByTestId } = render(SpellItOut)
    await waitFor(async () => {
      const rows = await findAllByTestId('spell-line')
      expect(rows.length).toBe(4)
    })
  })

  it('the leading-space line tokenizes to a single chip (the famous #73700)', async () => {
    const { findAllByTestId } = render(SpellItOut)
    await waitFor(async () => {
      const rows = await findAllByTestId('spell-line')
      // Default line order: 0 = ` strawberry` (leading-space, the single-token
      // #73700), 1 = `"strawberry"` (quoted), 2 = `,strawberry`. Row 0 is the
      // famous single-token case; opens the demo so the connection to
      // StrawberryHook's #73700 hero is immediate.
      expect(rows[0].querySelectorAll('.token').length).toBe(1)
    })
  })

  it('the quoted and comma-prefix lines split into multiple chips', async () => {
    const { findAllByTestId } = render(SpellItOut)
    await waitFor(async () => {
      const rows = await findAllByTestId('spell-line')
      // Quoted: "|str|aw|berry|" = 5 chips. Comma-prefix: ,str|aw|berry = 3.
      expect(rows[1].querySelectorAll('.token').length).toBeGreaterThan(1)
      expect(rows[2].querySelectorAll('.token').length).toBeGreaterThan(1)
    })
  })

  // Pass 13 (F60): the box below shows the splits, so the paragraph names the
  // contexts to compare and does not narrate the pieces. The ID stays in
  // StrawberryHook's callout.
  it('introduces the four contexts without restating their splits', () => {
    const { container } = render(SpellItOut)
    const txt = (container.querySelector('.spell > p')!.textContent ?? '').replace(/\s+/g, ' ')
    expect(txt).toContain('depends on what comes before it')
    expect(txt).not.toMatch(/\b(str|aw|berry)\b/)
    expect(container.textContent).not.toContain('73700')
  })

  it('frames the cause honestly (representation + counting, with a citation)', () => {
    const { getByTestId } = render(SpellItOut)
    const note = getByTestId('spell-note').textContent ?? ''
    // Pass 13 regrade R39a: cited by author and year, as §6 and §7 cite.
    const links = [...getByTestId('spell-note').querySelectorAll('a')].map((a) => [
      a.getAttribute('href'),
      a.firstChild?.textContent,
    ])
    expect(links).toEqual([
      ['https://arxiv.org/abs/2505.14172', 'Cosma et al. 2025'],
      ['https://arxiv.org/abs/2412.18626', 'Fu et al. 2024'],
    ])
    expect(note).not.toMatch(/arXiv:\d/)
  })

  // Pass 12 review P3: the note ends on the ledgered reasoning-model sentence
  // (C-129), not the unledgered "usually get the count right anyway", and
  // the "last line of the box" it points at really is the spelled-out word.
  it('ends the note on a sourced sentence that points at the spelled-out line', async () => {
    const { getByTestId, findAllByTestId } = render(SpellItOut)
    const note = getByTestId('spell-note').textContent ?? ''
    expect(note).not.toMatch(/usually get the count right/)
    expect(note.replace(/\s+/g, ' ')).toContain('spell the word out, as the last line of the box does, and then count')
    const input = getByTestId('spell-word') as HTMLTextAreaElement
    expect(input.value.split('\n').at(-1)).toBe('s t r a w b e r r y')
    expect((await findAllByTestId('spell-line')).length).toBe(input.value.split('\n').length)
  })

  it('re-tokenizes live as the phrase is edited (row count tracks line count)', async () => {
    const { getByTestId, findAllByTestId } = render(SpellItOut)
    await waitFor(async () => {
      const rows = await findAllByTestId('spell-line')
      expect(rows.length).toBe(4)
    })
    const textarea = getByTestId('spell-word') as HTMLTextAreaElement
    await fireEvent.input(textarea, { target: { value: 'hello\nworld' } })
    await waitFor(async () => {
      const rows = await findAllByTestId('spell-line')
      expect(rows.length).toBe(2)
    })
  })

  // a11y P3-6: links that open a new tab say so to screen readers.
  it('marks its new-tab links for screen readers', () => {
    const { container } = render(SpellItOut)
    const links = container.querySelectorAll('a[target="_blank"]')
    expect(links.length).toBe(2)
    for (const a of links) expect(a.textContent).toContain('(opens in a new tab)')
  })

  // Pass 11 final QA P3-7: a long paste draws a capped number of chips over
  // all its lines and scrolls inside its box, as a single row does.
  it('caps a long paste across its lines', async () => {
    const { getByTestId, container } = render(SpellItOut)
    const line = 'a '.repeat(700)
    await fireEvent.input(getByTestId('spell-word'), { target: { value: [line, line, line, line].join('\n') } })
    await waitFor(() => expect(getByTestId('chips-capped')).toBeInTheDocument())
    expect(container.querySelectorAll('.token').length).toBe(MAX_DRAWN)
    expect(getByTestId('spell-lines').classList.contains('lines--capped')).toBe(true)
  })

  // Pass 11 Codex review P2-1: deleting the line that holds the pin must not
  // leave the inspector describing a token that is no longer on the page.
  it('drops the pin when its line is deleted', async () => {
    const { getByTestId, findAllByTestId, queryByTestId, container } = render(SpellItOut)
    await waitFor(async () => expect(await findAllByTestId('spell-line')).toHaveLength(4))
    const lines = await findAllByTestId('spell-line')
    const chip = lines[3].querySelector<HTMLElement>('[role="option"]')!
    await fireEvent.click(chip)
    expect(queryByTestId('token-tooltip')).not.toBeNull()
    await fireEvent.input(getByTestId('spell-word'), {
      target: { value: ' strawberry\n"strawberry"\n,strawberry' },
    })
    await waitFor(async () => expect(await findAllByTestId('spell-line')).toHaveLength(3))
    expect(queryByTestId('token-tooltip')).toBeNull()
    expect(container.querySelector('[aria-selected="true"]')).toBeNull()
  })
})
