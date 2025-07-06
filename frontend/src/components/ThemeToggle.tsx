import React from 'react';
import { Pressable, Text } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useThemedTw } from '../hooks/useThemedTw';

interface ThemeToggleProps {
  style?: any;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ style }) => {
  const { theme, toggleTheme } = useTheme();
  const tw = useThemedTw();

  return (
    <Pressable
      onPress={toggleTheme}
      style={[tw`px-3 py-2 rounded-lg bg-accent`, style]}>
      <Text style={tw`text-sm font-medium text-white`}>
        {theme === 'light' ? '🌙' : '☀️'} {theme === 'light' ? 'Dark' : 'Light'}
      </Text>
    </Pressable>
  );
};
