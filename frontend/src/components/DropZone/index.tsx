import React, { ReactNode } from 'react';
import { View } from 'react-native';
import { WebDropZone } from '../WebDropZone';
import { MobileDropZone } from '../MobileDropZone/mobileDropZone';
import { useDragDropContext } from '../DragDropContext';

interface DropZoneProps {
  id: string;
  children: ReactNode;
  onDrop?: (item: any) => void;
  className?: string;
  style?: any;
  items?: string[];
  onInsertionIndexChange?: (index: number | null) => void;
}

const DropZone: React.FC<DropZoneProps> = (props) => {
  const { isWeb, isMobile } = useDragDropContext();

  // Use web drop zone for web platform with dnd-kit
  if (isWeb) {
    return <WebDropZone {...props} />;
  }

  // Use mobile drop zone for React Native platforms with gesture handlers
  if (isMobile) {
    return <MobileDropZone {...props} />;
  }

  // Fallback for unknown platforms - render a simple View
  return (
    <View style={props.style} testID={`drop-zone-fallback-${props.id}`}>
      {props.children}
    </View>
  );
};

export default DropZone;
