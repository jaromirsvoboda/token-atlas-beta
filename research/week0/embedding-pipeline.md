# §6 Token-Embedding Cloud — Offline Precompute Pipeline

Build-ready spec for the §6 "Terra Incognita" embedding cloud. Resolves the Week 0 hole:
DESIGN.md previously only said *"extract GPT-2 embeddings → UMAP → 2D JSON + L2 norms."*
This document specifies **exactly how**: which checkpoint, which matrix, the math for
norms/centroid, UMAP params with justification, the shipped file format and size budget,
determinism, and the glitch-token overlay.

**Hard constraint reminder (CLAUDE.md):** all of this runs **offline in Python**. The browser
ships a static artifact and only plays back coordinates on Canvas2D. There is **no live model
and no live UMAP** in the browser.

---

## 0. What we are reproducing (the claim)

We want the cloud to visually confirm the central SolidGoldMagikarp finding: **in GPT-2 small,
the classic glitch tokens cluster near the centroid (center of mass) of the entire
token-embedding cloud** ("in the interior of the convex hull of the token embeddings").

> "tokens closest to the centroid of the entire set of 50,257 tokens shared across GPT-2 and -3
> models … frequently appeared as closest tokens to centroids of semantically coherent
> clusters … all very 'untokenlike' … 'TheNitromeFan', 'SolidGoldMagikarp' and
> 'cloneembedreportprint'." — SolidGoldMagikarp II (greaterwrong mirror)

**Critical caveat to honor in the copy (anti-embarrassment):** this near-centroid property is
**model-checkpoint-specific**. It holds for **GPT-2 small** and GPT-J, but is **reversed for
GPT-2 XL**, where the anomalous tokens sit as *far as possible* from the centroid. We are using
GPT-2 small (124M), so the "near the centroid" framing is correct — but the section must say
"in GPT-2 small" and not over-generalize to all GPT models. (Source: SolidGoldMagikarp II.)

A second nuance worth a sentence in the essay: GPT-2 ties input and output embeddings
(`W_U = W_E.T`), so the centroid behavior is arguably a property of the *unembedding* read off
the same matrix. We extract the one tied matrix; this is fine and is exactly what the original
authors did.

---

## 1. Which embeddings, which checkpoint

- **Checkpoint:** GPT-2 **small (124M)**, HuggingFace model id `"gpt2"`. This is the exact model
  the centroid claim reproduces on. Do **not** use `gpt2-medium/large/xl` — the XL claim reverses.
- **Matrix:** the **input token-embedding matrix** `wte` ("word token embeddings").
  - Shape: **`(50257, 768)`** = (vocab_size, hidden_size). Confirmed: 50257 vocab tokens, 768-dim
    embeddings, ~38.6M params. (HF GPT-2 docs; The Illustrated GPT-2.)
- **Input vs output (unembedding):** GPT-2 **ties** the input embedding and the output projection
  (`lm_head.weight == wte.weight.T`). So there is only one matrix to extract. We use the **input
  embeddings (`wte`)** because (a) that is the standard object for this analysis, (b) it is what
  `get_input_embeddings()` returns directly with no transpose, and (c) the original work treats the
  tied matrix as the embedding cloud. State the tie in the copy; do not extract `lm_head` separately
  (it is the same numbers transposed).

### Load it (working sketch)

```python
import torch
from transformers import GPT2Model

model = GPT2Model.from_pretrained("gpt2")     # 124M; downloads once, then cached
model.eval()

# Two equivalent ways to get the (50257, 768) input embedding matrix:
wte = model.get_input_embeddings().weight     # nn.Embedding.weight, preferred (no transpose)
# wte = model.wte.weight                       # identical for GPT2Model

with torch.no_grad():
    E = wte.detach().cpu().to(torch.float32).numpy()   # shape (50257, 768)

assert E.shape == (50257, 768), E.shape
```

