import type { Config } from "tailwindcss";

/**
 * CtrlP visual system — "Living Instrument".
 * Warm ivory stock, deep pine hardware surfaces, one luminous botanical green.
 * Visual tokens only; no application behaviour lives here.
 */
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Luminous botanical emerald — the single acting colour.
        brand: {
          50: "#e9f8ef",
          100: "#cbefda",
          200: "#98e2b8",
          300: "#5fcd93",
          400: "#30b573",
          500: "#1b9b5d",
          600: "#137c4a",
          700: "#10623c",
          800: "#0c4c30",
          900: "#093724",
          950: "#062316",
        },
        // Deep pine hardware surfaces for the signature moments.
        pine: {
          700: "#163c29",
          800: "#102b1d",
          900: "#0a1e14",
          950: "#06130c",
        },
        // Warm stone neutrals — never cold blue-grey.
        gray: {
          50: "#faf9f5",
          100: "#f2f0e9",
          200: "#e5e2d8",
          300: "#d2cec0",
          400: "#a8a394",
          500: "#7f7a6c",
          600: "#5f5b50",
          700: "#46433b",
          800: "#302e28",
          900: "#1e1d19",
        },
        clay: {
          50: "#fdf2ec",
          100: "#f9e0d2",
          200: "#f0c3aa",
          300: "#e19d78",
          400: "#ca744b",
          500: "#b05a37",
          600: "#94472b",
          700: "#763723",
          800: "#5e2e20",
          900: "#4b271c",
        },
        ink: "#0f261a",
        paper: "#f7f5ee",
        sheet: "#fffefa",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(10, 30, 20, 0.04), 0 10px 28px -18px rgba(10, 30, 20, 0.20)",
        lift: "0 4px 12px -4px rgba(10, 30, 20, 0.10), 0 24px 48px -20px rgba(10, 30, 20, 0.30)",
        arch: "0 24px 64px -28px rgba(6, 19, 12, 0.55)",
        glow: "0 8px 24px -8px rgba(27, 155, 93, 0.45)",
        soft: "inset 0 1px 0 rgba(255, 255, 255, 0.85)",
      },
      borderRadius: {
        xl: "0.75rem",
        "2xl": "1rem",
        "3xl": "1.25rem",
        "4xl": "1.5rem",
        "5xl": "2rem",
      },
      keyframes: {
        "fade-up": {
          from: { opacity: "0", transform: "translateY(10px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "pop-in": {
          from: { opacity: "0", transform: "translateY(12px) scale(0.985)" },
          to: { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        "toast-in": {
          from: { opacity: "0", transform: "translateY(10px) scale(0.98)" },
          to: { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        pulseDot: {
          "0%, 100%": { boxShadow: "0 0 0 0 rgba(95, 205, 147, 0.55)" },
          "50%": { boxShadow: "0 0 0 6px rgba(95, 205, 147, 0)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.45s cubic-bezier(0.16, 1, 0.3, 1) both",
        "pop-in": "pop-in 0.28s cubic-bezier(0.16, 1, 0.3, 1) both",
        "toast-in": "toast-in 0.3s cubic-bezier(0.16, 1, 0.3, 1) both",
        "pulse-dot": "pulseDot 2.4s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
