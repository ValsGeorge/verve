import React from 'react';
import { View } from 'react-native';
import tw from '../lib/tailwind';

interface ThemeWrapperProps {
  children: React.ReactNode;
}

export const ThemeWrapper: React.FC<ThemeWrapperProps> = ({ children }) => {
  return <View style={tw`flex-1 bg-primary`}>{children}</View>;
};
