/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#0d0c0a",
        surface: "#171512",
        card: "#1e1c17",
        border: "#2a271f",
        gold: "#d4a853",
        ember: "#c4603a",
        cream: "#ede8de",
        muted: "#7a7060",
        success: "#4a9e6a",
        danger: "#c45050",
        info: "#4a7fb5",
        purple: "#8b5cf6",
      },
      fontFamily: {
        baskerville: ['"Libre Baskerville"', "Georgia", "serif"],
      },
    },
  },
  plugins: [],
};
