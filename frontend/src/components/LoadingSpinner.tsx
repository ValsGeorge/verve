import React from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import tw from '../lib/tailwind';

interface LoadingSpinnerProps {
  text?: string;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ text }) => {
  return (
    <View style={tw`justify-center items-center`}>
      <ActivityIndicator size="large" color={tw.color('accent')} />
      {text && <Text style={tw`mt-2 text-text text-center`}>{text}</Text>}
    </View>
  );
};
