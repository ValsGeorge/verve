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

const MOBILE_WIDTH = 768;

export default function Index() {
  const { width } = useWindowDimensions();
  const isWebMobile = Platform.OS === 'web' && width < MOBILE_WIDTH;

  return (
    <View style={{ flex: 1 }} className="bg-primary">
      {/* Show Navbar only if tabs are hidden */}
      {Platform.OS === 'web' && !isWebMobile && <Navbar />}
      <ScrollView style={{ flex: 1 }} className="flex-1">
        <View className="justify-center items-center py-8">
          <Text className="mb-4 text-3xl text-accent">Hello, World!</Text>
          {/* Show theme toggle for mobile users */}
          {isWebMobile && <ThemeToggle className="mb-4 bg-accent text-text" />}
        </View>
      </ScrollView>
    </View>
  );
}
