import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import imageRoutes from "./imageroutes.js";
import { errorMiddleware } from "./middlewares/errorMiddleware.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use("/api", imageRoutes);

// Same-origin frontend (open http://localhost:<port>/ after starting the server)
app.use(express.static(path.join(__dirname, "../frontend")));

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "ok", message: "Z-Image Turbo API is running 🚀" });
});

// Error handler
app.use(errorMiddleware);

export default app;