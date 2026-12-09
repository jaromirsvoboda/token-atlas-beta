# Inspiration & Technique Report for `token-atlas`

**Date:** 2026-10-17  
**Target:** `token-atlas` (*An Atlas of LLM Tokenization*) — Svelte 5 + Vite + TypeScript static interactive essay  
**Scope:** Transferable interactive-essay techniques mapped to specific `src/lib/*.svelte` components, whole-piece structural patterns, and a post-May-2026 competitor landscape audit.  
**Hard Constraints Checked Against Every Recommendation:** Fully client-side, static build (`npm run build`), zero backend, zero paid/live LLM API calls, 1880s cartographic atlas aesthetic (parchment `#f4efe6` / dark `#181613`, serif prose, rust `#b8442a`, sage `#3d6b58`, gold `#a67c2e`, slate `#4a6480`).

---

## 1. Top 10 Recommendations Ranked by Impact / Effort

Each recommendation below is ranked by **pedagogical & viral impact divided by engineering effort**, mapped to exact `token-atlas` component files, and verified against the project's static client-side constraints.

---

### Rank 1 — Curated Preset Chip Strip Above the 4-Way Comparison & Cost Textareas
- **Target Components:** `src/lib/TokenizerComparison.svelte` (§4 *The Same Text, Four Mapmakers*) and `src/lib/CostCalculator.svelte` (§8 *What It Costs You*)
- **Effort:** **S** (~45 lines of Svelte + importing the 8-item prompt catalog already specified in `DESIGN.md §6`)
- **Fits Hard Constraints:** **Yes** (100% static client-side string presets; updates `?text=` / `?cost=` URL state via `src/lib/urlState.ts`).
- **What It Is:** A horizontal row of 6–8 one-click specimen pills (`English prose`, `Python def`, `Minified JSON`, `Arithmetic`, `Hindi UDHR`, `CJK + Emoji`, `Whitespace trap`, `SolidGoldMagikarp`) placed directly above the primary `<textarea>` so readers can test high-contrast inputs with one click before typing their own.
- **Where Seen:**
  - **Transformer Explainer** (`https://poloclub.github.io/transformer-explainer/`) — places an immediate `Examples` preset selector right beside the custom prompt input so readers never face a blank-slate tax.
  - **BPE Tokenization Visualizer** (`https://www.bpe-visualizer.com/`) — places 4 preset buttons (`"Hello, world!"`, `"Machine Learning"`, `"ChatGPT is amazing!"`, `"The quick brown fox..."`) directly beneath `#input-text`.
  - **Context Lab Tokenization Demo** (`https://context-lab.com/llm-course/demos/tokenization/`) — provides 5 domain-specific sample buttons (`Simple Sentence`, `Morphology Rich`, `Numbers & Code`, `Multilingual`, `Contractions & Punctuation`) above the comparison grid.
  - Already proven inside `token-atlas` itself in `src/lib/WhatIsAToken.svelte` (`EXAMPLES` array), `src/lib/MultilingualTax.svelte` (`UDHR_SAMPLES`), and `src/lib/GlitchTokens.svelte` (`GLITCH_TOKENS`), yet missing from §4 (`TokenizerComparison.svelte`) and §8 (`CostCalculator.svelte`).
- **Why It Works:** Most HN and developer readers scan with their mouse before committing to typing on a keyboard (and on mobile, focusing a `<textarea>` pops up the virtual keyboard and obscures half the 4-column comparison grid). Curated presets guarantee the reader sees the exact edge cases where `gpt2`, `cl100k_base`, `o200k_base`, and `llama3` diverge most dramatically (e.g., 4-space Python indentation collapsing in `cl100k`/`o200k` vs shattering in `gpt2`, or Hindi shrinking by ~55% in `o200k`).
- **Exact Application to `token-atlas`:**
  1. In `src/lib/TokenizerComparison.svelte`, add a `<div class="examples" role="group" aria-label="Sample texts">` directly above `<textarea bind:value={text}>` using the same `.ex-btn` styling as `WhatIsAToken.svelte`, populated with the 8 prompts from `DESIGN.md §6` (plus a `"Copy link to this text"` button next to the presets that copies `window.location.href` since `writeParam('text', v)` is already wired).
  2. In `src/lib/CostCalculator.svelte`, add 4 workload presets above the prompt `<textarea>`: `RAG chunk (800 tok EN)`, `Multilingual support ticket (HI/JA)`, `Pretty JSON payload`, and `Agent system prompt (2k tok)` so the provider table immediately demonstrates real-world cost deltas.

---

### Rank 2 — Bartosz-Style Inline Prose Action Links (`button.prose-action`) That Drive Adjacent Widgets
- **Target Components:** `src/lib/BpeAnimation.svelte` (§3), `src/lib/NumberTokens.svelte` (§4), `src/lib/TokenizerInternals.svelte` (§5), `src/lib/VocabTradeoff.svelte` (§5), and `src/lib/CachingSimulator.svelte` (§8)
- **Effort:** **S** (~60 lines of Svelte/CSS across 5 components)
- **Fits Hard Constraints:** **Yes** (pure client-side reactive state mutations in Svelte 5 `$state()`).
- **What It Is:** Styled clickable phrases embedded directly inside the narrative `<p>` paragraphs (e.g., dashed rust underline with a subtle `▸` or `↺` glyph) that, when clicked, animate or jump the adjacent widget to the exact state described by the sentence.
- **Where Seen:**
  - **Bartosz Ciechanowski — *Mechanical Watch*** (`https://ciechanow.ski/mechanical-watch/`) — uses `<a href="#" onclick="gears_base2_f0(); return false;" class="link_button">slow things down</a>` and inline links that set the gear-train scrubber (`#gear_train5_sl0`) to specific mechanical phases.
  - **Bartosz Ciechanowski — *GPS*** (`https://ciechanow.ski/gps/`) — uses inline `<a class="link_button" onclick="map_sound4_f1()">running behind</a>` and `<a class="link_button" onclick="map_sound4_f2()">running ahead</a>` in the prose to snap the trilateration circles to the exact clock-bias error being discussed.
  - **Bartosz Ciechanowski — *Sound*** (`https://ciechanow.ski/sound/`) — uses `<a class="link_button" onclick="waveform_addition4_f0()">square pattern</a>` and `<a class="link_button" onclick="air_wave_2d_1_f1()">drag the slider to the end</a>` so the prose itself acts as a remote control for the figure.
  - **Amit Patel / Red Blob Games — *Introduction to the A* Algorithm*** (`https://www.redblobgames.com/pathfinding/a-star/introduction.html`) — embeds `<button class="hover" id="show-graphs2-waypoints">navigation meshes</button>` and `<button class="hover" id="show-graphs2-grid">grid graphs</button>` inside the paragraph text to swap the diagram layer below.
- **Why It Works:** Eliminates the "eye-jump tax" where a reader reads a claim in a paragraph, looks down at a complex widget, and has to hunt for the right slider value or input string to verify the claim. Clicking the sentence itself proves the claim in the figure.
- **Exact Application to `token-atlas`:**
  - **`BpeAnimation.svelte` (§3):** In the introductory prose, turn *"Step 1 merges `e + r`"* (`onclick={() => { pause(); step = 1; }}`), *"the first whole word `the`"* (`step = 4`), and *"watch punctuation and newlines merge"* into clickable `.prose-action` buttons that scrub `step` and flash the `.merge-info` banner.
  - **`NumberTokens.svelte` (§4):** In the prose *"Try typing `1000000` vs `999999`, or `2024` vs `2029`, or `3.14159`"*, make each number string a clickable `<button class="prose-action">` that sets `raw = '1000000'` (or toggles `withCommas = true`).
  - **`TokenizerInternals.svelte` (§5):** In the paragraph explaining `.+?` vs `.+`, add clickable triggers for `'   indented Python'` and `'訂閱を解約'` that load those strings into `text`.
  - **`VocabTradeoff.svelte` (§5):** Make *"small 1B model (`d = 2048`)"* and *"frontier 70B model (`d = 8192`, Russian)"* clickable in the prose to snap `dModel` and `lang`.
  - **`CachingSimulator.svelte` (§8):** Make *"a 1-call single-shot script"* (`requests = 1`, where Anthropic cache write costs +25% *more*) and *"a 500-turn agent loop"* (`requests = 500`, where caching saves ~84%) clickable in the prose.

---

### Rank 3 — Step-Synchronized Narrative Caption Strip in `BpeAnimation.svelte`
- **Target Component:** `src/lib/BpeAnimation.svelte` (§3 *Where Tokens Come From: BPE*)
- **Effort:** **S** (~40 lines in `BpeAnimation.svelte`)
- **Fits Hard Constraints:** **Yes** (uses existing `src/data/bpe-merges.json` data; zero extra bundle bytes).
- **What It Is:** A dynamic 1–2 line "Cartographer's Log" caption bar below the BPE scrubber that translates the current `step` number and merge pair (`a + b -> merged`) into a plain-English explanation of *why* this merge is happening at this stage of training (e.g., raw byte phase -> common digraphs `in`/`er`/`th` -> space-prefixed function words ` the`/` and` -> morphological suffixes `ing`/`ed` -> whole content words).
- **Where Seen:**
  - **Bartosz Ciechanowski — *Mechanical Watch*** (`https://ciechanow.ski/mechanical-watch/`) — beneath the 6-step escapement scrubber (`#gear_train5_sl0`), a dedicated caption container swaps between `#gear_train5_explainer1` through `#gear_train5_explainer6`, narrating the exact mechanical event at the current slider position.
  - **3Blue1Brown — *But what is a GPT?*** (`https://www.3blue1brown.com/lessons/gpt`) — pairs step-by-step scrubbing with synchronized prose captions so the viewer never watches an uncontextualized animation.
