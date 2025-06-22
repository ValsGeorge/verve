import { Text, View, Pressable } from 'react-native';
import React from 'react';
import { useRouter } from 'expo-router';

const Navbar = () => {
  const router = useRouter();

  return (
    <View className="flex-row items-center justify-between w-full h-16 px-4 shadow-md bg-slate-800">
      <Text className="text-xl font-bold text-white">Verve</Text>
      <View className="flex-row space-x-4">
        <Pressable onPress={() => router.push('/')}>
          <Text className="text-base text-white">Home</Text>
        </Pressable>
        <Pressable /*onPress={() => router.push('/register')}*/>
          <Text className="text-base text-white">Register</Text>
        </Pressable>
        <Pressable onPress={() => router.push('/login')}>
          <Text className="text-base text-white">Login</Text>
        </Pressable>
      </View>
    </View>
  );
};

export default Navbar;
