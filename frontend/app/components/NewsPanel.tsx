"use client";

import { NewsEvent } from "../lib/types";

interface Props {
  news: NewsEvent[];
}

export default function NewsPanel({ news }: Props) {
  if (!news || news.length === 0) {
    return (
      <div className="holo-border rounded-xl p-4">
        <div className="flex items-center gap-2 mb-2">
          <span className="w-1.5 h-1.5 rounded-full bg-neon-green animate-pulse" />
          <span className="text-[10px] font-mono text-neon-green/60 uppercase tracking-[0.2em]">News Status</span>
        </div>
        <p className="text-sm text-neon-green/40 font-body">
          No high-impact USD news within 4 hours — clear to trade
        </p>
      </div>
    );
  }

  return (
    <div className="holo-border rounded-xl p-4 space-y-3">
      <div className="flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-gold-400 animate-pulse" />
        <span className="text-[10px] font-mono text-gold-400/60 uppercase tracking-[0.2em]">
          Upcoming Events
        </span>
      </div>
      <div className="space-y-2">
        {news.map((item, i) => (
          <div key={i} className="flex items-start gap-2.5 p-2 rounded-lg bg-white/[0.02]">
            <div className={`flex-shrink-0 mt-1 w-1.5 h-1.5 rounded-full ${
              item.impact.toLowerCase() === "high" ? "bg-neon-red shadow-[0_0_4px_rgba(255,51,102,0.5)]" : "bg-gold-400"
            }`} />
            <div className="flex-1 min-w-0">
              <p className="text-xs text-white/50 font-body">{item.title}</p>
              <p className="text-[10px] text-white/20 font-mono">{item.time}</p>
            </div>
            <span className={`text-[9px] font-mono font-medium px-2 py-0.5 rounded-md ${
              item.impact.toLowerCase() === "high"
                ? "bg-neon-red/10 text-neon-red/70 border border-neon-red/20"
                : "bg-gold-400/10 text-gold-400/70 border border-gold-400/20"
            }`}>
              {item.impact.toUpperCase()}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
