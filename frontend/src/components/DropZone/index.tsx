import React, { ReactNode } from 'react';
import { Platform, View } from 'react-native';
import { WebDropZone } from '../WebDropZone';
import { MobileDropZone } from '../MobileDropZone/mobileDropZone';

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
  // Only render for web platform since mobile uses react-native-draggable-flatlist
  if (Platform.OS === 'web') {
    return <WebDropZone {...props} />;
  }

  if (Platform.OS === 'ios' || Platform.OS === 'android') {
    return <MobileDropZone {...props} />;
  }

  // For mobile, return a simple View since we handle dropping differently
  return <View style={props.style}>{props.children}</View>;
};

export default DropZone;
