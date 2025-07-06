import {
  Text,
  View,
  Platform,
  useWindowDimensions,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import React, { useState } from 'react';
import { useRouter } from 'expo-router';
import Navbar from '../navbar';
import { ThemeToggle } from '../../components/ThemeToggle';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useThemedTw } from '../../hooks/useThemedTw';

const MOBILE_WIDTH = 768;

const Login = () => {
  const { width } = useWindowDimensions();
  const router = useRouter();
  const { login, isLoading } = useAuth();
  const { showToast } = useToast();
  const tw = useThemedTw();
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

  return (
    <View style={tw`flex-1 bg-primary`}>
      {/* Show Navbar only if tabs are hidden */}
      {Platform.OS === 'web' && !isWebMobile && <Navbar />}
      <View style={tw`flex-1 justify-center items-center`}>
        <View
          style={tw`p-2 rounded border-2 shadow bg-secondary border-neutral`}>
          <View style={tw`p-2`}>
            <Text style={tw`py-2 text-text`}>Username</Text>
            <View style={tw`rounded border text-text border-neutral`}>
              <TextInput
                style={tw`p-2 text-text`}
                placeholder="Enter your username"
                placeholderTextColor={tw.color('text-faded')}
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
          <View style={tw`p-2`}>
            <Text style={tw`text-text`}>Password</Text>
            <View style={tw`rounded border text-text border-neutral`}>
              <TextInput
                style={tw`p-2 text-text`}
                placeholder="Enter your password"
                placeholderTextColor={tw.color('text-faded')}
                value={formData.password}
                onChangeText={(value) => handleInputChange('password', value)}
                secureTextEntry
                autoCapitalize="none"
                returnKeyType="done"
                onSubmitEditing={handleLogin}
              />
            </View>
          </View>

          {error ? (
            <View style={tw`p-2`}>
              <Text style={tw`text-sm text-center text-error`}>{error}</Text>
            </View>
          ) : null}

          <View style={tw`p-2`}>
            <TouchableOpacity
              style={tw`p-3 rounded border border-accent`}
              onPress={handleLogin}
              disabled={isLoading}>
              {isLoading ? (
                <ActivityIndicator color={tw.color('text')} />
              ) : (
                <Text style={tw`font-bold text-center text-text`}>Login</Text>
              )}
            </TouchableOpacity>
          </View>
          <View style={tw`p-2`}>
            <Text style={tw`text-center text-text`}>
              Don't have an account?{' '}
              <Text
                style={tw`text-accent`}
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
