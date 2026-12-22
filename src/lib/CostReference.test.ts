import { describe, it, expect, beforeEach } from 'vitest'
import { render } from '@testing-library/svelte'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import CostReference from './CostReference.svelte'
import { PRICE_SNAPSHOT } from './data/pricing'

const HERE = dirname(fileURLToPath(import.meta.url))

// Pass 11 wave 3 (re-grade: §8 reaches A only with its reference blocks set
// apart): the counting and caching rules live in one cartouche after the
// essay text of §8, as a counting list and a caching table.
import { bill } from './billState.svelte'

// The model and reply length are shared by the figures, so reset them.
beforeEach(() => {
  bill.modelId = null
  bill.replyTokens = 200
})

describe('CostReference (§8 reference panel)', () => {
  it('is one cartouche with a counting list and a captioned caching table', () => {
    const { getByTestId } = render(CostReference)
    const panel = getByTestId('cost-reference')
    expect(panel.classList.contains('cartouche')).toBe(true)
    // Counting: one item per provider, no table.
    const items = [...getByTestId('count-reference').querySelectorAll('li')].map((li) => li.querySelector('strong')?.textContent)
    expect(items).toEqual(['OpenAI:', 'Anthropic:', 'Google:', 'DeepSeek:'])
    // Pass 12: one sentence per provider (a version number's dot is not an end).
    for (const li of getByTestId('count-reference').querySelectorAll('li')) {
      expect(li.textContent!.trim().split(/(?<!\d)\.(?!\d)\s*/).filter(Boolean), li.textContent!).toHaveLength(1)
    }
    expect(getByTestId('cache-reference').querySelector('caption')?.textContent).toBe('Prompt caching rules')
    // Only what changes a decision: models, reading, writing, minimum prefix.
    expect([...getByTestId('cache-reference').querySelectorAll('thead th')].map((th) => th.textContent)).toEqual(['Models', 'Reading', 'Writing', 'Minimum prefix'])
    // One row header per provider (OpenAI has two caching rows; DeepSeek has one).
    expect(getByTestId('cache-reference').querySelectorAll('tbody th[scope="row"]')).toHaveLength(5)
    // Lifetimes sit behind a disclosure, closed by default.
    const details = getByTestId('cost-reference-fold') as HTMLDetailsElement
    expect(details.tagName).toBe('DETAILS')
    expect(details.open).toBe(false)
  })

  it('sits after the essay text of §8, last in the section', () => {
    const app = readFileSync(join(HERE, '../App.svelte'), 'utf8')
    const section = app.slice(app.indexOf('id="cost"'), app.indexOf('</section>', app.indexOf('id="cost"')))
    expect(section.indexOf('<CostReference />')).toBeGreaterThan(section.indexOf('<CachingSimulator />'))
    expect(section.trim().endsWith('<CostReference />')).toBe(true)
  })

  // Moved from CachingSimulator.test.ts with the provider paragraphs.
  it('names the current models and both OpenAI cache lifetimes', () => {
    const panel = render(CostReference)
    const text = (panel.getByTestId('cache-reference').textContent ?? '') + (panel.getByTestId('cache-lifetimes').textContent ?? '')
    expect(text).toContain('512 tokens on Fable 5.2, Opus 5.6, Sonnet 5.6 and Haiku 5.5; 1,024 on Sonnet 4.6')
    expect(text).toContain('4,096 tokens on the Gemini 4 and Gemini 3 models')
    expect(text).toContain('Gemini 4: no extra charge until 2027-01-12, then 1.25× input')
    expect(text).toContain('at least 30 minutes')
    expect(text).toContain('12-hour')
    expect(text).toContain('we assume 1,024 tokens')
    expect(text).not.toMatch(/Argon|Fable 5\.1/)
  })

  // Pass 12: the Google row said "explicit caches" while the Gemini 4 models
  // cache implicitly only. The writing cell now names which models have
  // explicit caches (C-089) and the lifetimes list no longer restates it.
  it('keeps the Google row consistent with which Gemini models cache how', () => {
    const panel = render(CostReference)
    const google = [...panel.getByTestId('cache-reference').querySelectorAll('tbody tr')].find((tr) => tr.querySelector('th')?.textContent === 'Google')!
    const writing = google.querySelectorAll('td')[1].textContent!
    expect(writing).toBe('Gemini 4: no extra charge until 2027-01-12, then 1.25× input (Batch jobs stay free for now, and you can opt out). Explicit caches on 3.8 Flash and 3.5 Flash-Lite add an hourly storage fee, left out of the estimate')
    expect(panel.getByTestId('cache-lifetimes').textContent).toContain('from 2027-01-12, at least 5 minutes')
  })

  // Pass 12: the cached-read field is a caching fact, not a counting one.
  it('reports OpenAI cached reads with the caching rules, not the counting list', () => {
    const panel = render(CostReference)
    expect(panel.getByTestId('count-reference').textContent).not.toContain('cached_tokens')
    const usage = panel.getByTestId('cache-usage').textContent!
    expect(usage).toContain('usage.input_tokens_details.cached_tokens')
    expect(usage).toContain('usage.cache_read_input_tokens (writes in usage.cache_creation_input_tokens)')
    expect(usage).toContain('read count stays at zero')
  })

  // The read percentages are typed into the table; the price data is the
  // authority. A price refresh that changes a cache-read rate fails here.
  it('states cache-read percentages that match the price data', () => {
    const text = render(CostReference).getByTestId('cache-reference').textContent ?? ''
    const pct = (id: string) => {
      const m = PRICE_SNAPSHOT.find((r) => r.id === id)!
      return Math.round((m.cachedInputPerM! / m.inputPerM) * 1000) / 10
    }
    expect([pct('gpt-6.3-astra'), pct('gpt-6.2-sol'), pct('gpt-6.1-terra'), pct('gpt-6-luna')]).toEqual([5, 5, 5, 10])
    expect(text).toContain('5% of input on GPT-6.3 Astra, GPT-6.2 Sol and GPT-6.1 Terra, 10% on GPT-6 Luna')
    expect(pct('gemini-helium')).toBe(5)
    expect([pct('gpt-5.5'), pct('gpt-5.4-mini'), pct('gpt-4o')]).toEqual([10, 10, 50])
    expect(text).toContain('10% of input; 50% on GPT-4o (legacy)')
    expect([pct('claude-haiku-5-5'), pct('claude-sonnet-4-6')]).toEqual([10, 10])
    expect([pct('claude-opus-5-6'), pct('claude-sonnet-5-6'), pct('claude-fable-5-2')]).toEqual([5, 5, 2.5])
    expect(text).toContain('10% of input; 5% on Opus 5.6 and Sonnet 5.6; 2.5% on Fable 5.2')
    const gemini4 = PRICE_SNAPSHOT.filter((r) => r.name.startsWith('Gemini 4')).map((r) => pct(r.id))
    expect(gemini4.length).toBeGreaterThan(0)
    expect(new Set(gemini4)).toEqual(new Set([5]))
    expect([pct('gemini-3.8-flash'), pct('gemini-3.5-flash-lite')]).toEqual([10, 10])
    expect(text).toContain('5% of input on the Gemini 4 models (Helium among them), 10% on 3.8 Flash and 3.5 Flash-Lite')
    expect(pct('deepseek-flash')).toBe(2)
    expect(text).toContain('2% of input, on by default')
  })

  it('keeps every source link of the paragraphs it replaced', () => {
    const hrefs = [...render(CostReference).container.querySelectorAll('a')].map((a) => a.getAttribute('href'))
    expect(hrefs).toEqual([
      'https://developers.openai.com/api/docs/guides/token-counting',
      'https://platform.claude.com/docs/en/build-with-claude/token-counting',
      'https://aistudio.google.com/docs/tokens',
      'https://github.com/googleapis/python-genai/blob/main/google/genai/_local_tokenizer_loader.py',
      'https://api-docs.deepseek.com/quick_start/token_usage',
      'https://developers.openai.com/api/docs/guides/prompt-caching',
      // Pass 12: moved with the cached_tokens sentence it backs.
      'https://developers.openai.com/api/reference/resources/responses',
      'https://platform.claude.com/docs/en/build-with-claude/prompt-caching',
      'https://aistudio.google.com/docs/caching',
      'https://aistudio.google.com/docs/pricing',
      'https://api-docs.deepseek.com/guides/kv_cache',
      'https://api-docs.deepseek.com/quick_start/pricing',
    ])
  })
})
