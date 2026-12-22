import { render, screen } from '@testing-library/svelte'
import { describe, expect, it } from 'vitest'
import ImageTokens from './ImageTokens.svelte'

describe('ImageTokens', () => {
  it('renders four rows', () => {
    render(ImageTokens)
    for (const id of ['phone', 'screenshot', 'a4', 'thumb']) expect(screen.getByTestId(`image-row-${id}`)).toBeTruthy()
  })
  it('shows the computed counts', () => {
    render(ImageTokens)
    expect(screen.getByTestId('image-count-phone-astra').textContent).toBe('14,364')
    expect(screen.getByTestId('image-count-phone-claude').textContent).toBe('4,740')
    for (const id of ['phone', 'screenshot', 'a4', 'thumb']) expect(screen.getByTestId(`image-count-${id}-gemini`).textContent).toBe('1,120')
  })
  it('has a legend, a caption and a spoken label', () => {
    const { container } = render(ImageTokens)
    expect(container.textContent).toContain('GPT-6 Astra, detail high')
    expect(screen.getByTestId('image-caption').textContent).toContain('Input tokens per image')
    expect(screen.getByTestId('image-tokens').getAttribute('aria-label')).toContain('14,364')
  })
})

describe('ImageTokens prose', () => {
  it('prices the phone photo from the computed counts', () => {
    const { getByTestId } = render(ImageTokens)
    const text = getByTestId('image-phone').textContent ?? ''
        expect(text).toContain('2,942 tokens')
    expect(text).toContain('4,740 tokens')
    expect(text).toContain('1,036')
    expect(text).toContain('$143.64')
    expect(text).toContain('$29.42')
  })
  it('keeps the figure behind a closed expedition that states the phone-photo cost', () => {
    const { getByTestId } = render(ImageTokens)
    const details = getByTestId('image-details') as HTMLDetailsElement
    expect(details.open).toBe(false)
    expect(details.contains(getByTestId('image-tokens'))).toBe(true)
    const summary = getByTestId('image-summary').textContent ?? ''
    expect(summary).toContain('14,364 tokens')
    expect(details.textContent).not.toContain('6.2 Astra')
  })

  it('sizes each outline to its own rectangle', () => {
    render(ImageTokens)
    const h = (id: string) => Number(screen.getByTestId(`image-row-${id}`).querySelector('svg')!.getAttribute('height'))
    expect(h('screenshot')).toBeLessThan(h('a4'))
    expect(h('thumb')).toBeLessThan(h('phone') + 100)
    expect(h('screenshot')).toBeLessThan(h('phone'))
  })
})
