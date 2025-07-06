import { useTheme } from '../context/ThemeContext';
import { getThemeColors, themes, ThemeMode } from '../config/theme';

export const useThemeColors = () => {
  const { theme } = useTheme();
  const themeMode: ThemeMode = theme;

  return {
    // Get all colors for current theme
    colors: getThemeColors(themeMode),

    // Get all styles for current theme
    styles: themes[themeMode],

    // Direct color access for components that need hex values
    primary: getThemeColors(themeMode).primary,
    secondary: getThemeColors(themeMode).secondary,
    accent: getThemeColors(themeMode).accent,
    neutral: getThemeColors(themeMode).neutral,
    text: getThemeColors(themeMode).text,
    textFaded: getThemeColors(themeMode)['text-faded'],
    hover: getThemeColors(themeMode).hover,
    success: getThemeColors(themeMode).success,
    error: getThemeColors(themeMode).error,
    warning: getThemeColors(themeMode).warning,

    // Theme mode
    themeMode,
  };
};
