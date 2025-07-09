import React, { ReactNode, useCallback, useEffect } from 'react';
import { useDroppable } from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { useDragDropContext } from '../DragDropContext';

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

  const { activeTask, dragOverState } = useDragDropContext();
  const throttleTimeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(
    null
  );
  const lastInsertionIndexRef = React.useRef<number | null>(null);
  const isThrottlingRef = React.useRef(false);

  const calculateInsertionIndex = useCallback((e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const y = e.clientY - rect.top;

    // Get all task elements within this drop zone
    const taskElements = e.currentTarget.querySelectorAll('[data-task-id]');

    if (taskElements.length === 0) {
      return 0;
    }

    let insertionIndex = 0;
    const HYSTERESIS_THRESHOLD = 25; // Increased threshold for better stability

    for (let i = 0; i < taskElements.length; i++) {
      const taskRect = taskElements[i].getBoundingClientRect();
      const taskTop = taskRect.top - rect.top;
      const taskCenterY = taskTop + taskRect.height / 2;

      if (i === 0 && y < taskCenterY) {
        insertionIndex = 0;
        break;
      } else if (i === taskElements.length - 1) {
        // Enhanced hysteresis for the last task
        const upperBound = taskCenterY - HYSTERESIS_THRESHOLD;
        const lowerBound = taskCenterY + HYSTERESIS_THRESHOLD;
        const prevIndex = lastInsertionIndexRef.current;

        if (y < upperBound) {
          insertionIndex = i;
        } else if (y > lowerBound) {
          insertionIndex = i + 1;
        } else {
          // In hysteresis zone - prefer to keep the previous state
          if (prevIndex !== null && (prevIndex === i || prevIndex === i + 1)) {
            insertionIndex = prevIndex;
          } else {
            // If no previous state, use a bias towards the center
            insertionIndex = y < taskCenterY ? i : i + 1;
          }
        }
        break;
      } else if (y < taskCenterY) {
        insertionIndex = i;
        break;
      } else {
        insertionIndex = i + 1;
      }
    }

    return insertionIndex;
  }, []);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      // DISABLED: Completely disable mouse tracking to prevent conflicts
      return;
    },
    [
      isOver,
      onInsertionIndexChange,
      id,
      activeTask,
      dragOverState,
      calculateInsertionIndex,
    ]
  );

  const handleMouseLeave = useCallback(() => {
    // Clear timeout on mouse leave
    if (throttleTimeoutRef.current) {
      clearTimeout(throttleTimeoutRef.current);
      throttleTimeoutRef.current = null;
    }

    // Reset throttling flag
    isThrottlingRef.current = false;

    // Reset the last insertion index
    lastInsertionIndexRef.current = null;

    if (onInsertionIndexChange) {
      onInsertionIndexChange(null);
    }
  }, [onInsertionIndexChange]);

  useEffect(() => {
    if (!isOver && onInsertionIndexChange) {
      lastInsertionIndexRef.current = null;
      onInsertionIndexChange(null);
    }
  }, [isOver, onInsertionIndexChange]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (throttleTimeoutRef.current) {
        clearTimeout(throttleTimeoutRef.current);
      }
    };
  }, []);

  const dropZoneStyle = {
    ...style,
    minHeight: '100px',
    transition: 'all 0.2s ease',
    // Only show drop zone visual feedback when there's no active drag state
    // This prevents conflicts with the drag placeholder system
    ...(isOver &&
      !dragOverState && {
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
