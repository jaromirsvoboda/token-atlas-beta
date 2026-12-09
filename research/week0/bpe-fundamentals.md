# BPE & Subword Tokenization — Fundamentals Reference

**Week 0 pre-work for token-atlas.** A verified, sourced knowledge base on subword tokenization
algorithms. Every claim cites a primary source where possible. Items that could not be confirmed
from a primary source are flagged `UNVERIFIED:`.

All arXiv IDs in this document have been verified against arxiv.org. See the Sources section for full URLs.

---

## 1. Byte-Pair Encoding (BPE)

### 1.1 Origin: Gage 1994 (data compression)

BPE was first described publicly by **Philip Gage** in *"A New Algorithm for Data Compression,"*
**C Users Journal, 12(2), February 1994** (the original article is mirrored at pennelynn.com; see
Sources). It is a **general-purpose data compression** technique, NOT originally an NLP method.

The compression algorithm:
- Find the **most frequently occurring pair of adjacent bytes** in the data.
- Replace **all** instances of that pair with a single byte that does **not** occur in the data
  (an unused byte value).
- Record the substitution in a table.
- **Repeat** until no frequent pair remains, or no unused byte values are left to allocate.

Decompression replays the substitution table in reverse. The article claims BPE gives "almost as
much compression as the popular Lempel-Ziv" while being simpler.

> Teaching note for the essay: the historical hook is that the tokenizer at the heart of GPT is, at
> root, a **1994 compression trick** repurposed. The "vocabulary" of an LLM is literally a
> compression codebook.

### 1.2 NLP adaptation: Sennrich, Haddow & Birch 2015

