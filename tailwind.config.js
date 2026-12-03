/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}", "./public/index.html"],
  theme: {
    extend: {
      colors: {
        primary: "var(--color-primary)",
        ink: "var(--color-ink)",
        info: "var(--color-info)",
        surface: "var(--color-surface)",
        success: "var(--color-success)",
        paper: "var(--color-paper)",
        muted: "var(--color-muted)",
        line: "var(--color-line)",
      },
      fontFamily: {
        sans: ["Segoe UI", "Helvetica Neue", "Arial", "sans-serif"],
      },
      boxShadow: {
        card: "0 12px 32px rgba(26, 28, 30, 0.08)",
      },
      keyframes: {
        fillProgress: {
          from: { width: "0%" },
          to: { width: "100%" },
        },
      },
      animation: {
        fill: "fillProgress 90s linear forwards",
      },
    },
  },
  plugins: [],
};
