/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        navy: {
          50: "#e7e9ef",
          100: "#c3c8d7",
          200: "#9ba3bc",
          300: "#737ea1",
          400: "#55628d",
          500: "#374779",
          600: "#2f3f70",
          700: "#253464",
          800: "#1c2a58",
          900: "#0f172a",
          950: "#080d19",
        },
        teal: {
          50: "#e0f7f6",
          100: "#b3ece8",
          200: "#80dfda",
          300: "#4dd2cb",
          400: "#26c8c0",
          500: "#14b8a6",
          600: "#0d9488",
          700: "#0f766e",
          800: "#115e59",
          900: "#134e4a",
        },
      },
    },
  },
  plugins: [],
};
