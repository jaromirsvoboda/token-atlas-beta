// Data for the §6 figures (public/cloud/figures.json, from
// precompute/build_cloud_figures.py).
export interface FigureToken {
  id: number
  token: string
  embedding: number[]
  pca50: number[]
  xy: [number, number]
  dist_to_centroid: number
  centroid_rank: number
}
export interface CloudFigures {
  vocab_size: number
  pca_explained_variance: number
  centroid_hist: { edges: number[]; counts: number[] }
  tokens: FigureToken[]
}
