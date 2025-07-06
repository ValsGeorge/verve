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

  return (
    <Stack
      screenOptions={{
        // Hide header on web desktop, show on mobile
        headerShown: Platform.OS === 'web' && !isWebMobile ? false : true,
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
          headerShown: Platform.OS === 'web' && !isWebMobile ? false : true,
        }}
      />
    </Stack>
  );
};

export default BoardLayout;
