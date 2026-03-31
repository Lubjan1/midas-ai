const express = require("express");
const mongoose = require("mongoose");

const router = express.Router();

let Signal;
function getSignalModel() {
  if (!Signal) Signal = require("../lib/signal.model");
  return Signal;
}

function requireDB(req, res, next) {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ error: "Database not connected. Signal history is unavailable." });
  }
  next();
}

/**
 * GET /api/history
 * Returns the last 50 signals, newest first.
 */
router.get("/", requireDB, async (req, res) => {
  try {
    const SignalModel = getSignalModel();
    const limit = Math.min(parseInt(req.query.limit) || 50, 200);
    const signals = await SignalModel.find()
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    res.json({ signals, count: signals.length });
  } catch (err) {
    console.error("[history] Error:", err);
    res.status(500).json({ error: "Failed to fetch history" });
  }
});

/**
 * GET /api/history/stats
 * Win/loss accuracy stats.
 */
router.get("/stats", requireDB, async (req, res) => {
  try {
    const SignalModel = getSignalModel();

    const [total, withOutcome, wins, losses, breakeven] = await Promise.all([
      SignalModel.countDocuments({ signal: { $ne: "WAIT" } }),
      SignalModel.countDocuments({ "outcome.result": { $exists: true } }),
      SignalModel.countDocuments({ "outcome.result": "win" }),
      SignalModel.countDocuments({ "outcome.result": "loss" }),
      SignalModel.countDocuments({ "outcome.result": "breakeven" }),
    ]);

    const winRate = withOutcome > 0 ? ((wins / withOutcome) * 100).toFixed(1) : null;

    res.json({
      totalSignals: total,
      tracked: withOutcome,
      wins,
      losses,
      breakeven,
      winRate: winRate ? `${winRate}%` : "No data yet",
    });
  } catch (err) {
    console.error("[history/stats] Error:", err);
    res.status(500).json({ error: "Failed to fetch stats" });
  }
});

/**
 * PATCH /api/history/:id/outcome
 * Record the outcome of a trade.
 * Body: { result: "win"|"loss"|"breakeven"|"missed", pips?: number, notes?: string }
 */
router.patch("/:id/outcome", requireDB, async (req, res) => {
  try {
    const SignalModel = getSignalModel();
    const { result, pips, notes } = req.body;

    if (!["win", "loss", "breakeven", "missed"].includes(result)) {
      return res.status(400).json({ error: 'result must be one of: win, loss, breakeven, missed' });
    }

    const signal = await SignalModel.findByIdAndUpdate(
      req.params.id,
      {
        outcome: {
          result,
          pips: pips || null,
          notes: notes || "",
          recorded_at: new Date(),
        },
      },
      { new: true }
    );

    if (!signal) {
      return res.status(404).json({ error: "Signal not found" });
    }

    res.json({ message: "Outcome recorded", signal });
  } catch (err) {
    console.error("[history/outcome] Error:", err);
    res.status(500).json({ error: "Failed to record outcome" });
  }
});

module.exports = router;
