import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/svelte'
import { tick } from 'svelte'
import { liveOverlay } from './data/livePrices.svelte'
import FieldGuide from './FieldGuide.svelte'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { MODEL_PRICES } from './data/pricing'
import { UDHR_ARTICLE1 } from './data/udhr'
import { countTokens } from './tokenize'
import { O200K_BAND } from './taxStats'

const getByTestIdText = (id: string) =>
  (render(FieldGuide).getByTestId(id).textContent ?? '').replace(/\s+/g, ' ')

describe('FieldGuide (§10)', () => {
  it('renders a substantive checklist', () => {
    const { getByTestId } = render(FieldGuide)
    const list = getByTestId('field-guide-list')
    const rules = list.querySelectorAll('[data-testid^="rule-"]')
    expect(rules.length).toBeGreaterThanOrEqual(5)
  })

  // Pass 11 code review P3-3: rule 3 quotes the spread at the rates the §8
  // table shows, so it follows a live refresh.
  it('states the price spread at live rates once the overlay lands', async () => {
    const { getByTestId } = render(FieldGuide)
    expect(getByTestId('field-guide-list').textContent).toContain('costs 80 times as much as the cheapest')
    liveOverlay.prices = {
      'gpt-6-luna': { inputPerM: 0.2, outputPerM: 1 },
      'claude-haiku-5-5': { inputPerM: 0.2, outputPerM: 1 },
    }
    try {
      await tick()
      expect(getByTestId('field-guide-list').textContent).toContain('costs 40 times as much as the cheapest')
    } finally {
      liveOverlay.prices = null
    }
  })

  it('covers the essay’s main practical levers', () => {
    const { getByTestId } = render(FieldGuide)
    const text = getByTestId('field-guide-list').textContent ?? ''
    for (const lever of ['cache', 'Compact', 'non-English', 'output', 'token-count endpoint']) {
      expect(text).toContain(lever)
    }
  })

  it('ends on the last rule, not on a closing aphorism', () => {
    const { getByTestId } = render(FieldGuide)
    const list = getByTestId('field-guide-list')
    const rules = list.querySelectorAll('[data-testid^="rule-"]')
    expect(list.lastElementChild?.lastElementChild).toBe(rules[rules.length - 1])
    expect(list.textContent).not.toMatch(/map is not the territory|Read the map/)
  })

  it('names Khmer and Amharic, not Vietnamese, as the high-multiplier languages', () => {
    // Vietnamese read 3.4x only because the shipped passage was not NFC
    // (pass-11 facts F1); in NFC it is about 1.5x on o200k.
    const { getByTestId } = render(FieldGuide)
    const text = getByTestId('field-guide-list').textContent ?? ''
    expect(text).toMatch(/Khmer/)
    expect(text).toMatch(/Amharic/)
    expect(text).not.toMatch(/Vietnamese/)
  })

  it('names a counting route for every provider, OpenAI included', () => {
    const { getByTestId } = render(FieldGuide)
    const first = getByTestId('rule-0').textContent ?? ''
    expect(first).toMatch(/OpenAI/)
    expect(first).toMatch(/Anthropic/)
    expect(first).toMatch(/Google/)
  })

  it('quotes the §8 input-price spread from the pricing data', () => {
    const rates = MODEL_PRICES.map((m) => m.inputPerM)
    const spread = Math.round(Math.max(...rates) / Math.min(...rates))
    const { getByTestId } = render(FieldGuide)
    // Prose multipliers are "N times" (pass 11 wave 3); × is for tables and read-outs.
    expect(getByTestId('rule-2').textContent).toContain(`costs ${spread} times as much as the cheapest`)
  })

  // Re-grade P3: the references rendered as "§2,§8" with no visible space.
  it('separates a rule’s section references with a comma and a space', () => {
    const { getByTestId } = render(FieldGuide)
    expect(getByTestId('rule-0').querySelector('.ref')?.textContent).toBe('§7, §8')
  })

  // Re-grade 3 P1-1: rule 1 said the 4-characters rule "breaks badly on
  // non-English text and code", which no section measured. It now quotes the
  // §7 readouts (characters and o200k tokens per passage); recompute them.
  it('backs the characters-per-token point with the §7 passages', async () => {
    const perToken = async (code: string) => {
      const text = UDHR_ARTICLE1.find((l) => l.code === code)!.text
      return [...text].length / (await countTokens(text, 'o200k'))
    }
    const rule = getByTestIdText('rule-0')
    expect(rule).not.toMatch(/breaks badly|code/)
    expect(rule).toContain(`about ${Math.round(await perToken('en'))} characters per GPT-4o token`)
    expect(rule).toContain(`the Hindi passage ${(await perToken('hi')).toFixed(1)}`)
    expect(await perToken('am')).toBe(0.5)
    expect(rule).toContain('the Amharic passage half a character')
  })

  // Re-grade 3 P2-1: rule 6 said "1.2 to 2" where §7 says 1.2 to 1.9.
  it('quotes the §7 band from the same constant as the §7 lede', () => {
    expect(getByTestIdText('rule-5')).toContain(
      `most languages need ${O200K_BAND.low} to ${O200K_BAND.high} times as many o200k tokens as English`,
    )
  })

  it('every rule carries a section cross-reference', () => {
    const { getByTestId } = render(FieldGuide)
    const rules = [...getByTestId('field-guide-list').querySelectorAll('[data-testid^="rule-"]')]
    for (const rule of rules) {
      expect(rule.textContent).toMatch(/§\d+/)
    }
  })

  // a11y P3-5: a bare "§8" is meaningless in a links list. Each link is named
  // "Section N: Title", and number and title match the heading in App.svelte.
  it('names each section link after the heading it points to', () => {
    const app = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'App.svelte'), 'utf8')
    const headings = new Map(
      [...app.matchAll(/<section id="([^"]+)"[\s\S]*?<h2>([^<]+)<\/h2>/g)].map((m) => [m[1], m[2].trim()]),
    )
    const { container } = render(FieldGuide)
    const links = [...container.querySelectorAll<HTMLAnchorElement>('.ref a')]
    expect(links.length).toBeGreaterThan(5)
    for (const a of links) {
      const id = a.getAttribute('href')!.slice(1)
      const heading = headings.get(id)
      expect(heading, `no section #${id} in App.svelte`).toBeDefined()
      const [num, title] = heading!.split(' · ')
      expect(a.textContent).toBe(`§${num}`)
      expect(a.getAttribute('aria-label')).toBe(`Section ${num}: ${title}`)
    }
  })
})
