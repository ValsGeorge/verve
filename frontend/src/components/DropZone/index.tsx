import React, { ReactNode } from 'react';
import { Platform } from 'react-native';
import { WebDropZone } from '../WebDropZone';
import { MobileDropZone } from '../MobileDropZone';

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
  if (Platform.OS === 'web') {
    return <WebDropZone {...props} />;
  }

  return <MobileDropZone {...props} />;
};

export default DropZone;
