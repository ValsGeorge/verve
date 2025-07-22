import { Platform } from 'react-native';

// Function to get the current network IP
// This should be updated manually when your IP changes
export const getCurrentNetworkIP = (): string => {
  // You can update this value when your IP changes
  // Run 'ipconfig' (Windows) or 'ifconfig' (Mac/Linux) to find your current IP
  return '192.168.178.25';
};

// Function to get the appropriate API base URL based on platform and environment
export const getApiBaseUrl = (): string => {
  if (!__DEV__) {
    return 'https://verve-iie4.onrender.com';
  }

  // In development mode
  if (Platform.OS === 'android') {
    // Android simulator uses 10.0.2.2 to reach host machine's localhost
    return 'http://10.0.2.2:8000';
  } else if (Platform.OS === 'ios') {
    // iOS simulator - use the network IP from Expo dev server
    return `http://${getCurrentNetworkIP()}:8000`;
  } else {
    // Web can use localhost
    return 'http://localhost:8000';
  }
};

// Function to get the current IP for logging/debugging
export const logCurrentNetworkInfo = (): void => {
  if (__DEV__) {
    console.log('🌐 Network Configuration:');
    console.log(`   Platform: ${Platform.OS}`);
    console.log(`   API Base URL: ${getApiBaseUrl()}`);
    console.log(`   Current Network IP: ${getCurrentNetworkIP()}`);
  }
};
