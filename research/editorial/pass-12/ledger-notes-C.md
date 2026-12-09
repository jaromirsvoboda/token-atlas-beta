# Pass 12 — Lane C ledger notes (§7 MultilingualTax, §9 FrontierTimeline and ByteVsSubword)

Fact-bearing lines changed by lane C, for the parent to merge into
`research/editorial/claims-ledger.md`. Line numbers are in the lane-C working tree.

## MultilingualTax.svelte

### Intro (C-103 / Hindi trio), :180-186
- old (:135-142): "… The buttons run from cheapest to most expensive relative to the English and re-sort for each tokenizer. Hindi, selected by default, costs 1.6 times the English on GPT-4o, 5.5 times on GPT-4 (2023) and 9.0 times on GPT-2 (2019)."
- new: "… The chart ranks them by cost relative to English, and the marks on each row show the other two tokenizers. Select a row to see that passage cut into tokens. Hindi, selected by default, costs 1.6 times the English on GPT-4o, 5.5 times on GPT-4 (2023) and 9.0 times on GPT-2 (2019)."
- numbers unchanged. This is now the only place in the component that states the trio (the studies paragraph no longer points back at "the three Hindi figures above"); guarded by `MultilingualTax.test.ts` "quotes the Hindi trio once". The §9 timeline o200k card still says "Hindi drops from 5.5 times the English to 1.6" (FrontierTimeline.svelte:59, unchanged); the §7 lede in App.svelte does not quote the trio.

### New chart (computed, no prose numbers), :190-268
- Ranked bar chart of every language's ratio vs English: the selected tokenizer is the bar, the other two are marks; doubling axis 1× to 24× (`TAX_AXIS_MAX`, taxStats.ts). Every ratio is computed live by `allStats`; nothing typed in.
- Verified: all ratios on all three tokenizers lie in [1, 24): max is GPT-2 Tamil 20.12, min English 1.00
  (a node script encoding every udhr.json passage with gpt-tokenizer r50k/cl100k/o200k; also `taxStats.test.ts` "fits every ratio on every tokenizer between 1× and the axis end").
- Script families (legend): Latin; Greek and Cyrillic; Arabic and Hebrew; Chinese, Japanese, Korean; Indic, Thai, Khmer; Armenian, Georgian, Ethiopic. Mapping from the `script` field of udhr.json in `SCRIPT_FAMILY_OF` (taxStats.ts).

### Stats line removed (was :187-195)
- old: "{tokens} tokens · {chars} characters · {script} · {fertility} tokens/word"
- new: removed. The token count moved into the ratio sentence (below). Characters, script name and tokens/word are no longer shown.

### Ratio sentence, :292-296
- old (:202-204): "For this passage, {name} needs {r} times as many tokens as English, and the input bill grows by the same factor."
- new: "For this passage, {name} needs {tokens} tokens to English’s {englishTokens}, {r} times as many, and the input bill grows by the same factor." (Hindi on GPT-4o: "54 tokens to English’s 33, 1.6 times as many"; checked by `MultilingualTax.test.ts`.)
- English case: "English is the baseline: {tokens} tokens, 1.0×."

### 128K window, :302-303 (item 4)
- old (:210-213): "If that ratio held across a whole document ({tokens} tokens here for every {en} in English), a 128K-token context window would hold [only ]about {pct}% as much {name} text as English."
- new: "At that ratio, a 128K-token context window holds [only ]about {pct}% as much {name} text as English."
- number unchanged (Hindi 61%, Chinese 94%); computed live.

### Studies, :309-323 (C-035, C-036, C-037, C-052, C-073)
- old (:218-228): "One passage is a small sample. Larger studies point the same way. Petrov et al. (2023, arXiv:2305.15425) find that text in languages that need more tokens per word costs more to process, takes longer and fills a context window sooner. Ahia et al. (2023, arXiv:2305.13707) find that speakers of those languages tend to pay more for poorer results, and Lundin et al. (2025, arXiv:2509.05486) find that across 16 African languages, models score lower where text needs more tokens per word. Newer tokenizers narrow the gap; the three Hindi figures above show by how much. The gap is likely to last as long as the imbalance in tokenizer training text does."
- new: "Larger studies agree: languages that need more tokens per word cost more to process and fill a context window sooner (Petrov et al. 2023), their speakers tend to pay more for poorer results (Ahia et al. 2023), and, across African languages, models score lower on them (Lundin et al. 2025). Newer tokenizers narrow the gap, which is likely to last as long as the imbalance in their training text."
- citations are now links: https://arxiv.org/abs/2305.15425, https://arxiv.org/abs/2305.13707, https://arxiv.org/abs/2509.05486 (were plain-text arXiv IDs). Dropped: "takes longer" (Petrov) and the "16" in "16 African languages" (Lundin; scope kept as "across African languages"). No new claim.

### NFC, :327-331 (C-102)
- old (:230-238): "Even the way an accent is stored changes the count. Our source, the Unicode UDHR project, stores Vietnamese tone marks as separate combining characters: the ả in “cả” is the letter a followed by a combining hook. We normalized every passage to Unicode NFC, the precomposed form that many keyboards produce. Do the same with text from such a source before you count it or send it. The Vietnamese passage takes 112 GPT-4o tokens as the project stores it and 50 in NFC, with no visible difference."
- new: "The Vietnamese passage costs 112 GPT-4o tokens as the Unicode UDHR project stores it, with each tone mark a separate character, and 50 once the marks are merged into their letters (Unicode NFC); the two look identical. We normalized every passage here to NFC; do the same before you count or send text."
- verified 2026-12-08: the pre-NFC udhr.json (`git show 7f04dd8^:src/lib/data/udhr.json`, the source as stored) →
  `stored-upstream o200k 112 isNFC false` / `NFC(upstream)==shipped true shipped o200k 50`; rebuilding that form from the shipped NFC text (tone marks U+0300/0301/0303/0309/0323 split off, other marks composed) is byte-identical to it: `reconstructed==upstream true tokens 112`. The component test "states the NFC point in two sentences with the live Vietnamese counts" checks both numbers against live counts.

