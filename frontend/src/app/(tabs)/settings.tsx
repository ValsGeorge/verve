import React from 'react';
import { View, Text } from 'react-native';
import { ThemeToggle } from '../../components/ThemeToggle';

export default function SettingsScreen() {
  return (
    <View className="flex-1 p-4 bg-primary">
      <Text className="mb-6 text-2xl font-bold text-text">Settings</Text>

      <View className="p-4 mb-4 rounded-lg bg-secondary">
        <Text className="mb-2 text-lg font-semibold text-text">Appearance</Text>
        <ThemeToggle className="bg-accent" />
      </View>
    </View>
  );
}
