import {
  StyleSheet,
  Text,
  View,
  Platform,
  useWindowDimensions,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Keyboard,
} from 'react-native';
import React, { useState } from 'react';
import { useRouter } from 'expo-router';
import Navbar from '../navbar';
import { ThemeToggle } from '../../components/ThemeToggle';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useThemeColors } from '../../hooks/useThemeColors';

const MOBILE_WIDTH = 768;

const Login = () => {
  const { width } = useWindowDimensions();
  const router = useRouter();
  const { login, isLoading } = useAuth();
  const { showToast } = useToast();
  const { colors } = useThemeColors();
  const [formData, setFormData] = useState({
    username: '',
    password: '',
  });
  const [error, setError] = useState('');

  const isWebMobile =
    (Platform.OS === 'web' && width < MOBILE_WIDTH) ||
    Platform.OS === 'android' ||
    Platform.OS === 'ios';

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setError(''); // Clear error when user starts typing
  };

  const handleLogin = async () => {
    if (!formData.username || !formData.password) {
      setError('Please fill in all fields');
      showToast('Please fill in all fields', 'error');
      return;
    }

    try {
      await login(formData);
      showToast('Login successful! Welcome back!', 'success');
      // Navigation will be handled by the AuthContext
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Login failed';
      setError(errorMessage);
      showToast(errorMessage, 'error');
    }
  };

  const handleKeyPress = (e: any) => {
    if (e.nativeEvent.key === 'Enter') {
      Keyboard.dismiss();
      handleLogin();
    }
  };

  return (
    <View className="flex-1 bg-primary">
      {/* Show Navbar only if tabs are hidden */}
      {Platform.OS === 'web' && !isWebMobile && <Navbar />}
      <View className="flex-1 justify-center items-center">
        <View className="p-2 rounded border-2 shadow bg-secondary border-neutral shadow-neutral">
          <View className="p-2">
            <Text className="py-2 text-text">Username</Text>
            <View className="rounded border text-text border-neutral">
              <TextInput
                style={{
                  padding: 8,
                  color: colors.text,
                }}
                placeholder="Enter your username"
                placeholderTextColor={colors['text-faded']}
                value={formData.username}
                onChangeText={(value) => handleInputChange('username', value)}
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="next"
                onSubmitEditing={() => {
                  // Focus next field (password)
                  const passwordInput = document.querySelector(
                    'input[placeholder="Enter your password"]'
                  ) as HTMLInputElement;
                  if (passwordInput) passwordInput.focus();
                }}
              />
            </View>
          </View>
          <View className="p-2">
            <Text className="text-text">Password</Text>
            <View className="rounded border text-text border-neutral">
              <TextInput
                style={{
                  padding: 8,
                  color: colors.text,
                }}
                placeholder="Enter your password"
                placeholderTextColor={colors['text-faded']}
                value={formData.password}
                onChangeText={(value) => handleInputChange('password', value)}
                secureTextEntry
                autoCapitalize="none"
                returnKeyType="done"
                onSubmitEditing={handleLogin}
                onKeyPress={handleKeyPress}
              />
            </View>
          </View>

          {error ? (
            <View className="p-2">
              <Text className="text-sm text-center text-red-500">{error}</Text>
            </View>
          ) : null}

          <View className="p-2">
            <TouchableOpacity
              className="p-3 rounded border border-accent hover:bg-accent"
              onPress={handleLogin}
              disabled={isLoading}>
              {isLoading ? (
                <ActivityIndicator color={colors.text} />
              ) : (
                <Text className="font-bold text-center text-text">Login</Text>
              )}
            </TouchableOpacity>
          </View>
          <View className="p-2">
            <Text className="text-center text-text">
              Don't have an account?{' '}
              <Text
                className="underline text-accent"
                onPress={() => router.push('/register')}>
                Register
              </Text>
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
};

export default Login;

const styles = StyleSheet.create({});
