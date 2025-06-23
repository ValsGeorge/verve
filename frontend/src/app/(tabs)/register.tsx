import {
  StyleSheet,
  Text,
  View,
  Platform,
  useWindowDimensions,
} from 'react-native';
import React from 'react';
import Navbar from '../navbar';

const MOBILE_WIDTH = 768;

const register = () => {
  const { width } = useWindowDimensions();
  const isWebMobile = Platform.OS === 'web' && width < MOBILE_WIDTH;

  return (
    <View style={{ flex: 1 }}>
      {/* Show Navbar only if tabs are hidden */}
      {Platform.OS === 'web' && !isWebMobile && <Navbar />}
      <View style={{ flex: 1 }} className="items-center justify-center">
        <Text>login</Text>
      </View>
    </View>
  );
};

export default register;

const styles = StyleSheet.create({});
