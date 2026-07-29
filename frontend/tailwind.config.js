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
        primary: '#f8f9fa',
        secondary: '#ffffff',
        hover: '#f0f0f0',

        accent: '#5555ff',
        'accent-hover': '#4444dd',   // darker shade of accent, not gray
        'accent-light': '#e6e6ff',   // pale purple wash

        neutral: '#d0d0d0',
        'neutral-light': '#e8e8e8',
        'neutral-dark': '#ffffff',

        text: '#0f1419',
        'text-faded': '#626262',
        'text-muted': '#8c8c8c',

        success: '#31a24c',
        warning: '#f2a600',
        error: '#ee5a24',
        info: '#0066cc',

        border: '#d0d0d0',
        surface: '#ffffff',
        'surface-hover': '#f8f9fa',
        shadow: 'rgba(0, 0, 0, 0.05)',
      },
      dark: {
        primary: '#121012',      // page bg — darkest
        secondary: '#161516',
        hover: '#2c2b2e',        // now distinct from border

        accent: '#5555ff',
        'accent-hover': '#7070ff',   // lighter tint of accent, not gray
        'accent-light': '#23234a',   // dark purple wash, for accent backgrounds

        neutral: '#232123',
        'neutral-light': '#2c2b2c',
        'neutral-dark': '#1a181a',

        text: '#ffffff',
        'text-faded': '#a0a0a0',
        'text-muted': '#808080',

        success: '#4fbf7b',   // real green
        warning: '#e2a53f',   // real orange
        error:   '#e2685f',   // real red
        info:    '#4f9bd6',   // real blue

        reverse: '#f2f2f2',

        surface: '#1c1b1e',        // now lighter than primary — floats above bg
        'surface-hover': '#232227',
        border: '#262626',
        shadow: '#000000',
      },
    }),
    require('tailwind-scrollbar'),
    require('@tailwindcss/typography'),
  ],
  variants: {
    scrollbar: ['rounded'],
  },
};
