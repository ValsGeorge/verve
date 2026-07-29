/** @type {import('tailwindcss').Config} */
import { createThemes } from 'tw-colors';

module.exports = {
  content: ['./src/**/*.{html,ts}', './src/**/*.component.{html,ts}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontSize: {
        'extra-small': ['0.625rem', { lineHeight: '1rem' }], // 10px
        sm: ['0.75rem', { lineHeight: '1.125rem' }], // 12px
        base: ['0.8125rem', { lineHeight: '1.25rem' }], // 13px
        md: ['0.875rem', { lineHeight: '1.25rem' }], // 14px
      },
      fontFamily: {
        'font-disc': ['Fragment Mono'],
      },
      letterSpacing: {
        extraTight: '-0.05em',
        superTight: '-0.08em',
      },
      spacing: {
        '1/7': '14.2857143%',
        '2/7': '28.5714286%',
        '3/7': '42.8571429%',
        '4/7': '57.1428571%',
        '5/7': '71.4285714%',
        '6/7': '85.7142857%',
        '1/8': '12.5%',
        '3/8': '37.5%',
        '5/8': '62.5%',
      },
      colors: {
        'color-accent': 'var(--accent)',
        'text-accent': 'var(--text-accent)',
      },
    },
  },
  important: true,
  plugins: [
    createThemes({
      light: {
        primary: '#f8f9fa', // light gray
        secondary: '#ffffff', // pure white
        hover: '#f0f0f0', // slightly darker gray for hover states

        accent: '#5555ff',
        'accent-hover': '#cccccc',
        'accent-light': '#e8e8e8',

        neutral: '#d0d0d0',
        'neutral-light': '#e8e8e8',
        'neutral-dark': '#ffffff',

        text: '#0f1419',
        'text-faded': '#626262',
        'text-muted': '#8c8c8c',

        success: '#31a24c', // Green
        warning: '#f2a600', // Orange
        error: '#ee5a24', // Red
        info: '#0066cc', // Blue

        border: '#d0d0d0',
        surface: '#ffffff',
        'surface-hover': '#f8f9fa',
        shadow: 'rgba(0, 0, 0, 0.05)',
      },

      dark: {
        // Core Background Colors - Pure Black & Gray Scale
        primary: '#121012', // Pure black
        secondary: '#161516', // Dark charcoal
        hover: '#262626', // Medium charcoal for hover states

        // Accent Colors - Gray Scale Only
        accent: '#5555ff', // Medium gray (instead of blue)
        'accent-hover': '#525252', // Lighter gray for hover
        'accent-light': '#6b6b6b', // Light gray for highlights

        // Neutral Colors - Gray Scale
        neutral: '#232123', // Dark gray
        'neutral-light': '#2C2B2C', // Medium gray for borders
        'neutral-dark': '#1A181A', // Very dark gray for subtle backgrounds

        // Text Colors - Gray Scale
        text: '#ffffff', // Pure white
        'text-faded': '#a0a0a0', // Light gray (faded text)
        'text-muted': '#808080', // Medium gray (secondary text)

        // Status Colors - Gray Scale Only
        success: '#4a4a4a', // Gray for success states
        warning: '#5a5a5a', // Slightly lighter gray for warnings
        error: '#3a3a3a', // Darker gray for errors
        info: '#4f4f4f', // Medium gray for info

        reverse: '#f2f2f2', // Very light gray for reverse colors

        // Additional UI Colors - Gray Scale
        surface: '#0a0a0a', // Very dark gray for cards
        'surface-hover': '#1a1a1a', // Dark gray for hover state
        border: '#262626', // Medium gray for borders
        shadow: '#000000', // Pure black for shadows
      },
    }),
    require('tailwind-scrollbar'),
    require('@tailwindcss/typography'),
  ],
  variants: {
    scrollbar: ['rounded'],
  },
};
