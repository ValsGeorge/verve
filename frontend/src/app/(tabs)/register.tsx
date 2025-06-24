import {
  StyleSheet,
  Text,
  View,
  Platform,
  useWindowDimensions,
  TextInput,
} from 'react-native';
import React from 'react';
import Navbar from '../navbar';
import { ThemeToggle } from '../../components/ThemeToggle';

const MOBILE_WIDTH = 768;

const register = () => {
  const { width } = useWindowDimensions();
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
                className="p-2 placeholder:text-hover"
                placeholder="Enter your username"
              />
            </View>
          </View>
          <View className="p-2">
            <Text className="text-text">Password</Text>
            <View className="rounded border text-text border-neutral">
              <TextInput
                className="p-2 placeholder:text-neutral"
                placeholder="Enter your password"
              />
            </View>
          </View>
        </View>
      </View>
    </View>
  );
};

export default register;

const styles = StyleSheet.create({});
