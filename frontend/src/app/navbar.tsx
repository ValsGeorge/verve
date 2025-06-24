import { Text, View, Pressable } from 'react-native';
import React from 'react';
import { useRouter } from 'expo-router';
import { ThemeToggle } from '../components/ThemeToggle';

const Navbar = () => {
  const router = useRouter();

  return (
    <View className="flex-row items-center justify-between w-full h-16 px-4 shadow-md bg-primary">
      <Text className="text-xl font-bold text-text">Verve</Text>
      <View className="flex-row items-center space-x-4">
        <Pressable onPress={() => router.push('/')}>
          <Text className="text-base text-text">Home</Text>
        </Pressable>
        <Pressable onPress={() => router.push('/register')}>
          <Text className="text-base text-text">Register</Text>
        </Pressable>
        <Pressable onPress={() => router.push('/login')}>
          <Text className="text-base text-text">Login</Text>
        </Pressable>
        <ThemeToggle className="bg-accent text-text" />
      </View>
    </View>
  );
};

export default Navbar;