- **Why It Works:** Right now, `BpeAnimation.svelte` shows `merge: "e" + "r" (18x) -> "er"` and highlights `.tok--new` in rust, which shows *what* merged, but not the structural *pattern* of how BPE builds a vocabulary from bottom to top. A step-synchronized caption turns a passive animation into an aha-moment sequence.
- **Exact Application to `token-atlas`:**
  Add a derived `stepNarrative(step, currentMerge)` helper in `src/lib/BpeAnimation.svelte` rendered inside a `.bpe-narrative` strip below `.bpe-stats`:
  - `step === 0`: *"Raw UTF-8 bytes: every character is an isolated 1-byte token (657 tokens total). No words exist yet."*
  - `step` merging 2 single letters (e.g. `e + r`, `i + n`, `t + h`): *"Early merges (steps 1–10): BPE discovers the highest-frequency English letter pairs (digraphs) before forming any whole words."*
  - `step` merging a space `' '` with letters: *"Whitespace absorption: because spaces are frequent, BPE fuses the leading space directly onto common words (`␣the`, `␣to`), saving a token per word."*
  - `step` merging `\n\n` or punctuation: *"Structural merges: paragraph breaks (`⏎⏎`) collapse into a single token."*
  - `step >= 45`: *"Late merges: whole multi-syllable words (`Alice`, `thought`, `nothing`) crystallize into single tokens, compressing the passage by ~45%."*

---

### Rank 4 — Quadtree Hover Lookup, Centroid Crosshair & Cartographic Region Labels in `EmbeddingCloud.svelte`
- **Target Component:** `src/lib/EmbeddingCloud.svelte` (§7 *Terra Incognita: Glitch Tokens*)
- **Effort:** **M** (~110 lines of Canvas2D + pointer-move hit-testing in `src/lib/EmbeddingCloud.svelte`)
- **Fits Hard Constraints:** **Yes** (uses the already-fetched `/cloud/cloud.f32.bin` and `/cloud/cloud.meta.json`; no external libraries needed—a simple 64x64 spatial grid bucket or linear scan over 50,257 `Float32Array` points takes `<0.3ms` per `pointermove`).
- **What It Is:** Completing the three missing interactive layers of the 50,257-point GPT-2 UMAP canvas noted in `TODO.md`:
  1. **Hover/Tap nearest-token tooltip:** Moving the cursor (or dragging a finger) over any point in the 50,257-token cloud highlights the nearest token within a 10px radius and displays its token ID, decoded string, and distance percentile in the readout strip.
  2. **Marked Embedding Centroid (`⊕`):** Drawing a labeled cartographic crosshair at the mean centroid of the cloud where norms collapse (`SolidGoldMagikarp`, `davidjl`, `petertodd` cluster at `<1%` distance from centroid).
  3. **Faint Cartographic Region Labels ("Continents"):** Rendering italic serif watermarks (`LATIN WORDS`, `NUMBERS & YEARS`, `BYTE FALLBACK & CJK`, `CENTROID SINKHOLE`) on the canvas so the 50k point cloud reads as a map rather than an unlabeled scatter plot.
- **Where Seen:**
  - **Distill.pub — *Activation Atlas*** (`https://distill.pub/2019/activation-atlas/`) — turns a high-dimensional UMAP projection into an explorable map by combining spatial hover inspection, neighborhood zoom, and landmark annotations ("peninsulas" and "continents" of activation space).
  - **Brendan Bycroft — *LLM Visualization*** (`https://bbycroft.net/llm`) — makes every element of a dense weight/embedding structure inspectable on hover with immediate coordinate/value readouts.
- **Why It Works:** In `EmbeddingCloud.svelte` today, the `<canvas>` has zero pointer listeners (`pointermove`/`click`); the user can only click the 11 specimen buttons above the canvas, and the prose mentions *"distance from the embedding centroid"* (`pct` percentile) without drawing the centroid itself on the canvas. Adding pointer hover + the centroid crosshair + cartographic continent labels makes `EmbeddingCloud.svelte` the visual centerpiece of §7 and fulfills the "Atlas" title of the essay.
- **Exact Application to `token-atlas`:**
  In `src/lib/EmbeddingCloud.svelte`:
  - Compute the 2D mean `(cxMean, cyMean)` of the UMAP coordinates on load (or store the projected 768D centroid coordinate in `meta.json`) and draw a `--c-gold` compass crosshair labeled `EMBEDDING CENTROID`.
  - Add `onpointermove` and `onpointerdown` handlers on `<canvas bind:this={canvas}>` that scan `coords` (`50,257 * 2` floats takes ~0.18ms in JS) for the closest point within `12px`, draw a `--c-ink` ring around that point, and display `hoverToken: #id "token_str"` in `.cloud-readout` (Wait—note that `cloud.f32.bin` has `x, y` for all 50,257 token IDs, and since `gpt-tokenizer/model/gpt2` is already loaded in the app, `gpt2.decode([nearestId])` decodes *any* of the 50,257 points on the fly with **zero** extra data files!).
  - That `gpt2.decode([nearestId])` trick is a massive win: because `gpt-tokenizer` already ships the full 50,257 GPT-2 vocabulary in the bundle, `EmbeddingCloud.svelte` can decode any hovered point `[0..50256]` into its exact string and UTF-8 bytes without adding a single byte to `/public/cloud/`!

---

### Rank 5 — Cross-Column Token Alignment Highlighting in `TokenizerComparison.svelte` & `FourAlgorithms.svelte`
- **Target Components:** `src/lib/TokenizerComparison.svelte` (§4), `src/lib/FourAlgorithms.svelte` (§3), and `src/lib/TokenChips.svelte`
- **Effort:** **M** (~75 lines across `TokenChips.svelte` and `TokenizerComparison.svelte` / `FourAlgorithms.svelte`)
- **Fits Hard Constraints:** **Yes** (pure client-side character-offset interval overlap math).
- **What It Is:** When hovering (or tapping) a token chip in any of the 4 tokenizer columns (`gpt2`, `cl100k_base`, `o200k_base`, `llama3`), simultaneously highlight the corresponding token chip(s) in the other 3 columns that cover the same character/UTF-8 byte span `[startByte, endByte)` of the input string, and show how the other 3 tokenizers split that exact substring.
- **Where Seen:**
  - **Distill.pub — *Attention and Augmented Recurrent Neural Networks*** (`https://distill.pub/2016/augmented-rnns/`) — hovering a step in one sequence representation highlights the aligned tokens/states across the parallel representation.
  - **Amit Patel / Red Blob Games — *Introduction to the A* Algorithm*** (`https://www.redblobgames.com/pathfinding/a-star/introduction.html`) — synchronized side-by-side algorithm comparison diagrams (`#diagram-contour`, `#diagram-early-exit-false` vs `true`) where inspecting a step in one algorithm highlights the exact same coordinate in the competing algorithms.
  - **Jay Alammar — *The Illustrated Transformer*** (`https://jalammar.github.io/illustrated-transformer/`) — linked token-to-token attention lines showing how a single word maps across representations.
- **Why It Works:** In `TokenizerComparison.svelte` today, hovering a token chip in the `GPT-2` column shows its ID and bytes in the bottom `TokenInspector`, while the `cl100k`, `o200k`, and `LLaMA 3` columns sit static. On a 20-word prompt with 4 columns of chips, the reader has to visually count chips across columns to see where `1234567.89` or `你好` was split differently. Highlighting overlapping byte spans across all 4 columns at once makes cross-tokenizer comparison effortless.
- **Exact Application to `token-atlas`:**
  1. In `src/lib/tokenizers.ts` (or inside `TokenChips.svelte`), compute cumulative byte offsets `[byteStart, byteEnd)` for each `TokenPiece` (`offset += piece.bytes.length`).
  2. When `onHover(piece)` fires in `TokenizerComparison.svelte`, pass `activeByteRange = [piece.byteStart, piece.byteEnd]` down to all four `<TokenChips>` instances.
  3. Any chip in any column whose `[byteStart, byteEnd)` overlaps `activeByteRange` receives `.token--cohighlight` (a 2px `--c-gold` outline and slight elevation), immediately showing e.g. that hovering the single `o200k` chip `你好` lights up the two `cl100k` chips `你` + `好` and the four byte-fallback chips in `gpt2`!

---

