import { useMemo } from 'react';
import { useTheme } from '../context/ThemeContext';
import { createThemedTw } from '../lib/tailwind';

export const useThemedTw = () => {
  const { theme } = useTheme();

  const themedTw = useMemo(() => {
    return createThemedTw(theme);
  }, [theme]);

  return themedTw;
};
