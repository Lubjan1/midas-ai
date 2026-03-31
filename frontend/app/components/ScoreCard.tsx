"use client";

import { ScoreBreakdown } from "../lib/types";

interface Props {
  label: string;
  data: ScoreBreakdown;
  index: number;
}

const LABELS: Record<string, string> = {
  htf_bias:      "4H TREND BIAS",
  mtf_structure: "30M STRUCTURE",
  ltf_entry:     "15M ENTRY",
  session_kill:  "KILL ZONE",
  news_clear:    "NEWS CLEAR",
  sl_quality:    "SL QUALITY",
  rr_ratio:      "RISK/REWARD",
};

export default function ScoreCard({ label, data, index }: Props) {
  const pct = data.max > 0 ? (data.score / data.max) * 100 : 0;

  const barColor =
    pct >= 100
      ? "from-neon-green/80 to-neon-green"
      : pct >= 50
      ? "from-gold-500 to-gold-400"
      : "from-neon-red/80 to-neon-red";

  const dotColor =
    pct >= 100 ? "bg-neon-green" : pct >= 50 ? "bg-gold-400" : "bg-neon-red";

  return (
    <div
      className="space-y-2 animate-slide-up"
      style={{ animationDelay: `${index * 0.05}s` }}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />
          <span className="text-[10px] font-mono text-white/40 tracking-wider">
            {LABELS[label] || label}
          </span>
        </div>
        <span className="text-xs font-mono text-white/70 font-medium">
          {data.score}<span className="text-white/20">/{data.max}</span>
        </span>
      </div>
      <div className="h-1 rounded-full bg-white/5 overflow-hidden">
        <div
          className={`h-full rounded-full bg-gradient-to-r ${barColor} transition-all duration-700 ease-out`}
          style={{ width: `${pct}%`, transitionDelay: `${index * 0.05 + 0.3}s` }}
        />
      </div>
      <p className="text-[10px] text-white/25 font-body leading-tight pl-3.5">{data.note}</p>
    </div>
  );
}