### Rank 6 — Bret Victor / Tangle-Style Scrubbable Inline Assumptions in §8 Cost & Caching Prose
- **Target Components:** `src/lib/CachingSimulator.svelte` and `src/lib/CostCalculator.svelte` (§8 *What It Costs You*)
- **Effort:** **S–M** (~70 lines of Svelte)
- **Fits Hard Constraints:** **Yes** (pure client-side arithmetic).
- **What It Is:** Turning the numeric assumptions inside the explanatory prose of §8 into Bret Victor Tangle-style inline drag-scrubbable numbers (`.scrub-number` with a dotted bottom border and `ew-resize` cursor, plus click-to-edit / arrow-key support) that update the live dollar readouts right inside the sentence as well as the table/cards below.
- **Where Seen:**
  - **Bret Victor — *Explorable Explanations*** (`http://worrydream.com/ExplorableExplanations/`) — the `Proposition 21` vehicle license fee paragraph (`<span class="c_adjustableNumber">`) and the 2024 postscript (`http://worrydream.com/ExplorableExplanations/#update-2024`) defining an explorable explanation as *"a written argument whose assertions are backed by explorable computational models, whose facts, assumptions, and calculations are all visible and editable."*
  - **Bartosz Ciechanowski — *GPS*** (`https://ciechanow.ski/gps/`) — inline adjustable parameters connected directly to the prose argument.
- **Why It Works:** In `CostCalculator.svelte` today, the prose says *"Pricing is per million input tokens..."* and only computes input cost (`tokens * requests / 1e6 * inputPerM`), completely ignoring `outputPerM` even though `src/data/pricing.json` already ships `outputPerM` for every single model! Letting the reader scrub or toggle an inline assumption—*"Assuming **[1,000 requests/day]** and **[250 output tokens]** per response..."*—makes `outputPerM` useful, exposes why output tokens cost 3×–5× more than input tokens, and embodies Bret Victor's Reactive Document pattern.
- **Exact Application to `token-atlas`:**
  - In `src/lib/CostCalculator.svelte`, add an `outputTokens` state (default `0` or `200`) and a toggle/scrubber in the control row (`+ Output tokens: [0 / 200 / 1,000]`) so the `Cost` column shows `Input + Output ($X)` using the existing `m.outputPerM` field in `src/data/pricing.json`.
  - In `src/lib/CachingSimulator.svelte`, add a live break-even sentence above the 3 result cards: *"With a **[4,000]-token** cached prefix and **[180]-token** user turn across **[100] requests**, Anthropic's 1.25× write surcharge breaks even on **request #2** and saves **$X.XX (Y%)** overall."*

---

### Rank 7 — Distill-Style Hover/Tap Citation & Footnote Popovers (`Cite.svelte`) Replacing Raw `arXiv` Strings
- **Target Components:** New `src/lib/Cite.svelte` used in `src/lib/SpellItOut.svelte` (§1), `src/lib/NumberTokens.svelte` (§4), `src/lib/VocabTradeoff.svelte` (§5), `src/lib/MultilingualTax.svelte` (§6), `src/lib/ByteVsSubword.svelte` (§9), and `src/lib/Credits.svelte`
- **Effort:** **S** (~65 lines for `Cite.svelte` + replacing ~7 raw parenthetical strings)
- **Fits Hard Constraints:** **Yes** (static metadata dictionary in `src/data/citations.ts`; zero external requests).
- **What It Is:** Replacing the raw, unlinked parenthetical strings currently scattered through the prose—such as `(Ahia et al. 2023; Petrov et al. 2023)` in `MultilingualTax.svelte`, `(Singh & Strouse 2024)` in `NumberTokens.svelte`, `(arXiv:2505.14172)` in `SpellItOut.svelte`, `(Tao et al., 2024)` in `VocabTradeoff.svelte`, and `(arXiv:2412.09871)` / `(arXiv:2507.07955)` in `ByteVsSubword.svelte`—with compact, cartographic superscript/bracket badges (e.g. `[Petrov 23]`) that display a parchment tooltip card on hover/tap with the full paper title, authors, venue, 1-sentence finding, and clickable `https://arxiv.org/abs/...` link.
- **Where Seen:**
  - **Distill.pub — *Feature Visualization*** (`https://distill.pub/2017/feature-visualization/`), ***Why Momentum Really Works*** (`https://distill.pub/2017/momentum/`), and ***Attention and Augmented RNNs*** (`https://distill.pub/2016/augmented-rnns/`) — Distill's signature `<dt-cite>` / `<d-cite>` web component renders a hover popover with full bibliographic details and a direct link without forcing the reader to scroll to the bottom of the page.
  - **3Blue1Brown Web Lessons** (`https://www.3blue1brown.com/lessons/gpt`) — inline underlined concept/reference buttons (`button.font-serif.underline`) that open contextual popovers in place.
- **Why It Works:** Raw `(arXiv:2505.14172)` text in serif prose looks like an unfinished draft and isn't even a clickable `<a>` tag today. Distill-style citation popovers immediately signal academic rigor to HN/ML readers while keeping the reading flow uninterrupted.
- **Exact Application to `token-atlas`:**
  Create `src/lib/Cite.svelte` taking `id` (`"petrov2023"`, `"ahia2023"`, `"singh2024"`, `"tao2024"`, `"rumbelow2023"`, `"land2024"`, `"pagnoni2024"`, `"hwang2025"`, `"spell2025"`). Render `<span class="cite-wrap"><a href={cite.url} target="_blank" rel="noopener">[{cite.short}]</a><span class="cite-popover" role="tooltip">...</span></span>` styled with `--c-bg-elevated` and `--c-border`. Also list the full bibliography in `Credits.svelte` under a new Roman numeral `IV · Primary Literature`.

---

### Rank 8 — Device-Adaptive Touch/Hover Copy & Tap-to-Pin Token Inspection for Mobile
- **Target Components:** `src/lib/TokenInspector.svelte`, `src/lib/TokenChips.svelte` (used in §§1, 2, 4, 7), and `src/lib/AtlasNav.svelte`
- **Effort:** **S** (~55 lines across `TokenInspector.svelte`, `TokenChips.svelte`, and `AtlasNav.svelte`)
- **Fits Hard Constraints:** **Yes** (pure CSS `@media (hover: none)` + pointer/click toggle state).
- **What It Is:**
  1. **Tap-to-pin on `TokenChips.svelte` + adaptive prompt in `TokenInspector.svelte`:** Currently, `TokenInspector.svelte` hardcodes `"hover a token to inspect its ID and UTF-8 bytes"`, and `TokenChips.svelte` clears `hover = null` on `onmouseleave` and `onblur`. On touch devices (or desktop users who want to copy a token ID), tapping a chip should *pin* it in the inspector (with a subtle `.token--pinned` border) until another chip is tapped or the user taps outside, and the empty prompt should read `"tap a token..."` on `(hover: none) and (pointer: coarse)` devices.
  2. **Mobile compact progress pill in `AtlasNav.svelte`:** Currently `@media (max-width: 1149px)` sets `.atlas-nav { display: none; }`, leaving readers on laptops `<1150px`, tablets, and phones with zero indication of where they are in a 10-section essay or how to jump to §7 Glitch Tokens or §8 Cost.
- **Where Seen:**
  - **Bartosz Ciechanowski — *Sound*** (`https://ciechanow.ski/sound/`) — uses `<span class="click_word">click with your mouse</span>` vs `<span class="tap_word">press with your fingers</span>` switched via device capability so mobile readers are never told to "hover" or "click with your mouse".
  - **Distill.pub — *Communicating with Interactive Articles*** (`https://distill.pub/2020/communicating-with-interactive-articles/`) — highlights touch-target pinning and responsive navigation fallback as essential for long-form interactive articles read from social feeds on mobile.
- **Why It Works:** Over 40% of Hacker News / social traffic arrives on viewports narrower than `1150px` (including split-screen desktop windows and phones). Telling touch users to "hover a token" and hiding the entire 10-chapter navigation rail below `1150px` degrades both usability and orientation.
- **Exact Application to `token-atlas`:**
  - In `src/lib/TokenChips.svelte`, add `let pinned = $state<TokenPiece | null>(null)` and toggle `pinned` on `onclick`; emit `hover ?? pinned` to `onHover`.
  - In `src/lib/TokenInspector.svelte`, use CSS or `matchMedia('(hover: none)')` to show `"tap a token to inspect its ID and UTF-8 bytes"` on touch devices and add a 1-click copy button for the token ID when pinned.
  - In `src/lib/AtlasNav.svelte`, instead of `display: none` below `1149px`, render a compact sticky top/bottom bar (`§4 · Four Mapmakers ▾`) with a `<select>` or drawer that jumps to any of the 10 sections.

---