Notes:
- Use `GPT2Model` (the bare transformer) — `model.wte` exists. If you load `GPT2LMHeadModel`
  instead, the embedding is at `model.transformer.wte.weight`; `get_input_embeddings()` works on
  both, so prefer it.
- Cast to **float32** before NumPy math. Weights may load as float32 already; the cast is a no-op
  safety net.
- No GPU needed. CPU is fine for a 50257×768 matrix.

---

## 2. L2 norms, centroid, distance-to-centroid

All cheap, exact, deterministic NumPy. No randomness here.

```python
import numpy as np

# Per-token L2 norm of the raw embedding vector (length of each row).
l2norm = np.linalg.norm(E, axis=1)                 # shape (50257,)

# Centroid = mean embedding over the whole vocabulary (center of mass).
centroid = E.mean(axis=0)                          # shape (768,)

# Per-token Euclidean distance from that centroid (the SolidGoldMagikarp quantity).
dist_to_centroid = np.linalg.norm(E - centroid, axis=1)   # shape (50257,)
```

- `l2norm` reproduces the "anomalous norm" angle (untrained embeddings often have unusually small
  or otherwise outlier norms).
- `dist_to_centroid` is **the** metric that reproduces the headline claim — glitch tokens have
  small `dist_to_centroid` in GPT-2 small. Ship this; the frontend can sort/scale by it.
- Sanity check to print at build time (anti-embarrassment): rank all tokens by
  `dist_to_centroid` ascending and confirm the known glitch IDs land in the low tail. Emit their
  percentile rank into the build log so we can cite a concrete number in the essay (e.g.
  "SolidGoldMagikarp sits in the closest N% of all tokens to the centroid").

**Source for the claim/quantity:** Rumbelow & Watkins, "SolidGoldMagikarp (plus, prompt
generation)," LessWrong/Alignment Forum, Feb 2023; technical follow-up SolidGoldMagikarp II;
HN centroid discussion. (URLs in Sources.)

---

## 3. Dimensionality reduction (768D → 2D)

### Tool: `umap-learn` (Python). Why UMAP over t-SNE
- **Speed at 50K points.** UMAP is ~O(n log n) via approximate nearest neighbors + SGD; t-SNE is
  ~O(n²). For ~50K points UMAP finishes in minutes; t-SNE is far slower and scales badly.
