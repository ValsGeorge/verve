import React from 'react';
import { View } from 'react-native';
import { useThemedTw } from '../hooks/useThemedTw';

interface ThemeWrapperProps {
  children: React.ReactNode;
}

export const ThemeWrapper: React.FC<ThemeWrapperProps> = ({ children }) => {
  const tw = useThemedTw();
  return <View style={tw`flex-1 bg-primary`}>{children}</View>;
};
