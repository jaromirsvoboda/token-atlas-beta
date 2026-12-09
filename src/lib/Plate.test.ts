import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/svelte'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import Plate from './Plate.svelte'

const APP = join(dirname(fileURLToPath(import.meta.url)), '..', 'App.svelte')

describe('Plate', () => {
  it('caps the shown width at the image’s own pixels (design P2-6)', () => {
    const { getByTestId } = render(Plate, { src: 'x.webp', alt: 'x', mode: 'hero', width: 365, height: 253 })
    expect(getByTestId('plate').style.getPropertyValue('--plate-max')).toBe('365px')
  })

  it('takes a smaller display cap when one is given', () => {
    const { getByTestId } = render(Plate, {
      src: 'x.webp', alt: 'x', mode: 'hero', width: 600, height: 702, maxWidth: 420,
    })
    expect(getByTestId('plate').style.getPropertyValue('--plate-max')).toBe('420px')
  })

  it('marks line art, the only kind of plate dark mode may invert (design P1-2)', () => {
    const line = render(Plate, { src: 'a.webp', alt: 'a', lineArt: true })
    expect(line.getByTestId('plate')).toHaveClass('plate--lineart')
    line.unmount()
    const photo = render(Plate, { src: 'b.webp', alt: 'b' })
    expect(photo.getByTestId('plate')).not.toHaveClass('plate--lineart')
  })

  it('left-aligns a caption longer than two lines (design P3-8)', () => {
    const long = render(Plate, { src: 'a.webp', alt: 'a', caption: 'word '.repeat(60) })
    expect(long.container.querySelector('figcaption')).toHaveClass('long')
    long.unmount()
    const short = render(Plate, { src: 'b.webp', alt: 'b', caption: 'A short caption.' })
    expect(short.container.querySelector('figcaption')).not.toHaveClass('long')
  })

  it('is set as line art in App.svelte only for the woodcut', () => {
    const src = readFileSync(APP, 'utf8')
    const plates = [...src.matchAll(/<Plate\b[\s\S]*?\/>/g)].map((m) => m[0])
    expect(plates.length).toBe(3)
    const lineArt = plates.filter((p) => /\blineArt\b/.test(p))
    expect(lineArt).toHaveLength(1)
    expect(lineArt[0]).toContain('amman-buchdrucker')
  })
})
