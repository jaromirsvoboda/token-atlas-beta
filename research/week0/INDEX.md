# Week 0 Research — Index & Synthesis

Pre-work research for token-atlas, completed 2026-05-20 while deliberately staying in Week 0 (app not yet scaffolded). Every claim in the per-domain notes is sourced; factual details (token IDs, arXiv IDs, vocab sizes, HN counts) were verified against primary sources, not blogs. Items that could not be verified are flagged `UNVERIFIED:` inline.

## Notes files
- [bpe-fundamentals.md](./bpe-fundamentals.md) — BPE / byte-level BPE / WordPiece / unigram-SentencePiece algorithms, pre-tokenization, minbpe.
- [modern-tokenizers.md](./modern-tokenizers.md) — gpt2 / cl100k / o200k / LLaMA-3 specs + the JS libraries.
- [anomalous-tokens.md](./anomalous-tokens.md) — glitch-token gallery with **tiktoken-verified** IDs.
- [multilingual-tax.md](./multilingual-tax.md) — fertility data + academic citation audit.
- [prior-art.md](./prior-art.md) — competitor landscape + launch-data verification.
- [aesthetic-refs.md](./aesthetic-refs.md) — Distill/scrollytelling refs + cartography palette/fonts/techniques.

---

## What checked out (safe to ship as written)

- **All anomalous-token IDs verified correct** via a working `tiktoken` install (vocab files downloaded live). GPT-2: 43453 ` SolidGoldMagikarp`, 37444 ` petertodd`, 42090 ` TheNitromeFan`, 36173 ` RandomRedditor`, 30906 `rawdownloadcloneembedreportprint`, 30212 ` externalToEVA`, 23282 ` davidjl`. GPT-4o/o200k unreachable: 147008, 99494, 182292, 193819, 3914, 24091 — all confirmed genuinely unreachable (decode→re-encode splits differently).
- **All vocab sizes correct**: gpt2 50,257 · cl100k 100,277 · o200k 200,019 · LLaMA-3 128,256.
- **Digit-handling claim confirmed** by the regex diff: gpt2 `\p{N}+` (greedy) → cl100k/o200k `\p{N}{1,3}` (3-digit cap).
- **Ukrainian fertility table matches its source exactly** (Frontiers 2025): GPT-2 6.31 · cl100k 3.32 · o200k 1.98 · LLaMA-3 1.88 · Claude-3 ~3.45 (paper labels Claude "approximated").
- **HN counts exact**: Karpathy tokenizer video 640 pts (2024-02-20); Willison "Understanding GPT tokenizers" 432 pts (2023-06-08).
- **minbpe issue #11 is OPEN**, created 2024-02-18 — confirmed it requests token-step visualization.
- **tiktokenizer**: MIT, 1,601 stars (~1.6k claim dead-on).
- **arXiv IDs confirmed**: Sennrich BPE 1508.07909 · Kudo subword-reg 1804.10959 · SentencePiece 1808.06226 · Petrov unfairness 2305.15425 · "Token Tax" 2509.05486.
- **Karpathy video runtime** 2h13m confirmed; **Distill** confirmed dormant (last articles 2021-09) and never covered tokenization.

---

## ⚠️ CORRECTIONS NEEDED IN DESIGN.md (anti-embarrassment)

1. **FABRICATED CITATION — remove/replace.** DESIGN.md §8 cites `EACL 2026 Workshop "Measuring the Script Tax"`. **No such workshop or paper exists.** The only real "Script Tax" work is a standalone preprint, Dixit & Dixit, arXiv:2602.11174 (Feb 2026), different title, no EACL venue. Do NOT ship the citation as written. (Source: multilingual-tax.md)

2. **CJK reduction numbers are wrong/unofficial.** DESIGN.md §8 claims "Chinese 56→18 (~68%), Arabic 70→21 (~70%)". These are not OpenAI's figures and contradict them. OpenAI's official "Hello GPT-4o" multipliers: CJK ~1.4–1.7×, Arabic ~2×, Indic ~2.9–4.4×. The real story: o200k's gains concentrated on **non-Latin scripts, Indic largest (not CJK)**; Slavic/Cyrillic stayed ~2–3×. Rewrite §8's headline numbers.

3. **Occiglot is a blog post, not a peer-reviewed paper** — CLAUDE.md's "cite papers not blogs" rule means it should be labeled as a project blog, not listed alongside arXiv papers.

4. **`davidjl` (23282) must be labeled GPT-2 vocabulary**, resolving DESIGN.md §7's open flag. In cl100k that ID = `821`, in o200k = `erten`. (Separately, ` davidjl` survives as cl100k token 99944 — a footnote, not the classic glitch.)

5. **`SmartyHeaderCode` exact ID = 99168 in cl100k** (no leading space). Resolves DESIGN.md §7's "verify exact ID" flag.

## Unverified / needs a real measurement before citing

- **`gpt-tokenizer` "~50KB"** — MEASURED 2026-05-20 (Week 1 `vite build`): "~50KB" is core-code-only. Eager-importing all three encodings + rank tables = one **3.4 MB raw / 1.6 MB gzipped** chunk. **RESOLVED via lazy-loading refactor (dynamic `import()` per encoding):** initial bundle is now **~20 KB gzipped**; rank tables are separate on-demand chunks — cl100k 438 KB gzip, o200k 1.0 MB, r50k(GPT-2) 203 KB — each fetched only when that tokenizer is first used. The core API (`tokenize`/`countTokens`) is now async; `loadEncoding()` can preload.
- **`llama3-tokenizer-js` "~1MB gzipped"** — README only states 3MB pre-gzip; gzipped figure unconfirmed. Zero-deps confirmed.
- **Xenova Claude "~68% accurate"** — now sourced to a Mar-2026 community benchmark (68% of samples within ±10%, MAE 12.48%), but it's a small community benchmark, not an Anthropic figure. Cut justification stands.
- **"Tuesday 8–10am Pacific" HN timing** — folklore, not data-backed. Don't present as fact.

