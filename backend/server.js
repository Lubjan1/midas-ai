require("dotenv").config();

const express   = require("express");
const cors      = require("cors");
const mongoose  = require("mongoose");

const analyzeRouter = require("./routes/analyze");
const historyRouter = require("./routes/history");

const app  = express();
const PORT = process.env.PORT || 3001;

// ─── Middleware ───────────────────────────────────────────────────────────────

app.use(cors({
  origin:      process.env.FRONTEND_URL || "http://localhost:3000",
  credentials: true,
}));

// Large JSON limit for base64 chart images (3 images × 5MB = 15MB max)
app.use(express.json({ limit: "20mb" }));

// ─── Health check ─────────────────────────────────────────────────────────────

app.get("/health", (req, res) => {
  res.json({
    status:   "ok",
    model:    "claude-opus-4-6",
    db:       mongoose.connection.readyState === 1 ? "connected" : "disconnected",
    time:     new Date().toISOString(),
  });
});

// ─── Routes ───────────────────────────────────────────────────────────────────

app.use("/api/analyze", analyzeRouter);
app.use("/api/history", historyRouter);

// ─── 404 handler ──────────────────────────────────────────────────────────────

app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.path} not found` });
});

// ─── Global error handler ─────────────────────────────────────────────────────

app.use((err, req, res, _next) => {
  console.error("[server] Unhandled error:", err);
  res.status(500).json({ error: "Internal server error" });
});

// ─── Start ────────────────────────────────────────────────────────────────────

async function start() {
  // Connect MongoDB (optional — app works without it, signals just won't be saved)
  if (process.env.MONGODB_URI) {
    try {
      await mongoose.connect(process.env.MONGODB_URI);
      console.log("✓ MongoDB connected");
    } catch (err) {
      console.warn("⚠ MongoDB connection failed (signals won't be saved):", err.message);
    }
  } else {
    console.warn("⚠ MONGODB_URI not set — signal history disabled");
  }

  // Check Anthropic key
  if (!process.env.ANTHROPIC_API_KEY) {
    console.error("✗ ANTHROPIC_API_KEY is not set — analysis will fail");
    console.error("  Copy .env.example to .env and add your key");
    process.exit(1);
  }

  app.listen(PORT, () => {
    console.log(`\n🟡 XAUUSD Analyst backend running`);
    console.log(`   http://localhost:${PORT}`);
    console.log(`   Health: http://localhost:${PORT}/health\n`);
  });
}

start();
