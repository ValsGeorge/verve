import React, { useState } from 'react';
import { View } from 'react-native';
import { useDragDropContext } from '../DragDropContext';
import { useDroppable } from '@dnd-kit/core';

export const MobileDropZone = (props: any) => {
  const {
    id,
    children,
    onDrop,
    className,
    style,
    items,
    onInsertionIndexChange,
  } = props;
  const [isOver, setIsOver] = useState(false);
  const { setNodeRef } = useDroppable({
    id,
    data: {
      type: 'category',
      categoryId: id,
    },
  });
  const { activeTask, dragOverState } = useDragDropContext();

  // Mobile drop zone doesn't need manual drag event handlers
  // @dnd-kit handles the drag and drop functionality

  const dropZoneStyle = {
    ...style,
    minHeight: '100px',
    transition: 'all 0.2s ease',
    ...(isOver &&
      !dragOverState && {
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        border: '2px dashed rgba(59, 130, 246, 0.5)',
        borderRadius: '8px',
      }),
  };
  return (
    <View ref={setNodeRef as any} style={dropZoneStyle}>
      {props.children}
    </View>
  );
};
