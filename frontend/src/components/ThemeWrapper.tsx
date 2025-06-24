import React from 'react';
import { View } from 'react-native';
import { useTheme } from '../context/ThemeContext';

interface ThemeWrapperProps {
  children: React.ReactNode;
}

export const ThemeWrapper: React.FC<ThemeWrapperProps> = ({ children }) => {
  const { theme } = useTheme();

  return <View className={`flex-1 ${theme}`}>{children}</View>;
};
