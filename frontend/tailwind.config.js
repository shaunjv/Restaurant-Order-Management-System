/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#050505",
        surface: "#0e0e0e",
        card: "#141414",
        border: "#222222",
        gold: "#8b5cf6", // Overriding gold with neon purple for the new theme
        ember: "#ec4899", // Overriding ember with neon pink
        cream: "#f8f8f8",
        muted: "#888888",
        success: "#10b981",
        danger: "#ef4444",
        info: "#3b82f6",
        purple: "#8b5cf6",
      },
      fontFamily: {
        baskerville: ['"Inter"', "sans-serif"],
      },
    },
  },
  plugins: [],
};