### Rank 9 — Interactive Cross-Reference Links & "Jump to Live Demo" Presets in `FieldGuide.svelte` (§10)
- **Target Component:** `src/lib/FieldGuide.svelte` (§10 *The Field Guide*) and `src/lib/urlState.ts`
- **Effort:** **S** (~45 lines in `src/lib/FieldGuide.svelte`)
- **Fits Hard Constraints:** **Yes** (client-side anchor links + custom event or URL state dispatch).
- **What It Is:** Turning §10 *The Field Guide* from a static wall of 7 text items into an interactive synthesis & launchpad:
  1. Make every `<span class="guide-ref">§2, §8</span>` badge a clickable anchor link (`<a href="#what-is-a-token">§2</a>`, `<a href="#cost">§8</a>`).
  2. Add a `"Test this rule ↑"` action link on each of the 7 rules that scrolls smoothly to the relevant widget *and* loads the exact demonstration input (e.g., Rule 03 *"Format numbers for the tokenizer"* jumps to `#comparison` / `NumberTokens.svelte` with `1,234,567`; Rule 04 *"Minify structured data in prompts"* jumps to `#cost` / `StructuredTax.svelte` and triggers minification; Rule 06 *"Sanitize untrusted input for anomalous tokens"* jumps to `#anomalous` / `GlitchTokens.svelte` with `SolidGoldMagikarp` selected).
  3. Add a `"Copy Field Guide as Markdown"` button in the §10 header so developers can paste the 7 rules straight into their team's engineering wiki or PR description.
- **Where Seen:**
  - **Nicky Case — *The Evolution of Trust*** (`https://ncase.me/trust/words.html`) — concludes by synthesizing the 3 rules of game theory and directly linking each takeaway back to the sandbox modes so the ending reinforces the interactive models.
  - **Amit Patel / Red Blob Games — *Introduction to the A* Algorithm*** (`https://www.redblobgames.com/pathfinding/a-star/introduction.html`) — ends with a structured summary comparison table and direct links back to the specific interactive sections and code implementations.
- **Why It Works:** Currently in `src/lib/FieldGuide.svelte`, the `<span class="guide-ref">{it.section}</span>` tags (`§2, §8`, `§6, §8`, `§4`, `§8`, `§7`, `§1, §4`) are plain non-interactive `<span>` elements! Readers who jump to §10 (or finish the essay and want to revisit a proof) cannot click `§4` or `§8` to go there. Making §10 both a clickable index and a copyable developer checklist turns the ending into a high-utility bookmark.
- **Exact Application to `token-atlas`:**
  In `src/lib/FieldGuide.svelte`, change `section: '§2, §8'` into structured refs `refs: [{ label: '§2', href: '#what-is-a-token' }, { label: '§8', href: '#cost' }]`, render them as `<a class="guide-ref" href={r.href}>{r.label}</a>`, and add a `"Copy 7 Rules (Markdown)"` button at the top of `.guide-list`.

---

### Rank 10 — Shareable Deep-Link Permalinks (`#section?text=...`) + Pre-Rendered Atlas Social Card (`og-card.png`)
- **Target Components:** `src/lib/urlState.ts`, `src/App.svelte`, `src/lib/TokenizerComparison.svelte` (§4), `src/lib/MultilingualTax.svelte` (§6), `src/lib/CostCalculator.svelte` (§8), and `index.html`
- **Effort:** **S** (~60 lines of TS/Svelte + 1 static 1200x630 PNG in `public/og-card.png`)
- **Fits Hard Constraints:** **Yes** (uses browser `URLSearchParams` + `navigator.clipboard.writeText` + static `og:image` asset in `public/`).
- **What It Is:**
  1. **Visible `"Copy link to this view"` button** on §4 (`TokenizerComparison.svelte`), §6 (`MultilingualTax.svelte`), and §8 (`CostCalculator.svelte`) that copies a full URL including the section hash (`https://.../?text=...#comparison` or `?lang=my&enc=o200k#multilingual` or `?cost=...#cost`) so someone sharing a wild tokenization quirk on HN/X/Slack sends readers directly to that section with that exact text preloaded.
  2. **OpenGraph & Twitter Card metadata in `index.html`:** Currently `index.html` has only `<title>` and `<meta name="description">`—zero `og:title`, `og:description`, `og:image`, or `twitter:card` tags! Adding a static 1200×630 parchment-styled social card (`public/og-card.png`) showing `"strawberry" -> [str][aw][berry]` alongside the 4-tokenizer comparison and Hunt-Lenox dragon plate ensures rich embeds on Hacker News, Lobsters, Bluesky, X, Slack, and Discord.
- **Where Seen:**
  - **Tiktokenizer** (`https://tiktokenizer.vercel.app/`) — syncs model state to URL query parameters (`?model=...`) so links open the exact tokenizer view.
  - **The Pudding — *How the Words We Teach English Language Learners Changed*** (`https://pudding.cool/2026/07/essential-words`) and **Distill — *Activation Atlas*** (`https://distill.pub/2019/activation-atlas/`) — pair full `og:image` / `twitter:card` (`summary_large_image`, 1200×630) metadata with deep-linkable section anchors.
  - **Simon Willison — *Understanding GPT tokenizers*** (`https://simonwillison.net/2023/Jun/8/gpt-tokenizers/`) — uses a high-contrast `og:image` (`gpt-token-encoder-decoder.jpg`) showing English vs Spanish vs Japanese token chips right in the social preview card.
- **Why It Works:** `src/lib/urlState.ts` *already* writes `?text=` and `?cost=` to `window.history.replaceState` when the user types in §4 or §8! However, two things prevent this feature from driving viral sharing: (a) there is no UI button telling the user that their input is encoded in the URL or scrolling to `#comparison`/`#cost` when `?text=`/`?cost=` is present on initial page load, and (b) `index.html` lacks OpenGraph tags.
- **Exact Application to `token-atlas`:**
  - In `src/App.svelte` (or `urlState.ts`), on initial mount, if `readParam('text')` is non-empty and `location.hash` is empty, smoothly scroll to `#comparison` (or if `readParam('cost')` is non-empty, scroll to `#cost`).
  - Add a subtle `"Copy permalink ⎘"` button in the top-right header of `TokenizerComparison.svelte`, `MultilingualTax.svelte` (syncing `?lang=`), and `CostCalculator.svelte`.
  - Add `og:title`, `og:description`, `og:image`, and `twitter:card` (`summary_large_image`) tags to `index.html`.

---

## 2. Per-Section Ideas Table (`src/lib/*.svelte`)

Every section and component in `token-atlas` was audited against our corpus of interactive essays. All ideas below strictly obey the static, client-side, zero-backend, zero-API-call constraints.