**Paper:** *"Neural Machine Translation of Rare Words with Subword Units."*
**arXiv: 1508.07909** (verified — submitted 31 Aug 2015; v5 dated 10 Jun 2016; published at ACL 2016,
[P16-1162](https://aclanthology.org/P16-1162/)). Authors: Rico Sennrich, Barry Haddow, Alexandra Birch.

**The problem they solve:** NMT models use a *fixed* vocabulary, but translation is an
*open-vocabulary* problem. Rare/unknown words otherwise fall back to a `<UNK>` token or a back-off
dictionary. Their insight: many word classes are translatable via **smaller units** than whole words
— names (character copying / transliteration), compounds (compositional translation), cognates and
loanwords (morphological transforms). Reported gains: **+1.1 BLEU (En→De)** and **+1.3 BLEU (En→Ru)**
on WMT-15 over a back-off dictionary baseline.

**Their key adaptation of Gage's algorithm** (quoting the paper's §3.2 mechanics):
- Initialize the symbol vocabulary with the **character vocabulary**.
- Represent each word as a sequence of characters **plus a special end-of-word symbol `·`** (written
  `</w>` in the code), which lets them restore the original tokenization (word boundaries) after
  translation.
- Iteratively **count all symbol pairs** and **replace each occurrence of the most frequent pair
  `('A','B')` with a new symbol `'AB'`**. Each merge produces a new symbol representing a character
  n-gram.
- Frequent character n-grams (or whole words) are eventually merged into single symbols, so **BPE
  requires no shortlist** of unknown words.
- **Final vocabulary size = size of initial (character) vocabulary + number of merge operations.**
  The number of merges is **the only hyperparameter** of the algorithm.
- For efficiency, **pairs are not considered across word boundaries.** The algorithm runs on the
  word-frequency dictionary extracted from the text, each word weighted by its frequency.

**The exact training pseudocode (Algorithm 1 in the paper, verbatim):**

```python
import re, collections

def get_stats(vocab):
    pairs = collections.defaultdict(int)
    for word, freq in vocab.items():
        symbols = word.split()
        for i in range(len(symbols)-1):
            pairs[symbols[i],symbols[i+1]] += freq
    return pairs

def merge_vocab(pair, v_in):
    v_out = {}
    bigram = re.escape(' '.join(pair))
    p = re.compile(r'(?<!\S)' + bigram + r'(?!\S)')
    for word in v_in:
        w_out = p.sub(''.join(pair), word)
        v_out[w_out] = v_in[word]
    return v_out

vocab = {'l o w </w>' : 5, 'l o w e r </w>' : 2,
         'n e w e s t </w>':6, 'w i d e s t </w>':3}
num_merges = 10
for i in range(num_merges):
    pairs = get_stats(vocab)
    best = max(pairs, key=pairs.get)
    vocab = merge_vocab(best, vocab)
    print(best)
```

**The paper's worked toy example (Figure 1):** corpus dictionary
`{'low', 'lowest', 'newer', 'wider'}` (shown above with frequencies and `</w>`). First merges learned:

```
r ·   →  r·     (i.e. 'r</w>' becomes a single symbol)
l o   →  lo
lo w  →  low
e r·  →  er·
```

At test/inference time the OOV word `'lower'` would be segmented into `'low er·'`.

**Encoding (inference) algorithm:** split the word into characters, then **apply the learned merge
operations in the order they were learned**, merging characters into larger known symbols. This is
greedy and deterministic given the merge list. (Footnote 3 of the paper: the only symbols unknown at
test time are unknown characters, or symbols of characters that all occurrences were merged away
during training.)

**Experiments scale:** En→De training set ≈ 4.2M sentence pairs (~100M tokens); En→Ru ≈ 2.6M pairs
(~50M tokens). They evaluate **independent** BPE (separate vocab per language) vs **joint BPE**
(merges learned on the union of source+target). For En↔Ru they transliterate Russian to Latin
(ISO-9) to learn joint merges, then map back to Cyrillic.

> `RESOLVED 2026-05-21:` read from the primary PDF (arXiv:1508.07909). The experiments use
> **59,500 merges** (config BPE-60k) and **89,500 joint merges** (BPE-J90k), with a neural vocab
> shortlist τ = 30,000. The commonly-cited **"32,000 merges" is NOT from this paper** — 32k is the
> LLaMA-1/2 SentencePiece vocab, a different lineage. Attribute "~60k / 89.5k merges" to Sennrich.
> See [expansion-research.md](./expansion-research.md) §1.1.

---

## 2. Byte-level BPE (GPT-2)

**Paper:** Radford, Wu, Child, Luan, Amodei, Sutskever, *"Language Models are Unsupervised Multitask
Learners"* (GPT-2, OpenAI, 2019). **Reference implementation:** `openai/gpt-2`,
[`src/encoder.py`](https://github.com/openai/gpt-2/blob/master/src/encoder.py).

### 2.1 The core idea

Standard (character-level) BPE has a problem at scale: a Unicode base vocabulary is huge
(>130k codepoints) and still hits unknown characters. GPT-2 instead runs BPE on the **UTF-8 byte
stream**. The base vocabulary is therefore **exactly 256 symbols** (all possible byte values). Because
*any* string encodes to a sequence of bytes, and every byte is in the base vocabulary, **byte-level
BPE can encode any string with zero out-of-vocabulary / `<UNK>` tokens** — emoji, never-before-seen
Unicode, raw binary, anything. This is the headline property.

GPT-2's final vocabulary is **50,257 tokens** = 256 base bytes + 50,000 learned merges + 1 special
`<|endoftext|>` token. (256 + 50,000 + 1 = 50,257.)

### 2.2 `bytes_to_unicode()` — the byte→glyph remapping

BPE code historically operates on strings, and naively feeding raw control/whitespace bytes "barfs"
(the actual docstring word in `encoder.py`). So GPT-2 maps the 256 byte values to **256 printable,
non-whitespace Unicode characters** via a reversible lookup table: printable ASCII/Latin ranges map
to themselves; the remaining bytes are shifted up into a private printable range. This is purely
cosmetic plumbing so the BPE merge machinery never sees a literal space or control char — it sees a
visible stand-in glyph. (This is *why* a leading space shows up as `Ġ` in GPT-2 token dumps: byte
`0x20` (space) maps to `Ġ`, U+0120.)

### 2.3 Regex pre-tokenization pattern

GPT-2 splits text into chunks **before** BPE so merges never cross category boundaries (letters /
numbers / punctuation / whitespace). The exact pattern from `encoder.py` (uses the third-party
`regex` module, imported as `re`, for `\p{...}` Unicode property classes):

```python
r"""'s|'t|'re|'ve|'m|'ll|'d| ?\p{L}+| ?\p{N}+| ?[^\s\p{L}\p{N}]+|\s+(?!\S)|\s+"""
```

Reading the alternatives left to right:
- `'s|'t|'re|'ve|'m|'ll|'d` — common English contraction suffixes kept as their own tokens.
- ` ?\p{L}+` — an optional leading space then a run of letters (any language).
- ` ?\p{N}+` — an optional leading space then a run of digits.
- ` ?[^\s\p{L}\p{N}]+` — an optional leading space then a run of punctuation/symbols.
- `\s+(?!\S)` / `\s+` — runs of whitespace (the negative-lookahead variant keeps a trailing space
  off the next word).

Each chunk is BPE-encoded independently and the results concatenated; **merges can never join two
different chunks.** This pattern was introduced in GPT-2 and (per the OpenAI lineage) carried into
GPT-4-era tokenizers with revisions. `UNVERIFIED:` the precise GPT-4 (cl100k) / GPT-4o (o200k)
regex variants differ from the GPT-2 pattern above — confirm those separately from `tiktoken` before
quoting them as GPT-4's pattern.

---

## 3. WordPiece (BERT)

WordPiece is the tokenizer used by **BERT** (and originally developed at Google for speech / NMT).
It is structurally close to BPE — start from characters, iteratively merge — but differs in the
**merge criterion**:

- **BPE merges the most *frequent* adjacent pair.**
- **WordPiece merges the pair that most increases the *likelihood* of the training corpus** under a
  language model. Operationally, it picks the pair maximizing
  `score = freq(AB) / (freq(A) × freq(B))` — i.e. it favors pairs that co-occur **more than their
  independent frequencies would predict**, not merely pairs that are common.

Intuition for the essay: `##ing` follows `play` far more often than the marginal frequencies of
`play` and `ing` predict; WordPiece's ratio criterion captures that "attraction," whereas raw BPE
frequency would over-merge boilerplate-common-but-uninformative pairs.

**Continuation marker `##`:** WordPiece marks subword *continuations* (non-word-initial pieces) with
a `##` prefix. `"hugging"` → `["hug", "##ging"]`. (Contrast with GPT-2's leading-space `Ġ` convention,
which marks word *starts* instead of continuations.)

> `RESOLVED 2026-05-21:` Google never open-sourced WordPiece *training*, so present
> `freq(AB)/(freq(A)·freq(B))` as "the field's reconstruction (HuggingFace), consistent with Wu et al.
> 2016's stated objective — select wordpieces that maximize corpus LM likelihood (8k–32k recommended)",
> not as verbatim Google code. **New, visualizable point:** WordPiece also differs from BPE at
> *inference* — it discards the merge list, keeps the final vocab, and encodes by greedy longest-prefix
> match (`##` continuation, whole-word `[UNK]` on failure), where BPE replays its ordered merges. Same
> vocab, `"hugs"` → BPE `["hu","##gs"]` vs WordPiece `["hug","##s"]`. Origin: Schuster & Nakajima 2012.
> See [expansion-research.md](./expansion-research.md) §1.2.

---

## 4. Unigram LM / SentencePiece

### 4.1 Unigram LM — Kudo 2018 (Subword Regularization)

**Paper:** Taku Kudo, *"Subword Regularization: Improving Neural Network Translation Models with
Multiple Subword Candidates."* **arXiv: 1804.10959** (verified — submitted 29 Apr 2018; ACL 2018,
[P18-1007](https://aclanthology.org/P18-1007/)).

Two contributions:
1. **Subword regularization** — a training-time regularizer that samples *multiple* probabilistic
   segmentations of the same sentence (the same string can be segmented many ways with the same
   vocabulary), making the model robust to segmentation ambiguity. Reported consistent gains
   especially on low-resource / out-of-domain settings.
2. A **new segmentation algorithm based on a unigram language model**, which makes that sampling
   natural.

**How Unigram differs from BPE — direction of construction:**
- BPE / WordPiece are **bottom-up and constructive**: start from characters, *add* symbols by merging.
- Unigram is **top-down and subtractive**: start from a **large over-generated seed vocabulary** (all
  frequent substrings), then **iteratively prune it down** to the target size.

**The unigram model is probabilistic.** Each token has a probability; the probability of a
segmentation is the product of its token probabilities (a unigram assumption — tokens independent).
The most likely segmentation is found with the Viterbi algorithm. Training alternates:
- **E-step / M-step (EM):** fit token probabilities to maximize the likelihood of the corpus given
  the current vocabulary.
- **Prune:** estimate each token's *loss* (how much corpus likelihood drops if that token is removed),
  then drop the bottom fraction (keep the top X% by lowest loss). Repeat EM + prune until the target
  vocabulary size is reached.

This is why Unigram can represent and *sample among* multiple segmentations of one string — it has
explicit probabilities — which BPE's single greedy merge sequence cannot.

### 4.2 SentencePiece — Kudo & Richardson 2018

**Paper:** Taku Kudo, John Richardson, *"SentencePiece: A simple and language independent subword
tokenizer and detokenizer for Neural Text Processing."* **arXiv: 1808.06226** (verified — EMNLP 2018
System Demonstrations, [D18-2012](https://aclanthology.org/D18-2012/); Apache-2.0). Repo:
[google/sentencepiece](https://github.com/google/sentencepiece).

SentencePiece is the **implementation/toolkit**, not an algorithm per se — it supports **both** BPE
and Unigram LM as the underlying model. Its key engineering points:
- Trains subword models **directly from raw sentences**, with **no language-specific pre-tokenization**
  (no assumption that whitespace separates words — crucial for Japanese/Chinese/Thai). This makes it
  fully end-to-end and language-independent.
- **Whitespace is escaped as a visible meta symbol `▁` (U+2581, "lower one-eighth block").** Spaces
  are replaced by `▁` *before* segmentation, so word boundaries are preserved as data the model can
  learn from, and detokenization is **lossless and reversible** (just replace `▁` back with a space).
  This is the SentencePiece analogue of GPT-2's `Ġ`.

> Essay note: `▁` (SentencePiece, LLaMA), `Ġ` (GPT-2 byte-level), and `##` (WordPiece) are three
> different conventions for the same underlying problem — *encoding word boundaries / leading spaces
> into the token stream.* They are a clean visual hook for the pre-tokenization section.

---

## 5. Pre-tokenization & the leading-space convention

**Pre-tokenization** = the splitting step applied **before** the BPE/Unigram model runs. Two reasons
it exists:
1. **Efficiency / correctness of merges** — restricting merges to within chunks (via the regex in §2.3)
   stops nonsensical cross-category merges (e.g. a token spanning the end of a word and the start of
   punctuation).
2. **Boundary preservation** — the model needs to know where words begin so it can detokenize and so
   that " word" vs "word" are distinguishable.

**Why `"Hello"` and `" Hello"` tokenize differently:** in byte-level BPE the leading space is **part
of the token**. `" Hello"` (with the space) is typically a *single* token because mid-sentence words
are nearly always preceded by a space in training data, so ` Hello` is a high-frequency unit and gets
its own merge. `"Hello"` with no leading space (e.g. at the very start of a string) is comparatively
rare and may split differently (e.g. `H` + `ello`, or a distinct `Hello`-without-space token). The
space is encoded into the glyph: `" Hello"` shows up as `ĠHello` in GPT-2's remapped representation.

**Practical consequence (worth surfacing in the cost section):** trailing spaces and inconsistent
spacing change token counts; appending a space to a prompt can silently change tokenization and
degrade completions. This is a concrete "token-economic literacy" example.

---

## 6. Karpathy's minbpe & "Let's Build the GPT Tokenizer"

**Repo:** [karpathy/minbpe](https://github.com/karpathy/minbpe) — "Minimal, clean code for the
Byte Pair Encoding (BPE) algorithm commonly used in LLM tokenization." MIT-licensed teaching code.

**The three tokenizer classes** (all share a `train` / `encode` / `decode` API):
1. **`BasicTokenizer`** — BPE running **directly on text (UTF-8 bytes)** with **no** regex
   pre-tokenization and **no** special tokens. The minimal core algorithm, for learning.
2. **`RegexTokenizer`** — adds **regex pre-tokenization** (splitting on letters/numbers/punctuation so
   merges don't cross categories) and **special-token** support. This matches the **GPT-2** approach.
3. **`GPT4Tokenizer`** — a thin wrapper around `RegexTokenizer` that **exactly reproduces GPT-4's
   tokenization** as in OpenAI's `tiktoken` library, handling the merge-recovery / byte-permutation
   details specific to GPT-4 (cl100k).

The training-example script tokenizes `tests/taylorswift.txt` (a Wikipedia article), **not** Tiny
Shakespeare. The repo README links the YouTube lecture and ships a `lecture.md` text version.

**The video:** *"Let's Build the GPT Tokenizer"* (Andrej Karpathy, Neural Networks: Zero To Hero
series). **Runtime confirmed: 2h13m** — Karpathy's own announcement tweet of 20 Feb 2024 says
"New (2h13m 😅) lecture" ([x.com/karpathy/status/1759996549109776702](https://x.com/karpathy/status/1759996549109776702)).
YouTube: [watch?v=zduSFxRajkE](https://www.youtube.com/watch?v=zduSFxRajkE). Key teaching framing
(from the tweet): tokenizers are a **completely separate stage** of the LLM pipeline with their own
training set, their own training algorithm (BPE), and after training expose two functions —
`encode()` (string → tokens) and `decode()` (tokens → string).

### minbpe Issue #11 (LOAD-BEARING for launch strategy) — CONFIRMED

- **Exists:** Yes — [github.com/karpathy/minbpe/issues/11](https://github.com/karpathy/minbpe/issues/11).
- **Opened by:** `@hauntsaninja` (a tiktoken maintainer).
- **Opened:** **18 February 2024** (consistent with the project's "open since Feb 2024" claim).
- **Status:** **Open** (as of this research pass, 2026-05-20).
- **Request:** It asks to add **token visualization** to minbpe — suggesting "stealing the token
  visualisation code" from OpenAI's tiktoken, with the note that **"I've found it can be quite useful
  to show people the intermediate steps :-)"** — i.e. a request for a **visualization companion that
  shows the intermediate steps of tokenization**. This directly supports token-atlas's positioning as
  the visualization companion the minbpe community has been asking for since Feb 2024.

> `UNVERIFIED:` the precise current comment count / latest activity on issue #11 was not captured
> beyond confirming it is open; re-check immediately before launch in case it has been closed or a
> companion has since been linked.

---

## 7. The BPE-training animation: exact steps to animate (for §3 of the essay)

The reader should see this loop, frame by frame, on a small corpus:

1. **Corpus** — show the raw training text (e.g. the Sennrich toy dictionary `low / lowest / newer /
   wider`, or a slice of Tiny Shakespeare for a richer demo).
2. **Pre-tokenize** — split into words; append the end-of-word marker (`</w>` in the paper, or use
   the `▁`/`Ġ` leading-space convention for a modern feel). Show each word as a sequence of single
   characters.
3. **Count pairs** — tally every adjacent symbol pair across the corpus, weighted by word frequency.
   Highlight the running counts (this is `get_stats`).
4. **Merge most frequent** — pick the top-count pair, create a new symbol `AB`, and replace **every**
   occurrence corpus-wide simultaneously (this is `merge_vocab`). Animate the two glyphs sliding
   together into one. Append `AB` to the vocabulary and the pair to the ordered merge list.
5. **Repeat** — go back to step 3 with the new symbol set. Loop for `num_merges` iterations.
6. **Result** — the **ordered merge list** *is* the trained tokenizer; vocabulary size = base
   characters + number of merges. At inference, encoding replays these merges in order on new text.

Animating against the paper's Figure 1 lets you cross-check: the first learned merges on that toy
corpus are `r·`, `lo`, `low`, `er·` (see §1.2), so the animation's output is verifiable against a
primary source.

### Tiny Shakespeare corpus

A ~**1 MB** plain-text file of concatenated excerpts from Shakespeare's plays (~40,000 lines),
introduced via Karpathy's char-rnn project and his post *"The Unreasonable Effectiveness of Recurrent
Neural Networks."* Canonical file:
[char-rnn/data/tinyshakespeare/input.txt](https://github.com/karpathy/char-rnn/blob/master/data/tinyshakespeare/input.txt)
(also mirrored as a HuggingFace dataset `karpathy/tiny_shakespeare`). It is the standard tiny,
fast-to-train corpus for character/subword LM demos — a good choice for an in-browser BPE-training
animation because it is small, public-domain-ish, and instantly recognizable.

---

## Quick reference: the three boundary-marker conventions

| Algorithm family | Used by | Marker | Marks | Example |
|---|---|---|---|---|
| Byte-level BPE | GPT-2/3/4 (tiktoken) | `Ġ` (space→U+0120 via byte remap) | word **start** (leading space) | ` Hello` → `ĠHello` |
| SentencePiece | LLaMA, T5, many | `▁` (U+2581) | word **start** (escaped space) | `▁Hello` |
| WordPiece | BERT | `##` | word **continuation** | `hugging` → `hug` + `##ging` |

---

## Sources

Primary sources (papers, official code, original announcements):

- Gage 1994, "A New Algorithm for Data Compression," C Users Journal 12(2) — mirror:
  http://www.pennelynn.com/Documents/CUJ/HTML/94HTML/19940045.HTM ;
  Semantic Scholar record: https://www.semanticscholar.org/paper/A-new-algorithm-for-data-compression-Gage/1aa9c0045f1fe8c79cce03c7c14ef4b4643a21f8
- Sennrich, Haddow & Birch 2015/2016, "Neural Machine Translation of Rare Words with Subword Units" —
  arXiv abs: https://arxiv.org/abs/1508.07909 ; PDF: https://arxiv.org/pdf/1508.07909 ;
  ACL Anthology P16-1162: https://aclanthology.org/P16-1162/
- Radford et al. 2019, "Language Models are Unsupervised Multitask Learners" (GPT-2) — code:
  https://github.com/openai/gpt-2/blob/master/src/encoder.py
- Kudo 2018, "Subword Regularization" — arXiv abs: https://arxiv.org/abs/1804.10959 ;
  PDF: https://arxiv.org/pdf/1804.10959 ; ACL Anthology P18-1007: https://aclanthology.org/P18-1007/
- Kudo & Richardson 2018, "SentencePiece" — arXiv abs: https://arxiv.org/abs/1808.06226 ;
  PDF: https://arxiv.org/pdf/1808.06226 ; ACL Anthology D18-2012: https://aclanthology.org/D18-2012/ ;
  repo: https://github.com/google/sentencepiece
- Karpathy, minbpe repo: https://github.com/karpathy/minbpe
- Karpathy, minbpe Issue #11: https://github.com/karpathy/minbpe/issues/11
- Karpathy, "Let's Build the GPT Tokenizer" video: https://www.youtube.com/watch?v=zduSFxRajkE ;
  runtime/announcement tweet (2h13m, 20 Feb 2024): https://x.com/karpathy/status/1759996549109776702 ;
  series page: https://karpathy.ai/zero-to-hero.html
- Tiny Shakespeare corpus: https://github.com/karpathy/char-rnn/blob/master/data/tinyshakespeare/input.txt ;
  HF mirror: https://huggingface.co/datasets/karpathy/tiny_shakespeare
- Byte-pair encoding overview (Wikipedia, for cross-checking dates/claims):
  https://en.wikipedia.org/wiki/Byte-pair_encoding

Secondary sources consulted (for cross-checking, NOT to be cited as authority in the essay):

- HuggingFace transformers GPT-2 tokenizer source (regex pattern confirmation):
  https://github.com/huggingface/transformers/blob/v4.47.1/src/transformers/models/gpt2/tokenization_gpt2.py
- fast.ai writeup of the Karpathy tokenizer lecture: https://www.fast.ai/posts/2025-10-16-karpathy-tokenizers.html
- Simon Willison notes on the lecture: https://simonwillison.net/2024/Feb/20/lets-build-the-gpt-tokenizer/

### Still to verify before the essay ships
- ~~Exact merge-operation count(s) in the Sennrich 2015 experiments~~ **RESOLVED 2026-05-21: 59,500 / 89,500 (BPE-60k / BPE-J90k); "32k" is the LLaMA SentencePiece vocab, not Sennrich's.**
- WordPiece's merge criterion against its primary source (Schuster & Nakajima 2012 / Wu et al. 2016 /
  Devlin et al. 2018), not just secondary explainers.
- GPT-4 (cl100k) and GPT-4o (o200k) regex pre-tokenization patterns from `tiktoken` directly — they
  differ from GPT-2's pattern and must not be conflated with it.
- Current status of minbpe Issue #11 immediately pre-launch (confirmed open as of 2026-05-20).
