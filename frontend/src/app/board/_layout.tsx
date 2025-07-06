import { Stack } from 'expo-router';
import { Platform, useWindowDimensions } from 'react-native';
import React from 'react';
import { useThemedTw } from '../../hooks/useThemedTw';

const MOBILE_WIDTH = 768;

const BoardLayout = () => {
  const { width } = useWindowDimensions();
  const isWebMobile = Platform.OS === 'web' && width < MOBILE_WIDTH;
  const tw = useThemedTw();

  return (
    <Stack
      screenOptions={{
        // Hide header on web desktop, show on mobile
        headerShown: Platform.OS === 'web' && !isWebMobile ? false : true,
        headerStyle: {
          backgroundColor: tw.color('secondary'),
        },
        headerTintColor: tw.color('text'),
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
