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
        // Show headers on mobile, hide on web desktop
        headerShown: Platform.OS === 'web' && !isWebMobile ? false : true,
        headerStyle: {
          backgroundColor: '#1e293b', // bg-slate-800 equivalent
        },
        headerTintColor: '#f8fafc', // text-slate-50 equivalent
        headerTitleStyle: {
          fontWeight: 'bold',
        },
        // Tab bar styling - hide on web desktop, style on mobile
        tabBarStyle:
          Platform.OS === 'web' && !isWebMobile
            ? { display: 'none' }
            : {
                backgroundColor: '#1e293b', // bg-slate-800 equivalent
                borderTopColor: '#334155', // border-slate-700 equivalent
              },
        tabBarActiveTintColor: '#3b82f6', // text-blue-500 equivalent
        tabBarInactiveTintColor: '#94a3b8', // text-slate-400 equivalent
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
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

const styles = StyleSheet.create({});
