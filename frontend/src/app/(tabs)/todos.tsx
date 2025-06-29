import React from 'react';
import { View, Text, Platform, useWindowDimensions } from 'react-native';
import Navbar from '../navbar';
import { useAuth } from '../../context/AuthContext';

const MOBILE_WIDTH = 768;

const Todos = () => {
  const { width } = useWindowDimensions();
  const { user, isAuthenticated } = useAuth();
  const isWebMobile = Platform.OS === 'web' && width < MOBILE_WIDTH;

  return (
    <View className="flex-1 bg-primary">
      {/* Show Navbar only if tabs are hidden */}
      {Platform.OS === 'web' && !isWebMobile && <Navbar />}
      <View className="flex-1 justify-center items-center">
        <View className="p-8 rounded-lg border-2 shadow bg-secondary border-neutral shadow-neutral">
          <Text className="mb-4 text-2xl font-bold text-center text-text">
            Todos
          </Text>
          <Text className="mb-6 text-center text-text-faded">
            {isAuthenticated
              ? `Welcome to your todos, ${user?.username}!`
              : 'Please log in to manage your todos'}
          </Text>

          {isAuthenticated ? (
            <View className="items-center">
              <Text className="text-center text-text">
                Todo functionality coming soon!
              </Text>
              <Text className="mt-2 text-sm text-center text-text-faded">
                This is where you'll be able to create, manage, and track your
                tasks.
              </Text>
            </View>
          ) : (
            <View className="items-center">
              <Text className="text-center text-text">
                Please log in to access your todos
              </Text>
            </View>
          )}
        </View>
      </View>
    </View>
  );
};

export default Todos;
