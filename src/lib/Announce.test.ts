import { describe, it, expect, vi, afterEach } from 'vitest'
import { render } from '@testing-library/svelte'
import Announce from './Announce.svelte'

afterEach(() => vi.useRealTimers())

describe('Announce (polite live summary)', () => {
  it('is a polite, atomic status region that stays mounted and starts empty', () => {
    vi.useFakeTimers()
    const { getByRole } = render(Announce, { text: '10 tokens' })
    const region = getByRole('status')
    expect(region).toHaveAttribute('aria-live', 'polite')
    expect(region).toHaveAttribute('aria-atomic', 'true')
    expect(region.textContent).toBe('')
  })

  it('does not speak the first value, even when it arrives after a load', async () => {
    vi.useFakeTimers()
    const { getByRole, rerender } = render(Announce, { text: '' })
    await rerender({ text: '10 tokens' })
    await vi.advanceTimersByTimeAsync(2000)
    expect(getByRole('status').textContent).toBe('')
  })

  it('speaks only the last value, about 700 ms after the last change', async () => {
    vi.useFakeTimers()
    const { getByRole, rerender } = render(Announce, { text: '1 token' })
    const region = getByRole('status')
    await rerender({ text: '2 tokens' })
    await vi.advanceTimersByTimeAsync(400)
    await rerender({ text: '3 tokens' })
    await vi.advanceTimersByTimeAsync(400)
    // 800 ms since the first change, 400 ms since the last: still silent.
    expect(region.textContent).toBe('')
    await vi.advanceTimersByTimeAsync(400)
    expect(region.textContent).toBe('3 tokens')
  })

  it('never speaks an empty value', async () => {
    vi.useFakeTimers()
    const { getByRole, rerender } = render(Announce, { text: '1 token' })
    await rerender({ text: '2 tokens' })
    await vi.advanceTimersByTimeAsync(800)
    await rerender({ text: '' })
    await vi.advanceTimersByTimeAsync(800)
    expect(getByRole('status').textContent).toBe('2 tokens')
  })

  // Pass 11 code review P3-5: a change the reader did not make (the live
  // price overlay landing) re-baselines silently; their next edit speaks.
  it('stays silent when the value changes with its baseline key', async () => {
    vi.useFakeTimers()
    const { getByRole, rerender } = render(Announce, { text: '$1.00', baseline: null })
    await rerender({ text: '$1.20', baseline: 'live' })
    await vi.advanceTimersByTimeAsync(2000)
    expect(getByRole('status').textContent).toBe('')
    await rerender({ text: '$2.40', baseline: 'live' })
    await vi.advanceTimersByTimeAsync(2000)
    expect(getByRole('status').textContent).toBe('$2.40')
  })

  // Pass 11 Codex review P3-6: a refresh landing while the reader's own
  // change is still queued must not swallow it; the latest value is spoken.
  it('still speaks a queued change when the baseline key changes', async () => {
    vi.useFakeTimers()
    const { getByRole, rerender } = render(Announce, { text: '$1.00', baseline: null })
    await rerender({ text: '$2.00', baseline: null })
    await vi.advanceTimersByTimeAsync(300)
    await rerender({ text: '$2.40', baseline: 'live' })
    await vi.advanceTimersByTimeAsync(2000)
    expect(getByRole('status').textContent).toBe('$2.40')
  })
})
