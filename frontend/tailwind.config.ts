import type { Config } from "tailwindcss";

/**
 * Athenaeum LMS — Tailwind theme extension.
 *
 * Palette, shadows, radii and type families come from lms-design-system.md.
 * The `legacy` block near the bottom of `theme.extend` holds the pre-DS families
 * that the existing screens still reference; it is deleted as each screen migrates.
 */
const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        /* ── Canonical warm palette ─────────────────────────────────────── */
        ink: {
          900: "#1C1912",
          700: "#413A2E",
          500: "#6B6354",
          300: "#B4AC9C",
          100: "#E2DCCB",
        },
        paper: {
          0: "#FFFFFF",
          50: "#FBF9F4",
          100: "#F4F1E8",
          200: "#EAE4D4",
        },
        gold: {
          100: "#F3E6B8",
          500: "#C9A227",
          600: "#A9841C",
          700: "#8C6E14",
        },
        forest: {
          100: "#D9E8DD",
          500: "#3F6B52",
          600: "#2F5440",
        },
        rose: {
          100: "#F3DADE",
          500: "#B5485A",
        },
        amber: {
          100: "#F6E3C4",
          500: "#D98E2B",
          600: "#8A5A14",
        },
        sky: {
          100: "#DCE9EF",
          500: "#3E6E8E",
        },
        /* The single soft-UI surface tone. */
        neo: "#ECE6D6",

        /* ── LEGACY — pre-DS families still referenced by unmigrated screens.
              Delete alongside the screen migration pass. ───────────────── */
        slate: {
          50: "#f8fafc",
          100: "#f1f5f9",
          200: "#e2e8f0",
          300: "#94a3b8",
          400: "#64748b",
          500: "#475569",
          600: "#334155",
          700: "#1e293b",
          800: "#0f172a",
          900: "#020617",
          950: "#020617",
        },
        primary: {
          50: "#f0f5fa",
          100: "#e1ecf6",
          200: "#c5d9ec",
          300: "#99bfdd",
          400: "#679eca",
          500: "#4381b4",
          600: "#326797",
          700: "#29537c",
          800: "#254767",
          900: "#1c3147",
          950: "#0f1d2b",
          DEFAULT: "#4f46e5",
        },
        accent: {
          50: "#eef2ff",
          100: "#e0e7ff",
          200: "#c7d2fe",
          300: "#a5b4fc",
          400: "#818cf8",
          500: "#6366f1",
          600: "#4f46e5",
          700: "#4338ca",
          800: "#3730a3",
          900: "#312e81",
          950: "#1e1b4b",
          DEFAULT: "#4f46e5",
        },
      },
      boxShadow: {
        neo: "var(--neo-raised)",
        "neo-sm": "var(--neo-raised-sm)",
        "neo-lg": "var(--neo-raised-lg)",
        "neo-inset": "var(--neo-inset)",
        "neo-inset-sm": "var(--neo-inset-sm)",
        "neo-inset-lg": "var(--neo-inset-lg)",
        "neo-flat": "var(--neo-flat)",
        "neo-accent": "var(--neo-accent-glow)",
      },
      borderRadius: {
        "neo-sm": "var(--neo-r-sm)",
        "neo-md": "var(--neo-r-md)",
        "neo-lg": "var(--neo-r-lg)",
        "neo-xl": "var(--neo-r-xl)",
      },
      backgroundColor: {
        neo: "var(--neo-bg)",
        "neo-card": "var(--neo-card)",
        "neo-surf": "var(--neo-surface)",
        "neo-inset": "var(--neo-inset-bg)",
      },
      textColor: {
        neo: "var(--neo-text)",
        "neo-2": "var(--neo-text-2)",
        "neo-3": "var(--neo-text-3)",
      },
      fontFamily: {
        sans: [
          "Inter",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
        serif: ['"Source Serif 4"', "Georgia", "serif"],
        /* LEGACY alias — headings and display numbers are serif per the DS, so
           existing `font-display` usages already resolve correctly. Replace with
           `font-serif` as screens migrate. */
        display: ['"Source Serif 4"', "Georgia", "serif"],
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        pulseSlow: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.4" },
        },
      },
      animation: {
        "fade-in": "fadeIn 0.2s cubic-bezier(0.16, 1, 0.3, 1) forwards",
        "slide-up": "slideUp 0.22s cubic-bezier(0.16, 1, 0.3, 1) forwards",
        "pulse-slow": "pulseSlow 3s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