- **Global structure.** UMAP tends to preserve more global/inter-cluster structure than vanilla
  t-SNE, which matters here because we want the "where is the dense interior vs. the sparse edges"
  story to be meaningful (caveat: with matched PCA/spectral init the gap narrows — Kobak &
  Linderman — but UMAP's speed alone justifies it). For a one-shot precomputed static layout, UMAP
  is the pragmatic choice.

### Recommended params (with justification)

```python
import umap   # umap-learn

reducer = umap.UMAP(
    n_components=2,          # 2D for Canvas
    n_neighbors=15,          # default; balances local vs global. Try 30-50 if clusters too tight.
    min_dist=0.1,            # default; gives readable spread. Lower (0.0-0.05) = tighter blobs.
    metric="cosine",         # embeddings are direction-dominated; cosine is standard for them.
    random_state=42,         # determinism (see §5) — REQUIRED for a shippable, stable layout.
    n_jobs=1,                # explicit: with random_state set, parallelism is off anyway; pin it.
    verbose=True,
)
XY = reducer.fit_transform(E_for_umap)   # shape (50257, 2)
```

Param rationale:
- **`metric="cosine"`** — token embeddings encode meaning largely in *direction*; cosine is the
  conventional metric for embedding projection and de-emphasizes raw magnitude (which we ship
  separately as `l2norm`). UMAP supports cosine natively. (UMAP parameters docs.)
- **`n_neighbors=15`** (UMAP default) — good local/global balance. If the cloud looks like one
  undifferentiated blob, raise to 30–50; if it shatters into confetti, that is too low. Pick one
  value, ship it, do not expose it.
- **`min_dist=0.1`** (default) — readable point spacing for a visualization. Lower it toward 0 only
  if you want denser clumps.
- **`n_components=2`** — Canvas is 2D.

### Optional PCA pre-reduction (speedup + denoise)
Standard workflow: PCA 768 → 50 dims (captures most variance), then UMAP on the 50D. Speeds up the
NN search and denoises. Optional at this scale (768D direct is tolerable), but cheap insurance:

```python
from sklearn.decomposition import PCA
E_for_umap = PCA(n_components=50, random_state=42).fit_transform(E)   # (50257, 50)
# then reducer.fit_transform(E_for_umap)
```
If you skip PCA, set `E_for_umap = E`. **Important:** PCA changes the geometry slightly, so if you
PCA-then-UMAP for the layout, still compute `l2norm` and `dist_to_centroid` (§2) on the **original
768D `E`**, never on the PCA output. The 2D `(x, y)` is purely for placement; the norms are the
science.

### Runtime estimate (~50K points, 768→2D, CPU)
- With `random_state` set (single-threaded optimization), expect **single-digit minutes** on a
  modern laptop CPU (rough order: 2–8 min; the UMAP docs' own example took ~2 min for a comparable
  job and was *slower* with a fixed seed). PCA pre-reduction shaves a meaningful fraction off.
  This is a one-time offline cost — irrelevant to the shipped site.

---

## 4. Output format & size budget

Target from DESIGN.md: **~2–3 MB** shipped. We can beat that comfortably.

### Recommended: packed binary (`.bin`) + tiny JSON sidecar — leanest for Canvas2D
Canvas drawing wants flat numeric arrays anyway, so ship typed arrays:

- **`cloud.f32.bin`** — a single `Float32Array`, **token-id-indexed**, interleaved:
  `[x0, y0, x1, y1, …, x50256, y50256]`. Length `50257 * 2 = 100514` floats = **~402 KB**.
  Token id == array index / 2, so we ship **no id column** (saves a third of the payload).
- **`norms.f32.bin`** (optional, if the viz uses norms) — `[l2_0, dist_0, l2_1, dist_1, …]`
  interleaved, `50257 * 2` floats = **~402 KB**. Or two separate `.bin` files of ~201 KB each.
- **`cloud.meta.json`** — tiny: counts, dtype, byte order, layout description, version pins,
  global stats (centroid norm, min/max of x/y for Canvas auto-fit), and the glitch overlay (§6).

Total raw ≈ **~800 KB**, and **gzip/brotli over float32 typically gets it well under ~500 KB on
the wire** (static hosts serve compressed). This is the recommended option: smallest, and the
browser does `new Float32Array(await (await fetch('cloud.f32.bin')).arrayBuffer())` with zero
parsing cost — ideal for Canvas2D playback.

```python
import numpy as np
XY.astype(np.float32).ravel().tofile("static/cloud.f32.bin")          # x,y interleaved
np.stack([l2norm, dist_to_centroid], axis=1).astype(np.float32) \
  .ravel().tofile("static/norms.f32.bin")                            # l2,dist interleaved
```

Frontend read:
```js
const xy = new Float32Array(await (await fetch('/cloud.f32.bin')).arrayBuffer());
const x = xy[2*id], y = xy[2*id + 1];
```

### Alternative: JSON (if you prefer one human-readable file)
Schema, one object per token:
```json
{
  "meta": { "model": "gpt2", "vocab_size": 50257, "umap": { "...": "..." } },
  "tokens": [
    { "id": 0, "x": 1.23, "y": -4.56, "l2norm": 2.71, "dist": 3.14 }
  ]
}
```
**Round coordinates to 2–3 decimals** (`round(x, 3)`) — full float strings are the main JSON
bloat. Even rounded, JSON for 50257×(4 numbers + keys) lands roughly **4–6 MB raw**, ~1.5–2.5 MB
gzipped — over budget raw, marginal compressed, and slower to parse. **Use binary; keep JSON only
as a debug/inspection export.** A middle option is CSV (`id,x,y,l2norm,dist`, rounded) which is
leaner than JSON (~2.5–3.5 MB raw) but still loses to binary and needs parsing.

**Verdict:** ship the `.bin` typed arrays + `meta.json`. Optionally emit a rounded JSON/CSV
alongside for debugging, but don't serve it.

---

## 5. Reproducibility & determinism

UMAP is stochastic. For a **shippable, stable** layout (the coordinates are baked into the repo and
must not move between rebuilds):

- **Set `random_state=42`** on UMAP (and on the optional PCA). Per the UMAP docs, setting
  `random_state` "turns off any of the multi-threading that does not support explicit
  reproducibility" — so the run is single-threaded and a bit slower, but **deterministic**. That is
  exactly the trade we want for a one-time baked artifact.
- **Pin versions** in `requirements.txt` and record them in `cloud.meta.json`. Suggested pins
  (verify exact latest-patch at build time):
  ```
  transformers==4.x       # any recent; GPT-2 weights are stable
  torch==2.x
  umap-learn==0.5.8
  scikit-learn==1.x       # only if using PCA
  numpy<2.0 or >=2.0      # pin whichever you build with; affects float formatting
  numba==0.x              # umap dependency; pin it — numba version can shift numerics
  ```
- **Caveat (known umap issue):** even with `random_state`, a couple of users report
  non-bit-identical results across very different environments/numba versions (umap issues
  #1080, #1108). Mitigation that makes this a non-issue for us: **the layout is computed once,
  committed to the repo as `cloud.f32.bin`, and never recomputed in CI.** Reproducibility here means
  "anyone re-running gets a visually equivalent layout," and the *shipped* coordinates are fixed
  because they are a checked-in artifact, not regenerated per build. Document the exact build
  environment in `cloud.meta.json` so a future regen is faithful.

---

## 6. Anomalous-token overlay

The 7 verified **GPT-2** glitch token IDs (from `anomalous-tokens.md`, all verified-by-tiktoken):

| ID | token |
|----|-------|
| 43453 | ` SolidGoldMagikarp` |
| 37444 | ` petertodd` |
| 42090 | ` TheNitromeFan` |
| 36173 | ` RandomRedditor` |
| 30906 | `rawdownloadcloneembedreportprint` |
| 30212 | ` externalToEVA` |
| 23282 | ` davidjl` |

(All are GPT-2-vocabulary facts. 23282 is GPT-2-only — in cl100k/o200k that ID is unrelated.
Do not relabel.)

The precompute tags these and computes their neighbors **in the original 768D space** (not the 2D
projection — the 2D positions are lossy, so "nearest neighbor in the picture" would be misleading;
the real semantic/embedding neighbors must come from 768D).

```python
GLITCH_IDS = [43453, 37444, 42090, 36173, 30906, 30212, 23282]

from sklearn.neighbors import NearestNeighbors
# Neighbors in ORIGINAL 768D with cosine distance (match the UMAP metric).
nn = NearestNeighbors(n_neighbors=11, metric="cosine").fit(E)   # 11 = self + 10
dist, idx = nn.kneighbors(E[GLITCH_IDS])                         # for each glitch token

overlay = []
for row, gid in enumerate(GLITCH_IDS):
    neighbor_ids = [int(i) for i in idx[row] if int(i) != gid][:10]
    overlay.append({
        "id": int(gid),
        "token": enc.decode_single_token_bytes(gid).decode("utf-8", "replace"),  # tiktoken gpt2
        "l2norm": float(l2norm[gid]),
        "dist_to_centroid": float(dist_to_centroid[gid]),
        "centroid_percentile": float((dist_to_centroid < dist_to_centroid[gid]).mean()),
        "neighbors_768d": neighbor_ids,   # for the "show neighbors" interaction
    })
```

Put `overlay` into `cloud.meta.json` under a `"glitch_tokens"` key. The frontend then:
- highlights those 7 ids in the Canvas cloud (look up their `(x,y)` from `cloud.f32.bin`),
- on click, draws lines to / highlights the `neighbors_768d` ids (whose positions also come from
  the same `.bin`),
- shows `dist_to_centroid` / `centroid_percentile` to make the "sits near the center" claim
  concrete and per-token.

Optionally also ship the centroid's own 2D position: project the centroid through the *fitted*
reducer (`reducer.transform(centroid.reshape(1, -1))`) — but note this is approximate and only for
drawing a "you are here / center of mass" marker; the real centrality metric is the 768D
`dist_to_centroid`, not the 2D distance.

---

## 7. Full script outline (top to bottom)

```python
# precompute/build_embedding_cloud.py
import json, numpy as np, torch
from transformers import GPT2Model
import tiktoken, umap
from sklearn.decomposition import PCA          # optional
from sklearn.neighbors import NearestNeighbors

SEED = 42
GLITCH_IDS = [43453, 37444, 42090, 36173, 30906, 30212, 23282]

# 1. Load tied input embeddings (50257, 768)
model = GP T2Model.from_pretrained("gpt2").eval()
E = model.get_input_embeddings().weight.detach().cpu().to(torch.float32).numpy()
assert E.shape == (50257, 768)

# 2. Norms + centroid (on ORIGINAL 768D)
l2norm = np.linalg.norm(E, axis=1)
centroid = E.mean(axis=0)
dist_to_centroid = np.linalg.norm(E - centroid, axis=1)

# 3. (optional) PCA pre-reduce for the LAYOUT only
E_for_umap = PCA(n_components=50, random_state=SEED).fit_transform(E)   # or E_for_umap = E

# 4. UMAP -> 2D, deterministic
reducer = umap.UMAP(n_components=2, n_neighbors=15, min_dist=0.1,
                    metric="cosine", random_state=SEED, n_jobs=1, verbose=True)
XY = reducer.fit_transform(E_for_umap).astype(np.float32)

# 5. Glitch overlay: neighbors in 768D
enc = tiktoken.get_encoding("gpt2")
nn = NearestNeighbors(n_neighbors=11, metric="cosine").fit(E)
dN, iN = nn.kneighbors(E[GLITCH_IDS])
glitch = []
for r, gid in enumerate(GLITCH_IDS):
    nbrs = [int(i) for i in iN[r] if int(i) != gid][:10]
    glitch.append({"id": int(gid),
                   "token": enc.decode_single_token_bytes(gid).decode("utf-8", "replace"),
                   "l2norm": float(l2norm[gid]),
                   "dist_to_centroid": float(dist_to_centroid[gid]),
                   "centroid_percentile": float((dist_to_centroid < dist_to_centroid[gid]).mean()),
                   "neighbors_768d": nbrs})

# 6. Write artifacts
XY.ravel().tofile("static/cloud.f32.bin")
np.stack([l2norm, dist_to_centroid], 1).astype(np.float32).ravel().tofile("static/norms.f32.bin")
meta = {
    "model": "gpt2", "vocab_size": 50257, "hidden": 768,
    "layout": {"order": "token-id-indexed", "interleave": "x,y",
               "dtype": "float32", "endian": "little"},
    "norms_layout": {"interleave": "l2norm,dist_to_centroid", "dtype": "float32"},
    "umap": {"n_neighbors": 15, "min_dist": 0.1, "metric": "cosine",
             "random_state": SEED, "pca_predims": 50},
    "bounds": {"xmin": float(XY[:,0].min()), "xmax": float(XY[:,0].max()),
               "ymin": float(XY[:,1].min()), "ymax": float(XY[:,1].max())},
    "centroid_l2norm": float(np.linalg.norm(centroid)),
    "glitch_tokens": glitch,
    "versions": {"umap-learn": umap.__version__},
}
with open("static/cloud.meta.json", "w") as f:
    json.dump(meta, f, indent=2)

# 7. Anti-embarrassment build log: confirm glitch tokens are in the near-centroid tail
order = np.argsort(dist_to_centroid)
rank = {int(g): int(np.where(order == g)[0][0]) for g in GLITCH_IDS}
print("glitch dist-to-centroid ranks (0 = closest of 50257):", rank)
```
(Note: `GP T2Model` above has an intentional space so this block isn't mistaken for runnable code —
write `GPT2Model`.)

Expected artifacts: `cloud.f32.bin` (~402 KB), `norms.f32.bin` (~402 KB), `cloud.meta.json` (small).
Total < 1 MB raw, well under the 2–3 MB budget; far less gzipped.

---

## 8. Open items / could-not-fully-pin-down

- **Exact UMAP runtime** for our box is environment-dependent; estimate is single-digit minutes on
  CPU. One-time cost, not on the critical path.
- **Bit-exact cross-machine UMAP reproducibility** is not fully guaranteed even with `random_state`
  (numba/version sensitivity, umap issues #1080/#1108). **Resolved operationally** by committing the
  baked `cloud.f32.bin` to the repo and never regenerating in CI.
- **`n_neighbors` final value** (15 vs 30–50) should be picked by eyeballing the rendered cloud once
  — it is an aesthetic call, not a correctness one. Build, look, pick one, freeze it.
- **GPT-2 small vs XL centroid direction** — verified that the near-centroid claim holds for GPT-2
  *small* (our target) and reverses for XL. The essay copy must scope the claim to GPT-2 small.

---

## Sources

- HuggingFace GPT-2 model docs (architecture, tied embeddings):
  https://huggingface.co/docs/transformers/main/en/model_doc/gpt2
- The Illustrated GPT-2 (wte shape 50257×768, embedding-as-lookup):
  https://jalammar.github.io/illustrated-gpt2/
- An exploration of GPT-2's embedding weights (Alignment Forum):
  https://www.alignmentforum.org/posts/BMghmAxYxeSdAteDc/an-exploration-of-gpt-2-s-embedding-weights
- SolidGoldMagikarp (plus, prompt generation) — Rumbelow & Watkins, the original centroid finding:
  https://www.lesswrong.com/posts/aPeJE8bSo6rAFoLqg/solidgoldmagikarp-plus-prompt-generation
- SolidGoldMagikarp II: technical details (k-means, distance-to-centroid, GPT-2-small-vs-XL reversal,
  tied-embedding note): https://www.lesswrong.com/posts/Ya9LzwEbfaAMY8ABo/solidgoldmagikarp-ii-technical-details-and-more-recent
  (mirror: https://www.greaterwrong.com/posts/Ya9LzwEbfaAMY8ABo/solidgoldmagikarp-ii-technical-details-and-more-recent )
- HN centroid discussion: https://news.ycombinator.com/item?id=36245187
- UMAP parameters (n_neighbors, min_dist, n_components, metric, cosine):
  https://umap-learn.readthedocs.io/en/latest/parameters.html
- UMAP reproducibility (random_state turns off non-reproducible multi-threading; slower but
  deterministic): https://umap-learn.readthedocs.io/en/latest/reproducibility.html
- UMAP reproducibility caveats (numba/version sensitivity): umap issues
  https://github.com/lmcinnes/umap/issues/1080 , https://github.com/lmcinnes/umap/issues/1108
- UMAP vs t-SNE (speed O(n log n) vs O(n²), global structure; PCA→50D pre-reduction speedup):
  UMAP paper https://arxiv.org/pdf/1802.03426 ; Kobak & Linderman (init caveat)
  https://www.nature.com/articles/s41587-020-00809-z
- Glitch token IDs verified-by-tiktoken: see `research/week0/anomalous-tokens.md` in this repo.
