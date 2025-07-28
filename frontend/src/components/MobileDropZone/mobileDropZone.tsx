import React, { useState, useRef, useCallback, useEffect } from 'react';
import { View } from 'react-native';
import { useDragDropContext } from '../DragDropContext';

interface MobileDropZoneProps {
  id: string;
  children: React.ReactNode;
  onDrop?: (item: any) => void;
  className?: string;
  style?: any;
  items?: string[];
  onInsertionIndexChange?: (index: number | null) => void;
}

export const MobileDropZone: React.FC<MobileDropZoneProps> = ({
  id,
  children,
  onDrop,
  className,
  style,
  items = [],
  onInsertionIndexChange,
}) => {
  const [isOver, setIsOver] = useState(false);
  const { activeTask, dragOverState, isMobile } = useDragDropContext();

  // Track drop zone boundaries for React Native gesture handling
  const dropZoneRef = useRef<View>(null);
  const gestureHandlerRef = useRef<{
    handleGestureUpdate: (x: number, y: number) => void;
    isPointInDropZone: (x: number, y: number) => boolean;
    measure: () => void;
  }>({
    handleGestureUpdate: () => {},
    isPointInDropZone: () => false,
    measure: () => {},
  });
  const measurementRef = useRef<{
    x: number;
    y: number;
    width: number;
    height: number;
  } | null>(null);

  // Measure drop zone dimensions for gesture calculations
  const measureDropZone = useCallback(() => {
    if (dropZoneRef.current) {
      dropZoneRef.current.measure((x, y, width, height, pageX, pageY) => {
        measurementRef.current = { x: pageX, y: pageY, width, height };
      });
    }
  }, []);

  // Check if a point is within this drop zone
  const isPointInDropZone = useCallback((x: number, y: number) => {
    if (!measurementRef.current) return false;

    const { x: dropX, y: dropY, width, height } = measurementRef.current;
    return (
      x >= dropX && x <= dropX + width && y >= dropY && y <= dropY + height
    );
  }, []);

  // Calculate insertion index based on gesture position
  const calculateInsertionIndex = useCallback(
    (gestureY: number) => {
      if (!measurementRef.current || !items.length) return 0;

      const { y: dropY, height } = measurementRef.current;
      const relativeY = gestureY - dropY;
      const itemHeight = height / Math.max(items.length, 1);

      // Calculate which index the gesture is closest to
      const index = Math.floor(relativeY / itemHeight);
      return Math.max(0, Math.min(index, items.length));
    },
    [items.length]
  );

  // Handle gesture events from parent components
  const handleGestureUpdate = useCallback(
    (x: number, y: number) => {
      const isInZone = isPointInDropZone(x, y);

      if (isInZone !== isOver) {
        setIsOver(isInZone);
      }

      if (isInZone && onInsertionIndexChange) {
        const index = calculateInsertionIndex(y);
        onInsertionIndexChange(index);
      }
    },
    [isOver, isPointInDropZone, calculateInsertionIndex, onInsertionIndexChange]
  );

  // Clear insertion index when drag ends
  useEffect(() => {
    if (!activeTask && onInsertionIndexChange) {
      onInsertionIndexChange(null);
      setIsOver(false);
    }
  }, [activeTask, onInsertionIndexChange]);

  // Measure drop zone when component mounts or items change
  useEffect(() => {
    measureDropZone();
  }, [measureDropZone, items.length]);

  // Update gesture handler ref with current functions
  useEffect(() => {
    gestureHandlerRef.current = {
      handleGestureUpdate,
      isPointInDropZone,
      measure: measureDropZone,
    };
  }, [handleGestureUpdate, isPointInDropZone, measureDropZone]);

  const dropZoneStyle = {
    ...style,
    minHeight: 100,
    position: 'relative' as const,
    // Visual feedback for React Native
    ...(isOver &&
      activeTask && {
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        borderColor: 'rgba(59, 130, 246, 0.5)',
        borderWidth: 2,
        borderStyle: 'dashed' as const,
        borderRadius: 8,
      }),
  };

  // Only render mobile-specific features if on mobile platform
  if (!isMobile) {
    return (
      <View ref={dropZoneRef} style={dropZoneStyle}>
        {children}
      </View>
    );
  }

  return (
    <View
      ref={dropZoneRef}
      style={dropZoneStyle}
      onLayout={() => measureDropZone()}
      // Add accessibility properties
      accessible={true}
      accessibilityRole="button"
      accessibilityLabel={`Drop zone for category ${id}`}
      // Add testID for testing
      testID={`drop-zone-${id}`}>
      {children}

      {/* Visual indicator for empty drop zones on mobile */}
      {isOver && activeTask && items.length === 0 && (
        <View
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: [{ translateX: -50 }, { translateY: -12 }],
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'none',
            zIndex: 1,
          }}>
          {/* You could add an icon or styled text here */}
          <View
            style={{
              backgroundColor: 'rgba(59, 130, 246, 0.7)',
              paddingHorizontal: 12,
              paddingVertical: 6,
              borderRadius: 4,
            }}>
            {/* Add your drop indicator content here */}
          </View>
        </View>
      )}
    </View>
  );
};
