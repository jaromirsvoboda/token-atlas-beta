// The cl100k pre-tokenization regex taken apart into its alternatives, so a
// figure can colour each chunk by the alternative that cut it. The parts are
// joined in the real order; patternParts.test.ts checks that the join is the
// regex in pretokenize.ts, so this list cannot drift from the shipped one.
export type PartKind = 'contraction' | 'letters' | 'digits' | 'punctuation' | 'whitespace'

export interface PatternPart {
  kind: PartKind
  source: string
}

const CONTRACTION = String.raw`'(?:[sS]|[dD]|[mM]|[tT]|[lL][lL]|[vV][eE]|[rR][eE])`

export const CL100K_PARTS: PatternPart[] = [
  { kind: 'contraction', source: CONTRACTION },
  { kind: 'letters', source: String.raw`[^\r\n\p{L}\p{N}]?\p{L}+` },
  { kind: 'digits', source: String.raw`\p{N}{1,3}` },
  { kind: 'punctuation', source: String.raw` ?[^\s\p{L}\p{N}]+[\r\n]*` },
  { kind: 'whitespace', source: String.raw`\s+$` },
  { kind: 'whitespace', source: String.raw`\s*[\r\n]` },
  { kind: 'whitespace', source: String.raw`\s+(?!\S)` },
  { kind: 'whitespace', source: String.raw`\s` },
]

export const CL100K_JOINED = CL100K_PARTS.map((p) => p.source).join('|')

export interface KindedChunk {
  text: string
  kind: PartKind
}

// Chunks of `text`, each with the alternative that matched it. The regex
// engine takes the first alternative that matches at a position, so trying
// the parts in order at the chunk's offset names the one that cut it.
export function kindedChunks(text: string): KindedChunk[] {
  const whole = new RegExp(CL100K_JOINED, 'gu')
  const sticky = CL100K_PARTS.map((p) => new RegExp(p.source, 'yu'))
  const out: KindedChunk[] = []
  for (const m of text.matchAll(whole)) {
    const at = m.index ?? 0
    let kind: PartKind = 'whitespace'
    for (let i = 0; i < sticky.length; i++) {
      sticky[i].lastIndex = at
      if (sticky[i].test(text)) {
        kind = CL100K_PARTS[i].kind
        break
      }
    }
    out.push({ text: m[0], kind })
  }
  return out
}
