import { describe, it, expect } from 'vitest'
import { render, fireEvent, waitFor } from '@testing-library/svelte'
import FrontierTimeline from './FrontierTimeline.svelte'

describe('FrontierTimeline', () => {
  it('renders the milestone track (at least 8 nodes)', () => {
    const { getAllByTestId } = render(FrontierTimeline)
    expect(getAllByTestId(/^milestone-\d+$/).length).toBeGreaterThanOrEqual(8)
  })

  it('shows a sourced detail card and switches when a node is clicked', async () => {
    const { getByTestId } = render(FrontierTimeline)
    const detail = getByTestId('milestone-detail')
    const before = detail.textContent
    await fireEvent.click(getByTestId('milestone-7')) // H-Net (2025)
    await waitFor(() => expect(detail.textContent).not.toBe(before))
    expect(detail.textContent).toMatch(/arXiv|2507\.07955/)
  })

  it('cards state what happened, without significance glosses', async () => {
    // Style rule 12 (pass 11): a card ends on the event or the number.
    const GLOSSES = /strongest signs|becomes the template|becomes something|evidence that|solving its/i
    const { getByTestId, getAllByTestId } = render(FrontierTimeline)
    const count = getAllByTestId(/^milestone-\d+$/).length
    for (let i = 0; i < count; i++) {
      await fireEvent.click(getByTestId(`milestone-${i}`))
      expect(getByTestId('milestone-detail').textContent).not.toMatch(GLOSSES)
    }
  })

  // Pass 12, item 7: the Unigram card says what Unigram is in one sentence;
  // the BLT card drops the training-compute comparison.
  // Editor 2026-12-09: Unigram is §3's story, not the frontier's; o200k and
  // BLT are two events, so two cards, and each tab shows a short name.
  it('leaves Unigram to §3, splits o200k from BLT and keeps the BLT card to its point', async () => {
    const { getByTestId, getAllByRole } = render(FrontierTimeline)
    const card = () => getByTestId('milestone-detail').querySelector('p')!.textContent!.trim()
    const tab = (title: RegExp) => getAllByRole('tab').find((t) => title.test(t.textContent!))!
    expect(getAllByRole('tab').some((t) => /Unigram/.test(t.textContent!))).toBe(false)
    expect(getAllByRole('tab').map((t) => t.querySelector('.nm')!.textContent)).toEqual(
      ['BPE', 'Sennrich', 'GPT-2', 'ByT5', 'Megabyte', 'o200k', 'BLT', 'H-Net', 'Bolmo', 'HAT'],
    )
    await fireEvent.click(tab(/o200k: a bigger vocabulary/))
    expect(card()).not.toMatch(/Byte Latent|BLT/)
    await fireEvent.click(tab(/BLT: patches/))
    expect(card()).not.toMatch(/equal training compute/)
    expect(card()).not.toMatch(/FLOPs/)
    expect(card()).toMatch(/50%/)
  })

  it('opens on the origin of BPE', () => {
    const { getByTestId } = render(FrontierTimeline)
    expect(getByTestId('milestone-detail').textContent).toMatch(/1994/)
  })

  it('moves focus and panel selection with the arrow keys', async () => {
    const { getByTestId } = render(FrontierTimeline)
    const first = getByTestId('milestone-0')
    const second = getByTestId('milestone-1')
    first.focus()
    await fireEvent.keyDown(first, { key: 'ArrowRight' })
    expect(second).toHaveFocus()
    expect(second).toHaveAttribute('aria-selected', 'true')
    expect(getByTestId('milestone-detail')).toHaveAttribute('aria-labelledby', second.id)
    await fireEvent.keyDown(second, { key: 'ArrowLeft' })
    expect(first).toHaveFocus()
    expect(first).toHaveAttribute('aria-selected', 'true')
  })

  // a11y P2-8: two milestones share the year 2025; the tab names must differ.
  it('gives every tab a unique name made of its year and title', () => {
    const { getAllByRole, getByRole } = render(FrontierTimeline)
    const names = getAllByRole('tab').map((t) => t.textContent!.replace(/\s+/g, ' ').trim())
    expect(new Set(names).size).toBe(names.length)
    expect(getByRole('tab', { name: '2025: H-Net: learned chunking' })).toBeInTheDocument()
    expect(getByRole('tabpanel', { name: '1994: BPE as data compression' })).toBeInTheDocument()
  })

  it('jumps to the first and last milestone with Home and End', async () => {
    const { getAllByRole } = render(FrontierTimeline)
    const tabs = getAllByRole('tab')
    tabs[0].focus()
    await fireEvent.keyDown(tabs[0], { key: 'End' })
    expect(tabs.at(-1)).toHaveFocus()
    expect(tabs.at(-1)).toHaveAttribute('aria-selected', 'true')
    await fireEvent.keyDown(tabs.at(-1)!, { key: 'Home' })
    expect(tabs[0]).toHaveFocus()
    expect(tabs[0]).toHaveAttribute('aria-selected', 'true')
  })

  // design P2-9: one row of time; the track has as many columns as milestones.
  it('sizes the track to the number of milestones', () => {
    const { getByRole, getAllByRole } = render(FrontierTimeline)
    const n = getAllByRole('tab').length
    expect(getByRole('tablist').getAttribute('style')).toContain(`--n: ${n}`)
  })

  // a11y P3-6: a link that opens a new tab says so.
  it('tells screen readers that the source link opens a new tab', () => {
    const { getByTestId } = render(FrontierTimeline)
    const link = getByTestId('milestone-detail').querySelector('a[target="_blank"]')!
    expect(link.textContent).toContain('(opens in a new tab)')
  })

  // Pass 13 J2: the section's answer is on the path; the timeline is folded.
  it('keeps one paragraph on byte models in view and folds the timeline', () => {
    const { container, getByTestId } = render(FrontierTimeline)
    const fold = getByTestId('frontier-expedition') as HTMLDetailsElement
    expect(fold.tagName).toBe('DETAILS')
    expect(fold.open).toBe(false)
    expect(fold.contains(getByTestId('milestone-detail'))).toBe(true)
    const onPath = [...container.querySelectorAll('.timeline > p')]
    expect(onPath).toHaveLength(1)
    expect(onPath[0].textContent!.match(/[.?!](\s|$)/g)).toHaveLength(3)
    expect(onPath[0].textContent).toMatch(/byte/i)
  })

  // Pass 13 R24, R79: the answer carries evidence and what a switch would change.
  it('gives the H-Net result and what a switch would change, in view', () => {
    const { container } = render(FrontierTimeline)
    const p = container.querySelector('.timeline > p')!
    const text = p.textContent!.replace(/\s+/g, ' ')
    expect(text).toContain(
      'H-Net, beat a transformer reading BPE tokens when both had the same data and compute',
    )
    expect(text).toContain('bills, context windows and prompt caches may no longer be counted in tokens')
    expect(p.querySelector('a[href="https://arxiv.org/abs/2507.07955"]')!.textContent).toContain('(opens in a new tab)')
  })

  // Pass 13 J3 (F98): the Llama 3.1 gain came after further training.
  it('states the condition on HAT beating Llama 3.1', async () => {
    const { getByTestId, getAllByRole } = render(FrontierTimeline)
    await fireEvent.click(getAllByRole('tab').at(-1)!)
    expect(getByTestId('milestone-detail').textContent).toContain(
      'After further training and tuning in English and German, the converted models beat the original Llama 3.1 on most benchmarks.',
    )
  })
})
