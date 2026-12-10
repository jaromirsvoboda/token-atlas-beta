import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, it, expect, beforeEach } from 'vitest'
import { render, fireEvent, waitFor } from '@testing-library/svelte'
import GlitchTokens from './GlitchTokens.svelte'
import { GLITCH_TOKENS } from './data/glitchTokens'
import { glitchSelection } from './glitchSelection.svelte'

beforeEach(() => { glitchSelection.id = GLITCH_TOKENS[0].gpt2Id })

describe('GlitchTokens (§6)', () => {
  it('renders a specimen for every verified glitch token', () => {
    const { getByTestId } = render(GlitchTokens)
    for (const g of GLITCH_TOKENS) {
      expect(getByTestId(`specimen-${g.gpt2Id}`)).toBeInTheDocument()
    }
  })

  it('shows the selected specimen GPT-2 id and documented failure', async () => {
    const { getByTestId, findByTestId } = render(GlitchTokens)
    await fireEvent.click(getByTestId('specimen-43453'))
    const detail = await findByTestId('specimen-detail')
    expect(detail).toHaveTextContent('43453')
    expect(detail).toHaveTextContent('distribute') // documented output
  })

  it('marks the selected card as pressed for keyboard and assistive technology', async () => {
    const { getByTestId } = render(GlitchTokens)
    await fireEvent.click(getByTestId('specimen-37444'))
    expect(getByTestId('specimen-37444')).toHaveAttribute('aria-pressed', 'true')
    expect(getByTestId('specimen-43453')).toHaveAttribute('aria-pressed', 'false')
  })

  it('proves a classic glitch token shatters in a modern (cl100k) tokenizer', async () => {
    const { getByTestId, findByTestId } = render(GlitchTokens)
    await fireEvent.click(getByTestId('specimen-43453')) // SolidGoldMagikarp
    const split = await findByTestId('modern-split')
    await waitFor(() =>
      expect(split.querySelectorAll('.token').length).toBeGreaterThan(1),
    )
  })

  it('flags davidjl as the lone survivor in cl100k (id 99944)', async () => {
    const { getByTestId, findByTestId } = render(GlitchTokens)
    await fireEvent.click(getByTestId('specimen-23282')) // davidjl
    const detail = await findByTestId('specimen-detail')
    await waitFor(() => expect(detail).toHaveTextContent('99944'))
  })

  it('presents undertraining as a hypothesis and cites Land and Bartolo', () => {
    const { getByTestId } = render(GlitchTokens)
    const mech = getByTestId('glitch-mechanism').textContent ?? ''
    expect(mech).toMatch(/embedding/i)
    expect(mech).toMatch(/GPT-2/)
    expect(mech).toMatch(/best-supported explanation/)
    expect(mech).toMatch(/Land & Bartolo/)
  })

  // a11y P3-1: an aria-label on a plain div is ignored; the gallery is a group.
  it('exposes the gallery as a named group of specimen buttons', () => {
    const { getByRole } = render(GlitchTokens)
    const group = getByRole('group', { name: 'Specimens' })
    expect(group.querySelectorAll('button')).toHaveLength(GLITCH_TOKENS.length)
  })

  // a11y P3-6: every link that opens a new tab says so to screen readers.
  it('marks every new-tab link for screen readers', async () => {
    const { container, getByTestId } = render(GlitchTokens)
    for (const g of GLITCH_TOKENS) {
      await fireEvent.click(getByTestId(`specimen-${g.gpt2Id}`))
      const links = container.querySelectorAll('a[target="_blank"]')
      expect(links.length).toBeGreaterThan(0)
      for (const a of links) expect(a.textContent).toContain('(opens in a new tab)')
    }
  })

  // Mobile: the cabinet is a horizontally scrollable strip of compact tags,
  // not seven full-width cards stacked down the page. jsdom can't evaluate the
  // media query, so assert the rule is present and targets the right elements.
  it('defines a mobile horizontal-scroll strip for the specimen grid', () => {
    const src = readFileSync(
      join(dirname(fileURLToPath(import.meta.url)), 'GlitchTokens.svelte'),
      'utf8',
    )
    // A max-width media query that switches .grid to a flex row and scrolls it.
    expect(src).toMatch(/@media \(max-width: 639px\)[\s\S]*?\.grid\s*{[^}]*display:\s*flex[\s\S]*?overflow-x:\s*auto/)
    // The sea-creature image and its caption are dropped from the mobile tag.
    expect(src).toMatch(/@media \(max-width: 639px\)[\s\S]*?\.specimen-monster,\s*\.specimen-monster-caption\s*{[^}]*display:\s*none/)
  })
})
