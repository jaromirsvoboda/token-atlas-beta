import { describe, it, expect, vi } from 'vitest'
import { render, fireEvent } from '@testing-library/svelte'
// jsdom has no ResizeObserver; Svelte's bind:offsetWidth uses one.
vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} })
import ContextRot from './ContextRot.svelte'
import { MRCR_SERIES, MRCR_TEST, GRAPHWALKS } from './data/longContext'
import snapshot from '../../research/editorial/contextarena-mrcr8-2026-12-11.json'

describe('ContextRot figure', () => {
  it('renders both panels and every line and slope', () => {
    const { getByTestId } = render(ContextRot)
    expect(getByTestId('context-rot')).toBeTruthy()
    expect(getByTestId('rot-panel-a').getAttribute('role')).toBe('img')
    expect(getByTestId('rot-panel-b').getAttribute('role')).toBe('img')
    for (const id of ['opus5', 'gpt56', 'gpt55', 'gemini37']) expect(getByTestId(`rot-line-${id}`)).toBeTruthy()
    for (const id of ['astra', 'opus55']) expect(getByTestId(`rot-slope-${id}`)).toBeTruthy()
    expect(getByTestId('context-rot-caption').textContent).toContain('Context Arena')
  })

  it('lists every value in the aria-labels', () => {
    const { getByTestId } = render(ContextRot)
    const a = getByTestId('rot-panel-a').getAttribute('aria-label')!
    const b = getByTestId('rot-panel-b').getAttribute('aria-label')!
    expect(a).toContain('512K 42.5')
    for (const s of MRCR_SERIES) for (const p of s.points) expect(a).toContain(String(p.score))
    expect(b).toContain('66.8')
    for (const g of GRAPHWALKS) {
      expect(b).toContain(String(g.short))
      expect(b).toContain(String(g.long))
    }
  })

  it('panel A data matches the Context Arena snapshot', () => {
    for (const s of MRCR_SERIES) {
      const m = snapshot.models.find((x) => x.slug === s.slug)!
      expect(m).toBeTruthy()
      expect(s.effort).toBe(m.reasoning)
      const bins = m.bins as Record<string, { avg_score: number }>
      expect(s.points.length).toBe(Object.keys(bins).length)
      for (const p of s.points) expect(p.score).toBe(Math.round(bins[String(p.tokens)].avg_score * 1000) / 10)
    }
  })

  it('ends lines where the bins were not run', () => {
    const { getByTestId } = render(ContextRot)
    const pts = (id: string) => getByTestId(`rot-line-${id}`).getAttribute('points')!.split(' ').length
    expect(pts('opus5')).toBe(7)
    expect(pts('gemini37')).toBe(8)
  })
})

describe('ContextRot readout', () => {
  it('offers one full-height hit column per length in panel A', () => {
    const { getByTestId } = render(ContextRot)
    const svg = getByTestId('rot-panel-a')
    for (let i = 0; i < 8; i++) {
      const hit = getByTestId(`contextrot-hit-${i}`)
      expect(svg.contains(hit)).toBe(true)
      expect(hit.getAttribute('height')).toBe('230')
      expect(Number(hit.getAttribute('width'))).toBeGreaterThan(0)
    }
  })

  it('shows the exact scores while a length column is hovered', async () => {
    const { getByTestId, queryByTestId } = render(ContextRot)
    expect(queryByTestId('contextrot-tip')).toBeNull()
    // Column 1 is 16K, which has no axis tick, so the tip spells the length out.
    await fireEvent.pointerEnter(getByTestId('contextrot-hit-1'))
    const tip = getByTestId('contextrot-tip')
    expect(tip.textContent).toContain('16K tokens')
    for (const s of MRCR_SERIES) {
      const p = s.points.find((q) => q.tokens === 16384)!
      expect(p).toBeTruthy()
      expect(tip.textContent).toContain(`${s.label}: ${p.score}%`)
    }
    await fireEvent.pointerLeave(getByTestId('context-rot'))
    expect(queryByTestId('contextrot-tip')).toBeNull()
  })

  it('uses the tick label for a length that has one', async () => {
    const { getByTestId } = render(ContextRot)
    await fireEvent.pointerEnter(getByTestId('contextrot-hit-0'))
    expect(getByTestId('contextrot-tip').textContent).toContain('8K tokens')
  })

  it('lists only the series that were run at that length', async () => {
    const { getByTestId } = render(ContextRot)
    // Only Gemini 3.7 Flash was run at 1M.
    await fireEvent.pointerEnter(getByTestId('contextrot-hit-7'))
    const tip = getByTestId('contextrot-tip')
    expect(tip.textContent).toContain('1M tokens')
    expect(tip.textContent).toContain('Gemini 3.7 Flash: 63.5%')
    expect(tip.textContent).not.toContain('Claude Opus 5')
    expect(tip.textContent).toContain(`accuracy on ${MRCR_TEST}`)
  })

  it('keeps the readout after a tap until the column is tapped again', async () => {
    const { getByTestId, queryByTestId } = render(ContextRot)
    const col = getByTestId('contextrot-hit-6')
    await fireEvent.click(col)
    await fireEvent.pointerLeave(getByTestId('context-rot'))
    const tip = getByTestId('contextrot-tip')
    expect(tip.textContent).toContain('512K tokens')
    expect(tip.textContent).toContain('Claude Opus 5: 42.5%')
    await fireEvent.click(col)
    expect(queryByTestId('contextrot-tip')).toBeNull()
  })
})

