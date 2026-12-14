import type { Config } from "tailwindcss";
import containerQueries from "@tailwindcss/container-queries";

const config: Config = {
  content: ["./src/**/*.{ts,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#1d1a16",
        cream: "#fbf7ef",
        sand: "#f2eadb",
        gold: {
          50: "#fdf9ee",
          100: "#f8eed3",
          200: "#efd9a3",
          300: "#e3bf6c",
          400: "#d6a544",
          500: "#c68d2e",
          600: "#a86f24",
          700: "#855320",
          800: "#6e4421",
          900: "#5d3a1f",
        },
        wine: {
          50: "#fcf0f2",
          100: "#f8dde2",
          200: "#f0bcc6",
          500: "#8d2237",
          600: "#751b2e",
          700: "#5f1526",
          800: "#4c1220",
          900: "#3b0f1a",
        },
      },
      fontFamily: {
        display: ["Cormorant Garamond", "Georgia", "serif"],
        body: ["Inter", "system-ui", "sans-serif"],
        khmer: ["Noto Sans Khmer", "Battambang", "sans-serif"],
        "khmer-serif": ["Noto Serif Khmer", "Battambang", "serif"],
        koulen: ["Koulen", "Noto Sans Khmer", "sans-serif"],
      },
      boxShadow: {
        soft: "0 18px 50px -24px rgba(60, 42, 20, 0.35)",
        lift: "0 30px 70px -30px rgba(60, 42, 20, 0.45)",
      },
      borderRadius: {
        "4xl": "2rem",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0) rotate(0deg)" },
          "50%": { transform: "translateY(-14px) rotate(3deg)" },
        },
        drift: {
          "0%": { transform: "translate3d(0,0,0) rotate(0deg)", opacity: "0" },
          "10%": { opacity: "0.7" },
          "100%": { transform: "translate3d(40px,-120vh,0) rotate(160deg)", opacity: "0" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      animation: {
        float: "float 7s ease-in-out infinite",
        drift: "drift 18s linear infinite",
        shimmer: "shimmer 6s linear infinite",
      },
    },
  },
  plugins: [containerQueries],
};

export default config;
