import { generateImage } from "./gradioservice.js";

/**
 * POST /api/generate
 * Handles image generation requests from the frontend.
 */
export async function handleGenerateImage(req, res, next) {
  try {
    const {
      prompt,
      height = 1024,
      width = 1024,
      num_inference_steps = 9,
      seed = 42,
      randomize_seed = true,
    } = req.body;

    if (!prompt || typeof prompt !== "string" || prompt.trim() === "") {
      return res.status(400).json({
        success: false,
        error: "A valid prompt is required.",
      });
    }

    const { imageUrl, seed: usedSeed } = await generateImage({
      prompt: prompt.trim(),
      height: Number(height),
      width: Number(width),
      num_inference_steps: Number(num_inference_steps),
      seed: Number(seed),
      randomize_seed: Boolean(randomize_seed),
    });

    return res.status(200).json({
      success: true,
      imageUrl,
      seed: usedSeed,
      prompt: prompt.trim(),
    });
  } catch (err) {
    next(err);
  }
}