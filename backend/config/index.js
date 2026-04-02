export const config = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || "development",
  /** Optional — speeds up / unlocks private spaces */
  hfToken: process.env.HF_TOKEN || "",
  /**
   * Public Gradio Space (owner/name). Must resolve via HF /api/spaces/.../host (not gated).
   * TencentARC/Z-Image-Turbo is not exposed publicly — use a working demo space.
   */
  gradioSpace: process.env.GRADIO_SPACE || "mrfakename/Z-Image-Turbo",
};
