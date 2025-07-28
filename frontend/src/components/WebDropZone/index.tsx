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

  const { activeTask, dragOverState, isWeb } = useDragDropContext();

  // Clear insertion index when drag ends or when not over
  useEffect(() => {
    if (!isOver && onInsertionIndexChange) {
      onInsertionIndexChange(null);
    }
  }, [isOver, onInsertionIndexChange]);

  // Enhanced drop zone styling with better visual feedback
  const dropZoneStyle = {
    ...style,
    minHeight: '100px',
    position: 'relative' as const,
    transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
    // Show visual feedback when dragging over
    ...(isOver &&
      activeTask && {
        backgroundColor: 'rgba(59, 130, 246, 0.08)',
        borderColor: 'rgba(59, 130, 246, 0.4)',
        borderWidth: '2px',
        borderStyle: 'dashed',
        borderRadius: '8px',
        // Add a subtle glow effect
        boxShadow: 'inset 0 0 0 1px rgba(59, 130, 246, 0.2)',
      }),
  };

  // Only render web-specific features if on web platform
  if (!isWeb) {
    return (
      <div ref={setNodeRef} className={className} style={dropZoneStyle}>
        {children}
      </div>
    );
  }

  return (
    <div
      ref={setNodeRef}
      className={className}
      style={dropZoneStyle}
      // Add accessibility attributes
      role="region"
      aria-label={`Drop zone for category ${id}`}
      // Add data attribute for easier testing/debugging
      data-drop-zone-id={id}>
      <SortableContext items={items} strategy={verticalListSortingStrategy}>
        {children}
      </SortableContext>

      {/* Visual indicator when dragging over empty drop zone */}
      {isOver && activeTask && items.length === 0 && (
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            color: 'rgba(59, 130, 246, 0.7)',
            fontSize: '14px',
            fontWeight: 500,
            pointerEvents: 'none',
            zIndex: 1,
          }}>
          Drop task here
        </div>
      )}
    </div>
  );
};
