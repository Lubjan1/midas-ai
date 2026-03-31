"use client";

import { useCallback, useRef, useState } from "react";

interface Props {
  timeframe: string;
  label: string;
  sublabel: string;
  file: File | null;
  onFile: (file: File) => void;
  priority: "HIGH" | "MED" | "LOW";
}

const PRIORITY_STYLES = {
  HIGH: { color: "text-neon-green", bg: "bg-neon-green", border: "border-neon-green/20", glow: "shadow-[0_0_8px_rgba(0,255,136,0.15)]" },
  MED:  { color: "text-cyan-400",   bg: "bg-cyan-400",   border: "border-cyan-400/20",   glow: "shadow-[0_0_8px_rgba(34,211,238,0.15)]" },
  LOW:  { color: "text-gold-400",   bg: "bg-gold-400",   border: "border-gold-400/20",   glow: "shadow-[0_0_8px_rgba(212,160,23,0.15)]" },
};

export default function ChartDropZone({ timeframe, label, sublabel, file, onFile, priority }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);

  const ps = PRIORITY_STYLES[priority];

  const handleFile = useCallback(
    (f: File) => {
      if (!f.type.startsWith("image/")) return;
      onFile(f);
      const url = URL.createObjectURL(f);
      setPreview(url);
    },
    [onFile]
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const f = e.dataTransfer.files[0];
      if (f) handleFile(f);
    },
    [handleFile]
  );

  const onChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const f = e.target.files?.[0];
      if (f) handleFile(f);
    },
    [handleFile]
  );

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={onDrop}
      onClick={() => inputRef.current?.click()}
      className={`group relative rounded-xl border transition-all duration-300 cursor-pointer overflow-hidden
        ${file
          ? `${ps.border} ${ps.glow} bg-dark-100/40`
          : dragOver
          ? "border-cyan-400/40 bg-cyan-400/5 shadow-[0_0_20px_rgba(34,211,238,0.1)]"
          : "border-white/5 bg-dark-100/20 hover:border-white/10 hover:bg-dark-100/30"
        }`}
    >
      <input ref={inputRef} type="file" accept="image/*" onChange={onChange} className="hidden" />

      {preview ? (
        <div className="relative">
          <img src={preview} alt={`${timeframe} chart`} className="w-full h-28 object-cover opacity-60" />
          <div className="absolute inset-0 bg-gradient-to-t from-dark-500 via-dark-500/60 to-transparent" />

          {/* Scan line effect on uploaded image */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="w-full h-px bg-gradient-to-r from-transparent via-cyan-400/30 to-transparent animate-scan" />
          </div>

          <div className="absolute bottom-0 left-0 right-0 p-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className={`${ps.bg} text-dark-500 text-[10px] font-display font-bold px-2.5 py-0.5 rounded-md tracking-wider`}>
                {timeframe}
              </span>
              <span className="text-[11px] text-white/40 font-mono truncate max-w-[180px]">
                {file?.name}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-neon-green animate-pulse" />
              <span className="text-[10px] font-mono text-neon-green/70">LOADED</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-4 flex items-center gap-4">
          {/* Timeframe badge */}
          <div className={`relative flex-shrink-0 w-12 h-12 rounded-lg border ${ps.border} bg-dark-200/50 flex items-center justify-center group-hover:${ps.glow} transition-all`}>
            <span className={`${ps.color} font-display font-bold text-xs tracking-wider`}>{timeframe}</span>
          </div>

          <div className="flex-1 min-w-0">
            <p className="text-sm text-white/60 font-body font-medium">{label}</p>
            <p className="text-[11px] text-white/20 font-mono mt-0.5">{sublabel}</p>
          </div>

          {/* Upload icon */}
          <div className="flex-shrink-0 w-8 h-8 rounded-lg border border-dashed border-white/10 flex items-center justify-center group-hover:border-cyan-400/30 transition-all">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="text-white/15 group-hover:text-cyan-400/50 transition-colors">
              <path d="M7 2v10M2 7h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </div>
        </div>
      )}
    </div>
  );
}
