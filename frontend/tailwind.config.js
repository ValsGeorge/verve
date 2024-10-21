/** @type {import('tailwindcss').Config} */
const { createThemes } = require("tw-colors");

module.exports = {
  darkMode: "class",
  content: ["./src/**/*.{html,ts}"],
  theme: {
    extend: {
      fontSize: {
        xxs: ["0.625rem", { lineHeight: "1rem" }],
      },
      fontFamily: {
        disc: ["Fragment Mono"],
      },
      letterSpacing: {
        extraTight: "-0.05em",
        superTight: "-0.08em",
      },
      spacing: {
        "1/7": "14.2857143%",
        "2/7": "28.5714286%",
        "3/7": "42.8571429%",
        "4/7": "57.1428571%",
        "5/7": "71.4285714%",
        "6/7": "85.7142857%",
        "1/8": "12.5%",
        "3/8": "37.5%",
        "5/8": "62.5%",
      },
    },
  },
  plugins: [
    createThemes({
      light: {
        primary: "#ffffff", // white
        secondary: "#f0f0f0", // light grey
        accent: "#007bff", // blue (accent)
        neutral: "#6c757d", // grey (neutral)
        text: "#212529", // black (text)
        "text-faded": "#6c757d", // grey (faded text)
        "accent-blue": "#007bff", // blue
        "accent-green": "#28a745", // green
        "accent-red": "#dc3545", // red
        "accent-yellow": "#ffc107", // yellow
        "accent-orange": "#fd7e14", // orange
        "accent-pink": "#e83e8c", // pink
        "accent-purple": "#6f42c1", // purple
      },
      dark: {
        backgroundColor: "#202020", // dark grey/black
        primary: "#181818", // dark grey/black
        secondary: "#1a1a1a", // slightly lighter dark
        accent: "#222929", // dark grey (accent)
        neutral: "#6c757d", // grey (neutral)
        text: "#ffffff", // white (text)
        "text-faded": "#adb5bd", // light grey (faded text)
        "accent-blue": "#0940e3", // blue
        "accent-green": "#198754", // green
        "accent-red": "#dc3545", // red
        "accent-yellow": "#ffc107", // yellow
        "accent-orange": "#fd7e14", // orange
        "accent-pink": "#e83e8c", // pink
        "accent-purple": "#6f42c1", // purple
      },
    }),
    require("tailwind-scrollbar"),
  ],
  variants: {
    scrollbar: ["rounded"],
  },
};
