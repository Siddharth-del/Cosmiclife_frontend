import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    screens: {
      xs: "420px",
      sm: "640px",
      md: "768px",
      lg: "1024px",
      xl: "1280px",
      "2xl": "1536px",
    },
    extend: {
      opacity: Object.fromEntries(Array.from({ length: 101 }, (_, i) => [String(i), String(i / 100)])),
      colors: {
        ivory: "#FFFFFF",
        sand: "#F5F5F6",
        linen: "#EAEAEC",
        dune: "#D4D5D9",
        gold: { DEFAULT: "#FF3F6C", deep: "#C41A4C", soft: "#FFB3C6" },
        umber: "#535766",
        espresso: { DEFAULT: "#282C3F", deep: "#1B1E2E", soft: "#3E4259" },
        ink: { DEFAULT: "#282C3F", muted: "#535766", faint: "#666977" },
      },
      fontFamily: {
        display: ["var(--font-sans)", "Jost", "Helvetica Neue", "Arial", "sans-serif"],
        sans: ["var(--font-sans)", "Jost", "Helvetica Neue", "Arial", "sans-serif"],
        arabic: ["var(--font-arabic)", "Amiri", "serif"],
      },
      fontSize: {
        eyebrow: ["0.6875rem", { lineHeight: "1rem", letterSpacing: "0.28em" }],
        "display-sm": ["clamp(2rem, 5vw, 2.75rem)", { lineHeight: "1.02", letterSpacing: "0.01em" }],
        "display-md": ["clamp(2.5rem, 6.4vw, 4.25rem)", { lineHeight: "0.98", letterSpacing: "0.005em" }],
        "display-lg": ["clamp(3rem, 8.6vw, 7.5rem)", { lineHeight: "0.92", letterSpacing: "0" }],
      },
      spacing: {
        section: "clamp(2rem, 5vw, 5rem)",
        gutter: "clamp(1rem, 4vw, 3rem)",
      },
      maxWidth: {
        site: "90rem",
        prose: "38rem",
      },
      borderColor: {
        hair: "rgba(40,44,63, 0.14)",
        "hair-strong": "rgba(40,44,63, 0.28)",
        "hair-light": "rgba(255,255,255, 0.18)",
      },
      transitionTimingFunction: {
        luxe: "cubic-bezier(0.22, 1, 0.36, 1)",
        silk: "cubic-bezier(0.65, 0, 0.35, 1)",
      },
      keyframes: {
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      animation: {
        shimmer: "shimmer 1.8s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
