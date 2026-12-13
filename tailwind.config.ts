import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        void: "#080B0B",          // primary background
        forest: "#0B2922",        // deep forest
        teal: { DEFAULT: "#00D6B0", dim: "#00A98B" }, // electric teal
        digital: "#62C8F0",       // digital blue
        gold: "#C9A66B",          // African gold (accent, use sparingly)
        warm: "#F3F2EC",          // warm white
      },
      fontFamily: {
        display: ["'Space Grotesk Variable'", "system-ui", "sans-serif"],
        sans: ["'Inter Variable'", "system-ui", "sans-serif"],
        mono: ["'IBM Plex Mono'", "ui-monospace", "monospace"],
      },
      fontSize: {
        "display-xl": ["clamp(3.25rem, 11vw, 11rem)", { lineHeight: "0.9", letterSpacing: "-0.04em" }],
        "display-lg": ["clamp(2.5rem, 7vw, 6.5rem)", { lineHeight: "0.95", letterSpacing: "-0.035em" }],
        "display-md": ["clamp(1.875rem, 4vw, 3.5rem)", { lineHeight: "1", letterSpacing: "-0.025em" }],
        label: ["0.6875rem", { lineHeight: "1", letterSpacing: "0.18em" }],
      },
      transitionTimingFunction: { cine: "cubic-bezier(0.22, 1, 0.36, 1)" },
      maxWidth: { frame: "1680px" },
    },
  },
  plugins: [],
};
export default config;
