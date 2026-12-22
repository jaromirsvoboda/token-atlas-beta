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

  // The cards are type specimens: no pictures, no creature captions.
  it('sets the specimens as type, with no pictures', () => {
    const { container, getByTestId } = render(GlitchTokens)
    expect(container.querySelectorAll('img, figcaption')).toHaveLength(0)
    expect(getByTestId('specimen-43453').textContent).toMatch(/№ 01\s*␣SolidGoldMagikarp\s*GPT-2 · 43453/)
  })

  // The long unspaced string is last so it can take a whole row: the plate
  // then ends flush at three columns (3+3+1) and at two (2+2+2+1).
  it('sets the long string last, across the whole plate', () => {
    expect(GLITCH_TOKENS.at(-1)!.gpt2Id).toBe(30906)
    const src = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'GlitchTokens.svelte'), 'utf8')
    expect(src).toMatch(/\.specimen:last-child\s*{[^}]*grid-column:\s*1 \/ -1/)
  })

  // Typing the shown name into a tokenizer must give the shown ID.
  it('shows each specimen with its leading space, and that string is the shown ID', async () => {
    const { default: r50k } = await import('gpt-tokenizer/encoding/r50k_base')
    for (const g of GLITCH_TOKENS) {
      expect(g.display).toBe(g.string.replace(' ', '␣'))
      expect(r50k.encode(g.display.replace('␣', ' '))).toEqual([g.gpt2Id])
    }
  })

  it('claims about GPT-4 and o200k only what the tokenizers do', async () => {
    const { default: cl100k } = await import('gpt-tokenizer/encoding/cl100k_base')
    const { default: o200k } = await import('gpt-tokenizer/encoding/o200k_base')
    expect(GLITCH_TOKENS.filter((g) => cl100k.encode(g.string).length === 1).map((g) => g.string)).toEqual([' davidjl'])
    expect(GLITCH_TOKENS.filter((g) => o200k.encode(g.string).length === 1)).toEqual([])
    const { getByTestId } = render(GlitchTokens)
    expect(getByTestId('glitch-footnote').textContent!.replace(/\s+/g, ' ')).toContain(
      'only ␣davidjl is still one token in GPT-4’s cl100k (ID 99944), and none is in o200k. Newer models have glitch tokens of their own',
    )
  })

  // A reader who clicks a source must find the claim there: behaviour and
  // origin are linked separately where one page does not carry both.
  it('links behaviour and origin separately where they come from different pages', async () => {
    const { getByTestId } = render(GlitchTokens)
    const hrefs = () => [...getByTestId('specimen-sources').querySelectorAll('a')].map((a) => a.getAttribute('href'))
    const first = 'https://www.lesswrong.com/posts/aPeJE8bSo6rAFoLqg/solidgoldmagikarp-plus-prompt-generation'
    await fireEvent.click(getByTestId('specimen-30212'))
    expect(hrefs()).toEqual([first, expect.stringContaining('solidgoldmagikarp-iii')])
    await fireEvent.click(getByTestId('specimen-30906'))
    expect(hrefs()).toEqual([first, expect.stringContaining('glitch-token-catalog')])
    expect(getByTestId('specimen-sources')).toHaveTextContent('training-file counts, Glitch Token Catalog')
    expect(getByTestId('specimen-detail')).toHaveTextContent('Asked to repeat it, GPT-3 cut it short, the same way under all twelve wordings of the request.')
    await fireEvent.click(getByTestId('specimen-43453'))
    expect(hrefs()).toEqual([first])
  })

  it('says how often the petertodd poems praised Leilan', async () => {
    const { getByTestId } = render(GlitchTokens)
    await fireEvent.click(getByTestId('specimen-37444'))
    expect(getByTestId('specimen-detail')).toHaveTextContent(
      'Asked for a poem about it, text-davinci-003 more often than not praised another glitch token, ␣Leilan, a goddess figure.',
    )
  })
})
