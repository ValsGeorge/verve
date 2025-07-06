import { Text, View, Pressable } from 'react-native';
import React from 'react';
import { useRouter } from 'expo-router';
import { ThemeToggle } from '../components/ThemeToggle';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useThemedTw } from '../hooks/useThemedTw';

const Navbar = () => {
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuth();
  const { showToast } = useToast();
  const tw = useThemedTw();

  const handleLogout = async () => {
    try {
      await logout();
      showToast('Logged out successfully', 'info');
      // Navigation will be handled by the AuthContext
    } catch (error) {
      console.error('Logout error:', error);
      showToast('Logout failed', 'error');
    }
  };

  return (
    <View
      style={tw`flex-row justify-between items-center px-4 w-full h-16 shadow-md bg-primary`}>
      <Text style={tw`text-xl font-bold text-text`}>Verve</Text>
      <View style={tw`flex-row items-center`}>
        <Pressable style={tw`mr-4`} onPress={() => router.push('/')}>
          <Text style={tw`text-base text-text`}>Home</Text>
        </Pressable>

        {isAuthenticated ? (
          <>
            <Pressable style={tw`mr-4`} onPress={() => router.push('/boards')}>
              <Text style={tw`text-base text-text`}>Boards</Text>
            </Pressable>
            <Text style={tw`mr-4 text-base text-text`}>
              Welcome, {user?.username}
            </Text>
            <Pressable style={tw`mr-4`} onPress={handleLogout}>
              <Text style={tw`text-base text-text`}>Logout</Text>
            </Pressable>
          </>
        ) : (
          <>
            <Pressable
              style={tw`mr-4`}
              onPress={() => router.push('/register')}>
              <Text style={tw`text-base text-text`}>Register</Text>
            </Pressable>
            <Pressable style={tw`mr-4`} onPress={() => router.push('/login')}>
              <Text style={tw`text-base text-text`}>Login</Text>
            </Pressable>
          </>
        )}

        <ThemeToggle style={tw`bg-accent text-text`} />
      </View>
    </View>
  );
};

export default Navbar;
