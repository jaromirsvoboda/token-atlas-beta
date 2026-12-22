import { describe, it, expect, vi } from 'vitest'
import { tick } from 'svelte'
import { render, fireEvent } from '@testing-library/svelte'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import AtlasNav, { SECTIONS } from './AtlasNav.svelte'

const APP = join(dirname(fileURLToPath(import.meta.url)), '..', 'App.svelte')

/** Section ids in document order, parsed from App.svelte's <section id="…"> tags. */
function appSectionIds(): string[] {
  const src = readFileSync(APP, 'utf8')
  return [...src.matchAll(/<section id="([^"]+)"/g)].map((m) => m[1])
}

describe('AtlasNav', () => {
  it('renders one link per App.svelte section, in the same order', () => {
    const ids = appSectionIds()
    expect(ids.length).toBeGreaterThan(0)
    const { getByTestId } = render(AtlasNav)
    for (const id of ids) {
      const link = getByTestId(`nav-${id}`)
      expect(link).toBeInTheDocument()
      expect(link.getAttribute('href')).toBe(`#${id}`)
    }
  })

  it('has no stale entries pointing at sections App.svelte lacks', () => {
    const ids = new Set(appSectionIds())
    const { container } = render(AtlasNav)
    const links = [...container.querySelectorAll('ol a[href^="#"]')]
    expect(links.length).toBe(ids.size)
    for (const link of links) {
      const target = link.getAttribute('href')!.slice(1)
      expect(ids.has(target), `nav links to #${target}, not a section in App.svelte`).toBe(true)
    }
  })

  it('numbers the entries to match the section headings', () => {
    // App's h2s are "N · Title"; the nav's visible numbers must agree.
    const src = readFileSync(APP, 'utf8')
    const headingNumbers = [...src.matchAll(/<h2[^>]*>(\d+)\s*·/g)].map((m) => parseInt(m[1], 10))
    const { container } = render(AtlasNav)
    const navNumbers = [...container.querySelectorAll('.num')].map((el) =>
      parseInt(el.textContent ?? '', 10),
    )
    expect(navNumbers).toEqual(headingNumbers)
  })

  it('repeats each section heading word for word', () => {
    const src = readFileSync(APP, 'utf8')
    const headingTitles = [...src.matchAll(/<h2[^>]*>\d+\s*·\s*([^<]+)<\/h2>/g)].map((m) => m[1].trim())
    const { container } = render(AtlasNav)
    const navTitles = [...container.querySelectorAll('.title')].map((el) => el.textContent?.trim())
    expect(navTitles).toEqual(headingTitles)
  })

  it('exports the section list for other components to reuse', () => {
    expect(SECTIONS.map((s) => s.id)).toEqual(appSectionIds())
  })

  it('marks the current section as the reader’s location', () => {
    const { getByTestId } = render(AtlasNav)
    expect(getByTestId('nav-strawberry')).toHaveAttribute('aria-current', 'location')
    expect(getByTestId('nav-bpe')).not.toHaveAttribute('aria-current')
  })

  it('offers a skip link to the first section before the list', () => {
    const { getByRole, container } = render(AtlasNav)
    const skip = getByRole('link', { name: 'Skip to content' })
    expect(skip.getAttribute('href')).toBe('#strawberry')
    expect(container.querySelector('a')).toBe(skip)
  })

  // Below 1,240 px the rail has no room; the same list opens from a
  // "Contents" button instead (design P2-4). CSS decides which one shows,
  // so here only the disclosure behaviour is checked.
  // Pass 13 regrade R69: tabbing past the last link left the menu open over
  // the text that now had focus.
  it('closes the compact menu when focus leaves it', async () => {
    const outside = document.body.appendChild(document.createElement('button'))
    const { getByRole, getByTestId } = render(AtlasNav)
    const toggle = getByRole('button', { name: 'Contents' })
    await fireEvent.click(toggle)
    await fireEvent.focusOut(toggle, { relatedTarget: getByTestId('nav-cost') })
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    // focus dropped to nothing (a tap on plain text): the click handler's job
    await fireEvent.focusOut(getByTestId('nav-cost'), { relatedTarget: null })
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    await fireEvent.focusOut(getByTestId('nav-field-guide'), { relatedTarget: outside })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    outside.remove()
  })

  it('opens and closes the compact contents menu', async () => {
    const { getByRole, getByTestId } = render(AtlasNav)
    const toggle = getByRole('button', { name: 'Contents' })
    const list = document.getElementById(toggle.getAttribute('aria-controls')!)!
    expect(list).toBe(getByTestId('atlas-nav').querySelector('ol'))
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await fireEvent.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(list).toHaveClass('open')
    // following a link closes the menu
    await fireEvent.click(getByTestId('nav-cost'))
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(list).not.toHaveClass('open')
    // Escape closes it and gives focus back to the button
    await fireEvent.click(toggle)
    getByTestId('nav-bpe').focus()
    await fireEvent.keyDown(getByTestId('nav-bpe'), { key: 'Escape' })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(document.activeElement).toBe(toggle)
    // a click elsewhere on the page closes it
    await fireEvent.click(toggle)
    await fireEvent.click(document.body)
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
  })

  it('writes section headings in sentence case', () => {
    // House style (pass 11): only the first word is capitalised, as in every
    // widget sub-heading. Add a proper noun here if a heading ever needs one.
    const PROPER_NOUNS = new Set<string>()
    const src = readFileSync(APP, 'utf8')
    const titles = [...src.matchAll(/<h2[^>]*>\d+\s*·\s*([^<]+)<\/h2>/g)].map((m) => m[1].trim())
    expect(titles.length).toBe(10)
    for (const title of titles) {
      const later = title.split(/\s+/).slice(1).map((w) => w.replace(/[^\p{L}]/gu, ''))
      const capped = later.filter((w) => /^\p{Lu}/u.test(w) && !PROPER_NOUNS.has(w))
      expect(capped, `"${title}" capitalises ${capped.join(', ')}`).toEqual([])
    }
  })

  function scrollTo(y: number) {
    Object.defineProperty(window, 'scrollY', { value: y, configurable: true })
    window.dispatchEvent(new Event('scroll'))
  }

  // Pass 11 final QA P3-1: at the top of the page the observer band never
  // meets §1, so Home used to leave the last section highlighted.
  it('marks the first section current again back at the top', async () => {
    let report: IntersectionObserverCallback = () => {}
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(cb: IntersectionObserverCallback) {
          report = cb
        }
        observe() {}
        disconnect() {}
      },
    )
    try {
      const { getByTestId } = render(AtlasNav)
      scrollTo(9000)
      report([{ isIntersecting: true, target: { id: 'frontier' } } as unknown as IntersectionObserverEntry], {} as IntersectionObserver)
      await tick()
      expect(getByTestId('nav-frontier')).toHaveAttribute('aria-current', 'location')
      scrollTo(0)
      await tick()
      expect(getByTestId('nav-strawberry')).toHaveAttribute('aria-current', 'location')
    } finally {
      vi.unstubAllGlobals()
      scrollTo(0)
    }
  })

  // Pass 11 final QA P3-10: on a phone the fixed Contents button covered
  // text; it tucks away while the reader scrolls down and returns on the
  // way up. It stays while its menu is open.
  it('tucks the Contents button away while scrolling down', async () => {
    const { getByTestId, getByRole } = render(AtlasNav)
    const nav = getByTestId('atlas-nav')
    scrollTo(0)
    scrollTo(600)
    await tick()
    expect(nav).toHaveClass('tucked')
    scrollTo(500)
    await tick()
    expect(nav).not.toHaveClass('tucked')
    await fireEvent.click(getByRole('button', { name: 'Contents' }))
    scrollTo(1200)
    await tick()
    expect(nav).not.toHaveClass('tucked')
    scrollTo(0)
  })
})
