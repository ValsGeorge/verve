import React, { ReactNode } from 'react';
import { View, ViewStyle } from 'react-native';

interface MobileDropZoneProps {
  id: string;
  children: ReactNode;
  onDrop?: (item: any) => void;
  className?: string;
  style?: ViewStyle;
  items?: string[];
  onInsertionIndexChange?: (index: number | null) => void;
}

export const MobileDropZone: React.FC<MobileDropZoneProps> = ({
  id,
  children,
  onDrop,
  className,
  style,
  items,
  onInsertionIndexChange, // Accept but don't use for now
}) => {
  // For mobile, we'll use a simple View container
  // The actual drop logic is handled in the MobileDraggableTaskCard component
  return (
    <View style={style} className={className}>
      {children}
    </View>
  );
};
