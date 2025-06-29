import { useTheme } from '../context/ThemeContext';
import {
  getThemeColors,
  getThemeClasses,
  getColor,
  getClass,
  ThemeMode,
} from '../config/theme';

export const useThemeColors = () => {
  const { theme } = useTheme();
  const themeMode: ThemeMode = theme;

  return {
    // Get all colors for current theme
    colors: getThemeColors(themeMode),

    // Get all classes for current theme
    classes: getThemeClasses(themeMode),

    // Helper functions
    getColor: (colorKey: keyof ReturnType<typeof getThemeColors>) =>
      getColor(themeMode, colorKey),

    getClass: (category: 'bg' | 'text' | 'border', variant: string) =>
      getClass(themeMode, category, variant),

    // Direct color access for components that need hex values
    primary: getColor(themeMode, 'primary'),
    secondary: getColor(themeMode, 'secondary'),
    accent: getColor(themeMode, 'accent'),
    neutral: getColor(themeMode, 'neutral'),
    text: getColor(themeMode, 'text'),
    textFaded: getColor(themeMode, 'text-faded'),
    hover: getColor(themeMode, 'hover'),

    // Direct class access for Tailwind usage
    bgPrimary: getClass(themeMode, 'bg', 'primary'),
    bgSecondary: getClass(themeMode, 'bg', 'secondary'),
    bgAccent: getClass(themeMode, 'bg', 'accent'),
    bgNeutral: getClass(themeMode, 'bg', 'neutral'),
    bgHover: getClass(themeMode, 'bg', 'hover'),

    textPrimary: getClass(themeMode, 'text', 'primary'),
    textSecondary: getClass(themeMode, 'text', 'secondary'),
    textAccent: getClass(themeMode, 'text', 'accent'),
    textNeutral: getClass(themeMode, 'text', 'neutral'),
    textFadedClass: getClass(themeMode, 'text', 'faded'),

    borderPrimary: getClass(themeMode, 'border', 'primary'),
    borderSecondary: getClass(themeMode, 'border', 'secondary'),
    borderAccent: getClass(themeMode, 'border', 'accent'),
    borderNeutral: getClass(themeMode, 'border', 'neutral'),
  };
};
