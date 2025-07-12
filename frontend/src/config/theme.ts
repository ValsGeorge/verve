export type ThemeMode = 'light' | 'dark';

export interface ThemeColors {
  primary: string;
  secondary: string;
  accent: string;
  neutral: string;
  text: string;
  'text-faded': string;
  hover: string;
  // Status colors for tasks
  success: string;
  warning: string;
  danger: string;
}

export interface ThemeConfig {
  colors: ThemeColors;
  // Tailwind class names for easy reference
  classes: {
    bg: {
      primary: string;
      secondary: string;
      accent: string;
      neutral: string;
      hover: string;
    };
    text: {
      primary: string;
      secondary: string;
      accent: string;
      neutral: string;
      faded: string;
    };
    border: {
      primary: string;
      secondary: string;
      accent: string;
      neutral: string;
    };
  };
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
    // Status colors for tasks
    success: '#10b981', // Green - completed/future
    warning: '#f59e0b', // Orange - due today
    danger: '#dc2626', // Red - overdue
  },
  dark: {
    primary: '#121212', // Updated to match your change
    secondary: '#171717',
    accent: '#007bff',
    neutral: '#303134',
    text: '#ffffff',
    'text-faded': '#adb5bd',
    hover: '#2f2f2f',
    // Status colors for tasks
    success: '#10b981', // Green - completed/future
    warning: '#f59e0b', // Orange - due today
    danger: '#dc2626', // Red - overdue
  },
} as const;

const lightTheme: ThemeConfig = {
  colors: themeColors.light,
  classes: {
    bg: {
      primary: 'bg-primary',
      secondary: 'bg-secondary',
      accent: 'bg-accent',
      neutral: 'bg-neutral',
      hover: 'bg-hover',
    },
    text: {
      primary: 'text-text',
      secondary: 'text-text',
      accent: 'text-accent',
      neutral: 'text-neutral',
      faded: 'text-text-faded',
    },
    border: {
      primary: 'border-primary',
      secondary: 'border-secondary',
      accent: 'border-accent',
      neutral: 'border-neutral',
    },
  },
};

const darkTheme: ThemeConfig = {
  colors: themeColors.dark,
  classes: {
    bg: {
      primary: 'bg-primary',
      secondary: 'bg-secondary',
      accent: 'bg-accent',
      neutral: 'bg-neutral',
      hover: 'bg-hover',
    },
    text: {
      primary: 'text-text',
      secondary: 'text-text',
      accent: 'text-accent',
      neutral: 'text-neutral',
      faded: 'text-text-faded',
    },
    border: {
      primary: 'border-primary',
      secondary: 'border-secondary',
      accent: 'border-accent',
      neutral: 'border-neutral',
    },
  },
};

export const themes: Record<ThemeMode, ThemeConfig> = {
  light: lightTheme,
  dark: darkTheme,
};

// Helper function to get current theme colors
export const getThemeColors = (mode: ThemeMode): ThemeColors => {
  return themes[mode].colors;
};

// Helper function to get current theme classes
export const getThemeClasses = (mode: ThemeMode) => {
  return themes[mode].classes;
};

// Helper function to get a specific color
export const getColor = (
  mode: ThemeMode,
  colorKey: keyof ThemeColors
): string => {
  return themes[mode].colors[colorKey];
};

// Helper function to get a specific class
export const getClass = (
  mode: ThemeMode,
  category: 'bg' | 'text' | 'border',
  variant: string
): string => {
  const themeClasses = themes[mode].classes;
  const categoryClasses = themeClasses[category] as Record<string, string>;
  return categoryClasses[variant] || '';
};
