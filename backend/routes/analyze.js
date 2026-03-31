const express = require("express");
const { analyzeWithClaude } = require("../services/claude");
const { detectSession } = require("../services/session");
const { getUpcomingNews } = require("../services/news");
const mongoose = require("mongoose");

const router = express.Router();

let Signal;
function getSignalModel() {
  if (!Signal) Signal = require("../lib/signal.model");
  return Signal;
}

/**
 * POST /api/analyze
 *
 * Body: {
 *   images: { tf15m?: string, tf30m?: string, tf4h?: string },  // at least 1 required
 *   timezone: string
 * }
 */
router.post("/", async (req, res) => {
  try {
    const { images, timezone = "UTC" } = req.body;

    // Validate — at least 1 image required
    if (!images || (!images.tf15m && !images.tf30m && !images.tf4h)) {
      return res.status(400).json({
        error: "At least one chart image is required (tf15m, tf30m, or tf4h as base64).",
      });
    }

    const [sessionInfo, news] = await Promise.all([
      Promise.resolve(detectSession(timezone)),
      getUpcomingNews(),
    ]);

    const analysis = await analyzeWithClaude(images, {
      session: sessionInfo.description,
      news,
      timezone,
    });

    const result = {
      ...analysis,
      session: sessionInfo,
      news,
      analyzedAt: new Date().toISOString(),
    };

    // Save to MongoDB if connected
    if (mongoose.connection.readyState === 1) {
      try {
        const SignalModel = getSignalModel();
        const doc = new SignalModel({
          ...analysis,
          timezone,
          session: sessionInfo.session,
          news: news.slice(0, 10),
        });
        await doc.save();
        result.id = doc._id;
      } catch (dbErr) {
        console.warn("[analyze] Failed to save signal:", dbErr.message);
      }
    }

    res.json(result);
  } catch (err) {
    console.error("[analyze] Error:", err);

    if (err.message?.includes("Could not process image")) {
      return res.status(422).json({ error: "Could not read chart image. Try clearer screenshots." });
    }
    if (err.message?.includes("credit balance")) {
      return res.status(402).json({ error: "API credits depleted. Add credits at console.anthropic.com." });
    }

    res.status(500).json({ error: "Analysis failed. Please try again." });
  }
});

module.exports = router;