| Section & Component File | Current Behavior in `token-atlas` | Concrete Transferable Technique | Source URL(s) | Effort | Fits Constraints? |
| :--- | :--- | :--- | :--- | :---: | :---: |
| **Global Masthead & Layout**<br>`src/App.svelte`<br>`index.html` | Title, subtitle, 3-item `meta-strip` (`Client-side · Four tokenizers · 2026 pricing`), compass SVG, and lede paragraph. No OG tags in `index.html`. | **1. "Atlas Legend" micro-preview strip:** Below the lede or inside §1, add a 4-item visual jump-strip previewing the 4 acts (*I. Subword Mechanics*, *II. The Four Mapmakers*, *III. Linguistic & Glitch Anomalies*, *IV. API Economics*).<br>**2. Rich OG/Twitter card tags** in `index.html` + auto-scroll on `?text=` / `?cost=` deep links. | `https://distill.pub/2016/augmented-rnns/` (`#previews` strip)<br>`https://pudding.cool/2026/07/essential-words` (OG metadata) | **S** | **Yes** (static HTML/CSS + client-side URL hash handling) |
| **Global Navigation**<br>`src/lib/AtlasNav.svelte` | Fixed left rail (`>= 1150px`) with `IntersectionObserver` active state; completely hidden (`display: none`) below `1150px`. | **1. Reading progress bar / chapter ticks:** Add a 1px vertical `--c-accent` progress fill along the left rail.<br>**2. Mobile/tablet sticky bar (`<1150px`):** Replace `display: none` with a compact top/bottom bar showing current `§N · Title` and a `<select>` chapter jumper. | `https://distill.pub/2020/communicating-with-interactive-articles/`<br>`https://www.3blue1brown.com/lessons/gpt` | **S** | **Yes** (pure CSS + existing `active` state in `AtlasNav.svelte`) |
| **Shared Token Primitives**<br>`src/lib/TokenChips.svelte`<br>`src/lib/TokenInspector.svelte`<br>`src/lib/TokenizedText.svelte` | Flush colored chips (`--tok-0..5`), `.token--bytes` dashed rust styling, 1-line reserved `TokenInspector` strip (`hover a token...`). | **1. Tap-to-pin selection** on click/tap so mobile users and desktop copy-pasters can lock a token in `TokenInspector.svelte`.<br>**2. Device-adaptive copy:** Switch `"hover a token..."` to `"tap a token..."` on `(hover: none)` devices.<br>**3. Token ID Toggle:** Optional subtle toggle to show integer IDs directly as superscripts/sub-labels under chips (like Simon Willison's & Tiktokenizer's views). | `https://ciechanow.ski/sound/` (`.click_word` / `.tap_word`)<br>`https://simonwillison.net/2023/Jun/8/gpt-tokenizers/`<br>`https://tiktokenizer.vercel.app/` | **S** | **Yes** (pure Svelte 5 `$state` + CSS media queries) |
| **§1 · The Strawberry**<br>`src/lib/StrawberryHook.svelte`<br>`src/lib/SpellItOut.svelte` | Live `cl100k` textarea (`How many R's...`), dynamic callout for token `#73700`, and 3-line `SpellItOut` showing `␣strawberry` (`1 tok`) vs `"strawberry"` (`3 tok`). | **1. "See what the LLM sees" Integer Blindfold toggle:** A button in `StrawberryHook.svelte` that flips the chips from strings (`["How", " many", ..., " strawberry", "?"]`) to raw integers (`[4438, 1690, ..., 73700, 30]`) with all letters hidden, asking *"How many R's are in `73700`?"*<br>**2. One-click "Fix the prompt" button** in `SpellItOut.svelte` that appends `s-t-r-a-w-b-e-r-r-y` (`[82, 1280, 81, 675, 452, 81, 3602]`), visibly exposing all three `r` tokens. | `https://ncase.me/trust/words.html` (experiential puzzle before explanation)<br>`https://distill.pub/2020/communicating-with-interactive-articles/` | **S** | **Yes** (uses existing `cl100k` pieces array) |
| **§2 · What Is a Token?**<br>`src/lib/WhatIsAToken.svelte` | Input `'café 🍓 𠜎'`, 6 example buttons, `chars` / `UTF-8 bytes` / `tokens (o200k)` counters, `TokenizedText`, static boundary-marker table (`Ġ`, `▁`, `##`). | **1. 3-Layer Stacked Alignment Ribbon (Characters ↔ UTF-8 Hex ↔ Tokens):** For short inputs (`<= 32` chars), render 3 aligned horizontal tracks showing how `🍓` (1 grapheme) expands into 4 UTF-8 hex bytes (`F0 9F 8D 93`) and then groups into `o200k` token(s) vs `gpt2` byte-fallback tokens.<br>**2. Interactive Boundary Marker Switcher:** Clicking the `Ġ`, `▁`, or `##` rows in the `.markers` table re-renders the current input using that exact marker convention (`Ġworld`, `▁world`, `token`, `##ization`). | `http://worrydream.com/ExplorableExplanations/` (synchronized multi-level representations)<br>`https://www.redblobgames.com/pathfinding/a-star/introduction.html` | **M** | **Yes** (uses `TextEncoder` + existing tokenizers) |
| **§3 · Where Tokens Come From: BPE**<br>`src/lib/BpeAnimation.svelte`<br>`src/lib/FourAlgorithms.svelte` | 60-step BPE scrubber over Alice in Wonderland (`bpe-merges.json`) + 3-column `BPE` / `WordPiece` / `Unigram` comparison on `DEMO_WORDS`. | **1. Step-synchronized narrative caption strip** below `.bpe-controls` explaining *what linguistic structure* is emerging at the current step (`digraphs` -> `space-prefixed function words` -> `suffixes` -> `whole words`).<br>**2. Inline prose action links** (`step = 1`, `step = 4`, `step = 60`) in the §3 text.<br>**3. Live Compression Sparkline** next to `tokens.length` showing the steep initial drop and diminishing returns.<br>**4. Scoring badge in `FourAlgorithms.svelte`:** Show the decision criterion under each column header (`max count(a,b)`, `max count(a,b)/[count(a)count(b)]`, `min ΔL removal loss`). | `https://ciechanow.ski/mechanical-watch/` (`#gear_train5_explainer1..6`)<br>`https://context-lab.com/llm-course/demos/tokenization/` (BPE Step-by-Step frequency bars) | **S** | **Yes** (uses existing `bpe-merges.json` and `four-algos.json`) |
| **§4 · The Same Text, Four Mapmakers**<br>`src/lib/TokenizerComparison.svelte`<br>`src/lib/NumberTokens.svelte` | 4-column grid (`gpt2`, `cl100k`, `o200k`, `llama3`) synced to `?text=`, plus `NumberTokens.svelte` with comma toggle. | **1. Curated 8-item preset bar** above the §4 `<textarea>` (from `DESIGN.md §6`) + `"Copy permalink ⎘"` button.<br>**2. Cross-column byte-span co-highlighting:** Hovering a chip in one column highlights the overlapping token(s) in the other 3 columns.<br>**3. Arithmetic Alignment Callout in `NumberTokens.svelte`:** Add preset pills (`1000000`, `999999`, `381 + 492`, `2024 vs 2029`) and color-code digit groups by power-of-10 alignment (highlighting when `1234567` splits as `123|456|7` left-to-right vs `1|234|567` right-to-left with commas). | `https://poloclub.github.io/transformer-explainer/` (preset bar)<br>`https://distill.pub/2016/augmented-rnns/` (cross-view hover linking) | **M** | **Yes** (client-side byte-offset overlap + static presets) |
| **§5 · Under the Hood: Why the Counts Differ**<br>`src/lib/TokenizerInternals.svelte`<br>`src/lib/RegexPlayground.svelte`<br>`src/lib/VocabTradeoff.svelte` | `cl100k` vs `o200k` split view, collapsible `<details>` regex formulas, `RegexPlayground` inside `<details class="expedition">`, and `VocabTradeoff` (`d_model` slider). | **1. Annotated Regex Clause Highlighter in `RegexPlayground.svelte`:** Color-code each pre-tokenized chunk by *which branch* of the regex matched it (`contraction`, `letter-run`, `1–3 digits`, `whitespace run`, `punctuation`) and highlight the matching sub-clause in the regex formula above on hover!<br>**2. Preset model markers on the `VocabTradeoff.svelte` slider:** Add clickable ticks on the `d_model` slider for `GPT-2 Small (768)`, `Llama-3 8B (4096)`, and `Llama-3 70B (8192)`. | `https://ciechanow.ski/mechanical-watch/` (color-coded prose/formula spans matched to figure elements)<br>`https://www.redblobgames.com/pathfinding/a-star/introduction.html` | **M** | **Yes** (named capturing groups or branch-by-branch JS `RegExp` matching in `RegexPlayground.svelte`) |
| **§6 · The Multilingual Tax**<br>`src/lib/MultilingualTax.svelte` | UDHR Article 1 across languages sorted by `ratioVsEnglish` (`1.0×`–`N×`), `GPT-4` / `GPT-4o` / `GPT-2` toggle, token chips, and context-window % callout. | **1. Delta / " GPT-4 -> GPT-4o Improvement" badge:** When toggling between `GPT-4 (cl100k)` and `GPT-4o (o200k)`, show the percentage drop badge (`-56% tokens in Hindi`) on each language button so the reader sees *which* languages `o200k` rescued and which (like Burmese/Amharic) still pay a heavy tax.<br>**2. Inline Horizontal Bar Strip:** Render a subtle background progress bar inside each `.lang-btn` proportional to `ratioVsEnglish` so the button grid doubles as a visual bar chart. | `https://pudding.cool/2026/07/essential-words`<br>`https://distill.pub/2020/communicating-with-interactive-articles/` | **S** | **Yes** (pure CSS linear-gradient bar inside `.lang-btn` + precomputed `cl100k` vs `o200k` ratio) |
| **§7 · Terra Incognita: Glitch Tokens**<br>`src/lib/GlitchTokens.svelte`<br>`src/lib/EmbeddingCloud.svelte` | Plate VII specimen cards (`№ 01..`) with live `cl100k` re-tokenization, plus 50,257-point UMAP `<canvas>` in `EmbeddingCloud.svelte`. | **1. Quadtree/Flat-Scan Hover Lookup on `EmbeddingCloud.svelte`:** Decode any hovered point `[0..50256]` live via `gpt2.decode([id])`, draw a highlight ring, and show its text + norm percentile.<br>**2. Draw the Embedding Centroid (`⊕`) and Cartographic Region Watermarks** on the `<canvas>`.<br>**3. Bidirectional linking between `GlitchTokens.svelte` and `EmbeddingCloud.svelte`:** Clicking a specimen card in `GlitchTokens.svelte` automatically selects and highlights that token in `EmbeddingCloud.svelte` below. | `https://distill.pub/2019/activation-atlas/` (spatial hover, landmark labels)<br>`https://simonwillison.net/2023/Jun/8/gpt-tokenizers/` (`davidjl` centroid explanation) | **M** | **Yes** (uses existing `/cloud/cloud.f32.bin` + bundled `gpt-tokenizer/model/gpt2` decoder) |
| **§8 · What It Costs You**<br>`src/lib/CostCalculator.svelte`<br>`src/lib/StructuredTax.svelte`<br>`src/lib/CachingSimulator.svelte` | Provider pricing table (`pricing.json` + live LiteLLM overlay), JSON `Minify` demo (`StructuredTax`), and OpenAI vs Anthropic `CachingSimulator`. | **1. Output-token slider / toggle in `CostCalculator.svelte`:** Use the already-present `outputPerM` field in `src/data/pricing.json` so readers can see input + output cost.<br>**2. "Pretty vs Minified vs YAML/CSV" tab in `StructuredTax.svelte`:** Add a 1-click comparison showing JSON (pretty) vs JSON (minified) vs compact CSV/TSV for the same 2-item array.<br>**3. Break-even callout in `CachingSimulator.svelte`:** Explicitly highlight when `requests === 1` on Anthropic makes caching *more expensive* (`-25%` loss due to `1.25×` write fee) vs `requests >= 2` where savings turn positive. | `http://worrydream.com/ExplorableExplanations/` (Tangle reactive calculators)<br>`https://github.com/niieani/gpt-tokenizer` (`estimateCost` model pricing pattern) | **S** | **Yes** (uses `outputPerM` already in `src/data/pricing.json`) |
| **§9 · Is Tokenization on Its Way Out?**<br>`src/lib/FrontierTimeline.svelte`<br>`src/lib/ByteVsSubword.svelte` | 8-node horizontal timeline (`1994..2025`) + 3-lane `characters` / `tokens (o200k)` / `UTF-8 bytes` comparison (`ByteVsSubword.svelte`). | **1. Interactive Dynamic Patching Overlay (BLT / H-Net preview) in `ByteVsSubword.svelte`:** Add a 4th lane or toggle (`Dynamic Byte Patches — BLT style`) that groups the UTF-8 byte lane at high-entropy boundaries (whitespace, punctuation, script transitions), visually bridging *why* 2024–2025 byte-level models don't pay the full `3.8×` compute penalty on every byte.<br>**2. Prev/Next keyboard & button stepping** on `FrontierTimeline.svelte`. | `https://distill.pub/2016/augmented-rnns/`<br>`https://poloclub.github.io/transformer-explainer/` | **S–M** | **Yes** (heuristic entropy/boundary grouping on the UTF-8 byte array; clearly labeled as a conceptual illustration) |
| **§10 · The Field Guide**<br>`src/lib/FieldGuide.svelte`<br>`src/lib/Credits.svelte` | 7 numbered rules with static `<span>` section refs (`§2, §8`) + `Credits.svelte` footer. | **1. Clickable section anchor pills (`<a href="#cost">§8</a>`) + `"Try in §4 ↗"` deep links** that load the rule's proof into the target widget.<br>**2. `"Copy Field Guide as Markdown"` button** for developers.<br>**3. Primary Literature (`IV`) section in `Credits.svelte`** paired with `Cite.svelte` popovers. | `https://ncase.me/trust/words.html`<br>`https://www.redblobgames.com/pathfinding/a-star/introduction.html`<br>`https://distill.pub/2017/momentum/` | **S** | **Yes** (pure client-side anchor navigation + `navigator.clipboard`) |

