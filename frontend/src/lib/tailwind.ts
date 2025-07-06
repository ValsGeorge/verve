import { create } from 'twrnc';
import { themeColors, ThemeMode } from '../config/theme';

// Create the customized version with our theme colors
const tw = create({
  theme: {
    extend: {
      colors: {
        primary: '#ffffff',
        secondary: '#f0f0f0',
        accent: '#007bff',
        neutral: '#6c757d',
        text: '#212529',
        'text-faded': '#6c757d',
        hover: '#e9ecef',
        success: '#28a745',
        error: '#dc3545',
        warning: '#ffc107',
      },
    },
  },
});

// Create a function to get theme-aware colors
export const getThemeColors = (theme: ThemeMode) => {
  return themeColors[theme];
};

// Create a function to get a theme-aware twrnc instance
export const createThemedTw = (theme: ThemeMode) => {
  return create({
    theme: {
      extend: {
        colors: themeColors[theme],
      },
    },
  });
};

export default tw;
