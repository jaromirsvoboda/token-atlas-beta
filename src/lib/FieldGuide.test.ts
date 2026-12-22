import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/svelte'
import FieldGuide from './FieldGuide.svelte'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { MODEL_PRICES } from './data/pricing'

// Renders once per test; a second call reads the same list.
const rules = () => {
  if (!document.querySelector('[data-testid="field-guide-list"]')) render(FieldGuide)
  return [...document.querySelectorAll('[data-testid^="rule-"]')]
}
const text = (el: Element) => (el.textContent ?? '').replace(/\s+/g, ' ')
const ruleAbout = (re: RegExp) => text(rules().find((r) => re.test(r.querySelector('.rule')!.textContent!))!)

describe('FieldGuide (§10)', () => {
  // Pass 13 J1: a one-screen checklist of one action line per rule.
  it('is nine rules, each a bold rule and one short line', () => {
    expect(rules()).toHaveLength(9)
    for (const r of rules()) {
      expect(r.querySelector('.rule')!.textContent!.length).toBeGreaterThan(10)
      const line = r.querySelector('.why .line')!.textContent!.trim()
      expect(line.length).toBeLessThanOrEqual(130)
      expect(line.match(/[.?!](\s|$)/g)).toHaveLength(1)
    }
  })

  it('covers the essay’s main practical levers', () => {
    const all = rules().map(text).join(' ').toLowerCase()
    for (const lever of ['cache', 'compact JSON', 'non-English', 'output', 'token-count endpoint', 'new chat', 'HTML', 'thinking', 'Batch']) {
      expect(all).toContain(lever.toLowerCase())
    }
  })

  // The sections carry the figures; only the output multiple stays.
  it('repeats no figures from the sections, only the output multiple', () => {
    const lines = rules().map((r) => `${r.querySelector('.rule')!.textContent} ${r.querySelector('.line')!.textContent}`)
    // Digits in a model's name are not figures.
    const figures = lines.join(' ').replace(/GPT-\d+o?/g, '').match(/\d[\d,.]*/g)
    expect(figures).toEqual(['4', '8'])
  })

  it('backs the output multiple with every row of the §8 price table', () => {
    const ratios = MODEL_PRICES.map((m) => m.outputPerM / m.inputPerM)
    const low = Math.round(Math.min(...ratios))
    const high = Math.round(Math.max(...ratios))
    expect(ruleAbout(/Trim answers/)).toContain(`output costs about ${low} to ${high} times as much as input`)
    expect(ruleAbout(/Trim answers/)).toContain('Thinking is billed as output')
  })

  it('names the effort control in the output rule', () => {
    expect(ruleAbout(/Trim answers/)).toContain('Trim answers, and turn reasoning effort down, if quality holds.')
  })

  // A cache miss on Claude and GPT-6 is billed at the write price, not full price.
  it('says a changed prefix costs the discount, not that it costs full price', () => {
    expect(ruleAbout(/Cache your prompt/)).toContain('costs you the discount on everything after it')
    expect(ruleAbout(/Cache your prompt/)).not.toMatch(/full price/)
  })

  it('offers batches at half price', () => {
    expect(ruleAbout(/batch/i)).toMatch(/OpenAI, Anthropic and Google charge half/)
  })

  it('keeps the two warnings the page cannot shorten away', () => {
    expect(ruleAbout(/the model by cost per finished task/)).toMatch(/retries or longer answers.*may cost more/)
    // Characters/4 is closer for German or French than for English, so the
    // warning names the scripts that get fewer, not "outside English".
    expect(ruleAbout(/non-English/)).toContain(
      'Four characters a token is an English rule of thumb; Chinese, Japanese, Thai or Amharic get far fewer.',
    )
  })

  it('counts and recounts in one rule that names every provider', () => {
    const counting = rules().filter((r) => /count/i.test(r.querySelector('.rule')!.textContent!))
    expect(counting).toHaveLength(1)
    for (const p of [/OpenAI/, /Anthropic/, /Google/, /new model/]) expect(text(counting[0])).toMatch(p)
    // The free local count is on the path, not only in §8's closed box.
    expect(text(counting[0])).toContain('tiktoken counts GPT-4o and GPT-5 locally')
    expect(text(counting[0])).toContain('A new tokenizer changes counts:')
  })

  it('ends on the last rule, not on a closing aphorism', () => {
    const { getByTestId } = render(FieldGuide)
    const list = getByTestId('field-guide-list')
    const items = list.querySelectorAll('[data-testid^="rule-"]')
    expect(list.lastElementChild?.lastElementChild).toBe(items[items.length - 1])
    expect(list.textContent).not.toMatch(/map is not the territory|Read the map/)
  })

  // Re-grade P3: the references rendered as "§2,§8" with no visible space.
  it('separates a rule’s section references with a comma and a space', () => {
    expect(ruleAbout(/recount/)).toContain('§4, §8')
  })

  it('every rule carries a section cross-reference', () => {
    for (const rule of rules()) expect(rule.querySelector('.ref a')?.textContent).toMatch(/^§\d+$/)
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
