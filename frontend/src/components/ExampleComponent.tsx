import React from 'react';
import { View, Text, TouchableOpacity, TextInput } from 'react-native';
import { useThemeColors } from '../hooks/useThemeColors';

const ExampleComponent: React.FC = () => {
  const { colors } = useThemeColors();

  return (
    <View className="p-4">
      {/* Example 1: Pure Tailwind classes (Recommended for most cases) */}
      <View className="bg-primary p-4 rounded-lg border border-neutral mb-4">
        <Text className="text-text text-base font-bold">
          Pure Tailwind Classes
        </Text>
        <Text className="text-accent mt-2">
          Use bg-primary, text-text, etc. directly as Tailwind classes
        </Text>
      </View>

      {/* Example 2: React Native components that need hex values */}
      <View className="bg-secondary p-4 rounded-lg border border-neutral mb-4">
        <Text className="text-text text-base font-bold mb-2">
          React Native Components
        </Text>
        <TextInput
          style={{
            padding: 8,
            color: colors.text,
            borderWidth: 1,
            borderColor: colors.neutral,
            borderRadius: 4,
            backgroundColor: colors.primary,
          }}
          placeholder="TextInput needs hex colors"
          placeholderTextColor={colors['text-faded']}
        />
      </View>

      {/* Example 3: Mixed approach */}
      <View className="bg-primary p-4 rounded-lg border border-neutral mb-4">
        <Text className="text-text text-base font-bold">Mixed Approach</Text>
        <Text className="text-accent mt-2">
          Tailwind for layout, theme system for React Native specifics
        </Text>
        <TouchableOpacity
          style={{
            backgroundColor: colors.accent,
            padding: 12,
            borderRadius: 6,
            alignItems: 'center',
            marginTop: 8,
          }}
          onPress={() => console.log('Button pressed!')}>
          <Text style={{ color: colors.text, fontWeight: '600' }}>
            Button with hex colors
          </Text>
        </TouchableOpacity>
      </View>

      {/* Example 4: ActivityIndicator example */}
      <View className="bg-secondary p-4 rounded-lg border border-neutral mb-4">
        <Text className="text-text text-base font-bold mb-2">
          ActivityIndicator Example
        </Text>
        <View className="items-center">
          <View style={{ marginBottom: 8 }}>
            {/* ActivityIndicator needs hex color */}
            <View
              style={{
                width: 20,
                height: 20,
                backgroundColor: colors.accent,
                borderRadius: 10,
              }}
            />
          </View>
          <Text className="text-text-faded text-sm">
            Some React Native components need hex values
          </Text>
        </View>
      </View>

      {/* Example 5: Pure Tailwind button */}
      <TouchableOpacity className="bg-accent p-3 rounded-lg items-center">
        <Text className="text-text font-semibold">Pure Tailwind Button</Text>
      </TouchableOpacity>
    </View>
  );
};

export default ExampleComponent;
