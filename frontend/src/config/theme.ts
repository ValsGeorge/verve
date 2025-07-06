import { StyleSheet } from 'react-native';

export type ThemeMode = 'light' | 'dark';

export interface ThemeColors {
  primary: string;
  secondary: string;
  accent: string;
  neutral: string;
  text: string;
  'text-faded': string;
  hover: string;
  success: string;
  error: string;
  warning: string;
}

// Single source of truth for all theme colors
export const themeColors = {
  light: {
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
  dark: {
    primary: '#121212',
    secondary: '#171717',
    accent: '#007bff',
    neutral: '#303030',
    text: '#ffffff',
    'text-faded': '#adb5bd',
    hover: '#2f2f2f',
    success: '#20c997',
    error: '#e74c3c',
    warning: '#f39c12',
  },
} as const;

// Helper function to get current theme colors
export const getThemeColors = (mode: ThemeMode): ThemeColors => {
  return themeColors[mode];
};

// Create StyleSheet for each theme - only background and text colors
export const createThemeStyles = (colors: ThemeColors) => {
  return StyleSheet.create({
    // Background colors
    bgPrimary: {
      backgroundColor: colors.primary,
    },
    bgSecondary: {
      backgroundColor: colors.secondary,
    },
    bgAccent: {
      backgroundColor: colors.accent,
    },
    bgNeutral: {
      backgroundColor: colors.neutral,
    },
    bgHover: {
      backgroundColor: colors.hover,
    },
    bgSuccess: {
      backgroundColor: colors.success,
    },
    bgError: {
      backgroundColor: colors.error,
    },
    bgWarning: {
      backgroundColor: colors.warning,
    },

    // Text colors
    textPrimary: {
      color: colors.text,
    },
    textSecondary: {
      color: colors.text,
    },
    textAccent: {
      color: colors.accent,
    },
    textNeutral: {
      color: colors.neutral,
    },
    textFaded: {
      color: colors['text-faded'],
    },
    textSuccess: {
      color: colors.success,
    },
    textError: {
      color: colors.error,
    },
    textWarning: {
      color: colors.warning,
    },
    textWhite: {
      color: '#ffffff',
    },
  });
};

export const themes: Record<ThemeMode, ReturnType<typeof createThemeStyles>> = {
  light: createThemeStyles(themeColors.light),
  dark: createThemeStyles(themeColors.dark),
};
