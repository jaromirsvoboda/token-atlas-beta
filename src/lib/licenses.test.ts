import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const read = (file: string) => readFileSync(`public/${file}`, 'utf8')

// What the upstream licenses require of a page that redistributes their data
// (read 2026-12-22; sources in public/third-party-licenses.txt).
describe('license notices shipped with the site', () => {
  it('ships the Llama 3 agreement, its use policy and the exact notice', () => {
    expect(read('licenses/llama-3-community-license.txt')).toMatch(/^META LLAMA 3 COMMUNITY LICENSE AGREEMENT[\s\S]*7\. Governing Law/)
    expect(read('licenses/llama-3-acceptable-use-policy.txt')).toContain('Meta Llama 3 Acceptable Use Policy')
    expect(read('licenses/Notice.txt').trim()).toBe(
      'Meta Llama 3 is licensed under the Meta Llama 3 Community License, Copyright © Meta Platforms, Inc. All Rights Reserved.',
    )
  })

  it.each([
    'Software Copyright (c) 2019 OpenAI',
    'Copyright (c) 2022 OpenAI, Shantanu Jain',
    'Copyright 2026 Alibaba Cloud',
    'Copyright (c) 2023 DeepSeek',
    'Built with Meta Llama 3',
    'Copyright (c) 2007 Igino Marini',
    'https://www.ohchr.org/',
  ])('names %s', (line) => expect(read('third-party-licenses.txt')).toContain(line))

  it('points to no file that is missing', () => {
    const files = read('third-party-licenses.txt').match(/licenses\/[\w-]+\.txt/g)!
    expect(files).toHaveLength(3)
    for (const f of files) expect(existsSync(`public/${f}`), f).toBe(true)
  })
})
