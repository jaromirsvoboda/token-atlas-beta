# Aesthetic & Interaction Reference Library — token-atlas

Week 0 research. Domain: visual/interaction design for an old-time-cartography (1880s explorer's atlas) explainer at Distill.pub quality. Every reference is linked; technique claims point at docs/repos. This is the softer domain, so some calls are opinion — flagged where so.

Target experience: a single scrollable cartographic essay. Reader scrolls through narrative prose; a sticky "map plate" on the side animates in response (BPE merges drawing themselves, tokenizers re-drawing the same territory, the token cloud as terra incognita). Hover reveals "details on demand" (token IDs, byte spans, costs). The map-legend UI is a recurring fixture.

---

## 1. Interaction references (Distill model)

### "Why Momentum Really Works" (2017) — https://distill.pub/2017/momentum/
The canonical example of **embodied math via direct manipulation**. Reader-facing sliders (step-size α, momentum β) drive linked visualizations in real time; the same parameters reappear across multiple coupled diagrams (trajectory plot + phase diagram + convergence curve) so changing one slider updates a small-multiple set at once. Math notation has hover tooltips. Lesson for us: **one shared control, many synchronized views.** When the reader toggles a tokenizer, every dependent view (token strip, ID list, cost meter) should update from one piece of `$state`.

### "Attention and Augmented RNNs" (2016) — https://distill.pub/2016/augmented-rnns/
Linear scroll narrative with **progressive disclosure**. Opens with a 4-card grid preview that establishes scope before any depth (a pattern worth stealing for a "what's in this atlas" opening plate). Concepts are introduced as a static diagram first, then layered with interactivity. Attention is shown as color-intensity heatmaps (blue=high, pink=low) with consistent encoding throughout. Lesson: **introduce a visual encoding once, then reuse it everywhere** — pick our token-color and cost-color encodings early and never deviate.

### "Activation Atlas" (2019) — https://distill.pub/2019/activation-atlas/ — THE explicit aesthetic homage
This is the visual north star for our token-cloud section. It treats a neural network's learned features as **geographic territory you navigate spatially**, not a chart you read. Thousands of small feature-viz thumbnails are laid out by dimensionality reduction (UMAP/t-SNE) so similar concepts sit adjacent; the authors deliberately use map vocabulary — "peninsulas," "paths through the manifold," "regions" (animal heads, water, text detectors). Cell size scales with activation density. It is zoomable: overview first, then zoom into a region, then details on a single cell. Direct mapping to our spec: the ~50K token embedding cloud IS our activation atlas — UMAP coords precomputed offline, rendered as a zoomable canvas, with named "regions" (number tokens, whitespace tokens, the anomalous-token "sea monsters" at the edges). The cartographic framing is already baked into this prior art; we are doing the same move for tokens.

### Distill design ethos
- **Editorial mission** — https://distill.pub/about/ and the journal page https://distill.pub/journal/ : Distill exists to surface "the intuition that accompanies technical ideas — the kind teachers share at a whiteboard." Aesthetics are treated as functional: a pleasing article earns reader goodwill and attention.
- **Author guide** — https://distill.pub/guide/ : reader-friendly typography that degrades gracefully to mobile; LaTeX math, footnotes, numerical inline citations. Citations are numeric+hover (full info on hover) to keep citation-dense prose readable — adopt this for our academic cites (the Script Tax / Occiglot / Frontiers papers). Static diagrams recommended as **vector** (Illustrator/Sketch/Inkscape). Figures may exceed body-text width — use a wide "plate" column for the big maps.
- **"Communicating with Interactive Articles" (2020)** — https://distill.pub/2020/communicating-with-interactive-articles/ : the design-pattern bible. Five affordances, the ones we'll lean on:
  - **Reducing cognitive load → details-on-demand**: "Overview first, zoom and filter, then details-on-demand" (Shneiderman). Implement as tooltips, expandable sections, hover-linked notation. This is our hover model for tokens.
  - **Connecting people & data**: animation for state transitions and causality; supports both scroll-based and step-based navigation. Our BPE merge history = animated state transitions.
  - **Prompting self-reflection**: prediction prompts ("guess how many tokens this sentence costs" before revealing) and low-stakes quizzes. Cheap engagement win for the cost section.
  - **Making systems playful**: sandboxed parameter manipulation. Our "type your own text" tokenizer playground.

**Takeaway interaction model for the build:** sticky-graphic scrollytelling (text scrolls past a pinned map plate) + one-shared-state-many-views + universal hover-for-details + a couple of predict-then-reveal prompts. Lead with overview, end with a sandbox.

---

## 2. Scrollytelling references (patterns to borrow)

### Nicky Case — Explorable Explanations — https://blog.ncase.me/explorable-explanations/
Philosophy, not tech. Concrete patterns to steal:
- **"Use interactivity only when interactivity works best, otherwise supplement with text & images."** Do not make everything draggable. Text carries abstraction; interaction carries process/system; animation carries time. Tokenization is a *process* (good for interaction) over *abstract economics* (keep as prose).
- **Interest curve**: hook needing zero prior knowledge → build mechanics → synthesis activity. Maps onto our spec: strawberry hook → BPE/comparison mechanics → cost-intuition payoff.
- **Start small, build big**: teach one mechanic in isolation before combining. Teach "a merge" before "a merge tree."
- **See / Model / Apply** and **cognitive gates**: withhold the answer to motivate the reader to explore (predict-then-reveal again).
- **"Author-guided, player-driven"**: structure the path but leave agency.

### The Pudding — https://pudding.cool/
The reference for production scrollytelling craft (data-driven visual essays). Their house pattern: a narrative spine where data viz serves *emotional/human* storytelling rather than sitting in isolation; sticky/pinned graphics that transform as you scroll; reader-input interludes. Most useful concrete artifact is their **open-source SvelteKit starter, "Svelte Scrollytale"** — https://github.com/the-pudding/svelte-starter (Svelte Themes listing: https://sveltethemes.dev/) — a real-world scaffold for exactly our genre. Mine it for project structure and their `<Scrolly>`/scroll component conventions.

---

## 3. Scrollytelling tech (libraries + links, build-ready)

### scrollama — https://github.com/russellsamora/scrollama  (docs/demos: https://russellsamora.github.io/scrollama/)
The standard scroll-trigger lib. Uses **IntersectionObserver** instead of scroll-event listeners (performant, no scroll jank). Model = "steps" (DOM elements) firing callbacks.

```js
import scrollama from 'scrollama';

const scroller = scrollama();
scroller
  .setup({ step: '.step', offset: 0.5, progress: true })
  .onStepEnter(({ element, index, direction }) => { /* swap pinned graphic state */ })
  .onStepExit(({ element, index, direction }) => { /* ... */ })
  .onStepProgress(({ element, index, progress }) => { /* 0→1 within step; drive animation */ });
window.addEventListener('resize', scroller.resize);
```
Key options: `offset` (0–1 or px trigger line), `progress` (enables continuous 0–1 callback — use this to scrub BPE-merge animations to scroll position), `once`, `container` (if scrolling inside an overflow element), `debug` (draws the trigger line). Framework-agnostic; pairs with D3/Svelte/vanilla.

**Svelte 5 integration:** call `scroller.setup()` inside an `$effect` (so it runs after the DOM mounts and re-runs/cleans up correctly), and have the callbacks write to a `$state` variable that the pinned graphic `$derives` from. Return `scroller.destroy()` (or remove listeners) from the effect's cleanup. Resize handling goes in the same effect.

Svelte-native alternatives if you'd rather not pull in scrollama:
- **Svelte Scrollytelling starter (official Playground)** — https://svelte.dev/playground/82181dc9c8c04053a7ebabd03c654d1d and a simpler one https://svelte.dev/playground/81194f65fdc74601930df7974fb9ffff — pure-Svelte sticky-graphic pattern, no extra dep.
- **MIT Vis & Society `<Scrolly>` component** (Lea Verou) — https://sveltethemes.dev/LeaVerou/svelte-scrolly — tiny Svelte component for narrative viz.
- **Reuters Graphics svelte-graph-patterns / scrolly** — https://reuters-graphics.github.io/example_svelte-graph-patterns/scrolly/ — newsroom-grade patterns.

Recommendation (opinion): start with the **official Svelte Playground sticky-graphic pattern** (zero deps, full control, plays nicely with runes); reach for **scrollama** only if you need its `onStepProgress` scrubbing for the merge animation. Both are fine; don't adopt both.

### D3 + Svelte 5 — who owns the DOM
This is the decision that bites people. Two strategies; pick per-component, don't mix within one element.

- **Svelte owns the DOM (preferred default).** Use D3 only for *math/layout* — scales (`d3-scale`), shapes (`d3-shape`, `d3.line`, `d3.arc`), `d3-hierarchy` for the merge tree layout, `d3-force`/UMAP coords for positions — and render the resulting SVG with Svelte's `{#each}` + bound attributes. Reactivity flows naturally from `$state`/`$derived`; no `enter/update/exit` joins. Best for the BPE merge tree and token strips.
  - Refs: https://datavisualizationwithsvelte.com/basics/svelte-5-d3-example , MIT Vis&Society lecture https://vis-society.github.io/lectures/intro-svelte-d3.html , official D3 playground https://svelte.dev/playground/8722c32f4e1a44a98e3a3fc8a095b2d7
- **D3 owns the DOM (escape hatch).** `bind:this={el}` to get a node, then `d3.select(el)` inside an `$effect`. Use only when you genuinely need D3's transition/join machinery (e.g. an animated zoom behavior). Keep these components leaf-level and isolated.
  - Refs: Svelte-5 + D3 walkthroughs — https://medium.com/codex/getting-started-with-svelte-and-d3-js-ea915d2c2c2c , https://medium.com/@meirelesgabriel/real-time-plotting-with-svelte5-and-d3-js-a9a38bcdb0bb
- **Runes cheat-sheet for D3 bridging:** `$state` = source of truth; `$derived` = scales/layouts computed from data + dimensions; `$effect` = the only place to touch a D3-owned node or set up scrollama, with a returned cleanup. Don't run D3 selections at module top level. Runes guide: https://fullstacksveltekit.com/blog/svelte-5-runes

### Canvas for many points (the ~50K token cloud)
SVG with 50K nodes will die — one DOM node per token is too many. **Render the cloud on `<canvas>`** (the Activation Atlas approach). Pattern:
- Precompute UMAP (x,y) offline → ship as a compact typed-array-friendly JSON/binary. Draw with `ctx.fillRect`/`arc` in a single pass, or `ImageData` for max throughput.
- **D3 still does the math, Canvas does the paint:** use `d3-zoom` on the canvas element for pan/zoom (it gives you a transform; you redraw on each `zoom` event), `d3-scale` for data→pixel, `d3-quadtree` for hover hit-testing (find nearest token to cursor without checking all 50K).
- Hover/click: maintain a `d3.quadtree` of points; on mousemove, `quadtree.find(x,y,radius)` → show the token tooltip. This is how you get details-on-demand on a canvas where there are no DOM nodes to attach listeners to.
- If perf still bites, consider WebGL (regl/PixiJS) but that's almost certainly over-engineering for 50K static points — Canvas2D handles 50K dots at 60fps comfortably. (Opinion: do NOT start with WebGL.)

---

## 4. Cartography aesthetic — concrete (palette + fonts + texture/line)

### Starter palette (hex) — sepia / parchment / ink
Curated from vintage-map palettes; tuned for an 1880s atlas reading surface (warm paper base, sepia ink, a single muted map-accent, plus a danger-red for anomalous tokens / cost spikes).

```
/* Paper / ground */
--paper-light:   #EFE5D7;  /* antique white — page base */
--paper:         #E4D4C8;  /* parchment — landmass / card fill */
--paper-shade:   #D1AF89;  /* tan — aged edges, panel shading */
--paper-edge:    #9D896E;  /* beaver — borders, hairlines on paper */

/* Ink */
--ink:           #2D2A24;  /* near-black warm ink — body text */
--ink-soft:      #534B4F;  /* faded ink — secondary text, captions */
--ink-brown:     #8B4513;  /* burnt umber — headings, drawn lines */

/* Map accents (use sparingly, legend-keyed) */
--map-blue:      #21456B;  /* colonial/ocean blue — links, water regions */
--map-green:     #5E6A58;  /* faded map green — secondary category */
--map-ochre:     #C4AC7C;  /* ochre — highlight fill */

/* Alert / "terra incognita" */
--sea-monster:   #9E391A;  /* rust red — anomalous tokens, cost warnings */
```
Sources for these: Antique Map 01 — https://www.color-hex.com/color-palette/1523 ; sepia/parchment ramp — https://www.media.io/color-palette/sepia-color-palette.html ; historical-map palette guidance — https://www.maplibrary.org/1301/creative-color-palettes-for-historical-maps/ ; Old Map scheme — https://www.schemecolor.com/old-map.php ; JustParchment8 (pixel/parchment ramp, good for tints) — https://lospec.com/palette-list/justparchment8 . (Opinion: keep accents desaturated and muted; saturated color is the fastest way to break the 1880s illusion. Reserve the rust-red exclusively for the "sea monster" anomalous-token motif so it carries semantic weight.)

### Font shortlist (Google Fonts, period serif/display)
| Role | Font | Why | Link |
|---|---|---|---|
| Body | **EB Garamond** | Classical 16th-c. Garamond; warm, literary, excellent at long-form reading | https://fonts.google.com/specimen/EB+Garamond |
| Body alt / scholarly | **Old Standard TT** | Late-19th/early-20th-c. "Modern" serif; the most authentic old-book/newspaper look on GFonts | https://fonts.google.com/specimen/Old+Standard+TT |
| Period flavor / pull quotes | **IM Fell English** (and IM Fell DW Pica) | Digitized from Dr. John Fell's 17th-c. type; ink-bleed authenticity — use for accents, NOT body (irregularity tires the eye) | https://fonts.google.com/specimen/IM+Fell+English |
| Display / map labels / titles | **Cinzel** | Roman-inscription caps; majestic atlas-titling feel | https://fonts.google.com/specimen/Cinzel |
| Decorative titling | **Cinzel Decorative** | Flourished caps for the masthead/section plates only | https://fonts.google.com/specimen/Cinzel+Decorative |

Recommended pairing (opinion): **EB Garamond** body + **Cinzel** for headings/map-plate titles + **IM Fell English** for the occasional hand-lettered map label / margin note. Old Standard TT is the fallback body if Garamond reads too soft on the cost tables. Use a **monospace** (e.g. system mono or `JetBrains Mono`) for raw token IDs/byte values — the one deliberate anachronism, signaling "machine output" against the parchment. Roundup of more vintage GFonts if needed: https://cssauthor.com/best-free-retro-vintage-google-fonts/

### Paper / parchment texture — CSS filter vs texture image
Recommendation (opinion): **SVG `feTurbulence` noise over a solid parchment color**, not a raster texture image. It's tiny, scalable, tiles seamlessly, retina-proof, and adds no image dependency.
- Technique: a `<filter>` with `feTurbulence type="fractalNoise"` (organic, smooth — vs `turbulence` which is sharper/chaotic) baseFrequency ~0.8–1.0, low octaves, fed into `feColorMatrix`/`feComponentTransfer` to bias toward sepia and lower opacity, optionally `feSpecularLighting` for a subtle rough-paper relief. Apply as a `background-image: url("data:image/svg+xml,...")` overlay at low opacity over `--paper`.
- Refs: Codrops feTurbulence textures — https://tympanus.net/codrops/2019/02/19/svg-filter-effects-creating-texture-with-feturbulence/ ; freeCodeCamp grainy backgrounds — https://www.freecodecamp.org/news/grainy-css-backgrounds-using-svg-filters/ ; MDN `<feTurbulence>` — https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/feTurbulence ; ready-made noise generators (export SVG/CSS) — https://www.fffuel.co/nnnoise/ and https://www.uwarp.design/nnnoise
- When to use a real image instead: only if you want authentic foxing/stains/torn edges that procedural noise can't fake (e.g. a hero masthead). Then one optimized WebP, used once. Don't tile a raster across the whole page.

### Hand-drawn line work — rough.js
**rough.js** — repo https://github.com/rough-stuff/rough , site/demos https://roughjs.com/ , wiki https://github.com/rough-stuff/rough/wiki — <9kB lib that draws lines/curves/arcs/polygons/circles/ellipses and SVG paths with a sketchy, hand-drawn appearance, on **both Canvas and SVG**. Key knobs: `roughness` and `bowing` control how shaky/curved the strokes are; also `fillStyle` ("hachure" cross-hatch is *perfect* for shaded map regions / legend swatches), `stroke`, `fillWeight`.
- Use it for: borders/cartouches around map plates, the legend box, region outlines on the token cloud, hatch-fill for category swatches, connector lines in the merge tree — anything that should look inked-by-hand rather than CSS-crisp.
- Svelte note: instantiate `rough.canvas(canvasEl)` or `rough.svg(svgEl)` inside an `$effect` (DOM-dependent), same as the D3 escape-hatch pattern. For static decorative borders, render once; for data-driven shapes, redraw when `$derived` inputs change.
- Related: `svg2roughjs` (turn an existing SVG into a sketchy one) — https://github.com/fskpf/svg2roughjs ; intro tutorial — https://dev.to/benjaminmock/drawing-sketchy-shapes-using-roughjs-416g
- Caution (opinion): rough.js re-randomizes strokes each draw — pass a fixed `seed` for stable shapes, and don't redraw decorative chrome on every frame (it'll visibly jitter). Reserve hand-drawn for chrome/accents; keep data marks crisp so the numbers stay legible.

