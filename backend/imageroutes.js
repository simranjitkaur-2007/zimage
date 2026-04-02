import { Router } from "express";
import { handleGenerateImage } from "./imagecontroller.js";

const router = Router();

// POST /api/generate — generate an image
router.post("/generate", handleGenerateImage);

export default router;