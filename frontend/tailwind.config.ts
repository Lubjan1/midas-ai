import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        dark: {
          50:  "#1e1e2f",
          100: "#161625",
          200: "#12121e",
          300: "#0b0b14",
          400: "#07070d",
          500: "#030308",
        },
        gold: {
          300: "#ffe066",
          400: "#ffd700",
          500: "#d4a017",
          600: "#b8860b",
        },
        cyan: {
          300: "#67e8f9",
          400: "#22d3ee",
          500: "#06b6d4",
        },
        neon: {
          green:  "#00ff88",
          red:    "#ff3366",
          blue:   "#00c2ff",
          purple: "#a855f7",
        },
      },
      fontFamily: {
        display: ['"Orbitron"', "system-ui", "sans-serif"],
        body:    ['"Rajdhani"', "system-ui", "sans-serif"],
        mono:    ['"JetBrains Mono"', "ui-monospace", "monospace"],
      },
      backgroundImage: {
        "gold-gradient":   "linear-gradient(135deg, #ffd700 0%, #d4a017 50%, #b8860b 100%)",
        "cyan-gradient":   "linear-gradient(135deg, #22d3ee 0%, #06b6d4 50%, #0891b2 100%)",
        "hero-gradient":   "radial-gradient(ellipse at 50% 0%, rgba(212,160,23,0.08) 0%, transparent 60%)",
        "grid-gradient":   "linear-gradient(rgba(34,211,238,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(34,211,238,0.03) 1px, transparent 1px)",
      },
      backgroundSize: {
        "grid": "40px 40px",
      },
      animation: {
        "pulse-gold":    "pulse-gold 2s ease-in-out infinite",
        "glow":          "glow 2s ease-in-out infinite alternate",
        "scan":          "scan 3s ease-in-out infinite",
        "float":         "float 6s ease-in-out infinite",
        "slide-up":      "slideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1)",
        "fade-in":       "fadeIn 0.5s ease-out",
        "border-flow":   "borderFlow 3s linear infinite",
        "pulse-ring":    "pulseRing 2s ease-out infinite",
        "data-stream":   "dataStream 20s linear infinite",
        "flicker":       "flicker 4s linear infinite",
      },
      keyframes: {
        "pulse-gold": {
          "0%, 100%": { boxShadow: "0 0 0 0 rgba(212, 160, 23, 0.4)" },
          "50%":      { boxShadow: "0 0 20px 8px rgba(212, 160, 23, 0)" },
        },
        glow: {
          "0%":   { boxShadow: "0 0 5px rgba(34,211,238,0.2), 0 0 20px rgba(34,211,238,0.1)" },
          "100%": { boxShadow: "0 0 10px rgba(34,211,238,0.4), 0 0 40px rgba(34,211,238,0.2)" },
        },
        scan: {
          "0%, 100%": { transform: "translateY(-100%)", opacity: "0" },
          "50%":      { transform: "translateY(100%)", opacity: "0.5" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%":      { transform: "translateY(-10px)" },
        },
        slideUp: {
          "0%":   { transform: "translateY(30px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        fadeIn: {
          "0%":   { opacity: "0" },
          "100%": { opacity: "1" },
        },
        borderFlow: {
          "0%":   { backgroundPosition: "0% 50%" },
          "100%": { backgroundPosition: "200% 50%" },
        },
        pulseRing: {
          "0%":   { transform: "scale(1)", opacity: "0.6" },
          "100%": { transform: "scale(1.5)", opacity: "0" },
        },
        dataStream: {
          "0%":   { backgroundPosition: "0% 0%" },
          "100%": { backgroundPosition: "0% 100%" },
        },
        flicker: {
          "0%, 100%": { opacity: "1" },
          "50%":      { opacity: "0.8" },
          "52%":      { opacity: "1" },
          "54%":      { opacity: "0.9" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
