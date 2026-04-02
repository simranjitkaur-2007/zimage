import { Client } from "@gradio/client";
import { config } from "./config/index.js";

/** Gradio Image output can be a URL string or a FileData-like object. */
function normalizeImageUrl(imageData) {
  if (imageData == null) return null;
  if (typeof imageData === "string") return imageData;
  if (typeof imageData === "object" && typeof imageData.url === "string") {
    return imageData.url;
  }
  return null;
}

/**
 * Connects to Hugging Face Gradio space and generates an image.
 * @param {Object} params - Generation parameters
 * @param {string} params.prompt - The image prompt
 * @param {number} params.height - Image height (default 1024)
 * @param {number} params.width - Image width (default 1024)
 * @param {number} params.num_inference_steps - Inference steps (default 9)
 * @param {number} params.seed - Seed value (default 42)
 * @param {boolean} params.randomize_seed - Whether to randomize seed
 * @returns {Promise<{imageUrl: string, seed: number}>}
 */
export async function generateImage({
  prompt,
  height = 1024,
  width = 1024,
  num_inference_steps = 9,
  seed = 42,
  randomize_seed = true,
}) {
  const hf =
    config.hfToken && config.hfToken.startsWith("hf_")
      ? /** @type {`hf_${string}`} */ (config.hfToken)
      : undefined;
  const clientOptions = hf ? { hf_token: hf } : {};

  let client;
  try {
    client = await Client.connect(config.gradioSpace, clientOptions);
  } catch (err) {
    const hint =
      " Check GRADIO_SPACE in env (must be a public HF Space) or set HF_TOKEN if the space is gated.";
    throw new Error((err && err.message ? err.message : String(err)) + hint);
  }

  const w = Math.min(2048, Math.max(512, Number(width) || 1024));
  const h = Math.min(2048, Math.max(512, Number(height) || 1024));
  const steps = Math.min(20, Math.max(1, Number(num_inference_steps) || 9));

  const result = await client.predict("/generate_image", {
    prompt,
    height: h,
    width: w,
    num_inference_steps: steps,
    seed: Number(seed),
    randomize_seed: Boolean(randomize_seed),
  });

  const [rawImage, usedSeed] = result.data;
  const imageUrl = normalizeImageUrl(rawImage);

  if (!imageUrl) {
    throw new Error("Generation succeeded but no image URL was returned.");
  }

  return {
    imageUrl,
    seed: usedSeed,
  };
}