## FrontierTimeline.svelte

### 2018 card, :31 (C-048, C-101 b)
- old: "Kudo’s Unigram model scores whole segmentations by probability, so training can sample a different split of the same word on each pass (subword regularization). SentencePiece trains directly on raw text with no pre-tokenization, in Unigram or BPE mode. T5 uses it in Unigram mode, Llama 1 and 2 in BPE mode."
- new: "Kudo’s Unigram model gives every subword in its vocabulary a probability and splits a word into the most probable sequence of pieces; SentencePiece, from the same year, trains it straight from raw text."
- dropped: subword regularization gloss (C-048 history regrade-3 P3-21), the T5 Unigram / Llama 1–2 BPE facts (C-101 b no longer has a location here), and the code comment that pointed at the T5 check. "Most probable split" agrees with §3 FourAlgorithms ("picks the most probable split"); SentencePiece (arXiv:1808.06226) is 2018, as is 1804.10959.

### 2024 card, :59 (C-046, C-123 d)
- old: "… It matches Llama 3 at equal training compute and uses up to 50% less computation (FLOPs) at inference."
- new: "… It needs up to 50% less computation (FLOPs) at inference than a tokenized model of similar quality."
- source unchanged (C-046 body quote: "BLT matches training flop-controlled performance of Llama 3 while using up to 50% fewer flops at inference"); "of similar quality" stands for the matched performance.

## ByteVsSubword.svelte

### MEGABYTE/BLT/H-Net sentence removed (C-125), was :97-99
- old: "MEGABYTE, BLT and H-Net (2023 to 2025 in the timeline) group bytes into patches or learned chunks before their expensive layers run."
- new: removed (the timeline cards state it). The note's "the byte-level architectures that avoid that cost are only a few years old" is unchanged.

### Three counts as bars
- The characters / o200k tokens / UTF-8 bytes counts are now bars on one scale (longest = full track), caption "What each kind of model reads for this text, drawn to scale." No new numbers; counts are computed live as before.

## Review round (2026-12-08, after the independent review of lane C)

Line numbers below are in the lane-C working tree after this round; they supersede the ones above for the same sentences.

- MultilingualTax.svelte:197-203, intro: "The chart ranks them by cost relative to English. Each bar shows the selected tokenizer; the marks show where the other two put that language (a ring for GPT-2, a tick for GPT-4, a diamond for GPT-4o). Select a row to see that passage cut into tokens. Hindi, selected by default, costs 1.6 times the English on GPT-4o, 5.5 times on GPT-4 (2023) and 9.0 times on GPT-2 (2019)." Numbers unchanged.
- MultilingualTax.svelte:318-324, ratio sentence gains characters per token (computed live, code points / tokens): "… and the input bill grows by the same factor. That is {cpt} characters per token, against {enCpt} for English." English case: "English is the baseline: 33 tokens, 1.0×, 5.2 characters per token." Verified (o200k on udhr.json): en 170 chars / 33 tokens = 5.15 → 5.2; hi 189 / 54 = 3.50; am 103 / 206 = 0.50. These back FieldGuide.svelte:19 ("In §7 the English passage averages about 5 characters per GPT-4o token, the Hindi passage 3.5 and the Amharic passage half a character"), whose §7 source had gone with the removed stats line. Pinned by `MultilingualTax.test.ts` "gives characters per token for the selected language and for English".
- MultilingualTax.svelte:350, studies, second sentence: old "Newer tokenizers narrow the gap, which is likely to last as long as the imbalance in their training text." → new "Newer tokenizers narrow the gap; none closes it." Verified: all 39 translations cost more than the English on cl100k and on o200k (minimum o200k ratio: Chinese 1.06); pinned by "says no tokenizer closes the gap, and none does".
- MultilingualTax.svelte:354-358, NFC (C-102): "The same Vietnamese passage can cost 112 GPT-4o tokens or 50 and look identical on screen: the Unicode UDHR project stores each tone mark as a separate character, and merging marks into their letters (Unicode NFC) more than halves the count. We normalized every passage to NFC; do the same before you count or send text." Numbers unchanged (112 → 50); "passage", not the reviewer's "sentence", because Article 1 in Vietnamese is two sentences.
- Chart rows: each row's accessible name now carries its script family ("Hindi, script family Indic, Thai, Khmer; GPT-4o (2024): 1.6×, …") and shows the first letter of its passage; the legend shows sample letters per family.
- FrontierTimeline.svelte:31 (C-048): "… SentencePiece, from the same year, trains such a vocabulary directly on raw text."
- FrontierTimeline.svelte:59 (C-046): "It needs up to 50% less computation at inference than a tokenized model of similar quality." ("(FLOPs)" dropped.)
- ByteVsSubword.svelte:109-111 (C-125): "… and the byte-level architectures that avoid that cost, the last cards of the timeline above, are only a few years old."
- C-101(b), T5 is Unigram: the FrontierTimeline location is gone, but T5 is still named in FourAlgorithms.svelte:27 (marker table: "SentencePiece (T5, Llama 1/2)"). This is a location move for the parent, not a removed claim.
