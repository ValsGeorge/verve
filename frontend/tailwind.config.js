/** @type {import('tailwindcss').Config} */
import { createThemes } from "tw-colors";

module.exports = {
  content: ["./src/**/*.{html,ts}"],
  theme: {
    extend: {
      fontSize: {
        "extra-small": ["0.625rem", { lineHeight: "1rem" }],
      },
      fontFamily: {
        "font-disc": ["Fragment Mono"],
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
      colors: {
        "color-accent": "var(--accent)",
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
        "color-accent": "#007bff", // blue (accent)
      },
      dark: {
        primary: "#181818", // dark grey/black
        secondary: "#1a1a1a", // slightly lighter dark
        accent: "#222929", // dark grey (accent)
        neutral: "#6c757d", // grey (neutral)
        text: "#ffffff", // white (text)
        "text-faded": "#adb5bd", // light grey (faded text)
        "color-accent": "var(--accent)", // get the color from styles.css
      },
    }),
    require("tailwind-scrollbar"),
    require("@tailwindcss/typography"),
  ],
  variants: {
    scrollbar: ["rounded"],
  },
};
