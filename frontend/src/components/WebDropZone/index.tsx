import React, { ReactNode, useCallback, useEffect } from 'react';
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
  onInsertionIndexChange?: (index: number | null) => void;
}

export const WebDropZone: React.FC<WebDropZoneProps> = ({
  id,
  children,
  onDrop,
  className = '',
  style,
  items = [],
  onInsertionIndexChange,
}) => {
  const { isOver, setNodeRef } = useDroppable({
    id,
    data: {
      type: 'category',
      categoryId: id,
    },
  });

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!isOver || !onInsertionIndexChange) return;

      const rect = e.currentTarget.getBoundingClientRect();
      const y = e.clientY - rect.top;

      // Get all task elements within this drop zone
      const taskElements = e.currentTarget.querySelectorAll('[data-task-id]');

      if (taskElements.length === 0) {
        // Empty category, insert at position 0
        onInsertionIndexChange(0);
        return;
      }

      let insertionIndex = 0;

      for (let i = 0; i < taskElements.length; i++) {
        const taskRect = taskElements[i].getBoundingClientRect();
        const taskCenterY = taskRect.top + taskRect.height / 2 - rect.top;

        if (y < taskCenterY) {
          insertionIndex = i;
          break;
        } else {
          insertionIndex = i + 1;
        }
      }

      onInsertionIndexChange(insertionIndex);
    },
    [isOver, onInsertionIndexChange, id]
  );

  const handleMouseLeave = useCallback(() => {
    if (onInsertionIndexChange) {
      onInsertionIndexChange(null);
    }
  }, [onInsertionIndexChange]);

  useEffect(() => {
    if (!isOver && onInsertionIndexChange) {
      onInsertionIndexChange(null);
    }
  }, [isOver, onInsertionIndexChange]);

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
    <div
      ref={setNodeRef}
      className={className}
      style={dropZoneStyle}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}>
      <SortableContext items={items} strategy={verticalListSortingStrategy}>
        {children}
      </SortableContext>
    </div>
  );
};
