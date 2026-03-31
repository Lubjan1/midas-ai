"use client";

import { AnalysisResult } from "../lib/types";
import ScoreCard from "./ScoreCard";
import NewsPanel from "./NewsPanel";

interface Props {
  result: AnalysisResult;
  onReset: () => void;
}

const SIGNAL_CONFIG = {
  BUY: {
    bg:      "from-neon-green/10 to-neon-green/5",
    border:  "border-neon-green/25",
    text:    "text-neon-green",
    badge:   "bg-neon-green",
    glow:    "shadow-[0_0_40px_rgba(0,255,136,0.1)]",
    icon:    "M7 17l9.2-9.2M17 17V7H7",
  },
  SELL: {
    bg:      "from-neon-red/10 to-neon-red/5",
    border:  "border-neon-red/25",
    text:    "text-neon-red",
    badge:   "bg-neon-red",
    glow:    "shadow-[0_0_40px_rgba(255,51,102,0.1)]",
    icon:    "M17 7l-9.2 9.2M7 7v10h10",
  },
  WAIT: {
    bg:      "from-white/5 to-white/[0.02]",
    border:  "border-white/10",
    text:    "text-white/50",
    badge:   "bg-white/20",
    glow:    "",
    icon:    "M12 6v6l4 2",
  },
};

