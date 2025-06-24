import {
  StyleSheet,
  Text,
  View,
  Platform,
  useWindowDimensions,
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
        <Text className="mb-4 text-xl text-text">Register</Text>
        {/* Show theme toggle for mobile users */}
        {isWebMobile && <ThemeToggle className="bg-accent text-text" />}
      </View>
    </View>
  );
};

export default register;

const styles = StyleSheet.create({});
