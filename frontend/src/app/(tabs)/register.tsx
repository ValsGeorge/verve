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
} from 'react-native';
import React, { useState } from 'react';
import { useRouter } from 'expo-router';
import Navbar from '../navbar';
import { ThemeToggle } from '../../components/ThemeToggle';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const MOBILE_WIDTH = 768;

const register = () => {
  const { width } = useWindowDimensions();
  const router = useRouter();
  const { register, isLoading } = useAuth();
  const { showToast } = useToast();
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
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

  const validateForm = () => {
    if (
      !formData.username ||
      !formData.email ||
      !formData.password ||
      !formData.confirmPassword
    ) {
      setError('Please fill in all fields');
      showToast('Please fill in all fields', 'error');
      return false;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long');
      showToast('Password must be at least 6 characters long', 'error');
      return false;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      showToast('Passwords do not match', 'error');
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setError('Please enter a valid email address');
      showToast('Please enter a valid email address', 'error');
      return false;
    }

    return true;
  };

  const handleRegister = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      await register(formData);
      showToast('Registration successful! Welcome to Verve!', 'success');
      // Navigation will be handled by the AuthContext
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Registration failed';
      setError(errorMessage);
      showToast(errorMessage, 'error');
    }
  };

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
                value={formData.username}
                onChangeText={(value) => handleInputChange('username', value)}
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>
          </View>
          <View className="p-2">
            <Text className="text-text">Email</Text>
            <View className="rounded border text-text border-neutral">
              <TextInput
                className="p-2 placeholder:text-text-faded"
                placeholder="Enter your email"
                value={formData.email}
                onChangeText={(value) => handleInputChange('email', value)}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
              />
            </View>
          </View>
          <View className="p-2">
            <Text className="text-text">Password</Text>
            <View className="rounded border text-text border-neutral">
              <TextInput
                className="p-2 placeholder:text-text-faded"
                placeholder="Enter your password"
                value={formData.password}
                onChangeText={(value) => handleInputChange('password', value)}
                secureTextEntry
                autoCapitalize="none"
              />
            </View>
          </View>
          <View className="p-2">
            <Text className="text-text">Confirm Password</Text>
            <View className="rounded border text-text border-neutral">
              <TextInput
                className="p-2 placeholder:text-text-faded"
                placeholder="Confirm your password"
                value={formData.confirmPassword}
                onChangeText={(value) =>
                  handleInputChange('confirmPassword', value)
                }
                secureTextEntry
                autoCapitalize="none"
              />
            </View>
          </View>

          {error ? (
            <View className="p-2">
              <Text className="text-red-500 text-center text-sm">{error}</Text>
            </View>
          ) : null}

          <View className="p-2">
            <TouchableOpacity
              className="p-3 rounded border border-accent hover:bg-accent"
              onPress={handleRegister}
              disabled={isLoading}>
              {isLoading ? (
                <ActivityIndicator color="#ffffff" />
              ) : (
                <Text className="font-bold text-center text-text">
                  Register
                </Text>
              )}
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