## Wording caution (not an error)

- minbpe issue #11 is titled "Steal token visualisation code" and is framed around adopting tiktoken's `_educational.py`, not commissioning a standalone web app. The "the companion you asked for in Feb 2024" launch pitch is fair but should be worded so it doesn't overclaim.

---

## Critical verification pass — outcome (2026-05-20, independent re-check)

Three independent agents re-verified the above. Results:
- **Cold `tiktoken` re-run** (computed before reading the notes): all 16 token IDs, 3 vocab sizes, 7 special-token IDs, the 1,110 cl100k digit-token count, the unreachability round-trips, and the `\p{N}+` vs `\p{N}{1,3}` digit regex all reproduced **exactly — zero discrepancies.** Anomalous-token IDs are safe to ship as written.
- **Citation re-audit** (re-fetched primary sources): all 8 load-bearing citations confirmed (5 arXiv IDs, Frontiers DOI + all 5 fertility numbers, both HN counts, minbpe #11, tiktokenizer 1,601 stars). The "EACL 2026 'Measuring the Script Tax' is fabricated" finding was **independently re-confirmed** against the ACL Anthology EACL-2026 program. Cosmetic note: arXiv 2602.11174's page lists submission "19 Jan 2026" under a Feb-implying ID — an arXiv announcement-date artifact, the ID is genuinely valid and distinct.
- **Verdict: PROCEED to Week 1 scaffolding.** No live contradictions remain; all hard constraints (no backend, precompute-offline, Svelte-5-runes) are respected by the research.

## Open buildability gaps (NOT blockers for scaffolding — resolve before the named week)

1. ~~[Week 3 / §6] GPT-2 token-embedding extraction pipeline is unresearched.~~ **RESOLVED 2026-05-20 → [embedding-pipeline.md](./embedding-pipeline.md).** Full Python spec: tied `wte` 50257×768, cosine UMAP (`n_neighbors=15, min_dist=0.1, random_state=42`), packed Float32Array `.bin` (<1MB), kNN in 768D for the neighbor interaction. ⚠️ Anti-embarrassment: the "glitch tokens near centroid" claim holds for **GPT-2 small** but REVERSES for GPT-2 XL — scope the §6 copy to GPT-2 small. Bake the .bin once; UMAP isn't bit-reproducible across environments.
7. **[scrollytelling pass] Section-level lazy loading.** The core lazy-loads each tokenizer on first use, but §4 mounts all four `TokenizedText` columns at once, so visiting the page eagerly fetches every encoding chunk (incl. LLaMA-3's ~1.8 MB gzip). True savings need deferring a section's tokenizers until it scrolls into view (IntersectionObserver) — fold into the scrollytelling work. Initial JS bundle stays ~21 KB regardless; this is about on-demand data fetches.

2. ~~[Week 4 / §7] No per-model pricing data.~~ **RESOLVED 2026-05-20 → [pricing.md](./pricing.md).** Decided: build ABSOLUTE-dollar calculator (on-thesis) with a "prices as of \<date\>" disclaimer. Anthropic + GPT-4o/4o-mini + 3 LLaMA-3 hosts fetched live; legacy GPT-4/3.5 prices are FROM-MEMORY-flagged (those models are largely retired) — re-verify at launch. Input price is the headline lever.
3. ~~[§2] "frequency" tooltip has no data source.~~ **RESOLVED 2026-05-20 → [demo-data.md](./demo-data.md).** Ship **BPE merge rank as the commonness proxy** (it's free — already the token ID); label it "merge rank (≈ commonness)," NOT a fake %. Byte tokens (rank 0–255) are positional, not frequential — needs a UI caveat. Real corpus counts are a v2 option.
4. ~~[§4] Column-lineup inconsistency~~ **RESOLVED 2026-05-20: show ALL FOUR** (GPT-2 / cl100k / o200k / LLaMA-3) for the full 2019→modern progression. DESIGN.md §5 + §9 updated. Watch the 4-column mobile layout.
5. ~~[§5] Parallel multilingual sample sentences not sourced.~~ **RESOLVED 2026-05-20 → [demo-data.md](./demo-data.md).** Use **UDHR Article 1** — real OHCHR translations fetched verbatim for EN/KO/ZH/AR/RU/UK/JA (MIT-clean; UN permits unaltered reproduction with credit). Ready-to-paste JSON fixture in the note.
6. **Secondary-source cautions for prose:** ~~don't attribute "32k merges" to Sennrich; WordPiece merge-criterion formula unverified~~ **RESOLVED 2026-05-21 → [expansion-research.md](./expansion-research.md): Sennrich = 59.5k/89.5k merges (32k is LLaMA's vocab); WordPiece formula is HF's reconstruction consistent with Wu 2016 + longest-match inference.** Still: recompute any concrete CJK token counts locally rather than citing 56→18.

7. **Content-expansion research (2026-05-21):** all of tracks A–D backed by [expansion-research.md](./expansion-research.md) — verified citations for the frontier (BLT 2412.09871, H-Net 2507.07955, MEGABYTE, ByT5), quirks (strawberry 2505.14172, arithmetic 2402.14903, glitch-token GPT-2 ids), foundations (vocab scaling law Tao 2024 / 2407.13623), and the corrected fairness set (Petrov 2305.15425 "Between", Ahia 2305.13707, Rust 2012.15613, Lundin 2509.05486). Llama-3 digit grouping = 3-digit, NOT per-digit (that's Llama-1/Mixtral/Gemma).
