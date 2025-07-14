import { Stack } from 'expo-router';
import { Platform, useWindowDimensions } from 'react-native';
import React from 'react';
import '../globals.css';
import { useThemeColors } from '../../hooks/useThemeColors';

const MOBILE_WIDTH = 768;

const BoardLayout = () => {
  const { width } = useWindowDimensions();
  const { colors } = useThemeColors();
  const isWebMobile = Platform.OS === 'web' && width < MOBILE_WIDTH;
  const isMobile = Platform.OS !== 'web' || isWebMobile;

  return (
    <Stack
      screenOptions={{
        // Hide header completely on all platforms
        headerShown: false,
        headerStyle: {
          backgroundColor: colors.secondary,
        },
        headerTintColor: colors.text,
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}>
      <Stack.Screen
        name="[id]"
        options={{
          title: 'Board',
          headerShown: false,
        }}
      />
    </Stack>
  );
};

export default BoardLayout;
