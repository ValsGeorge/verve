import { Tabs } from 'expo-router';
import { Platform, StyleSheet, useWindowDimensions } from 'react-native';
import React from 'react';
import { useThemeColors } from '../../hooks/useThemeColors';
import { useAuth } from '../../context/AuthContext';

const MOBILE_WIDTH = 768; // adjust as needed

const _Layout = () => {
  const { width } = useWindowDimensions();
  const { colors } = useThemeColors();
  const { isAuthenticated, isLoading } = useAuth();
  const isWebMobile = Platform.OS === 'web' && width < MOBILE_WIDTH;

  // Don't render tabs while loading auth state
  if (isLoading) {
    return null;
  }

  return (
    <Tabs
      screenOptions={{
        // Show headers on mobile, hide on web desktop
        headerShown: Platform.OS === 'web' && !isWebMobile ? false : true,
        headerStyle: {
          backgroundColor: colors.secondary,
        },
        headerTintColor: colors.text,
        headerTitleStyle: {
          fontWeight: 'bold',
        },
        // Tab bar styling - hide on web desktop, style on mobile
        tabBarStyle:
          Platform.OS === 'web' && !isWebMobile
            ? { display: 'none' }
            : {
                backgroundColor: colors.secondary,
                borderTopColor: colors.neutral,
              },
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors['text-faded'],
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
          href: isAuthenticated ? '/boards' : null,
        }}
      />
      <Tabs.Screen
        name="todos"
        options={{
          title: 'Todos',
          headerShown: Platform.OS === 'web' && !isWebMobile ? false : true,
          href: isAuthenticated ? '/todos' : null,
        }}
      />
      <Tabs.Screen
        name="login"
        options={{
          title: 'Login',
          headerShown: Platform.OS === 'web' && !isWebMobile ? false : true,
          href: !isAuthenticated ? '/login' : null,
        }}
      />
      <Tabs.Screen
        name="register"
        options={{
          title: 'Register',
          headerShown: Platform.OS === 'web' && !isWebMobile ? false : true,
          href: !isAuthenticated ? '/register' : null,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          headerShown: Platform.OS === 'web' && !isWebMobile ? false : true,
        }}
      />
    </Tabs>
  );
};

export default _Layout;

const styles = StyleSheet.create({});
