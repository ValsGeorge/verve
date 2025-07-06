import { Tabs } from 'expo-router';
import { Platform, useWindowDimensions } from 'react-native';
import React from 'react';
import { useThemedTw } from '../../hooks/useThemedTw';

const MOBILE_WIDTH = 768; // adjust as needed

const _Layout = () => {
  const { width } = useWindowDimensions();
  const isWebMobile = Platform.OS === 'web' && width < MOBILE_WIDTH;
  const tw = useThemedTw();

  return (
    <Tabs
      screenOptions={{
        // Show headers on mobile, hide on web desktop
        headerShown: Platform.OS === 'web' && !isWebMobile ? false : true,
        headerStyle: {
          backgroundColor: tw.color('secondary'),
        },
        headerTintColor: tw.color('text'),
        headerTitleStyle: {
          fontWeight: 'bold',
        },
        // Tab bar styling - hide on web desktop, style on mobile
        tabBarStyle:
          Platform.OS === 'web' && !isWebMobile
            ? { display: 'none' }
            : {
                backgroundColor: tw.color('secondary'),
                borderTopColor: tw.color('neutral'),
              },
        tabBarActiveTintColor: tw.color('accent'),
        tabBarInactiveTintColor: tw.color('text-faded'),
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          headerShown: Platform.OS === 'web' && !isWebMobile ? false : true,
        }}
      />
      <Tabs.Screen
        name="boards"
        options={{
          title: 'Boards',
          headerShown: Platform.OS === 'web' && !isWebMobile ? false : true,
        }}
      />
      <Tabs.Screen
        name="todos"
        options={{
          title: 'Todos',
          headerShown: Platform.OS === 'web' && !isWebMobile ? false : true,
        }}
      />
      <Tabs.Screen
        name="login"
        options={{
          title: 'Login',
          headerShown: Platform.OS === 'web' && !isWebMobile ? false : true,
        }}
      />
      <Tabs.Screen
        name="register"
        options={{
          title: 'Register',
          headerShown: Platform.OS === 'web' && !isWebMobile ? false : true,
        }}
      />
    </Tabs>
  );
};

export default _Layout;