describe('ContextRot label spacing', () => {
  it('keeps the slope-chart end labels at least 13 px apart on both sides', () => {
    const { getByTestId } = render(ContextRot)
    const texts = [...getByTestId('rot-panel-b').querySelectorAll('text.lab')]
    const ys = (anchorEnd: boolean) =>
      texts
        .filter((t) => (t.getAttribute('text-anchor') === 'end') === anchorEnd)
        .map((t) => Number(t.getAttribute('y')))
        .sort((a, b) => a - b)
    for (const side of [true, false]) {
      const y = ys(side)
      // Left: one value per line; right: a value and a name per line.
      expect(y).toHaveLength(side ? 2 : 4)
      for (let i = 1; i < y.length; i++) expect(y[i] - y[i - 1]).toBeGreaterThanOrEqual(13)
    }
  })
})

describe('ContextRot prose', () => {
  it('leads with the four-model range and keeps the charts closed', () => {
    const { getByTestId } = render(ContextRot)
    const intro = getByTestId('rot-intro').textContent ?? ''
    expect(intro).toContain('98.7% or more at 8,000 tokens')
    expect(intro).toContain('between 42.5% and 77.7%')
    // The task, the score and the age of the models are all stated in view.
    expect(intro).toContain('each answered differently')
    expect(intro).toContain('named by its position')
    expect(intro).toContain('how closely')
    expect(intro).toContain('Context Arena, an independent benchmark site')
    expect(intro).toContain(`${MRCR_SERIES.slice(0, -1).map((s) => s.label).join(', ')} and ${MRCR_SERIES.at(-1)!.label} all score`)
    expect(intro).toContain('These are slightly older models')
    const details = getByTestId('rot-details') as HTMLDetailsElement
    expect(details.tagName).toBe('DETAILS')
    expect(details.open).toBe(false)
    expect(details.contains(getByTestId('context-rot'))).toBe(true)
    expect(details.contains(getByTestId('rot-intro'))).toBe(false)
  })

  it('states the newer models\' drop and the flat counterexample, without the retired model', () => {
    const { getByTestId, container } = render(ContextRot)
    const cur = getByTestId('rot-current').textContent ?? ''
    expect(cur).toContain('scores 98.7% up to 128,000 tokens and 71.8% from 256,000 to a million')
    expect(cur).toContain('goes from 90.6% to 66.8%')
    expect(cur).toContain('96.3%')
    expect(container.textContent).not.toMatch(/hold up better|flagship/i)
    expect(getByTestId('rot-panel-b').textContent).not.toContain('Argon')
  })

  it('gives screen readers a table of every length and score', () => {
    const { getByTestId } = render(ContextRot)
    const rows = getByTestId('rot-table').querySelectorAll('tbody tr')
    expect(rows).toHaveLength(8)
    expect(rows[6].textContent).toContain('42.5')
    expect(rows[7].textContent).toContain('not run')
  })

  it('draws both charts on one percent scale', () => {
    const { getByTestId } = render(ContextRot)
    const tickY = (panel: string, label: string) =>
      [...getByTestId(panel).querySelectorAll('text.tick')].find((t) => t.textContent === label)!.getAttribute('y')
    for (const label of ['0', '50%', '100%']) expect(tickY('rot-panel-a', label)).toBe(tickY('rot-panel-b', label))
  })
})
