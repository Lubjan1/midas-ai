"use client";

import { useState } from "react";
import ChartDropZone from "./components/ChartDropZone";
import SignalResult from "./components/SignalResult";
import { analyzeCharts, fileToBase64 } from "./lib/api";
import { AnalysisResult } from "./lib/types";

const DEMO_RESULT: AnalysisResult = {
  signal: "BUY",
  confidence: "A+",
  score: 9,
  max_score: 10,
  bias_4h: "Bullish",
  structure_30m: "30M BOS confirmed bullish, price retracing into demand zone",
  entry_15m: "15M CHoCH at OB with FVG fill — clean long entry",
  levels: {
    entry: 2341.50,
    stop_loss: 2335.80,
    tp1: 2352.90,
    tp2: 2368.40,
    rr: 2.0,
    invalidation: "Break below 2335.00 with body close invalidates the bullish OB",
  },
  breakdown: {
    htf_bias:      { score: 2, max: 2, note: "Clear 4H bullish structure with HH/HL. Price sitting in demand zone with unmitigated OB." },
    mtf_structure: { score: 2, max: 2, note: "30M BOS confirmed in line with 4H. Internal liquidity swept before rally." },
    ltf_entry:     { score: 2, max: 2, note: "15M OB + FVG confluence at 2341.50. CHoCH confirmed direction." },
    session_kill:  { score: 1, max: 1, note: "London/NY overlap — highest volume kill zone for gold." },
    news_clear:    { score: 1, max: 1, note: "No high-impact USD news within 2 hours." },
    sl_quality:    { score: 1, max: 1, note: "SL below OB low at 2335.80 — clean structural level, 5.7 pip risk." },
    rr_ratio:      { score: 0, max: 1, note: "R:R to TP1 is 2.0 — meets minimum threshold." },
  },
  reasoning: "4H structure is clearly bullish with a series of higher highs and higher lows. Price has retraced into a 4H demand zone with an unmitigated order block at 2340-2343. The 30M confirmed a BOS to the upside after sweeping internal liquidity. On the 15M, we see a CHoCH at a bullish OB coinciding with an FVG fill, providing a precise long entry at 2341.50. The London/NY overlap session adds confluence with peak volume. This is an A+ setup with all timeframes aligned.",
  warnings: [
    "FOMC minutes release in 6 hours — consider closing before event",
    "4H approaching weekly resistance at 2375 — watch for potential reversal",
    "Gold has been in a 3-day rally — late-cycle momentum, manage risk tightly",
  ],
  session: {
    session: "London/NY Overlap",
    killZone: "NY Open",
    utcHour: 14,
    localTime: "15:00",
    description: "London/NY Overlap session — NY Open kill zone active",
  },
  news: [],
  analyzedAt: new Date().toISOString(),
};

const TIMEZONES = [
  { label: "Albania (CET/CEST)",   value: "Europe/Tirane" },
  { label: "London (GMT/BST)",     value: "Europe/London" },
  { label: "New York (EST/EDT)",   value: "America/New_York" },
  { label: "Dubai (GST)",          value: "Asia/Dubai" },
  { label: "Tokyo (JST)",          value: "Asia/Tokyo" },
  { label: "Sydney (AEDT)",        value: "Australia/Sydney" },
  { label: "UTC",                  value: "UTC" },
];

