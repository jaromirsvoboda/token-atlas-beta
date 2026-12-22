// Contract (pass 13, package H owns it): the model and reply length shared by
// the figures of section 8, so changing one changes them all.
/** The model each figure shows while the reader has picked none. */
export const DEFAULT_MODEL_ID = 'claude-opus-5-6'

export const bill = $state<{ modelId: string | null; replyTokens: number }>({
  /** A row id from data/pricing.ts; null until the reader picks a model. */
  modelId: null,
  replyTokens: 200,
})
