import {
  Text,
  View,
  Platform,
  useWindowDimensions,
  ScrollView,
} from 'react-native';
import './../globals.css';
import Navbar from '../navbar';
import { ThemeToggle } from '../../components/ThemeToggle';
import { useAuth } from '../../context/AuthContext';

const MOBILE_WIDTH = 768;

export default function Index() {
  const { width } = useWindowDimensions();
  const { user, isAuthenticated } = useAuth();
  const isWebMobile = Platform.OS === 'web' && width < MOBILE_WIDTH;

  return (
    <View style={{ flex: 1 }} className="bg-primary">
      {/* Show Navbar only if tabs are hidden */}
      {Platform.OS === 'web' && !isWebMobile && <Navbar />}
      <ScrollView style={{ flex: 1 }} className="flex-1">
        <View className="justify-center items-center py-8">
          <Text className="mb-4 text-3xl text-accent">
            {isAuthenticated
              ? `Welcome back, ${user?.username}!`
              : 'Hello, World!'}
          </Text>

          {isAuthenticated ? (
            <View className="items-center">
              <Text className="mb-2 text-text">
                You are successfully logged in
              </Text>
              <Text className="text-text-faded">Email: {user?.email}</Text>
            </View>
          ) : (
            <View className="items-center">
              <Text className="mb-2 text-text">Please log in to continue</Text>
              <Text className="text-text-faded">
                Use the navigation above to get started
              </Text>
            </View>
          )}

          {/* Show theme toggle for mobile users */}
          {isWebMobile && <ThemeToggle className="mb-4 bg-accent text-text" />}
        </View>
      </ScrollView>
    </View>
  );
}
