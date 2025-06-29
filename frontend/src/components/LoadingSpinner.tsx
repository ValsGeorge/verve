import React from 'react';
import { View, ActivityIndicator, Text } from 'react-native';
import { useThemeColors } from '../hooks/useThemeColors';

interface LoadingSpinnerProps {
  size?: 'small' | 'large';
  color?: string;
  text?: string;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 'large',
  color,
  text,
}) => {
  const { colors } = useThemeColors();
  const spinnerColor = color || colors.text;

  return (
    <View className="flex-1 justify-center items-center">
      <ActivityIndicator size={size} color={spinnerColor} />
      {text && <Text className="mt-2 text-text text-center">{text}</Text>}
    </View>
  );
};