export default function Home() {
  const [files, setFiles] = useState<{ "15m": File | null; "30m": File | null; "4h": File | null }>({
    "15m": null, "30m": null, "4h": null,
  });
  const [timezone, setTimezone] = useState("Europe/Tirane");
  const [loading, setLoading]   = useState(false);
  const [result, setResult]     = useState<AnalysisResult | null>(null);
  const [error, setError]       = useState<string | null>(null);

  const uploadedCount = Object.values(files).filter(Boolean).length;
  const hasAnyChart = uploadedCount > 0;

  const handleAnalyze = async () => {
    if (!hasAnyChart) return;
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const images: Record<string, string> = {};
      if (files["4h"])  images.tf4h  = await fileToBase64(files["4h"]);
      if (files["30m"]) images.tf30m = await fileToBase64(files["30m"]);
      if (files["15m"]) images.tf15m = await fileToBase64(files["15m"]);

      const res = await analyzeCharts({ images, timezone });
      setResult(res);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Analysis failed");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setFiles({ "15m": null, "30m": null, "4h": null });
    setResult(null);
    setError(null);
  };

  return (
    <div className="min-h-dvh relative overflow-hidden">
      {/* Background layers */}
      <div className="particles" />
      <div className="hex-grid" />
      <div className="fixed inset-0 bg-hero-gradient pointer-events-none z-0" />

      {/* Header */}
      <header className="sticky top-0 z-50 glass border-b border-cyan-400/10">
        <div className="max-w-2xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Logo */}
            <div className="relative">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-gold-400 via-gold-500 to-gold-600 flex items-center justify-center animate-glow">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" className="drop-shadow-lg">
                  <path d="M12 2L2 7l10 5 10-5-10-5z" fill="#030308" fillOpacity="0.8"/>
                  <path d="M2 17l10 5 10-5" stroke="#030308" strokeWidth="1.5" strokeLinecap="round"/>
                  <path d="M2 12l10 5 10-5" stroke="#030308" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              </div>
              <div className="absolute -inset-1 rounded-xl bg-gold-400/20 animate-pulse-ring pointer-events-none" />
            </div>
            <div>
              <h1 className="text-lg font-display font-bold tracking-wider text-gold-gradient">
                MIDAS AI
              </h1>
              <p className="text-[10px] text-cyan-400/50 font-mono tracking-[0.2em] uppercase">
                Gold Trading Intelligence
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Live indicator */}
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-neon-green/20 bg-neon-green/5">
              <span className="w-1.5 h-1.5 rounded-full bg-neon-green animate-pulse" />
              <span className="text-[10px] font-mono text-neon-green/70">LIVE</span>
            </div>

            {result && (
              <button
                onClick={reset}
                className="text-xs font-mono text-cyan-400/50 hover:text-cyan-400 transition-colors px-3 py-1.5 rounded-lg border border-cyan-400/10 hover:border-cyan-400/30 hover:bg-cyan-400/5"
              >
                [NEW SCAN]
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-2xl mx-auto px-4 py-8 pb-24 space-y-8">
        {!result ? (
          <>
            {/* Hero section */}
            <div className="text-center space-y-4 animate-slide-up">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-gold-400/20 bg-gold-400/5 text-xs font-mono text-gold-400/70">
                <span className="w-1 h-1 rounded-full bg-gold-400 animate-pulse" />
                NEURAL CHART ANALYSIS v2.0
              </div>
              <h2 className="text-3xl sm:text-4xl font-display font-bold leading-tight">
                <span className="text-white">Upload.</span>{" "}
                <span className="text-cyan-gradient">Analyze.</span>{" "}
                <span className="text-gold-gradient">Trade.</span>
              </h2>
              <p className="text-sm text-white/40 font-body max-w-md mx-auto leading-relaxed">
                Upload 1 to 3 XAUUSD chart timeframes. MIDAS AI scans for Smart Money setups
                and delivers precision BUY / SELL / WAIT signals with entry levels.
              </p>
            </div>

            {/* Timezone */}
            <div className="animate-slide-up space-y-2" style={{ animationDelay: "0.1s" }}>
              <label className="text-[10px] font-mono text-cyan-400/40 uppercase tracking-[0.2em]">
                // OPERATOR TIMEZONE
              </label>
              <div className="relative">
                <select
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  className="w-full glass-light border border-cyan-400/10 rounded-xl px-4 py-3.5 text-sm
                    text-white font-body appearance-none cursor-pointer focus:outline-none focus:border-cyan-400/30
                    hover:border-cyan-400/20 transition-all"
                >
                  {TIMEZONES.map((tz) => (
                    <option key={tz.value} value={tz.value}>{tz.label}</option>
                  ))}
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                    <path d="M3 4.5l3 3 3-3" stroke="rgba(34,211,238,0.4)" strokeWidth="1.5" strokeLinecap="round"/>
                  </svg>
                </div>
              </div>
            </div>

            {/* Chart uploads */}
            <div className="space-y-3 animate-slide-up" style={{ animationDelay: "0.2s" }}>
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-mono text-cyan-400/40 uppercase tracking-[0.2em]">
                  // CHART DATA INPUT
                </label>
                <div className="flex items-center gap-2">
                  <div className="flex gap-1">
                    {[0, 1, 2].map((i) => (
                      <div
                        key={i}
                        className={`w-2 h-2 rounded-full transition-all duration-500 ${
                          i < uploadedCount ? "bg-neon-green shadow-[0_0_6px_rgba(0,255,136,0.5)]" : "bg-white/10"
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-[10px] font-mono text-white/30">
                    {uploadedCount}/3
                  </span>
                </div>
              </div>
              <p className="text-xs text-white/25 font-body">
                Upload at least 1 chart screenshot. More timeframes = higher accuracy signals.
              </p>

              <div className="space-y-3">
                <ChartDropZone
                  timeframe="4H"
                  label="Higher Timeframe — Trend Bias"
                  sublabel="Primary structure & order blocks"
                  file={files["4h"]}
                  onFile={(f) => setFiles((p) => ({ ...p, "4h": f }))}
                  priority="HIGH"
                />
                <ChartDropZone
                  timeframe="30M"
                  label="Mid Timeframe — Structure"
                  sublabel="BOS confirmation & momentum"
                  file={files["30m"]}
                  onFile={(f) => setFiles((p) => ({ ...p, "30m": f }))}
                  priority="MED"
                />
                <ChartDropZone
                  timeframe="15M"
                  label="Entry Timeframe — Trigger"
                  sublabel="Precision entry & CHoCH signal"
                  file={files["15m"]}
                  onFile={(f) => setFiles((p) => ({ ...p, "15m": f }))}
                  priority="LOW"
                />
              </div>
            </div>

            {/* Strategy module */}
            <div className="animate-slide-up holo-border rounded-xl p-4 space-y-3 relative overflow-hidden scanline" style={{ animationDelay: "0.3s" }}>
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                <p className="text-[10px] font-mono text-cyan-400/60 uppercase tracking-[0.2em]">
                  Active Strategy Module
                </p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {[
                  { icon: "◈", text: "SMC: OB / FVG / BOS" },
                  { icon: "◈", text: "Liquidity Sweeps" },
                  { icon: "◈", text: "Kill Zone Timing" },
                  { icon: "◈", text: "HTF → LTF Cascade" },
                  { icon: "◈", text: "Min 1:2 R:R" },
                  { icon: "◈", text: "News Filter ±2h" },
                ].map((item) => (
                  <div key={item.text} className="flex items-center gap-1.5 text-xs text-white/40 font-body">
                    <span className="text-gold-400/50 text-[10px]">{item.icon}</span>
                    {item.text}
                  </div>
                ))}
              </div>
            </div>

            {/* Demo button */}
            <div className="animate-slide-up" style={{ animationDelay: "0.35s" }}>
              <button
                onClick={() => setResult(DEMO_RESULT)}
                className="w-full py-3 rounded-xl border border-cyan-400/15 text-cyan-400/50 font-mono text-xs tracking-wider uppercase hover:border-cyan-400/30 hover:text-cyan-400/80 hover:bg-cyan-400/5 transition-all flex items-center justify-center gap-2"
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <rect x="1" y="1" width="12" height="12" rx="2" stroke="currentColor" strokeWidth="1.2"/>
                  <path d="M5.5 4.5l4 2.5-4 2.5V4.5z" fill="currentColor"/>
                </svg>
                Preview Demo Signal
              </button>
            </div>

            {/* Analyze button */}
            <div className="animate-slide-up" style={{ animationDelay: "0.4s" }}>
              <button
                onClick={handleAnalyze}
                disabled={!hasAnyChart || loading}
                className={`relative w-full py-4 rounded-2xl font-display font-bold text-sm tracking-wider uppercase transition-all duration-300 overflow-hidden
                  ${hasAnyChart && !loading
                    ? "bg-gradient-to-r from-gold-500 via-gold-400 to-gold-500 text-dark-500 hover:shadow-[0_0_30px_rgba(212,160,23,0.3)] active:scale-[0.98]"
                    : "bg-white/5 text-white/15 cursor-not-allowed border border-white/5"
                  }`}
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-3">
                    <span className="flex gap-1">
                      <span className="w-2 h-2 rounded-full bg-dark-500/60 loading-dot" />
                      <span className="w-2 h-2 rounded-full bg-dark-500/60 loading-dot" />
                      <span className="w-2 h-2 rounded-full bg-dark-500/60 loading-dot" />
                    </span>
                    Neural Analysis in Progress...
                  </span>
                ) : !hasAnyChart ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                    </svg>
                    Upload Charts to Begin
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <path d="M4 8h8M8 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    Initialize Scan — {uploadedCount} Chart{uploadedCount > 1 ? "s" : ""} Loaded
                  </span>
                )}

                {/* Animated border on hover */}
                {hasAnyChart && !loading && (
                  <div className="absolute inset-0 rounded-2xl opacity-0 hover:opacity-100 transition-opacity"
                    style={{
                      background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.1), transparent)",
                      backgroundSize: "200% 100%",
                      animation: "borderFlow 2s linear infinite",
                    }}
                  />
                )}
              </button>

              {hasAnyChart && uploadedCount < 3 && !loading && (
                <p className="text-center text-[10px] font-mono text-gold-400/30 mt-2">
                  TIP: Upload all 3 timeframes for maximum confluence scoring
                </p>
              )}
            </div>

            {error && (
              <div className="rounded-xl bg-neon-red/5 border border-neon-red/20 p-4 animate-fade-in">
                <div className="flex items-center gap-2 mb-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-neon-red" />
                  <span className="text-[10px] font-mono text-neon-red/60 uppercase tracking-wider">System Error</span>
                </div>
                <p className="text-sm text-neon-red/80 font-body">{error}</p>
              </div>
            )}
          </>
        ) : (
          <SignalResult result={result} onReset={reset} />
        )}
      </main>

      {/* Footer */}
      <footer className="fixed bottom-0 left-0 right-0 z-40 glass border-t border-white/5">
        <div className="max-w-2xl mx-auto px-4 py-2 flex items-center justify-between">
          <span className="text-[9px] font-mono text-white/15">
            MIDAS AI v2.0 — Decision support tool. Not financial advice.
          </span>
          <span className="text-[9px] font-mono text-cyan-400/20">
            XAUUSD ONLY
          </span>
        </div>
      </footer>
    </div>
  );
}