export default function SignalResult({ result, onReset }: Props) {
  const cfg = SIGNAL_CONFIG[result.signal];

  return (
    <div className="space-y-5">
      {/* Signal header card */}
      <div className={`relative rounded-2xl bg-gradient-to-b ${cfg.bg} ${cfg.border} border p-6 ${cfg.glow} overflow-hidden animate-slide-up scanline`}>
        {/* Background pattern */}
        <div className="absolute inset-0 opacity-5 pointer-events-none"
          style={{
            backgroundImage: "radial-gradient(circle at 30% 50%, currentColor 0%, transparent 50%)",
          }}
        />

        <div className="relative text-center space-y-4">
          {/* Signal badge */}
          <div className="flex items-center justify-center gap-3">
            <div className={`${cfg.badge} rounded-xl px-6 py-3 flex items-center gap-3`}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#030308" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d={cfg.icon} />
              </svg>
              <span className="text-dark-500 text-2xl font-display font-black tracking-wider">
                {result.signal}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-center gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono text-white/30 uppercase">Confidence</span>
              <span className={`text-sm font-display font-bold ${cfg.text}`}>
                {result.confidence}
              </span>
            </div>
            <div className="w-px h-4 bg-white/10" />
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono text-white/30 uppercase">Score</span>
              <span className="text-sm font-mono font-bold text-white/80">
                {result.score}<span className="text-white/30">/{result.max_score}</span>
              </span>
            </div>
            <div className="w-px h-4 bg-white/10" />
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono text-white/30 uppercase">4H Bias</span>
              <span className="text-sm font-body font-medium text-white/60">
                {result.bias_4h}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Trade levels */}
      {result.levels && (
        <div className="holo-border rounded-xl p-5 space-y-4 animate-slide-up" style={{ animationDelay: "0.1s" }}>
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-gold-400 animate-pulse" />
            <span className="text-[10px] font-mono text-gold-400/60 uppercase tracking-[0.2em]">
              Trade Levels
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <LevelBox label="ENTRY" value={result.levels.entry} color="cyan" />
            <LevelBox label="STOP LOSS" value={result.levels.stop_loss} color="red" />
            <LevelBox label="TP1" value={result.levels.tp1} color="green" />
            <LevelBox label="TP2" value={result.levels.tp2} color="green-bright" />
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-white/5">
            <span className="text-[10px] font-mono text-white/30 tracking-wider">RISK / REWARD</span>
            <div className="flex items-center gap-2">
              <span className="text-lg font-display font-bold text-gold-gradient">
                1:{result.levels.rr}
              </span>
            </div>
          </div>

          {result.levels.invalidation && (
            <div className="p-2.5 rounded-lg bg-neon-red/5 border border-neon-red/10">
              <p className="text-[10px] font-mono text-neon-red/40 uppercase tracking-wider mb-1">Invalidation</p>
              <p className="text-xs text-neon-red/60 font-body">{result.levels.invalidation}</p>
            </div>
          )}
        </div>
      )}

      {/* Confluence breakdown */}
      <div className="holo-border rounded-xl p-5 space-y-4 animate-slide-up" style={{ animationDelay: "0.15s" }}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
            <span className="text-[10px] font-mono text-cyan-400/60 uppercase tracking-[0.2em]">
              Confluence Matrix
            </span>
          </div>
          <span className="text-xs font-mono text-white/30">
            {result.score}/10
          </span>
        </div>
        {Object.entries(result.breakdown).map(([key, data], i) => (
          <ScoreCard key={key} label={key} data={data} index={i} />
        ))}
      </div>

      {/* Structure details */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 animate-slide-up" style={{ animationDelay: "0.2s" }}>
        {result.structure_30m && (
          <div className="glass-light rounded-xl border border-white/5 p-4">
            <p className="text-[9px] font-mono text-cyan-400/40 uppercase tracking-[0.2em] mb-1.5">30M Structure</p>
            <p className="text-sm text-white/60 font-body">{result.structure_30m}</p>
          </div>
        )}
        {result.entry_15m && (
          <div className="glass-light rounded-xl border border-white/5 p-4">
            <p className="text-[9px] font-mono text-gold-400/40 uppercase tracking-[0.2em] mb-1.5">15M Entry</p>
            <p className="text-sm text-white/60 font-body">{result.entry_15m}</p>
          </div>
        )}
      </div>

      {/* AI Reasoning */}
      <div className="holo-border rounded-xl p-5 space-y-3 animate-slide-up relative overflow-hidden scanline" style={{ animationDelay: "0.25s" }}>
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-neon-purple animate-pulse" />
          <span className="text-[10px] font-mono text-neon-purple/60 uppercase tracking-[0.2em]">
            AI Reasoning
          </span>
        </div>
        <p className="text-sm text-white/50 font-body leading-relaxed">{result.reasoning}</p>
      </div>

      {/* Warnings */}
      {result.warnings && result.warnings.length > 0 && (
        <div className="rounded-xl bg-gold-400/5 border border-gold-400/15 p-4 space-y-2.5 animate-slide-up" style={{ animationDelay: "0.3s" }}>
          <div className="flex items-center gap-2">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M7 1L1 13h12L7 1z" stroke="rgba(212,160,23,0.6)" strokeWidth="1.2" strokeLinejoin="round"/>
              <path d="M7 5v3M7 10v.5" stroke="rgba(212,160,23,0.6)" strokeWidth="1.2" strokeLinecap="round"/>
            </svg>
            <span className="text-[10px] font-mono text-gold-400/60 uppercase tracking-[0.2em]">Warnings</span>
          </div>
          <ul className="space-y-1.5">
            {result.warnings.map((w, i) => (
              <li key={i} className="flex items-start gap-2 text-xs text-gold-400/50 font-body">
                <span className="text-gold-400/30 mt-0.5 font-mono text-[10px]">!</span>
                {w}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* News */}
      {result.news && (
        <div className="animate-slide-up" style={{ animationDelay: "0.35s" }}>
          <NewsPanel news={result.news} />
        </div>
      )}

      {/* Session info */}
      {result.session && (
        <div className="glass-light rounded-xl border border-white/5 p-4 animate-slide-up" style={{ animationDelay: "0.4s" }}>
          <p className="text-[9px] font-mono text-cyan-400/30 uppercase tracking-[0.2em] mb-1">Active Session</p>
          <p className="text-sm text-white/50 font-body">{result.session.description}</p>
          {result.session.localTime && (
            <p className="text-[10px] font-mono text-white/20 mt-1">Local: {result.session.localTime}</p>
          )}
        </div>
      )}

      {/* New scan button */}
      <button
        onClick={onReset}
        className="w-full py-3 rounded-xl border border-cyan-400/15 text-cyan-400/50 font-mono text-xs tracking-wider uppercase hover:border-cyan-400/30 hover:text-cyan-400/70 hover:bg-cyan-400/5 transition-all animate-slide-up"
        style={{ animationDelay: "0.45s" }}
      >
        [ Initialize New Scan ]
      </button>

      {/* Disclaimer */}
      <p className="text-[9px] text-white/15 text-center font-mono leading-relaxed px-4 animate-fade-in">
        MIDAS AI is a decision support tool. Not financial advice. Always use proper risk management.
      </p>
    </div>
  );
}

function LevelBox({ label, value, color }: { label: string; value: number; color: string }) {
  const colors: Record<string, string> = {
    cyan:         "text-cyan-400 border-cyan-400/15",
    red:          "text-neon-red border-neon-red/15",
    green:        "text-neon-green border-neon-green/15",
    "green-bright": "text-neon-green/70 border-neon-green/10",
  };

  const c = colors[color] || colors.cyan;

  return (
    <div className={`rounded-lg border ${c.split(" ")[1]} bg-dark-200/30 px-3 py-2.5 flex items-center justify-between`}>
      <span className="text-[9px] font-mono text-white/30 uppercase tracking-wider">{label}</span>
      <span className={`text-sm font-mono font-semibold ${c.split(" ")[0]}`}>
        ${value?.toFixed(2)}
      </span>
    </div>
  );
}
