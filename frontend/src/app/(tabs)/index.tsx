import {
  Text,
  View,
  Platform,
  useWindowDimensions,
  ScrollView,
} from 'react-native';
import Navbar from '../navbar';
import { ThemeToggle } from '../../components/ThemeToggle';
import { useAuth } from '../../context/AuthContext';
import { useThemedTw } from '../../hooks/useThemedTw';

const MOBILE_WIDTH = 768;

export default function Index() {
  const { width } = useWindowDimensions();
  const { user, isAuthenticated } = useAuth();
  const isWebMobile = Platform.OS === 'web' && width < MOBILE_WIDTH;
  const tw = useThemedTw();

  return (
    <View style={tw`flex-1 bg-primary`}>
      {/* Show Navbar only if tabs are hidden */}
      {Platform.OS === 'web' && !isWebMobile && <Navbar />}
      <ScrollView style={tw`flex-1`}>
        <View style={tw`justify-center items-center py-8`}>
          <Text style={tw`mb-4 text-3xl text-accent`}>
            {isAuthenticated
              ? `Welcome back, ${user?.username}!`
              : 'Hello, World!'}
          </Text>

          {isAuthenticated ? (
            <View style={tw`items-center`}>
              <Text style={tw`mb-2 text-text`}>
                You are successfully logged in
              </Text>
              <Text style={tw`text-text-faded`}>Email: {user?.email}</Text>
            </View>
          ) : (
            <View style={tw`items-center`}>
              <Text style={tw`mb-2 text-text`}>Please log in to continue</Text>
              <Text style={tw`text-text-faded`}>
                Use the navigation above to get started
              </Text>
            </View>
          )}

          {/* Show theme toggle for mobile users */}
          {isWebMobile && <ThemeToggle />}
        </View>
      </ScrollView>
    </View>
  );
}
