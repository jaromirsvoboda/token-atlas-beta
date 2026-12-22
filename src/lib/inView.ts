import { flushSync } from 'svelte'
import { readTextParam } from './urlState'

// Printing. A reader can print a page they have not scrolled, and the print
// snapshot is taken as soon as `beforeprint` returns, before any tokenizer
// arrives. So each widget is revealed (a second print has the figures), and
// one still waiting is marked for app.css to print a note in its place.
const PLACEHOLDER = /^\s*(?:…(?:\s+tokens?)?|(?:Loading|Counting|counting)[^…]*…)\s*$/

// A canvas holds no text to match, so look at its pixels.
function isBlank(canvas: HTMLCanvasElement) {
  if (!canvas.width || !canvas.height) return false
  const data = canvas.getContext('2d')?.getImageData(0, 0, canvas.width, canvas.height).data
  return !!data && data.every((value) => value === 0)
}

function markPendingFigures() {
  for (const widget of document.querySelectorAll('article > section > *:not(p, .section-head)')) {
    const walker = document.createTreeWalker(widget, NodeFilter.SHOW_TEXT)
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      // A closed disclosure prints only its summary.
      if (node.parentElement?.closest('details:not([open]) > :not(summary)')) continue
      // "…" in a token chip or a field is the reader's text.
      if (node.parentElement?.closest('.token, textarea')) continue
      if (!PLACEHOLDER.test(node.textContent ?? '')) continue
      widget.classList.add('print-pending')
      break
    }
  }
  // Only the box around the canvas: what has loaded beside it still prints.
  for (const canvas of document.querySelectorAll<HTMLCanvasElement>('article canvas')) {
    (canvas.closest('.plot') ?? canvas.parentElement)?.classList.toggle('print-pending', isBlank(canvas))
  }
}

// Chromium's print-to-PDF lets a revealed widget render before the snapshot,
// so a placeholder can appear after `beforeprint`: keep marking until
// `afterprint`.
let lateFigures: MutationObserver | undefined

function startPrint() {
  flushSync()
  markPendingFigures()
  const article = document.querySelector('article')
  if (!article || typeof MutationObserver === 'undefined') return
  lateFigures?.disconnect()
  lateFigures = new MutationObserver(markPendingFigures)
  lateFigures.observe(article, { subtree: true, childList: true, characterData: true })
}

function unmarkPendingFigures() {
  lateFigures?.disconnect()
  for (const widget of document.querySelectorAll('.print-pending')) widget.classList.remove('print-pending')
}

if (typeof window !== 'undefined') {
  // Not capturing, so it runs after every widget's reveal (which captures).
  window.addEventListener('beforeprint', startPrint)
  window.addEventListener('afterprint', unmarkPendingFigures)
}

/** Reveal work once its section approaches the viewport. The test DOM has no
 * IntersectionObserver and isolated components have no enclosing section. */
export function whenSectionNear(
  id: string,
  reveal: () => void,
  queryParam?: string,
): () => void {
  const section = document.getElementById(id)
  if (
    !section ||
    typeof IntersectionObserver === 'undefined' ||
    window.location.hash === `#${id}` ||
    (queryParam && readTextParam(queryParam) !== null)
  ) {
    reveal()
    return () => {}
  }
  let done = false
  const show = () => {
    if (done) return
    done = true
    stop()
    reveal()
  }
  const observer = new IntersectionObserver((entries) => {
    if (entries.some((entry) => entry.isIntersecting)) show()
  }, { rootMargin: '600px 0px' })
  const stop = () => {
    observer.disconnect()
    window.removeEventListener('beforeprint', show, true)
  }
  observer.observe(section)
  window.addEventListener('beforeprint', show, true)
  return stop
}
