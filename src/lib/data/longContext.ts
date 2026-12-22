// Long-context accuracy data for the two §8 charts under "Long contexts lose
// accuracy". Both are snapshots fetched 2026-12-11; the panel A
// snapshot is kept verbatim in research/editorial/contextarena-mrcr8-2026-12-11.json
// (avg_score x 100, one decimal) and a test compares the two.

export const LONG_CONTEXT_FETCHED = '2026-12-11'

export interface LengthPoint {
  /** Context length in tokens (a Context Arena bin). */
  tokens: number
  /** Accuracy in percent, one decimal. */
  score: number
}

export interface LengthSeries {
  id: 'opus5' | 'gpt56' | 'gpt55' | 'gemini37'
  slug: string
  label: string
  effort: string
  /** Bins that were not run are absent: the line ends at the last one. */
  points: LengthPoint[]
}

export const MRCR_SOURCE = 'https://contextarena.ai'
export const MRCR_API = 'https://contextarena.ai/api/needle-summary?needles=8'
export const MRCR_TEST = 'MRCR v2, 8 needles'

/** Ticks on the log2 length axis, in tokens. */
export const MRCR_TICKS: { tokens: number; label: string }[] = [
  { tokens: 8192, label: '8K' },
  { tokens: 32768, label: '32K' },
  { tokens: 131072, label: '128K' },
  { tokens: 524288, label: '512K' },
  { tokens: 1048576, label: '1M' },
]

const BINS = [8192, 16384, 32768, 65536, 131072, 262144, 524288, 1048576]
const series = (scores: number[]): LengthPoint[] => scores.map((score, i) => ({ tokens: BINS[i], score }))

export const MRCR_SERIES: LengthSeries[] = [
  { id: 'opus5', slug: 'anthropic/claude-opus-5', label: 'Claude Opus 5', effort: 'max', points: series([98.7, 99.9, 99.3, 99.9, 91.3, 65.6, 42.5]) },
  { id: 'gpt56', slug: 'openai/gpt-5.6-sol', label: 'GPT-5.6 Sol', effort: 'max', points: series([100, 100, 98, 98.8, 92.4, 83.5, 61.9]) },
  { id: 'gpt55', slug: 'openai/gpt-5.5', label: 'GPT-5.5', effort: 'xhigh', points: series([100, 99.9, 95.8, 90.8, 85.8, 73.2, 54.2]) },
  { id: 'gemini37', slug: 'google/gemini-3.7-flash', label: 'Gemini 3.7 Flash', effort: 'high', points: series([100, 100, 98.6, 93.1, 88.6, 89, 77.7, 63.5]) },
]

export interface SlopeRow {
  id: 'astra' | 'opus55'
  label: string
  /** GraphWalks BFS F1 up to 128K. */
  short: number
  /** GraphWalks BFS F1 at 256K to 1M. */
  long: number
}

// The card is for Gemini 4 Argon, which Google retired on 2026-12-15; its own
// row is not plotted, the two rival runs on the card are.
export const GRAPHWALKS_SOURCE = 'https://deepmind.google/models/model-cards/gemini-4-argon/'
export const GRAPHWALKS_NOTE = 'GraphWalks BFS F1, self-computed by Google for all models'
export const GRAPHWALKS_SHORT = 'up to 128K'
export const GRAPHWALKS_LONG = '256K–1M'

export const GRAPHWALKS: SlopeRow[] = [
  { id: 'astra', label: 'GPT-6 Astra', short: 98.7, long: 71.8 },
  { id: 'opus55', label: 'Claude Opus 5.5', short: 90.6, long: 66.8 },
]
