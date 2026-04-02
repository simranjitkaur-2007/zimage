// ============================================================
//  Z-IMAGE TURBO — Frontend Script
//  Connects to Express backend → Gradio → HuggingFace
// ============================================================

// Same server as backend when you open http://localhost:5000/ ; fallback if you open index.html as a file
const API_BASE =
  window.location.protocol === "file:"
    ? "http://localhost:5000/api"
    : `${window.location.origin}/api`;

// ─── DOM refs ────────────────────────────────────────────────
const promptInput    = document.getElementById("prompt");
const charCount      = document.getElementById("char-count");
const widthSlider    = document.getElementById("width");
const heightSlider   = document.getElementById("height");
const stepsSlider    = document.getElementById("steps");
const widthVal       = document.getElementById("width-val");
const heightVal      = document.getElementById("height-val");
const stepsVal       = document.getElementById("steps-val");
const seedInput      = document.getElementById("seed");
const randomizeCheck = document.getElementById("randomize");
const generateBtn    = document.getElementById("generate-btn");
const outputSection  = document.getElementById("output-section");
const loadingState   = document.getElementById("loading-state");
const errorState     = document.getElementById("error-state");
const errorMsg       = document.getElementById("error-msg");
const retryBtn       = document.getElementById("retry-btn");
const resultWrap     = document.getElementById("result-wrap");
const resultImg      = document.getElementById("result-img");
const metaSeed       = document.getElementById("meta-seed");
const metaDims       = document.getElementById("meta-dims");
const resultPrompt   = document.getElementById("result-prompt");
const downloadBtn    = document.getElementById("download-btn");
const copyBtn        = document.getElementById("copy-btn");
const toast          = document.getElementById("toast");

// ─── Current state ───────────────────────────────────────────
let lastPrompt   = "";
let lastImageUrl = "";
let toastTimer   = null;

// ─── Slider live-update ──────────────────────────────────────
widthSlider.addEventListener("input",  () => { widthVal.textContent  = widthSlider.value; });
heightSlider.addEventListener("input", () => { heightVal.textContent = heightSlider.value; });
stepsSlider.addEventListener("input",  () => { stepsVal.textContent  = stepsSlider.value; });

// ─── Char counter ────────────────────────────────────────────
promptInput.addEventListener("input", () => {
  charCount.textContent = promptInput.value.length;
});

// ─── Randomize toggle disables/enables seed ──────────────────
randomizeCheck.addEventListener("change", () => {
  seedInput.disabled = randomizeCheck.checked;
  seedInput.style.opacity = randomizeCheck.checked ? "0.4" : "1";
});

// ─── Show / hide states ──────────────────────────────────────
function showState(state) {
  loadingState.hidden = true;
  errorState.hidden   = true;
  resultWrap.hidden   = true;

  if (state === "loading") loadingState.hidden = false;
  if (state === "error")   errorState.hidden   = false;
  if (state === "result")  resultWrap.hidden   = false;
}

// ─── Toast notification ──────────────────────────────────────
function showToast(message) {
  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.add("show");
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2800);
}

// ─── Main: generate image ─────────────────────────────────────
async function generate() {
  const prompt = promptInput.value.trim();

  if (!prompt) {
    promptInput.focus();
    showToast("✦ Please enter a prompt first.");
    return;
  }

  lastPrompt = prompt;

  // UI: loading
  generateBtn.disabled = true;
  showState("loading");

  // Scroll to output smoothly
  outputSection.scrollIntoView({ behavior: "smooth", block: "start" });

  try {
    const body = {
      prompt,
      width:              Number(widthSlider.value),
      height:             Number(heightSlider.value),
      num_inference_steps: Number(stepsSlider.value),
      seed:               Number(seedInput.value),
      randomize_seed:     randomizeCheck.checked,
    };

    const response = await fetch(`${API_BASE}/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.error || "Generation failed. Please try again.");
    }

    // ─── Success ─────────────────────────────────────────────
    lastImageUrl = data.imageUrl;

    // Update meta tags
    metaSeed.textContent = `SEED — ${data.seed}`;
    metaDims.textContent = `${body.width} × ${body.height}px`;
    resultPrompt.textContent = `"${prompt}"`;

    // Load image
    resultImg.src = "";
    resultImg.alt = prompt;

    resultImg.onload = () => {
      showState("result");
      generateBtn.disabled = false;
    };

    resultImg.onerror = () => {
      throw new Error("Image URL could not be loaded.");
    };

    resultImg.src = data.imageUrl;

  } catch (err) {
    console.error(err);
    errorMsg.textContent = err.message || "Unexpected error occurred.";
    showState("error");
    generateBtn.disabled = false;
  }
}

// ─── Download image ──────────────────────────────────────────
async function downloadImage() {
  if (!lastImageUrl) return;

  try {
    showToast("⟳ Preparing download...");

    const response = await fetch(lastImageUrl);
    const blob     = await response.blob();
    const url      = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = `zimage-${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    URL.revokeObjectURL(url);
    showToast("✓ Image downloaded!");

  } catch {
    // Fallback: open in new tab
    window.open(lastImageUrl, "_blank");
    showToast("✓ Opened image in new tab.");
  }
}

// ─── Copy prompt ─────────────────────────────────────────────
async function copyPrompt() {
  if (!lastPrompt) return;
  try {
    await navigator.clipboard.writeText(lastPrompt);
    showToast("✦ Prompt copied to clipboard!");
  } catch {
    showToast("✗ Could not copy — try manually.");
  }
}

// ─── Event listeners ─────────────────────────────────────────
generateBtn.addEventListener("click", generate);
retryBtn.addEventListener("click", generate);
downloadBtn.addEventListener("click", downloadImage);
copyBtn.addEventListener("click", copyPrompt);

// Allow Ctrl+Enter / Cmd+Enter to generate
promptInput.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === "Enter") generate();
});