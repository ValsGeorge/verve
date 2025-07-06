/** @type {import('tailwindcss').Config} */
import { createThemes } from 'tw-colors';
import { themeColors } from './src/config/theme';

module.exports = {
  content: [
    './src/app/**/*.{js,jsx,ts,tsx}',
    './src/components/**/*.{js,jsx,ts,tsx}',
    './src/context/**/*.{js,jsx,ts,tsx}',
    './src/hooks/**/*.{js,jsx,ts,tsx}',
    './src/services/**/*.{js,jsx,ts,tsx}',
    './src/types/**/*.{js,jsx,ts,tsx}',
    './src/utils/**/*.{js,jsx,ts,tsx}',
    './src/config/**/*.{js,jsx,ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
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
    },
  },
  plugins: [
    createThemes(
      {
        light: themeColors.light,
        dark: themeColors.dark,
      },
      {
        defaultTheme: 'light',
        strict: true,
      }
    ),
    require('tailwind-scrollbar'),
    require('@tailwindcss/typography'),
  ],
  variants: {
    scrollbar: ['rounded'],
  },
};
