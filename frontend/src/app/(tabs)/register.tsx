import {
  StyleSheet,
  Text,
  View,
  Platform,
  useWindowDimensions,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import React from 'react';
import { useRouter } from 'expo-router';
import Navbar from '../navbar';
import { ThemeToggle } from '../../components/ThemeToggle';

const MOBILE_WIDTH = 768;

const register = () => {
  const { width } = useWindowDimensions();
  const router = useRouter();
  const isWebMobile =
    (Platform.OS === 'web' && width < MOBILE_WIDTH) ||
    Platform.OS === 'android' ||
    Platform.OS === 'ios';

  return (
    <View style={{ flex: 1 }} className="bg-primary">
      {/* Show Navbar only if tabs are hidden */}
      {Platform.OS === 'web' && !isWebMobile && <Navbar />}
      <View style={{ flex: 1 }} className="justify-center items-center">
        <View className="p-2 rounded border-2 shadow bg-secondary border-neutral shadow-neutral">
          <View className="p-2">
            <Text className="py-2 text-text">Username</Text>
            <View className="rounded border text-text border-neutral">
              <TextInput
                className="p-2 placeholder:text-text-faded"
                placeholder="Enter your username"
              />
            </View>
          </View>
          <View className="p-2">
            <Text className="text-text">Email</Text>
            <View className="rounded border text-text border-neutral">
              <TextInput
                className="p-2 placeholder:text-text-faded"
                placeholder="Enter your email"
              />
            </View>
          </View>
          <View className="p-2">
            <Text className="text-text">Password</Text>
            <View className="rounded border text-text border-neutral">
              <TextInput
                className="p-2 placeholder:text-text-faded"
                placeholder="Enter your password"
              />
            </View>
          </View>
          <View className="p-2">
            <Text className="text-text">Confirm Password</Text>
            <View className="rounded border text-text border-neutral">
              <TextInput
                className="p-2 placeholder:text-text-faded"
                placeholder="Confirm your password"
              />
            </View>
          </View>
          <View className="p-2">
            <TouchableOpacity className="p-3 rounded border border-accent hover:bg-accent">
              <Text className="font-bold text-center text-text">Register</Text>
            </TouchableOpacity>
          </View>
          <View className="p-2">
            <Text className="text-center text-text">
              Already registered?{' '}
              <Text
                className="underline text-accent"
                onPress={() => router.push('/login')}>
                Log In
              </Text>
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
};

export default register;

const styles = StyleSheet.create({});
