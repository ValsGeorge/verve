import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, TouchableOpacity, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useThemeColors } from '../hooks/useThemeColors';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

interface ToastProps {
  message: string;
  type: ToastType;
  visible: boolean;
  onHide: () => void;
  duration?: number;
  index?: number;
}

const Toast: React.FC<ToastProps> = ({
  message,
  type,
  visible,
  onHide,
  duration = 4000,
  index = 0,
}) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(-100)).current;
  const progressAnim = useRef(new Animated.Value(1)).current;
  const { colors } = useThemeColors();

  const getProgressBarColor = () => {
    switch (type) {
      case 'success':
        return '#10b981'; // Tailwind green-500
      case 'error':
        return '#ef4444'; // Tailwind red-500
      case 'warning':
        return '#f59e0b'; // Tailwind yellow-500
      case 'info':
        return '#3b82f6'; // Tailwind blue-500
      default:
        return colors.neutral;
    }
  };

  const getIcon = () => {
    switch (type) {
      case 'success':
        return 'checkmark-circle';
      case 'error':
        return 'close-circle';
      case 'warning':
        return 'warning';
      case 'info':
        return 'information-circle';
      default:
        return 'information-circle';
    }
  };

  const getPositionStyle = () => {
    const baseTop = 60;
    const toastHeight = 80; // Approximate height of each toast
    const spacing = 10; // Space between toasts
    const topPosition = baseTop + index * (toastHeight + spacing);

    if (Platform.OS === 'web') {
      // Web: Position on the right side, stacked
      return {
        position: 'absolute' as const,
        top: topPosition,
        right: 16,
        width: 350, // Fixed width for web
        zIndex: 9999 - index, // Higher index = lower z-index (behind other toasts)
      };
    } else {
      // Mobile: Position at top center, stacked
      return {
        position: 'absolute' as const,
        top: topPosition,
        left: 16,
        right: 16,
        zIndex: 9999 - index, // Higher index = lower z-index (behind other toasts)
      };
    }
  };

  useEffect(() => {
    if (visible) {
      // Show toast
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: Platform.OS !== 'web',
        }),
      ]).start();

      // Start progress bar animation
      Animated.timing(progressAnim, {
        toValue: 0,
        duration: duration,
        useNativeDriver: false, // Progress bar needs layout updates
      }).start();

      // Auto hide after duration
      const timer = setTimeout(() => {
        hideToast();
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [visible]);

  const hideToast = () => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.timing(slideAnim, {
        toValue: -100,
        duration: 300,
        useNativeDriver: Platform.OS !== 'web',
      }),
    ]).start(() => {
      onHide();
    });
  };

  if (!visible) return null;

  const positionStyle = getPositionStyle();
  const progressBarColor = getProgressBarColor();

  return (
    <Animated.View
      style={{
        ...positionStyle,
        opacity: fadeAnim,
        transform: [{ translateY: slideAnim }],
        borderRadius: 8,
        borderWidth: 2,
        borderColor: colors.neutral,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
        backgroundColor: colors.secondary,
      }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', padding: 16 }}>
        <Ionicons
          name={getIcon() as any}
          size={24}
          color={colors.text}
          style={{ marginRight: 12 }}
        />
        <Text
          style={{
            flex: 1,
            color: colors.text,
            fontWeight: '500',
            fontSize: 16,
          }}>
          {message}
        </Text>
        <TouchableOpacity onPress={hideToast} style={{ marginLeft: 8 }}>
          <Ionicons name="close" size={20} color={colors.text} />
        </TouchableOpacity>
      </View>

      {/* Progress bar container */}
      <View
        style={{
          height: 4,
          backgroundColor: 'rgba(255, 255, 255, 0.2)',
          borderBottomLeftRadius: 6,
          borderBottomRightRadius: 6,
          overflow: 'hidden',
        }}>
        {/* Progress bar fill */}
        <Animated.View
          style={{
            height: '100%',
            width: progressAnim.interpolate({
              inputRange: [0, 1],
              outputRange: ['0%', '100%'],
            }),
            backgroundColor: progressBarColor,
          }}
        />
      </View>
    </Animated.View>
  );
};

export default Toast;
