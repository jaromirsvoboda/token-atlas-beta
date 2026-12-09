// Re-renders public/og-card.png (1200x630) from the live page, so the card
// uses the page's own fonts, palette and token chips.
// usage: PLAYWRIGHT_DIR=<a node_modules dir that contains playwright> node scripts/og-card.mjs <baseUrl> <outPng>
// (serve a VITE_BASE=/token-atlas/ build with `vite preview` first)
import { createRequire } from 'node:module'
const require = createRequire((process.env.PLAYWRIGHT_DIR ?? process.cwd() + '/node_modules') + '/')
const { chromium } = require('playwright')
const [base, out] = process.argv.slice(2)
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, colorScheme: 'light' })
await page.goto(base, { waitUntil: 'networkidle' })
const row = page.locator('#strawberry [data-testid="tokenized"]').first()
await row.waitFor()
await page.waitForFunction(() => document.querySelectorAll('#strawberry [data-testid="tokenized"]')[0]?.children.length >= 10)
const n = await page.evaluate(() => {
  const chips = document.querySelector('#strawberry [data-testid="tokenized"]').cloneNode(true)
  const compass = document.querySelector('.masthead .compass').cloneNode(true)
  const subtitle = document.querySelector('.masthead .subtitle').textContent
  document.querySelector('.atlas-nav')?.remove()
  document.querySelector('.skip')?.remove()
  const app = document.getElementById('app')
  app.innerHTML = ''
  const card = document.createElement('div')
  card.style.cssText =
    'width:1200px;height:630px;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:40px 60px;'
  const header = document.createElement('header')
  header.className = 'masthead'
  header.style.cssText = 'width:900px;margin:0 0 54px;padding-bottom:30px;'
  compass.style.setProperty('--rose', '96px')
  const h1 = document.createElement('h1')
  h1.textContent = 'Token Atlas'
  h1.style.cssText = 'font-size:92px;line-height:1.05;'
  const sub = document.createElement('p')
  sub.className = 'subtitle'
  sub.textContent = subtitle
  sub.style.cssText = 'font-size:31px;margin-top:14px;'
  header.append(compass, h1, sub)
  const chipWrap = document.createElement('div')
  chipWrap.style.cssText = 'font-size:30px;'
  chipWrap.append(chips)
  const note = document.createElement('p')
  note.textContent = 'The question as GPT-4 receives it: ten tokens.'
  note.style.cssText = "font-family:var(--hand);font-style:italic;font-size:26px;color:var(--ink-soft);margin:22px 0 0;"
  card.append(header, chipWrap, note)
  app.append(card)
  document.body.style.margin = '0'
  return chips.querySelectorAll('[role="option"]').length
})
await page.waitForTimeout(800)
await page.screenshot({ path: out, clip: { x: 0, y: 0, width: 1200, height: 630 } })
await browser.close()
console.log('chips', n)
