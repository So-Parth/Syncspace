/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./client/index.html",
    "./client/src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      /* ────────────────────────────────────────────
       *  Neo-Pop Brutalism — Color Tokens
       *  Extracted from SyncSpace Pop / DESIGN.md
       * ──────────────────────────────────────────── */
      colors: {
        /* --- Brand Primaries --- */
        "ss-primary":            "#b42c76",
        "ss-primary-dim":        "#a41e69",
        "ss-primary-container":  "#ff6cb4",
        "ss-primary-fixed":      "#ff6cb4",
        "ss-primary-fixed-dim":  "#f05ea6",
        "ss-on-primary":         "#ffffff",
        "ss-on-primary-container": "#4a002c",
        "ss-on-primary-fixed":   "#000000",

        /* --- Secondary (Cyan) --- */
        "ss-secondary":            "#006d8f",
        "ss-secondary-dim":        "#00607e",
        "ss-secondary-container":  "#94dbff",
        "ss-secondary-fixed":      "#94dbff",
        "ss-secondary-fixed-dim":  "#66d0ff",
        "ss-on-secondary":         "#ffffff",
        "ss-on-secondary-container": "#004d67",

        /* --- Tertiary (Yellow) --- */
        "ss-tertiary":             "#796200",
        "ss-tertiary-dim":         "#6b5600",
        "ss-tertiary-container":   "#f8ce2a",
        "ss-tertiary-fixed":       "#f8ce2a",
        "ss-tertiary-fixed-dim":   "#e9c016",
        "ss-on-tertiary":          "#ffffff",
        "ss-on-tertiary-container": "#574600",

        /* --- Surfaces & Backgrounds --- */
        "ss-background":                "#fffbff",
        "ss-surface":                   "#fffbff",
        "ss-surface-dim":               "#ebe4ac",
        "ss-surface-bright":            "#fffbff",
        "ss-surface-container-lowest":  "#ffffff",
        "ss-surface-container-low":     "#fffae1",
        "ss-surface-container":         "#fbf5c5",
        "ss-surface-container-high":    "#f6f0bc",
        "ss-surface-container-highest": "#f0eab4",
        "ss-surface-variant":           "#f0eab4",
        "ss-surface-tint":              "#b42c76",

        /* --- On colors --- */
        "ss-on-background":      "#3b391c",
        "ss-on-surface":         "#3b391c",
        "ss-on-surface-variant":  "#696545",

        /* --- Utility --- */
        "ss-outline":            "#86825f",
        "ss-outline-variant":    "#bfba94",
        "ss-error":              "#c12048",
        "ss-error-container":    "#f74b6d",
        "ss-error-dim":          "#a70138",
        "ss-on-error":           "#ffffff",
        "ss-on-error-container": "#510017",
        "ss-inverse-surface":    "#100f00",
        "ss-inverse-on-surface": "#a29e79",
        "ss-inverse-primary":    "#fd68b1",

        /* --- Pro / Dark Panel --- */
        "ss-panel":              "#1a1a1a",
        "ss-panel-alt":          "#222222",
        "ss-panel-surface":      "#333333",

        /* --- Overrides standard absolute black --- */
        "black":                 "#000000",
      },

      /* ────────────────────────────────────────────
       *  Typography
       * ──────────────────────────────────────────── */
      fontFamily: {
        "headline": ["'Epilogue'", "sans-serif"],
        "body":     ["'Inter'", "sans-serif"],
        "label":    ["'Inter'", "sans-serif"],
      },

      /* ────────────────────────────────────────────
       *  Border Radius
       * ──────────────────────────────────────────── */
      borderRadius: {
        "neo":  "0.75rem",   /* 12px — default Neo-Brutalist */
        "neo-lg": "1rem",    /* 16px */
        "neo-xl": "1.5rem",  /* 24px — pill buttons */
      },

      /* ────────────────────────────────────────────
       *  Shadows — Hard Offset (Neo-Brutalist)
       * ──────────────────────────────────────────── */
      boxShadow: {
        "neo-sm":    "2px 2px 0px 0px rgba(0,0,0,1)",
        "neo":       "4px 4px 0px 0px rgba(0,0,0,1)",
        "neo-md":    "5px 5px 0px 0px rgba(0,0,0,1)",
        "neo-lg":    "8px 8px 0px 0px rgba(0,0,0,1)",
        "neo-xl":    "10px 10px 0px 0px rgba(0,0,0,1)",
        "neo-float": "0px 10px 0px 0px rgba(0,0,0,1)",
        "neo-pink":  "4px 4px 0px 0px rgba(180,44,118,0.2)",
        "neo-yellow":"3px 3px 0px 0px rgba(248,206,42,1)",
        "neo-cyan":  "3px 3px 0px 0px rgba(0,109,143,0.3)",
        "neo-glow-pink": "0 0 12px rgba(255,108,180,0.6)",
        "neo-glow-cyan": "0 0 12px rgba(148,219,255,0.6)",
      },

      /* ────────────────────────────────────────────
       *  Border Width
       * ──────────────────────────────────────────── */
      borderWidth: {
        "neo": "2px",
        "neo-thick": "4px",
      },

      /* ────────────────────────────────────────────
       *  Spacing — Design system scale
       * ──────────────────────────────────────────── */
      spacing: {
        "neo-1": "0.35rem",
        "neo-2": "0.7rem",
        "neo-3": "1.05rem",
        "neo-4": "1.4rem",
      },

      /* ────────────────────────────────────────────
       *  Letter Spacing
       * ──────────────────────────────────────────── */
      letterSpacing: {
        "editorial": "-0.02em",
        "label":     "0.2em",
        "ultra":     "0.3em",
      },

      /* ────────────────────────────────────────────
       *  Transitions
       * ──────────────────────────────────────────── */
      transitionTimingFunction: {
        "neo": "cubic-bezier(0.4, 0, 0.2, 1)",
      },

      /* ────────────────────────────────────────────
       *  Animation
       * ──────────────────────────────────────────── */
      keyframes: {
        "neo-press": {
          "0%":   { transform: "translate(0, 0)", boxShadow: "4px 4px 0px 0px rgba(0,0,0,1)" },
          "100%": { transform: "translate(2px, 2px)", boxShadow: "none" },
        },
        "neo-lift": {
          "0%":   { transform: "translate(0, 0)" },
          "100%": { transform: "translate(-2px, -2px)" },
        },
      },
      animation: {
        "neo-press": "neo-press 0.1s ease forwards",
        "neo-lift":  "neo-lift 0.15s ease forwards",
      },
    },
  },
  plugins: [],
}