---

## 3. Whole-Piece Patterns from Acclaimed Interactive Essays

Beyond individual widgets, the best explorable explanations share seven structural patterns that govern how a piece opens, paces its cognitive load, integrates prose with figures, adapts to mobile, and gets shared.

### 3.1 How the Best Pieces Open (First Screen / Above the Fold)
Acclaimed interactive essays never open with a dry textbook definition ("Tokenization is the process of converting a sequence of characters into integer IDs..."). They open with an **immediate, playable cognitive dissonance** inside the first viewport:
- **Bartosz Ciechanowski — *Mechanical Watch* & *GPS*** (`https://ciechanow.ski/mechanical-watch/`, `https://ciechanow.ski/gps/`): Opens with a clean title, a 2-sentence hook grounded in a concrete physical object, and an interactive canvas right at the top of the column—zero splash screen, zero cookie banner, zero sign-up chrome.
- **Nicky Case — *The Evolution of Trust*** (`https://ncase.me/trust/words.html`): Opens with a 1-minute historical paradox (*"Why, even in peacetime, do friends become enemies? And why, even in wartime, do enemies become friends?"*) and immediately puts the reader in front of the coin machine (`THE GAME OF TRUST: You have one choice...`) before defining "payoff matrix" or "Nash equilibrium."
- **The Pudding — *How the Words We Teach English Language Learners Changed*** (`https://pudding.cool/2026/07/essential-words`): Opens with a kinetic typographic field of added/removed words behind the title card so the medium itself previews the dataset on frame one.
- **Distill.pub — *Attention and Augmented RNNs*** (`https://distill.pub/2016/augmented-rnns/`): Immediately below the opening paragraph, renders a 4-column visual preview strip (`#previews`) with thumbnail diagrams linking to the 4 core mechanisms of the essay.
- **How this applies to `token-atlas` (`src/App.svelte` + `src/lib/StrawberryHook.svelte`):**
  `token-atlas` already nails the narrative hook by opening with §1 *The Strawberry* (`StrawberryHook.svelte`). To sharpen the first screen even further:
  1. Add the **Integer Blindfold toggle** (`Show as strings` ↔ `Show as model token IDs [4438, 1690, ..., 73700, 30]`) inside `StrawberryHook.svelte` so the reader *viscerally experiences* why a model staring at integer `73700` cannot count its `r`'s.
  2. Add a compact 4-part **Atlas Contents strip** (`I. Subword Mechanics §§1–3` · `II. Four Mapmakers §§4–5` · `III. Taxes & Glitches §§6–7` · `IV. API Economics & Frontier §§8–10`) below the masthead lede in `src/App.svelte` so readers on all screen sizes see the scope of the expedition immediately.

### 3.2 How They Pace and Transition Between Sections
Long-form interactive essays (~15–25 minutes reading time) risk "widget fatigue" if every section has the same visual weight and interaction density.
- **Nicky Case — *Parable of the Polygons*** (`https://ncase.me/polygons/`): Uses the **"Start Small, Build Big" rhythm**:
  1. First, a tiny 3-item static/micro-interactive rule (`mini_unhappy`, `mini_happy`, `mini_bored`).
  2. Next, a manual single-step sandbox (`manual.html`) where the reader drags individual shapes by hand.
  3. Next, an automated simulation (`automatic.html`) where a slider sweeps the parameter space (`0%..100%` bias).
  4. Finally, a real-world synthesis and takeaway.
- **Bartosz Ciechanowski — *Sound*** (`https://ciechanow.ski/sound/`): Alternates between **high-agency sandboxes** (multi-slider wave synthesizers) and **calm, single-slider isolating figures** that answer the exact question raised at the end of the previous sandbox. Every section ends with a **bridge question** that motivates the next section's mechanism.
- **How this applies to `token-atlas` (`src/App.svelte`):**
  `token-atlas` has a strong 10-section arc, and its 3 archival `<Plate>` engravings (§3 Jost Amman typefounder, §6 Berghaus 1892 language map, §7 Hunt-Lenox 1510 dragon globe) act as natural "chapter plates" that reset visual fatigue. Two pacing refinements will strengthen transitions:
  1. **Explicit Question-Bridge Closers at the end of §§2, 4, 5:** Ensure the final sentence of §2 asks *"How does an algorithm decide that `strawberry` is one token while `strawberries` is two?"* (leading into §3 BPE), and the final sentence of §4 asks *"Why did GPT-4o's tokenizer cut non-English token counts in half while GPT-4's shattered them?"* (leading into §5 `TokenizerInternals.svelte`).
  2. **Differentiate primary vs secondary widgets:** §4 (`TokenizerComparison.svelte`), §7 (`EmbeddingCloud.svelte`), and §8 (`CostCalculator.svelte`) are full-column "anchor" sandboxes, whereas `SpellItOut.svelte` (§1) and `StructuredTax.svelte` (§8) are quick supporting proofs—giving the primary anchor sandboxes a distinct double-ruled cartographic frame (`border: 2px double var(--c-border)`) establishes clear visual hierarchy.

### 3.3 How They Handle "You Can Skip This" Depth (Progressive Disclosure)
Readers arrive with different backgrounds: some want the intuition and API cost rules; others want the exact Python `regex` lookahead syntax or the Unigram EM loss formula.
- **Distill.pub — *Why Momentum Really Works*** (`https://distill.pub/2017/momentum/`): Keeps the main narrative readable with interactive eigenvalue sliders, while placing rigorous mathematical derivations inside collapsible blocks and margin footnotes (`<d-footnote>`) so neither the casual reader nor the researcher feels shortchanged.
- **3Blue1Brown Web Lessons — *But what is a GPT?*** (`https://www.3blue1brown.com/lessons/gpt`): Uses inline collapsible self-check cards (`What is a common interpretation of the coordinates...`) and underlined concept popovers (`backpropagation`) that let curious readers pause and go deeper without lengthening the main scroll column for everyone else.
- **Nicky Case — *The Evolution of Trust*** (`https://ncase.me/trust/`): Links to a dedicated Footnotes / Mathematical Notes drawer (`https://ncase.me/trust/notes/index.html`) for game-theory edge cases.
- **How this applies to `token-atlas`:**
  `token-atlas` already uses `<details class="expedition"><summary>Side expedition: test the pre-tokenization regexes live</summary>` in `src/App.svelte` (§5, wrapping `RegexPlayground.svelte`) and `<details class="regex-box">` in `src/lib/TokenizerInternals.svelte`! To make this pattern consistent across the essay:
  1. Style `<details class="expedition">` in `src/app.css` with a distinct **"Cartographer's Side Expedition"** compass badge and estimated time (`~1 min deep dive · optional`) so readers explicitly know they can skip or expand it.
  2. Add a second optional `<details class="expedition">` in **§3 (`FourAlgorithms.svelte`)** for *"Side expedition: How BPE tie-breaking & byte-level UTF-8 base vocabularies avoid `<unk>`"* (incorporating the inductive merge-priority insight discussed by Shantanu Jain and Andrej Karpathy in `https://github.com/karpathy/minbpe/issues/11`).
  3. Use `Cite.svelte` hover popovers (Rank 7) so paper details and arXiv links are available on hover without cluttering the prose.

