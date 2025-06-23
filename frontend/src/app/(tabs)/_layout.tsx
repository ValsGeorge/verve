import { Tabs } from 'expo-router';
import { Platform, StyleSheet, useWindowDimensions } from 'react-native';
import React from 'react';

const MOBILE_WIDTH = 768; // adjust as needed

const _Layout = () => {
  const { width } = useWindowDimensions();
  const isWebMobile = Platform.OS === 'web' && width < MOBILE_WIDTH;

  return (
    <Tabs
      screenOptions={{
        // Hide tab bar on web desktop, show on mobile (native or web-mobile)
        tabBarStyle:
          Platform.OS === 'web' && !isWebMobile ? { display: 'none' } : {},
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          headerShown: false,
        }}
      />
      <Tabs.Screen
        name="login"
        options={{
          title: 'Login',
          headerShown: false, // Hides the default header
        }}
      />
      <Tabs.Screen
        name="register"
        options={{
          title: 'Register',
          headerShown: false, // Hides the default header
        }}
      />
    </Tabs>
  );
};

export default _Layout;

const styles = StyleSheet.create({});
