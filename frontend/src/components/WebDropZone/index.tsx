import React, { ReactNode } from 'react';
import { useDroppable } from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';

interface WebDropZoneProps {
  id: string;
  children: ReactNode;
  onDrop?: (item: any) => void;
  className?: string;
  style?: any;
  items?: string[];
}

export const WebDropZone: React.FC<WebDropZoneProps> = ({
  id,
  children,
  onDrop,
  className = '',
  style,
  items = [],
}) => {
  const { isOver, setNodeRef } = useDroppable({
    id,
    data: {
      type: 'category',
      categoryId: id,
    },
  });

  const dropZoneStyle = {
    ...style,
    minHeight: '100px',
    transition: 'all 0.2s ease',
    ...(isOver && {
      backgroundColor: 'rgba(59, 130, 246, 0.1)',
      border: '2px dashed rgba(59, 130, 246, 0.5)',
      borderRadius: '8px',
    }),
  };

  return (
    <div ref={setNodeRef} className={className} style={dropZoneStyle}>
      <SortableContext items={items} strategy={verticalListSortingStrategy}>
        {children}
      </SortableContext>
    </div>
  );
};