### 3.4 How They End (Conclusions That Stick)
Weak interactive essays just stop after the last widget. Great ones end by **handing the reader a portable mental model or tool**:
- **Nicky Case — *The Evolution of Trust*** (`https://ncase.me/trust/words.html`): Ends with a 3-point illustrated synthesis (*1. Repeat interactions, 2. Possible win-wins, 3. Low miscommunication*) followed by an open Sandbox Mode where all parameters are unlocked.
- **Amit Patel / Red Blob Games — *Introduction to the A* Algorithm*** (`https://www.redblobgames.com/pathfinding/a-star/introduction.html`): Ends with a side-by-side summary comparison of BFS, Dijkstra, Greedy Best-First, and A*, plus a "Further Reading & Implementations" toolkit and an academic citation block.
- **Bret Victor — *Explorable Explanations*** (`http://worrydream.com/ExplorableExplanations/`): Ends by stepping back from the specific examples to articulate the broader design principle.
- **How this applies to `token-atlas` (`src/lib/FieldGuide.svelte` + `src/lib/Credits.svelte`):**
  `token-atlas` ends with §10 *The Field Guide* (`FieldGuide.svelte`, 7 numbered rules for developers) and `Credits.svelte`. Applying **Rank 9** (clickable `§N` anchor badges, `"Test this rule ↑"` buttons that configure the earlier widgets, and a `"Copy 7 Rules as Markdown"` button) plus a **"Cite This Atlas (BibTeX / Markdown)"** snippet in `Credits.svelte` (modeled on Distill's `<d-appendix>` citation block in `https://distill.pub/2019/activation-atlas/`) gives both engineers and educators a concrete artifact to take away.

### 3.5 Making Widgets Feel Like Part of the Prose (Inline Controls & Linked Text-to-Figure Highlighting)
The single biggest difference between a "dashboard with text pasted between boxes" and a true Distill/Ciechanowski essay is **tight coupling between sentences and figures**:
- **Inline Action Links:** Bartosz Ciechanowski (`https://ciechanow.ski/mechanical-watch/`, `https://ciechanow.ski/gps/`, `https://ciechanow.ski/sound/`) embeds `<a class="link_button">` triggers inside sentences that set sliders, angles, and play states (see **Rank 2**).
- **Color-Matched Noun Spans:** In *Mechanical Watch* (`https://ciechanow.ski/mechanical-watch/`), Bartosz colors the nouns in the paragraph (`<span class="color_red"><strong>barrel</strong></span>`, `<span class="color_blue"><strong>pallet fork</strong></span>`) with the exact hues used in the 3D canvas, eliminating external chart legends.
- **Inline Micro-Swatches & Glyphs:** Amit Patel (`https://www.redblobgames.com/pathfinding/a-star/introduction.html`) embeds tiny inline CSS squares (`<span class="square frontier-bg"> </span>`) and token glyphs mid-sentence. `token-atlas` already does this nicely with `.chip-demo` in `WhatIsAToken.svelte` and `TokenizerInternals.svelte`! Extending `.chip-demo` to `BpeAnimation.svelte` (for `<span class="chip-demo chip-demo--new">newly merged</span>`) and `EmbeddingCloud.svelte` (for `<span class="chip-demo">selected specimen</span>` and `<span class="chip-demo">10 nearest neighbors in 768D</span>`) removes any ambiguity about what the rust and gold dots on the canvas mean.
- **Tangle Inline Scrubbers:** Bret Victor (`http://worrydream.com/ExplorableExplanations/`) embeds draggable numbers directly in prose paragraphs (see **Rank 6**).

### 3.6 Mobile Handling
- **Viewport-Safe Controls & Touch Targets:** Bartosz Ciechanowski (`https://ciechanow.ski/sound/`) swaps mouse-specific instructions for touch instructions (`.click_word` vs `.tap_word`) and uses full-width range sliders with generous touch hit areas.
- **Avoiding Virtual Keyboard Trap:** Transformer Explainer (`https://poloclub.github.io/transformer-explainer/`) and Context Lab (`https://context-lab.com/llm-course/demos/tokenization/`) provide one-tap preset buttons so mobile readers can explore complex inputs without opening the OS keyboard.
- **Responsive Multi-Column Collapse:** In `token-atlas`, `TokenizerComparison.svelte` already collapses from 4 columns to 2 columns (`<=820px`) and 1 column (`<=480px`), and `SpellItOut.svelte` / `ByteVsSubword.svelte` collapse cleanly at `<=620px`. The two remaining mobile gaps in `token-atlas` are:
  1. `TokenInspector.svelte` / `TokenChips.svelte` relying on hover (`onmouseenter` / `onmouseleave`) rather than tap-to-pin (**Rank 8**).
  2. `AtlasNav.svelte` vanishing completely below `1150px` instead of collapsing into a compact mobile chapter bar (**Rank 8**).

### 3.7 How They Get Shared (OG Images & Permalinks to States)
- **URL State Permalinks:** Tiktokenizer (`https://tiktokenizer.vercel.app/`) encodes selection state in the URL query string. When a developer discovers a weird tokenization split (e.g. a Python snippet or a specific number), they copy the URL and paste it into a GitHub issue, Slack thread, or HN comment.
- **Visual Social Cards (`og:image` / `twitter:card`):** The Pudding (`https://pudding.cool/2026/07/essential-words`), Distill (`https://distill.pub/2019/activation-atlas/`), and Simon Willison (`https://simonwillison.net/2023/Jun/8/gpt-tokenizers/`) all ship a dedicated `1200x630` `summary_large_image` social preview showing an immediately legible visual comparison.
- **How this applies to `token-atlas`:** Implement **Rank 10** (add `"Copy permalink ⎘"` buttons to §§4, 6, 8; auto-scroll on page load when `?text=` or `?cost=` is in the URL; and add `og:image` / `twitter:card` tags in `index.html`).

---

## 4. Competitor & Neighbor Update Since May 2026

`research/week0/prior-art.md` was compiled on **2026-05-20**. On **2026-10-17**, we re-fetched and audited every incumbent listed in `prior-art.md` plus searched for new tokenization explainers, tools, and library updates published between May 2026 and October 2026.

### 4.1 Status of Incumbents Listed in `prior-art.md` (May 2026 -> October 2026)

| Competitor / Neighbor | URL | Status as of 2026-10-17 | Overlap with `token-atlas` Differentiators (A–E)? |
| :--- | :--- | :--- | :--- |
| **Tiktokenizer** (dqbd) | `https://tiktokenizer.vercel.app/`<br>Repo: `https://github.com/dqbd/tiktokenizer` | **Unchanged since Feb 2025.** Repo is at 1,706 stars, 188 forks, 59 commits (`master` HEAD `d71e1284`). Still a utility dashboard with zero prose, zero BPE animation, zero glitch tokens, and zero API cost/caching calculator. | **No new overlap.** Remains a pure utility tool, not an interactive essay. |
| **The Tokenizer Playground** (Xenova / HF) | `https://huggingface.co/spaces/Xenova/the-tokenizer-playground`<br>Static app: `https://xenova-the-tokenizer-playground.static.hf.space/index.html` | **Active utility (716 likes; HF collection updated `2026-06-17`).** Still a single-pane dropdown playground (`gpt-4o`, `llama-3`, `claude`, `gemma`, `deepseek`, `qwen`) with no side-by-side multi-encoder view and zero narrative prose. | **No new overlap.** Strongest for testing 20+ exotic HF model vocabs one at a time, but teaches nothing about *why* tokenizers differ. |
| **Context Lab Tokenization Demo** (Dartmouth) | `https://context-lab.com/llm-course/demos/tokenization/` | **Unchanged.** Still loads `@xenova/transformers@2.17.2` and compares only `GPT-2`, `BERT (uncased)`, and `T5 (small)` across 3 tabs (`Tokenizer Comparison`, `BPE Step-by-Step`, `Vocabulary Browser`). Still lacks `cl100k`, `o200k`, `LLaMA 3`, glitch tokens, and API pricing. | **No new overlap.** Its `BPE Step-by-Step` tab is a good UX reference for pair-frequency bars, but its model set is 5+ years out of date. |
| **BPE Tokenization Visualizer** (Simon Rueba) | `https://www.bpe-visualizer.com/` | **Unchanged v0.dev prototype.** Live HTML still has `© 2025 \| Created with Next.js and Tailwind CSS` and the literal unedited template string `"Replace the placeholder links with your actual social media profiles and website URL"` in the footer. | **No overlap.** Toy step-by-step visualizer on user input; does not use real LLM vocabularies. |
| **Michael Brenndoerfer BPE Article** | `https://mbrenndoerfer.com/writing/byte-pair-encoding-subword-tokenization-algorithm` | **OFFLINE (HTTP 404 as of 2026-10-17).** This static article listed in `prior-art.md` now returns a 404 Not Found error. | **Reduced competition.** One of the few long-form BPE explainers from the May 2026 audit is now dead. |
| **Karpathy `minbpe` Issue #11** | `https://github.com/karpathy/minbpe/issues/11` | **Still `OPEN` (5 comments, last updated `2024-02-20`).** Shantanu Jain (`hauntsaninja`, author of `tiktoken`) suggested porting `tiktoken/_educational.py`'s BPE training/encoding visualizer; only a terminal `verbose=True` screenshot was posted in comments—nobody built the interactive web essay. | **Opportunity remains wide open.** `token-atlas` §3 (`BpeAnimation.svelte`) + §5 (`TokenizerInternals.svelte`) directly fulfills this unbuilt community request on the web. |
| **Simon Willison's Tokenizer Posts & `ttok`** | `https://simonwillison.net/2023/Jun/8/gpt-tokenizers/`<br>`https://observablehq.com/@simonw/gpt-tokenizer` | **Blog active through Oct 2026** (e.g. `https://simonwillison.net/2026/Oct/7/claude-haiku-5-5/`, `https://simonwillison.net/2026/Oct/3/default-hard-budget-caps/`). His June 2023 post and GPT-2 Observable notebook remain the most-cited narrative introduction to tokenizers and glitch tokens (`davidjl`), but have not been updated to `o200k_base` or `LLaMA 3`. | **Complementary.** His Oct 3, 2026 post on LLM API budget caps underscores how timely `token-atlas` §8 (*What It Costs You*) is for developers right now. |

### 4.2 Notable Ecosystem Updates & New Neighbors (May 2026 – October 2026)

1. **`niieani/gpt-tokenizer` Library Expansion (`https://github.com/niieani/gpt-tokenizer`):**
   - `token-atlas` uses `gpt-tokenizer` under the hood. In recent releases, `niieani/gpt-tokenizer` expanded its README and model catalog (`src/models.ts` / `src/models.gen.ts`) to cover `gpt-5`, `gpt-o*`, `gpt-4o`, and `o200k_harmony`, and added a built-in `estimateCost(tokenCount, modelSpec)` helper supporting `main` and `batch` API pricing (`input`, `output`, `cached_input`, `cached_output`).
   - **Impact on `token-atlas`:** This is a library, not a web essay, so it does not compete with `token-atlas`—instead, it validates §8's focus on cached vs uncached API cost estimation.
2. **The Pudding's Mid-2026 Lexical Essays (`https://pudding.cool/2026/05/similes`, `https://pudding.cool/2026/07/essential-words`):**
   - In May 2026 (*Similes*, on sensory language in AI vs human writing) and July 2026 (*How the Words We Teach English Language Learners Changed*, comparing 1953 vs 2023 vocabulary lists in Svelte), The Pudding published two major interactive vocabulary essays, but **neither covers LLM tokenization or BPE**.
3. **Unverified / Ephemeral Visualizers (`UNVERIFIED`):**
   - `https://www.vizlearn.app/visualizations/bpe-tokenization` — **UNVERIFIED** (DNS lookup failed: `no such host` on 2026-10-17).
   - `https://platform.openai.com/tokenizer` — **UNVERIFIED via direct HTTP fetch** (returns HTTP 403 due to Cloudflare bot challenge; per OpenAI docs and `tiktoken`, it remains a single-pane utility without BPE animation, glitch tokens, or multi-provider pricing).

### 4.3 Verdict on `token-atlas`'s 5 Differentiators (October 2026)
None of the 5 core differentiators identified in `research/week0/prior-art.md` have been preempted between May 2026 and October 2026:
- **A (Modern 4-way side-by-side: `gpt2` + `cl100k` + `o200k` + `llama3`):** Still unique inside an explanatory narrative.
- **B (Interactive BPE training scrubber + BPE/WordPiece/Unigram comparison):** Still unique (and `mbrenndoerfer.com`'s static BPE article is now 404).
- **C (Glitch token specimen catalog + live 50,257-token GPT-2 UMAP embedding cloud):** Completely unchallenged—no other tokenizer tool on the web combines tokenization with an interactive embedding-space anomaly map.
- **D (Multilingual token tax + multi-provider API cost & prompt-caching simulator):** Completely unchallenged in a single interactive piece.
- **E (Distill-quality cohesive essay with 1880s cartographic atlas aesthetic):** Completely unchallenged.

---

## 5. Sources with URLs

Every site and repository cited in this report was fetched and inspected live on 2026-10-17 unless explicitly marked **UNVERIFIED**.

### Acclaimed Interactive Essays & Explorable Explanations
1. **Bartosz Ciechanowski — *Mechanical Watch***: `https://ciechanow.ski/mechanical-watch/`
2. **Bartosz Ciechanowski — *GPS***: `https://ciechanow.ski/gps/`
3. **Bartosz Ciechanowski — *Sound***: `https://ciechanow.ski/sound/`
4. **Bartosz Ciechanowski — *Archives* (through *Moon*, *Airfoil*, *Bicycle*)**: `https://ciechanow.ski/archives/`
5. **Distill.pub — *Attention and Augmented Recurrent Neural Networks* (Olah & Carter, 2016)**: `https://distill.pub/2016/augmented-rnns/`
6. **Distill.pub — *Feature Visualization* (Olah, Mordvintsev & Schubert, 2017)**: `https://distill.pub/2017/feature-visualization/`
7. **Distill.pub — *Why Momentum Really Works* (Goh, 2017)**: `https://distill.pub/2017/momentum/`
8. **Distill.pub — *Activation Atlas* (Carter, Armstrong, Schubert, Johnson & Olah, 2019)**: `https://distill.pub/2019/activation-atlas/`
9. **Distill.pub — *Communicating with Interactive Articles* (Hohman, Conlen, Heer & Chau, 2020)**: `https://distill.pub/2020/communicating-with-interactive-articles/`
10. **Amit Patel / Red Blob Games — *Introduction to the A* Algorithm***: `https://www.redblobgames.com/pathfinding/a-star/introduction.html`
11. **Nicky Case & Vi Hart — *Parable of the Polygons***: `https://ncase.me/polygons/`
12. **Nicky Case — *The Evolution of Trust* (App & Script)**: `https://ncase.me/trust/` and `https://ncase.me/trust/words.html`
13. **Bret Victor — *Explorable Explanations* (2011 + Feb 2024 Postscript)**: `http://worrydream.com/ExplorableExplanations/` and `http://worrydream.com/ExplorableExplanations/#update-2024`
14. **The Pudding — *Homepage & 2025–2026 Archive***: `https://pudding.cool/`
15. **The Pudding — *How the Words We Teach English Language Learners Changed* (July 2026)**: `https://pudding.cool/2026/07/essential-words`
16. **Amelia Wattenberger — *Portfolio & Essays***: `https://wattenberger.com/`
17. **Jay Alammar — *The Illustrated Transformer* (with 2025 update note)**: `https://jalammar.github.io/illustrated-transformer/`
18. **Georgia Tech Polo Club — *Transformer Explainer***: `https://poloclub.github.io/transformer-explainer/`
19. **Brendan Bycroft — *LLM Visualization***: `https://bbycroft.net/llm`
20. **3Blue1Brown (Grant Sanderson) — *But what is a GPT?***: `https://www.3blue1brown.com/lessons/gpt`

### Tokenization Competitors, Libraries & Primary Posts
21. **Tiktokenizer (Live App & GitHub Repo)**: `https://tiktokenizer.vercel.app/` and `https://github.com/dqbd/tiktokenizer`
22. **Xenova — *The Tokenizer Playground* (Hugging Face Space)**: `https://huggingface.co/spaces/Xenova/the-tokenizer-playground` (iframe: `https://xenova-the-tokenizer-playground.static.hf.space/index.html`)
23. **Context Lab (Dartmouth) — *Interactive Tokenization Demo***: `https://context-lab.com/llm-course/demos/tokenization/`
24. **Simon Rueba — *BPE Tokenization Visualizer***: `https://www.bpe-visualizer.com/`
25. **Simon Willison — *Understanding GPT tokenizers* (2023) & Recent Blog (Oct 2026)**: `https://simonwillison.net/2023/Jun/8/gpt-tokenizers/`, `https://simonwillison.net/2026/Oct/3/default-hard-budget-caps/`, and `https://observablehq.com/@simonw/gpt-tokenizer`
26. **Maciej Babela (`niieani`) — `gpt-tokenizer` GitHub Repository**: `https://github.com/niieani/gpt-tokenizer`
27. **Andrej Karpathy — `minbpe` Issue #11 (*Steal token visualisation code*, opened by `hauntsaninja`)**: `https://github.com/karpathy/minbpe/issues/11`

### Unverified / Offline URLs
28. **Michael Brenndoerfer — *Byte Pair Encoding: Subword Tokenization Algorithm***: `https://mbrenndoerfer.com/writing/byte-pair-encoding-subword-tokenization-algorithm` — **UNVERIFIED / OFFLINE** (returned HTTP 404 on 2026-10-17).
29. **OpenAI Official Tokenizer Page**: `https://platform.openai.com/tokenizer` — **UNVERIFIED** (returned HTTP 403 Cloudflare challenge to automated fetch on 2026-10-17).
30. **VizLearn BPE Tokenization**: `https://www.vizlearn.app/visualizations/bpe-tokenization` — **UNVERIFIED** (DNS lookup failed: `no such host` on 2026-10-17).
