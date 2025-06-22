import { Text, View, Platform, useWindowDimensions } from 'react-native';
import './../globals.css';
import Navbar from '../navbar';

const MOBILE_WIDTH = 768;

export default function Index() {
  const { width } = useWindowDimensions();
  const isWebMobile = Platform.OS === 'web' && width < MOBILE_WIDTH;

  return (
    <View style={{ flex: 1 }}>
      {/* Show Navbar only if tabs are hidden */}
      {Platform.OS === 'web' && !isWebMobile && <Navbar />}
      <View
        style={{ flex: 1 }}
        className="items-center justify-center text-3xl text-blue-500 bg-red-500">
        <Text>Hello, World!</Text>
      </View>
    </View>
  );
}
