import type { Config } from "tailwindcss";

/**
 * Design tokens for the "Modern Earth" interface.
 * Only visual tokens live here — component behaviour is untouched.
 */
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Moss → forest scale. Deep shades carry text; mid shades carry fills.
        brand: {
          50: "#eef5ed",
          100: "#dcebd9",
          200: "#bad6b7",
          300: "#8fb890",
          400: "#61966a",
          500: "#407a4b",
          600: "#30613a",
          700: "#254c2e",
          800: "#1c3b24",
          900: "#152d1b",
          950: "#0a1c11",
        },
        // Green-tinted warm neutrals replace the cold default grays everywhere.
        gray: {
          50: "#f7f9f4",
          100: "#eef1e9",
          200: "#dfe6da",
          300: "#c6d1bf",
          400: "#9bab97",
          500: "#74866f",
          600: "#556651",
          700: "#3f4d3c",
          800: "#2c3829",
          900: "#1b2419",
        },
        // Single warm accent, used sparingly for highlights and refund states.
        clay: {
          50: "#fbf3ee",
          100: "#f5e3d7",
          200: "#eac5ac",
          300: "#dc9f79",
          400: "#c67a4f",
          500: "#ad623b",
          600: "#914c30",
          700: "#733b28",
          800: "#5d3226",
          900: "#4d2c23",
        },
        ink: "#173524",
        paper: "#f5f7f0",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(21, 45, 27, 0.04), 0 12px 32px -20px rgba(21, 45, 27, 0.24)",
        lift: "0 2px 6px rgba(21, 45, 27, 0.06), 0 24px 48px -24px rgba(21, 45, 27, 0.3)",
        glow: "0 10px 30px -10px rgba(37, 76, 46, 0.55)",
        soft: "inset 0 1px 0 rgba(255, 255, 255, 0.7)",
      },
      borderRadius: {
        "4xl": "2rem",
        "5xl": "2.5rem",
      },
      keyframes: {
        "fade-up": {
          from: { opacity: "0", transform: "translateY(10px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "pop-in": {
          from: { opacity: "0", transform: "translateY(12px) scale(0.98)" },
          to: { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        "toast-in": {
          from: { opacity: "0", transform: "translateY(12px) scale(0.97)" },
          to: { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        breathe: {
          "0%, 100%": { opacity: "0.55", transform: "scale(1)" },
          "50%": { opacity: "0.85", transform: "scale(1.06)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.5s cubic-bezier(0.16, 1, 0.3, 1) both",
        "pop-in": "pop-in 0.28s cubic-bezier(0.16, 1, 0.3, 1) both",
        "toast-in": "toast-in 0.3s cubic-bezier(0.16, 1, 0.3, 1) both",
        breathe: "breathe 7s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
