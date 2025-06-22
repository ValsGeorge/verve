import React from 'react';
import { View, Text } from 'react-native';

export default function HomeScreen() {
  return (
    <View className="flex-1 bg-primary text-text">
      {/* Navbar Placeholder */}
      <View className="py-4 border-b border-neutral bg-secondary">
        <Text className="text-xl font-bold text-center">Navbar</Text>
      </View>

      {/* Centered VERVE Text */}
      <View className="items-center justify-center flex-1">
        <View className="flex flex-row border-b-[10px] border-neutral pb-10">
          {['V', 'e', 'r', 'v', 'e'].map((char, index) => (
            <Text
              key={index}
              className="text-[12vw] font-extrabold text-text transition-all duration-300 hover:text-color-accent">
              {char}
            </Text>
          ))}
        </View>
      </View>
    </View>
  );
}
