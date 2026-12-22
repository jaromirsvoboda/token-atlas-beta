// Reading the whole page without typing must not fetch a vocabulary: a figure
// whose text is missing from the precomputed data fails here.
import { describe, it, expect, vi } from 'vitest'
import { render, waitFor } from '@testing-library/svelte'
import App from '../App.svelte'

const loads = vi.hoisted(() => [] as string[])
vi.mock('./hfCore', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./hfCore')>()
  return {
    ...actual,
    JS_CORES: Object.fromEntries(
      Object.entries(actual.JS_CORES).map(([name, load]) => [name, () => (loads.push(name), load())]),
    ),
    buildHfTokenizer: (...args: Parameters<typeof actual.buildHfTokenizer>) => (
      loads.push(args[0]), actual.buildHfTokenizer(...args)
    ),
  }
})

describe('a read of the whole page', () => {
  it('shows every default figure without loading a vocabulary', async () => {
    // With no IntersectionObserver in the test DOM, every section is revealed.
    const { container } = render(App)
    await waitFor(() => {
      for (const id of ['o200k', 'gemma4', 'qwen35', 'deepseek4', 'gpt2', 'cl100k', 'llama3'])
        expect(container.querySelector(`#comparison [data-testid="count-${id}"]`)?.textContent).toMatch(/^\d+$/)
    }, { timeout: 20_000 })
    await new Promise((resolve) => setTimeout(resolve, 1500))
    expect(loads, 'add the text to src/lib/bakedBuild.ts, then `npm run gen:baked`').toEqual([])
  }, 40_000)
})
