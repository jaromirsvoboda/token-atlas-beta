# Pass 12, Lane A — ledger notes (§1–§3)

Every fact-bearing line this lane changed, keyed to the real entries in
`research/editorial/claims-ledger.md`. The parent merges these into the ledger
(history lines dated 2026-12-08, pass 12 Lane A). Rewritten after the
independent review, which found the first draft of this file used made-up IDs
and that three of its rewrites were false or unsupported.

Verdict per claim: **kept** (text unchanged), **reworded** (new text quoted),
**removed** (no longer on the page).

## C-137 / C-128 / C-151 · §3 BPE toy figures and payoff (BpeAnimation.svelte:102–108)

- **Reworded.** New text, as rendered (every number interpolated from
  `data/bpe-merges.json`): "Each merge adds one piece to the vocabulary and
  saves tokens, the early ones most: 11 for the first merge, 2 each for the
  last 35. All 57 merges take the sonnet from 351 to 185 tokens, 47% shorter.
  §5 returns to that trade at full size."
- C-137's 351 / 185 / 47% / 57 are unchanged and still computed
  (`startTokens`, `endTokens`, `endSaving`). New computed figures: the saving
  of each merge is the drop in `tokensRemaining` (`saved`); first = 351 − 340
  = 11; last = 187 − 185 = 2; the last 35 merges (steps 23–57) each save 2
  (`lastRun`). Each saving equals that step's `count` in the JSON.
- C-151's definition sentence ("the token count is the number of pieces the
  text is cut into") and the vocabulary sizes 38 → 95 are **removed** from the
  prose; the vocabulary size still shows in the widget's stats line.
- Guards: `BpeAnimation.test.ts` "payoff sentence states the start and end
  figures the widget shows" and "payoff names what the first and the last
  merges save, from the data".

## C-128 (a) "the first merge is e␣" · §3 toy note (BpeAnimation.svelte:109–115)

- **Reworded** (kept the consequence the review asked for, dropped the
  stopping and tie-breaking rules). New text: "This toy trains on characters
  and lets merges run across the whole text, so its first merge glues a space
  to the end of a word (e␣). The four tokenizers compared in §4 start from
  bytes (§2) and split the text into chunks before merging (§5), which keeps
  the space on the front of the next word (␣the)."
- Verified: `steps[0]` is `e` + ` ` → `e ` (count 11). `" the"` is one token
  in cl100k (id 279) and o200k (id 290), via `gpt-tokenizer`, run locally
  2026-12-08; "Shall I compare thee to the summer" splits `…| thee| to| the|
  summer` in both. The ␣the half is not in any ledger entry yet: add it to
  C-128 or a new entry with that quote.
- **Removed:** "stops when no pair repeats", "breaks ties by first
  occurrence" (both true of `trainBpe`, cut per the worklist; not ledgered).

## New figure · BpeChart.svelte (no prose claim)

- Draws `tokensRemaining` (staircase) and `count` (bars, scale tick = the max
  count, 11) from the same JSON; the caption makes no numeric claim. The bars
  never rise from one merge to the next (checked in `BpeChart.test.ts`), which
  is what "the early ones most" relies on. New ledger entry optional; if made,
  source = `bpe-merges.json`, guard = `BpeChart.test.ts`.

## C-143 · where the spaces go (FourAlgorithms.svelte:74–78)

- **Reworded.** The draft's "Each family keeps the space inside its tokens"
  was false for WordPiece. New text: "GPT-style BPE and SentencePiece fold the
  space into the next word’s first token and draw it with a marker of their
  own. WordPiece drops it and marks the pieces that continue a word instead.
  The table lists the markers, starting with the one this page draws."
- Same claim as C-143's (TRUE, HF course ch. 6 §§4, 6); the "Mostly into the
  tokens" opener is gone. Update the location line.

## C-145 · which words the three algorithms agree on (FourAlgorithms.svelte:38–42)

- **Reworded** (two of the four facts kept). New text: "…they still split
  many words differently. Pick a word below: all three agree on *lowering*,
  and no two agree on *unbelievable*."
- Re-run of `encode()` 2026-12-08: lowering = low|er|ing in all three
  (WordPiece low|##er|##ing); unbelievable = un|belie|v|able,
  un|##b|##el|##i|##e|##v|##able, un|be|li|e|v|a|ble.
- **Removed:** BPE = WordPiece on *tokenization* with Unigram cutting *ken* in
  two; all three agree on *wonderland*.
- Guard: `FourAlgorithms.test.ts` "backs the prose’s agreement claims with
  the widget’s own output" (clicks both words and compares the cuts).

## C-049 · Alice, 1,000-piece budget (FourAlgorithms.svelte:38–40)

- **Kept** ("Train all three on the same text (*Alice in Wonderland*) to the
  same vocabulary of 1,000 pieces"). The location line in C-049 (`:24-26`) is
  stale; the sentence is now at 38–40.

## FourAlgorithms `how` strings (lines 17–19)

- **Reworded**, no entry exists: "applies its learned merges, in order";
  "matches the longest piece it knows, left to right"; "picks the most
  probable split". "(Viterbi)" and "(## = continuation)" removed; ## is
  explained in the marker table.

## "Every split above matches what Hugging Face's tokenizers library produces"

- **Removed from the page** (worklist item 3). Not tracked as its own ledger
  entry: the only mention is C-145's source line ("encoders match the HF
  ground truth per the same test file"). The fact itself is still guarded by
  `src/lib/miniTokenizers.test.ts` ("miniTokenizers vs HuggingFace ground
  truth"), so it can return as a footnote without new verification; give it
  an entry if it does.

## C-129 · reasoning models spell the word out (SpellItOut.svelte:128–130)

- **Reworded back in.** Lane A's draft had cut this sentence and ended the
  note on "Today’s models usually get the count right anyway.", which no
  ledger entry supports; that sentence is **removed**. The note now ends:
  "Reasoning models write out intermediate steps before they answer, and
  there they can do what the last line of the box does: spell the word out
  and count the letters."
- This is C-129's wave-3 wording, trimmed ("in that working text … there" →
  "there"). Its verdict stands: first half sourced (OpenAI reasoning guide),
  "can do" is a capability, not the unsourced "often". The box's last line is
  `s t r a w b e r r y` (guarded in `SpellItOut.test.ts`).
- **Removed:** "Why they do is less settled" and the "Our guess is…" paragraph
  (larger models absorbing spelling from dictionaries and code). Unsourced by
  design; no entry.
- **Kept:** C-041 (arXiv:2505.14172, spelling learned late) and C-042
  (arXiv:2412.18626, counting is its own difficulty), both still linked.