### Map-legend UI pattern
The legend is the recurring atlas fixture and doubles as our color-encoding key (per the Distill "introduce an encoding once" rule). Build it as a fixed/sticky bordered card (rough.js cartouche border, hachure-filled swatches) listing: token-color categories, the cost color ramp, and the "sea monster ⚠ terra incognita" anomalous-token marker. It anchors the whole atlas metaphor — multi-tokenizer = "same territory, different cartographers"; multilingual = "some regions mapped in finer detail"; anomalous = "sea monsters at the map's edge." Keep the same legend visible/consistent across sections so the encodings never have to be re-learned.

---

## 5. Anti-references (do NOT emulate)

### Transformer Explainer (Polo Club) — https://poloclub.github.io/transformer-explainer/  (repo https://github.com/poloclub/transformer-explainer , paper https://arxiv.org/html/2408.04619v1)
DESIGN.md says avoid it because readers pattern-match its look (and notably, **it's built with the exact same stack — Svelte + D3** — so the temptation to drift toward it is real). What its aesthetic is, so we can steer away:
- A **Sankey-diagram** spine: gradient-colored flow bands moving left→right through model components, band-width proportional to embedding dimension.
- **Saturated RGB-coded** elements (Q/K/V in distinct primary-ish colors, MLP in a blue gradient, embeddings in grayscale) on a clean **white/light modern-web** background. Crisp sans-serif type, glossy gradients, modern card UI.
- Net visual signature: bright, gradient-heavy, horizontal-flow, clean-tech-demo. **The opposite of muted parchment.** Our defenses: warm parchment ground (never white), desaturated ink palette, serif type, hand-drawn (rough.js) chrome instead of crisp gradients, vertical scroll narrative instead of a single horizontal flow diagram, no glossy gradient bands. If a screen of token-atlas could be mistaken for Transformer Explainer, we've failed the aesthetic.

---

## Strongest recommendations (the build-it list)
1. **Layout/interaction:** sticky map-plate scrollytelling driven by one shared `$state`, with universal hover-for-details and 1–2 predict-then-reveal prompts. Start with the official Svelte Playground sticky pattern (no dep); add scrollama only for `onStepProgress` scrubbing of the merge animation.
2. **D3:** Svelte owns the DOM by default (D3 for math only, render with `{#each}`); D3-owns-DOM via `bind:this` + `$effect` only for the zoom-behavior escape hatch.
3. **Token cloud:** Canvas2D + `d3-zoom` + `d3-quadtree` hit-testing on precomputed UMAP coords — not SVG, not WebGL.
4. **Type:** EB Garamond body / Cinzel display-titles / IM Fell accents / mono for raw token IDs.
5. **Texture & line:** SVG `feTurbulence` parchment noise (no raster), rough.js (seeded) for legend cartouche + region outlines + hatch swatches.
6. **Anti-ref discipline:** parchment-not-white, desaturated-not-RGB, serif-not-sans, hand-drawn chrome — explicitly to avoid reading as Transformer Explainer.
