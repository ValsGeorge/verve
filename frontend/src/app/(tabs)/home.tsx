import React from 'react';
import { View, Text } from 'react-native';

export default function HomeScreen() {
  return (
    <View className="flex-1 bg-primary">
      {/* Navbar Placeholder */}
      <View className="py-4 border-b border-neutral bg-secondary">
        <Text className="text-xl font-bold text-center text-text">Navbar</Text>
      </View>

      {/* Centered VERVE Text */}
      <View className="flex-1 justify-center items-center">
        <View className="flex flex-row border-b-[10px] border-neutral pb-10">
          {['V', 'e', 'r', 'v', 'e'].map((char, index) => (
            <Text
              key={index}
              className="text-[12vw] font-extrabold text-text transition-all duration-300 hover:text-accent">
              {char}
            </Text>
          ))}
        </View>
      </View>
    </View>
  );
}
