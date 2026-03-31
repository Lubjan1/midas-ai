export interface ScoreBreakdown {
  score: number;
  max: number;
  note: string;
}

export interface TradeLevels {
  entry: number;
  stop_loss: number;
  tp1: number;
  tp2: number;
  rr: number;
  invalidation: string;
}

export interface SessionInfo {
  session: string;
  killZone: string | null;
  utcHour: number;
  localTime: string;
  description: string;
}

export interface NewsEvent {
  title: string;
  impact: string;
  time: string;
  currency?: string;
}

export interface AnalysisResult {
  signal: "BUY" | "SELL" | "WAIT";
  confidence: "A+" | "A" | "B" | "WAIT";
  score: number;
  max_score: number;
  bias_4h: "Bullish" | "Bearish" | "Ranging";
  structure_30m: string;
  entry_15m: string;
  levels: TradeLevels | null;
  breakdown: {
    htf_bias: ScoreBreakdown;
    mtf_structure: ScoreBreakdown;
    ltf_entry: ScoreBreakdown;
    session_kill: ScoreBreakdown;
    news_clear: ScoreBreakdown;
    sl_quality: ScoreBreakdown;
    rr_ratio: ScoreBreakdown;
  };
  reasoning: string;
  warnings: string[];
  session?: SessionInfo;
  news?: NewsEvent[];
  analyzedAt?: string;
  id?: string;
}
