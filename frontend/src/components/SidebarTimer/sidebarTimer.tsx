import React, { useState } from 'react';
import {
  View,
  Text,
  Pressable,
  Animated,
  useWindowDimensions,
} from 'react-native';
import Timer from '../Timer';

interface SidebarTimerProps {
  boardId: string;
  isVisible: boolean;
  onClose: () => void;
}

const SidebarTimer: React.FC<SidebarTimerProps> = ({
  boardId,
  isVisible,
  onClose,
}) => {
  const { width } = useWindowDimensions();
  const [slideAnim] = useState(new Animated.Value(-240));

  React.useEffect(() => {
    Animated.timing(slideAnim, {
      toValue: isVisible ? 0 : -240,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [isVisible, slideAnim]);

  if (!isVisible) return null;

  return (
    <>
      {/* Overlay */}
      <Pressable
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          zIndex: 998,
        }}
        onPress={onClose}
      />

      {/* Sidebar */}
      <Animated.View
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          bottom: 0,
          width: 240,
          transform: [{ translateX: slideAnim }],
          zIndex: 999,
        }}
        className="bg-opacity-95 border-r shadow-lg bg-secondary border-accent">
        {/* Header */}
        <View className="flex flex-row justify-between items-center px-4 pt-16 pb-4 border-b border-accent">
          <Text className="text-lg font-semibold text-text">Timer</Text>
          <Pressable
            onPress={onClose}
            className="p-2 rounded-md hover:bg-hover">
            <Text className="text-xl text-text">×</Text>
          </Pressable>
        </View>

        {/* Timer Content */}
        <View className="flex-1 p-4">
          <Timer boardId={boardId} />
        </View>
      </Animated.View>
    </>
  );
};

export default SidebarTimer;
