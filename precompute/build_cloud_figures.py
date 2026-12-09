# §6 figures — offline precompute for the "How this map was drawn" and centroid figures.
#   python build_cloud_figures.py <gpt2 model.safetensors>
# Writes public/cloud/figures.json (~60 KB): for the seven glitch specimens and one ordinary
# token (" the"), the 768 embedding numbers, the 50 PCA numbers (same settings as
# build_embedding_cloud.py: PCA(n_components=50, random_state=42) on all 50,257 rows) and the
# map position; plus a histogram of every token's distance to the centroid in 768 dimensions.
# Needs only numpy + scikit-learn: the GPT-2 input embedding (wte) is read straight from the
# safetensors file, so no torch.
import json
import struct
import sys
from pathlib import Path

import numpy as np
from sklearn.decomposition import PCA

ROOT = Path(__file__).resolve().parent.parent
META = json.loads((ROOT / "public/cloud/cloud.meta.json").read_text())
SPECIMENS = [g["id"] for g in META["glitch_tokens"]]
REFERENCE = 262  # " the"


def read_wte(path: str) -> np.ndarray:
    with open(path, "rb") as f:
        n = struct.unpack("<Q", f.read(8))[0]
        header = json.loads(f.read(n))
        key = next(k for k in header if k.endswith("wte.weight"))
        info = header[key]
        assert info["dtype"] == "F32" and info["shape"] == [50257, 768], info
        start, end = info["data_offsets"]
        f.seek(8 + n + start)
        return np.frombuffer(f.read(end - start), dtype="<f4").reshape(50257, 768).copy()


E = read_wte(sys.argv[1])
centroid = E.mean(axis=0)
dist = np.linalg.norm(E - centroid, axis=1)

# The shipped norms file must agree with this matrix (same checkpoint).
norms = np.fromfile(ROOT / "precompute/out/norms.f32.bin", dtype="<f4").reshape(-1, 2)
assert np.allclose(norms[:, 1], dist, atol=1e-4), "embedding matrix differs from the cloud build"

P = PCA(n_components=50, random_state=42).fit_transform(E)
XY = np.fromfile(ROOT / "public/cloud/cloud.f32.bin", dtype="<f4").reshape(-1, 2)
order = np.argsort(dist)
rank = np.empty_like(order)
rank[order] = np.arange(1, len(order) + 1)

counts, edges = np.histogram(dist, bins=60)
tokens = {g["id"]: g["token"] for g in META["glitch_tokens"]}
tokens[REFERENCE] = " the"


def entry(i: int) -> dict:
    return {
        "id": int(i),
        "token": tokens[i],
        "embedding": [round(float(v), 3) for v in E[i]],
        "pca50": [round(float(v), 3) for v in P[i]],
        "xy": [round(float(v), 3) for v in XY[i]],
        "dist_to_centroid": round(float(dist[i]), 4),
        "centroid_rank": int(rank[i]),
    }


out = {
    "about": "GPT-2 small input embeddings (openai-community/gpt2 model.safetensors, wte.weight). "
             "pca50 = sklearn PCA(n_components=50, random_state=42) over all 50,257 rows; xy = the "
             "shipped map position (cloud.f32.bin). Histogram: Euclidean distance of every token to "
             "the centroid (mean of all embeddings) in 768 dimensions.",
    "vocab_size": int(E.shape[0]),
    "pca_explained_variance": round(float(PCA(n_components=50, random_state=42).fit(E).explained_variance_ratio_.sum()), 4),
    "centroid_hist": {"edges": [round(float(v), 4) for v in edges], "counts": [int(c) for c in counts]},
    "tokens": [entry(i) for i in SPECIMENS + [REFERENCE]],
}
(ROOT / "public/cloud/figures.json").write_text(json.dumps(out, separators=(",", ":")))
print("wrote public/cloud/figures.json")
for t in out["tokens"]:
    print(repr(t["token"]), "rank", t["centroid_rank"], "dist", t["dist_to_centroid"], "xy", t["xy"])
print("pca variance kept", out["pca_explained_variance"], "hist range", edges[0], edges[-1])
