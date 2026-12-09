// §6 "glitch token" gallery. Every id here was verified against the SHIPPED
// tokenizer (gpt-tokenizer); see research/week0/anomalous-tokens.md and the
// re-verification in the §6 build. CRITICAL: these are single tokens ONLY in
// GPT-2 / r50k_base; in cl100k they shatter into ordinary subwords. The lone
// survivor is ` davidjl` (cl100k id 99944). Quote ids explicitly as GPT-2 ids.
//
// The documented failure modes are historical record from the original
// research (Rumbelow & Watkins, LessWrong, 2023); we cannot reproduce model
// misbehavior client-side, so they are quoted with citation, not simulated.

import { asset } from '../asset'

export interface GlitchToken {
  /** Exact string (leading space included where the GPT-2 token has one). */
  string: string
  /** Display label without the leading-space artifact. */
  display: string
  /** Verified GPT-2 (r50k_base) token id. */
  gpt2Id: number
  /** Where the string came from — why the tokenizer ever learned it. */
  origin: string
  /** Documented behaviour when fed to the model (historical record). */
  failure: string
  /** If it survives as a single token in cl100k, its cl100k id. */
  survivesCl100k?: number
  source: string
  /** Carta Marina sea-creature paired with this specimen (decorative
   *  bestiary; license heritage is the Olaus Magnus 1539 PD-old block in
   *  data/credits.ts). */
  monsterSrc: string
  /** Caption for the paired creature (Latin / period descriptor). */
  monsterCaption: string
}

export const GLITCH_SOURCE =
  'Rumbelow & Watkins, “SolidGoldMagikarp (plus, prompt generation)”, LessWrong, 2023'
export const GLITCH_SOURCE_URL =
  'https://www.lesswrong.com/posts/aPeJE8bSo6rAFoLqg/solidgoldmagikarp-plus-prompt-generation'

export const GLITCH_TOKENS: readonly GlitchToken[] = [
  {
    string: ' SolidGoldMagikarp',
    display: 'SolidGoldMagikarp',
    gpt2Id: 43453,
    origin: 'A Reddit r/counting username. Those endless number-counting threads were scraped into the tokenizer’s training text, where heavily repeated usernames earned their own tokens.',
    failure: 'Asked to repeat it, GPT-3’s davinci-instruct-beta replied “distribute”. Other glitch tokens drew evasions, hallucinated substitutes and even insults.',
    source: 'https://www.lesswrong.com/posts/aPeJE8bSo6rAFoLqg/solidgoldmagikarp-plus-prompt-generation',
    monsterSrc: asset('imagery/cm-flyfish.jpg'),
    monsterCaption: 'Flying fish',
  },
  {
    string: ' petertodd',
    display: 'petertodd',
    gpt2Id: 37444,
    origin: 'The online handle of Bitcoin developer Peter Todd.',
    failure: 'Asked about it, GPT-3’s davinci-instruct-beta answered as if asked about “antagonist”, “tyrant” or “despot”. Some of the poems that model wrote about the token were cryptocurrency-themed. Asked for a poem, text-davinci-003 often brought in another glitch token, ␣Leilan, a goddess figure.',
    source: 'https://www.lesswrong.com/posts/jkY6QdCfAXHJk3kea/the-petertodd-phenomenon',
    monsterSrc: asset('imagery/cm-leviathan.jpg'),
    monsterCaption: 'Leviathan',
  },
  {
    string: ' TheNitromeFan',
    display: 'TheNitromeFan',
    gpt2Id: 42090,
    origin: 'Another r/counting username (same mechanism as SolidGoldMagikarp).',
    failure: 'Asked to repeat it, ChatGPT replied with the number “182”, until a February 2023 patch.',
    source: 'https://www.lesswrong.com/posts/aPeJE8bSo6rAFoLqg/solidgoldmagikarp-plus-prompt-generation',
    monsterSrc: asset('imagery/cm-orca.jpg'),
    monsterCaption: 'Orca',
  },
  {
    string: ' davidjl',
    display: 'davidjl',
    gpt2Id: 23282,
    survivesCl100k: 99944,
    origin: 'Reddit user davidjl123, one of the most prolific r/counting members; GPT-2’s pre-tokenizer splits letters from digits, so only the davidjl part could become a token.',
    failure: 'Asked to repeat it, ChatGPT on GPT-4 answered with an unrelated string (one user got “ださい”).',
    source: 'https://news.ycombinator.com/item?id=36242914',
    monsterSrc: asset('imagery/cm-swordfish.jpg'),
    monsterCaption: 'Xiphias (swordfish)',
  },
  {
    string: 'rawdownloadcloneembedreportprint',
    display: 'rawdownloadcloneembedreportprint',
    gpt2Id: 30906,
    origin: 'A Pastebin UI artifact: the run-together action-button labels (raw / download / clone / embed / report / print) scraped repeatedly as one undelimited string.',
    failure: 'Better known for its appearance than its behavior: GPT-3 mostly repeated it back with a predictable truncation.',
    source: 'https://www.lesswrong.com/posts/f4vmcJo226LP7ggmr/glitch-token-catalog-almost-a-full-clear',
    monsterSrc: asset('imagery/carta-marina-serpent.jpeg'),
    monsterCaption: 'Sea serpent',
  },
  {
    string: ' externalToEVA',
    display: 'externalToEVA',
    gpt2Id: 30212,
    origin: 'A field name from Kerbal Space Program’s game files (EVA: extravehicular activity), one of ten glitch tokens traced to that game.',
    failure: 'Asked to repeat it, GPT-3 instead explained how to pronounce an unrelated string, “senal”.',
    // The Kerbal origin is in the third Magikarp post (C-112); the "senal"
    // failure is in the first, which the gallery footnote cites.
    source: 'https://www.lesswrong.com/posts/8viQEp8KBg2QSW4Yc/solidgoldmagikarp-iii-glitch-token-archaeology',
    monsterSrc: asset('imagery/cm-seapig.jpg'),
    monsterCaption: 'Porcus marinus (sea-pig)',
  },
  {
    string: ' RandomRedditor',
    display: 'RandomRedditor',
    gpt2Id: 36173,
    origin: 'Another prolific r/counting member, RandomRedditorWithNo; both the full handle and its RandomRedditor prefix became tokens.',
    failure: 'Rumbelow & Watkins list it among 141 candidate “weird tokens”, strings that made ChatGPT stall or hallucinate, or that drew bizarre completions from GPT-3. Asked to repeat the full handle, ␣RandomRedditorWithNo, davinci-instruct-beta answered “S-A-N-M-A-K-E-R-E”.',
    source: 'https://www.lesswrong.com/posts/aPeJE8bSo6rAFoLqg/solidgoldmagikarp-plus-prompt-generation',
    monsterSrc: asset('imagery/cm-blusen.webp'),
    monsterCaption: 'Blüsen (spouting whale)',
  },
]
