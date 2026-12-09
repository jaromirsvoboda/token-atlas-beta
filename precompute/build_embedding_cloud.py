# §7 "Terra Incognita" embedding cloud — offline precompute.
# Spec: research/week0/embedding-pipeline.md. Run once, commit the artifacts:
#   public/cloud/cloud.f32.bin   (x,y interleaved, token-id-indexed, ~402 KB)
#   precompute/out/norms.f32.bin (l2norm,dist_to_centroid interleaved, ~402 KB;
#                                 the page never fetches it, so it stays out of
#                                 public/ and the deploy; it backs the §6 claims)
#   public/cloud/cloud.meta.json (layout, bounds, glitch overlay, version pins)
#
# GPT-2 SMALL ONLY: the near-centroid glitch-token claim reproduces on gpt2
# (124M) and REVERSES on gpt2-xl. Do not change the checkpoint.

import json
from pathlib import Path

import numpy as np
import torch
import umap
from sklearn.decomposition import PCA
from sklearn.neighbors import NearestNeighbors
from transformers import GPT2Model
import tiktoken

SEED = 42
GLITCH_IDS = [43453, 37444, 42090, 36173, 30906, 30212, 23282]
OUT = Path(__file__).resolve().parent.parent / "public" / "cloud"
OUT.mkdir(parents=True, exist_ok=True)
NORMS_OUT = Path(__file__).resolve().parent / "out"
NORMS_OUT.mkdir(parents=True, exist_ok=True)

# 1. Tied input embeddings (50257, 768)
print("loading gpt2 …")
model = GPT2Model.from_pretrained("gpt2").eval()
E = model.get_input_embeddings().weight.detach().cpu().to(torch.float32).numpy()
assert E.shape == (50257, 768), E.shape

# 2. Norms + centroid on the ORIGINAL 768D (never on the PCA output)
l2norm = np.linalg.norm(E, axis=1)
centroid = E.mean(axis=0)
dist_to_centroid = np.linalg.norm(E - centroid, axis=1)

# 3. PCA pre-reduce for the LAYOUT only (speed + denoise)
print("PCA 768 -> 50 …")
E_for_umap = PCA(n_components=50, random_state=SEED).fit_transform(E)

# 4. UMAP -> 2D, deterministic (random_state forces single-threaded opt)
print("UMAP 50 -> 2 (single-threaded, takes minutes) …")
reducer = umap.UMAP(
    n_components=2,
    n_neighbors=15,
    min_dist=0.1,
    metric="cosine",
    random_state=SEED,
    n_jobs=1,
    verbose=True,
)
XY = reducer.fit_transform(E_for_umap).astype(np.float32)

# 5. Glitch overlay: neighbors in ORIGINAL 768D (2D is lossy; never use it for NN)
print("glitch-token neighbors in 768D …")
enc = tiktoken.get_encoding("gpt2")
nn = NearestNeighbors(n_neighbors=11, metric="cosine").fit(E)
_, iN = nn.kneighbors(E[GLITCH_IDS])
glitch = []
for r, gid in enumerate(GLITCH_IDS):
    nbrs = [int(i) for i in iN[r] if int(i) != gid][:10]
    glitch.append(
        {
            "id": int(gid),
            "token": enc.decode_single_token_bytes(gid).decode("utf-8", "replace"),
            "l2norm": float(l2norm[gid]),
            "dist_to_centroid": float(dist_to_centroid[gid]),
            "centroid_percentile": float((dist_to_centroid < dist_to_centroid[gid]).mean()),
            "neighbors_768d": nbrs,
        }
    )

# 6. Artifacts
XY.ravel().tofile(OUT / "cloud.f32.bin")
np.stack([l2norm, dist_to_centroid], 1).astype(np.float32).ravel().tofile(NORMS_OUT / "norms.f32.bin")
meta = {
    "model": "gpt2",
    "vocab_size": 50257,
    "hidden": 768,
    "layout": {
        "order": "token-id-indexed",
        "interleave": "x,y",
        "dtype": "float32",
        "endian": "little",
    },
    "norms_layout": {"interleave": "l2norm,dist_to_centroid", "dtype": "float32"},
    "umap": {
        "n_neighbors": 15,
        "min_dist": 0.1,
        "metric": "cosine",
        "random_state": SEED,
        "pca_predims": 50,
    },
    "bounds": {
        "xmin": float(XY[:, 0].min()),
        "xmax": float(XY[:, 0].max()),
        "ymin": float(XY[:, 1].min()),
        "ymax": float(XY[:, 1].max()),
    },
    "centroid_l2norm": float(np.linalg.norm(centroid)),
    "glitch_tokens": glitch,
    "versions": {
        "umap-learn": umap.__version__,
        "torch": torch.__version__,
        "numpy": np.__version__,
    },
}
(OUT / "cloud.meta.json").write_text(json.dumps(meta, indent=2))

# 7. Anti-embarrassment build log: the glitch tokens must sit in the
#    near-centroid tail for GPT-2 small, or the essay claim is wrong.
order = np.argsort(dist_to_centroid)
rank_of = np.empty_like(order)
rank_of[order] = np.arange(len(order))
print("\nglitch dist-to-centroid ranks (0 = closest of 50257):")
for g in glitch:
    print(
        f"  {g['id']:>6}  {g['token']!r:>36}  rank {rank_of[g['id']]:>6}"
        f"  percentile {g['centroid_percentile']:.4f}"
    )
print(f"\nwrote {OUT}/cloud.f32.bin, cloud.meta.json and {NORMS_OUT}/norms.f32.bin")
