import React from 'react';
import { View, Text } from 'react-native';
import { useThemedTw } from '../../hooks/useThemedTw';

export default function HomeScreen() {
  const tw = useThemedTw();
  return (
    <View style={tw`flex-1 bg-primary`}>
      {/* Navbar Placeholder */}
      <View style={tw`py-4 border border-neutral bg-secondary`}>
        <Text style={tw`text-xl font-bold text-center text-text`}>Navbar</Text>
      </View>

      {/* Centered VERVE Text */}
      <View style={tw`flex-1 justify-center items-center`}>
        <View style={tw`flex-row border-b-2 border-neutral pb-10`}>
          {['V', 'e', 'r', 'v', 'e'].map((char, index) => (
            <Text key={index} style={tw`text-4xl font-extrabold text-text`}>
              {char}
            </Text>
          ))}
        </View>
      </View>
    </View>
  );
}
