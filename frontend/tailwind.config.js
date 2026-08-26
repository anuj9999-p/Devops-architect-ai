/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        blueprint: {
          950: "#080D18",
          900: "#0B1220",
          850: "#0F1729",
          800: "#111A2E",
          700: "#16213A",
          600: "#1E2C48",
          border: "#243254",
          muted: "#7C88A6",
          text: "#E7EBF5",
        },
        cyan: {
          accent: "#5EEAD4",
        },
        amber: {
          accent: "#F5A623",
        },
      },
      fontFamily: {
        display: ["'JetBrains Mono'", "monospace"],
        body: ["'Inter'", "system-ui", "sans-serif"],
        mono: ["'IBM Plex Mono'", "monospace"],
      },
      backgroundImage: {
        blueprint:
          "linear-gradient(rgba(94,234,212,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(94,234,212,0.05) 1px, transparent 1px)",
      },
      backgroundSize: {
        grid: "32px 32px",
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(94,234,212,0.15), 0 0 24px rgba(94,234,212,0.08)",
      },
    },
  },
  plugins: [],
};
