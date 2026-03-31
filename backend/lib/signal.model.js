const mongoose = require("mongoose");

const signalSchema = new mongoose.Schema({
  signal:       { type: String, enum: ["BUY", "SELL", "WAIT"], required: true },
  confidence:   { type: String, enum: ["A+", "A", "B", "WAIT"], required: true },
  score:        { type: Number, min: 0, max: 10, required: true },
  max_score:    { type: Number, default: 10 },
  bias_4h:      { type: String, enum: ["Bullish", "Bearish", "Ranging"] },
  structure_30m: String,
  entry_15m:     String,
  levels: {
    entry:        Number,
    stop_loss:    Number,
    tp1:          Number,
    tp2:          Number,
    rr:           Number,
    invalidation: String,
  },
  breakdown: {
    htf_bias:      { score: Number, max: Number, note: String },
    mtf_structure: { score: Number, max: Number, note: String },
    ltf_entry:     { score: Number, max: Number, note: String },
    session_kill:  { score: Number, max: Number, note: String },
    news_clear:    { score: Number, max: Number, note: String },
    sl_quality:    { score: Number, max: Number, note: String },
    rr_ratio:      { score: Number, max: Number, note: String },
  },
  reasoning: String,
  warnings:  [String],

  // Metadata
  timezone:    String,
  session:     String,
  news:        [{ title: String, impact: String, time: String }],

  // Outcome tracking
  outcome: {
    result:     { type: String, enum: ["win", "loss", "breakeven", "missed"] },
    pips:       Number,
    notes:      String,
    recorded_at: Date,
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model("Signal", signalSchema);
