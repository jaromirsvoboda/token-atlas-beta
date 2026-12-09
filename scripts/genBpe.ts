// Offline precompute for §3: train char-level BPE on a small public-domain
// corpus and write the merge history as static JSON for the browser to play
// back. Regenerate with:  npm run gen:bpe
import { writeFileSync } from 'node:fs'
import { trainBpe } from '../src/lib/bpeTrain.ts'

// Shakespeare, Sonnet 18, lines 1 to 8 (public domain): short, recognizable,
// English. Apostrophes are all typographic (’), so the training text has one
// apostrophe character, not two.
const corpus = [
  'Shall I compare thee to a summer’s day?',
  'Thou art more lovely and more temperate:',
  'Rough winds do shake the darling buds of May,',
  'And summer’s lease hath all too short a date;',
  'Sometime too hot the eye of heaven shines,',
  'And often is his gold complexion dimmed;',
  'And every fair from fair sometime declines,',
  'By chance, or nature’s changing course, untrimmed.',
].join('\n')

const MAX_MERGES = 200
const result = trainBpe(corpus, MAX_MERGES)

const out = {
  generatedBy: 'scripts/genBpe.ts (npm run gen:bpe)',
  source: 'William Shakespeare, Sonnet 18, lines 1 to 8 (public domain)',
  algorithm: 'char-level byte-pair encoding (most-frequent adjacent pair first)',
  ...result,
}

const target = new URL('../src/lib/data/bpe-merges.json', import.meta.url)
writeFileSync(target, JSON.stringify(out, null, 2) + '\n')

console.log(
  `wrote ${result.steps.length} merges; vocab ${result.initialVocab.length} -> ${
    result.initialVocab.length + result.steps.length
  }; tokens ${[...corpus].length} -> ${
    result.steps.at(-1)?.tokensRemaining ?? [...corpus].length
  }`,
)
