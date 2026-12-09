# Demo Data Sourcing — Week 0

Sourcing for two concrete fixtures: §5 multilingual parallel sample, and §2 hover-tooltip "frequency" field.
Compiled 2026-05-20. All texts fetched from primary sources; nothing paraphrased or machine-translated.

---

## TASK A — Parallel multilingual sample passage

### Recommendation: **UDHR Article 1**, official OHCHR translations.

**Why UDHR over the alternatives:**

| Candidate | Verdict | Reasoning |
|-----------|---------|-----------|
| **UDHR Article 1** (chosen) | **USE THIS** | Genuinely parallel (official UN translations of one canonical text — same meaning by design, that's the whole point of an official translation). Available in 500+ languages incl. all seven we need. Short (one short paragraph). It is *the* classic choice for tokenizer-fairness demos, so it's instantly legible to the HN/ML audience and directly comparable to Petrov et al.'s fairness work. Licensing is the cleanest of the three for an MIT ship (see below). |
| **FLORES-200** (Meta) | Fallback | Excellent quality and genuinely parallel, covers 200 languages. But licensed **CC-BY-SA 4.0** — the *ShareAlike* clause is viral and awkward to mix into an MIT repo (you'd have to dual-license/segregate the data). Also the sentences are drawn from Wikipedia/Wikinews/Wikivoyage and are individually less iconic than UDHR. Use only if you need many sentences or languages UDHR lacks. |
| **Tatoeba** | Fallback for short phrases | CC-BY 2.0 FR (attribution only — MIT-friendly). Great for *short single-sentence* alternatives. Downside: translations are crowd-contributed, quality varies, and "parallel" pairs aren't guaranteed faithful across all language directions. Good for the lightweight phrase options below, not as the headline passage. |

#### Licensing of UDHR (the part to get right before shipping)

- The UDHR text itself is a 1948 UN General Assembly resolution. The UN's stated position is that UDHR materials **may be freely reproduced** provided no changes are made to the text and the UN is acknowledged as the source. There is no commercial restriction; it is treated as effectively public-domain / freely reusable, which is why it underpins the Unicode Consortium's "UDHR in Unicode" corpus and countless NLP datasets (NLTK ships it, etc.).
- **Practical action for an MIT repo:** keep the UDHR strings in a clearly-labelled data fixture, add a one-line provenance note crediting OHCHR / United Nations as the source of the translations, and do not alter the translated text. That satisfies the UN's reproduction terms and keeps the data unambiguously separate from the MIT-licensed *code*. (Standard practice: the data carries its own provenance note, the code stays MIT.)
- **Where these exact strings came from:** the official OHCHR translations, retrieved via the **Unicode Consortium "UDHR in Unicode" project** (`eric-muller/udhr` GitHub repo, the upstream of unicode.org/udhr — both the OHCHR site and unicode.org/udhr were 403/404 to automated fetch, so the GitHub mirror was used). Each language's `udhr_<code>.xml` carries the OHCHR translation verbatim. File codes used: `eng`, `kor`, `cmn_hans`, `arb`, `rus`, `ukr`, `jpn` (all stage-4 "fully verified" entries in the project index).

#### The passage — UDHR Article 1, ready-to-paste JSON fixture

These are the **exact UTF-8 strings**, verbatim from the OHCHR/Unicode source. Verified char + UTF-8 byte counts are included as a comment-style note (they're a useful sanity check and good tooltip fodder, but JSON has no comments — store them separately if you want them).

```json
{
  "source": "Universal Declaration of Human Rights, Article 1",
  "provenance": "Official OHCHR / United Nations translations, via the Unicode Consortium 'UDHR in Unicode' project (github.com/eric-muller/udhr).",
  "languages": {
    "en": {
      "name": "English",
      "text": "All human beings are born free and equal in dignity and rights. They are endowed with reason and conscience and should act towards one another in a spirit of brotherhood."
    },
    "ko": {
      "name": "Korean",
      "text": "모든 인간은 태어날 때부터 자유로우며 그 존엄과 권리에 있어 동등하다. 인간은 천부적으로 이성과 양심을 부여받았으며 서로 형제애의 정신으로 행동하여야 한다."
    },
    "zh-Hans": {
      "name": "Chinese (Simplified)",
      "text": "人人生而自由,在尊严和权利上一律平等。他们赋有理性和良心,并应以兄弟关系的精神相对待。"
    },
    "ar": {
      "name": "Arabic (Modern Standard)",
      "text": "يولد جميع الناس أحرارًا متساوين في الكرامة والحقوق. وقد وهبوا عقلاً وضميرًا وعليهم أن يعامل بعضهم بعضًا بروح الإخاء."
    },
    "ru": {
      "name": "Russian",
      "text": "Все люди рождаются свободными и равными в своем достоинстве и правах. Они наделены разумом и совестью и должны поступать в отношении друг друга в духе братства."
    },
    "uk": {
      "name": "Ukrainian",
      "text": "Всі люди народжуються вільними і рівними у своїй гідності та правах. Вони наділені розумом і совістю і повинні діяти у відношенні один до одного в дусі братерства."
    },
    "ja": {
      "name": "Japanese",
      "text": "すべての人間は、生まれながらにして自由であり、かつ、尊厳と権利とについて平等である。人間は、理性と良心とを授けられており、互いに同胞の精神をもって行動しなければならない。"
    }
  }
}
```

**Per-language size reference** (computed on the strings above — useful for a "before you even tokenize" baseline, and a nice teaser of the tax: note Chinese says the same thing in 43 characters that English needs 170 for, yet costs *more* UTF-8 bytes, and CJK/Cyrillic blow up the byte count which is what the byte-level BPE fallback sees):

| Lang | Script | Characters | UTF-8 bytes |
|------|--------|-----------:|------------:|
| English | Latin | 170 | 170 |
| Korean | Hangul | 87 | 219 |
| Chinese (Simp.) | Han | 43 | 125 |
| Arabic | Arabic | 116 | 212 |
| Russian | Cyrillic | 160 | 293 |
| Ukrainian | Cyrillic | 163 | 298 |
| Japanese | Kana+Han | 85 | 255 |

> Note on the Article-1 title lines: the UDHR XML also carries the heading ("Article 1" / "제 1 조" / "第一条" / "المادة 1" / "Статья 1" / "Стаття 1." / "第１条"). The strings above are the **body paragraph only**, which is what you want to tokenize for an apples-to-apples comparison — keep titles out of the token count.

#### Lighter-weight alternatives (single short sentence)

If Article 1 feels long for a hover/inline demo, two shorter parallel options:

1. **The opening clause of UDHR Article 1** — just trim each string above at the first sentence boundary:
   - en: `All human beings are born free and equal in dignity and rights.`
   - zh-Hans: `人人生而自由,在尊严和权利上一律平等。`
   - ru: `Все люди рождаются свободными и равными в своем достоинстве и правах.`
   - (and the equivalent first sentence in ko / ar / uk / ja from the JSON above)
   Same impeccable provenance, roughly half the length, still genuinely parallel. **This is the recommended short option** — zero new sourcing risk.

2. **A Tatoeba sentence pair** (CC-BY 2.0 FR, attribution-only — MIT-friendly), e.g. a high-coverage sentence like "I have to go to sleep." which exists in dozens of languages on tatoeba.org. Pick a sentence ID that has verified translations in all seven target languages and cite the sentence ID + contributor per Tatoeba's attribution terms. More work to source faithfully than option 1, but useful if you want a casual/conversational register to contrast with UDHR's formal legal register.

---

## TASK B — Per-token "frequency" for the §2 tooltip

### Bottom line: there is **no official frequency table**. Use **BPE merge rank as a frequency-ish proxy** — it's free, already in the vocab file, and honest if labelled correctly.

#### (a) Is there an official per-token frequency table? — **No.**

OpenAI never published per-token frequency counts for GPT-2 / cl100k / o200k. What ships in the tiktoken vocab files is the **BPE merge rank**, not a corpus frequency. So any "frequency" we show is necessarily derived, not authoritative — the tooltip wording must not imply OpenAI-blessed counts.

#### (a, continued) Rank-as-proxy — how it works, **empirically verified**

I downloaded `cl100k_base.tiktoken` (the file `gpt-tokenizer` ships) and inspected it directly:

- **Format:** each line is `<base64-of-token-bytes> <integer>`. The integer is the token's rank, and in tiktoken **the rank IS the token ID** (they're the same number). 100,256 entries, ranks contiguous `0 … 100255` (verified: the set of ranks equals `range(100256)` exactly).
- **What rank means:** ranks encode the **order in which byte sequences were merged during BPE training**. The BPE algorithm greedily merges the most-frequent adjacent pair first, so **earlier merge = lower rank ≈ more frequent / more fundamental subword.** At encode time the tokenizer repeatedly merges the adjacent pair with the *lowest* rank, so rank literally drives tokenization.
- **Verified structure:**
  - **Ranks 0–255 are the 256 raw byte tokens**, assigned by construction (byte value order), **NOT by frequency** — e.g. rank 0 = `!`, rank 11 = `,`, rank 13 = `.`. This is the one caveat: the bottom 256 ranks are not a frequency signal at all.
  - **Rank 256 onward are learned merges in merge order** (rank 256 = `b'  '`, two spaces). Here rank really does track frequency: ` the` = rank 279, ` a` = 264, ` of` = 315, ` and` = 323, ` is` = 374 — all very low, as expected for the commonest English subwords. Rare/long words sit in the tens of thousands; novel words aren't single tokens at all.
- **Caveats to surface in the UI** if you label it as frequency:
  1. The first 256 (raw bytes) are positional, not frequential — either exclude them or label them "byte token."
  2. Rank reflects frequency **in OpenAI's training corpus at training time**, which is English-dominated and not your text — so it's a *global prior*, not the frequency in the current input.
  3. It's ordinal, not a count: rank 300 isn't "twice as common" as rank 600. Best shown as a coarse band (Common / Uncommon / Rare) or a log-scaled bar, **not** a fake "frequency: 0.013%" number.

#### (b) Computing real frequencies from a corpus — sketch (only if you want true counts)

Offline Python, shipped as static JSON (fits the "precompute offline" constraint):

```python
import tiktoken, json
from collections import Counter
enc = tiktoken.get_encoding("cl100k_base")          # or "o200k_base", "gpt2"
counts = Counter()
total = 0
for doc in stream_corpus():                          # e.g. a slice of OpenWebText / C4 / Wikipedia
    ids = enc.encode(doc)
    counts.update(ids); total += len(ids)
# emit { token_id: relative_frequency } as static JSON
freq = {tid: c / total for tid, c in counts.items()}
json.dump(freq, open("cl100k_freq.json", "w"))
```

- **Corpus choice:** a few hundred MB of **OpenWebText** (the open GPT-2 reproduction corpus — closest in spirit to what GPT-2/3.5 saw), or a **C4 / Wikipedia** slice. A modest slice is enough for stable relative frequencies of all but the rarest tokens.
- **Cost:** real but bounded — it's one offline tokenize-and-count pass; ship the resulting JSON (≈100k float entries per tokenizer, gzips small). Repeat per tokenizer you support.
- **Honesty win:** these are *actual* frequencies, so the tooltip can say a real "appears in X% of tokens." **Honesty cost:** the number is now "frequency in *our* chosen corpus," which is a different (and arguably weaker) claim than "frequency in the model's training data" — and it's a chunk of pipeline + a data artifact to maintain. Multilingual coverage would also be poor unless you deliberately pick a multilingual corpus.

#### (c) Drop frequency entirely

Always an option. The tooltip's other two fields (**ID** and **bytes**) are exact and free. If neither rank-as-proxy nor a corpus pass feels worth it, ship "ID + bytes" and add frequency later.

#### Recommendation

**Ship rank-as-proxy (option a) for v1.** Reasoning:
- **Zero new data, zero pipeline:** the rank is already the token ID you're displaying — you get it for free from the same `gpt-tokenizer` / `js-tiktoken` call. No corpus, no offline job, no extra JSON artifact.
- **It's the genuinely interesting thing pedagogically:** "this token was the 279th merge BPE ever learned, because ` the` is everywhere" is a *better* story for a tokenization explainer than an opaque corpus percentage — it directly teaches what BPE rank means, which is §1/§3 material anyway.
- **Present it honestly:** label the field "merge rank (≈ commonness)", show it as a coarse band or log bar rather than a fake percentage, and special-case the 0–255 raw-byte tokens as "byte token." That's defensible and on-brand for an explainer that's about *how the tokenizer works*.
- Reserve option (b) (real corpus frequencies) for a v2 polish pass only if the rank proxy proves unsatisfying in user testing; reserve (c) as the trivial fallback.

---

## Sources

- **UDHR text & translations** — Universal Declaration of Human Rights, Article 1. Official OHCHR / United Nations translations, retrieved via the Unicode Consortium "UDHR in Unicode" project: <https://github.com/eric-muller/udhr> (upstream of <https://unicode.org/udhr/>). English Article 1 also confirmed against the UN's own page: <https://www.un.org/en/about-us/universal-declaration-of-human-rights>. UN reproduction terms: free reproduction permitted if text is unaltered and the UN is credited as source.
- **UDHR file codes used** (from project `index.xml`, all stage-4 verified): `eng`, `kor`, `cmn_hans`, `arb`, `rus`, `ukr`, `jpn`.
- **FLORES-200** — Meta, parallel eval set, CC-BY-SA 4.0: <https://github.com/facebookresearch/flores>
- **Tatoeba** — sentence pairs, CC-BY 2.0 FR: <https://tatoeba.org/eng/downloads>
- **tiktoken** (rank/merge mechanics, file format) — <https://github.com/openai/tiktoken> ; encoder defs in `tiktoken_ext/openai_public.py`. cl100k vocab file inspected directly from the copy `gpt-tokenizer` ships: <https://github.com/niieani/gpt-tokenizer/blob/main/data/cl100k_base.tiktoken> (verified: 100,256 entries, contiguous ranks 0–100255, ranks 0–255 = raw byte tokens, rank = token ID).
- **OpenWebText** (corpus option for real frequencies) — open GPT-2 training-corpus reproduction.
