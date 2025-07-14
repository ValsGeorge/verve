import React, { createContext, useContext, ReactNode } from 'react';
import { Platform, View } from 'react-native';
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragStartEvent,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import { Task } from '../../types/task';
import { Category } from '../../types/category';
import TaskCard from '../TaskCard/taskCard';

interface DragDropContextValue {
  onDragStart?: (event: DragStartEvent) => void;
  onDragOver?: (event: DragOverEvent) => void;
  onDragEnd?: (event: DragEndEvent) => void;
  activeId?: string | null;
  activeTask?: Task | null;
  activeTaskHeight?: number | null;
  // Cross-category drag state
  dragOverState?: {
    targetCategoryId: string;
    insertionIndex: number;
    sourceCategoryId: string;
  } | null;
}

const DragDropContext = createContext<DragDropContextValue>({});

export const useDragDropContext = () => {
  const context = useContext(DragDropContext);
  if (!context) {
    throw new Error(
      'useDragDropContext must be used within a DragDropProvider'
    );
  }
  return context;
};

interface DragDropProviderProps {
  children: ReactNode;
  categories: Category[]; // Add categories prop
  onDragStart?: (event: DragStartEvent) => void;
  onDragOver?: (event: DragOverEvent) => void;
  onDragEnd?: (event: DragEndEvent) => void;
}

export const DragDropProvider: React.FC<DragDropProviderProps> = ({
  children,
  categories,
  onDragStart,
  onDragOver,
  onDragEnd,
}) => {
  const [activeId, setActiveId] = React.useState<string | null>(null);
  const [activeTask, setActiveTask] = React.useState<Task | null>(null);
  const [activeTaskHeight, setActiveTaskHeight] = React.useState<number | null>(
    null
  );
  const [dragOverState, setDragOverState] = React.useState<{
    targetCategoryId: string;
    insertionIndex: number;
    sourceCategoryId: string;
  } | null>(null);

  // Add a ref to track the previous drag over state to prevent unnecessary updates
  const prevDragOverStateRef = React.useRef<{
    targetCategoryId: string;
    insertionIndex: number;
    sourceCategoryId: string;
  } | null>(null);

  // Debounce timeout ref
  const dragOverTimeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(
    null
  );

  // Add stability tracking to prevent rapid boundary switching
  const stabilityTimeoutRef = React.useRef<ReturnType<
    typeof setTimeout
  > | null>(null);
  const pendingStateRef = React.useRef<{
    targetCategoryId: string;
    insertionIndex: number;
    sourceCategoryId: string;
  } | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  // Helper function to compare drag over states
  const isDragOverStateSame = (
    newState: {
      targetCategoryId: string;
      insertionIndex: number;
      sourceCategoryId: string;
    } | null,
    prevState: {
      targetCategoryId: string;
      insertionIndex: number;
      sourceCategoryId: string;
    } | null
  ) => {
    if (!newState && !prevState) return true;
    if (!newState || !prevState) return false;

    return (
      newState.targetCategoryId === prevState.targetCategoryId &&
      newState.insertionIndex === prevState.insertionIndex &&
      newState.sourceCategoryId === prevState.sourceCategoryId
    );
  };

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);

    // Extract task from drag data
    const task = event.active.data.current?.task;
    if (task) {
      setActiveTask(task);
    }

    // Measure the height of the dragged element (web only)
    if (Platform.OS === 'web') {
      const draggedElement = document.querySelector(
        `[data-task-id="${event.active.id}"]`
      );
      if (draggedElement) {
        const height = draggedElement.getBoundingClientRect().height;
        setActiveTaskHeight(height);
      }
    } else {
      // For mobile, we'll estimate height based on task properties
      // This is a simple estimation - could be improved based on actual TaskCard rendering
      let estimatedHeight = 40; // Base height

      if (task?.title) {
        estimatedHeight += Math.ceil(task.title.length / 30) * 20; // ~20px per line
      }

      if (task?.description && task.description.length > 0) {
        estimatedHeight += 20; // Add height for description
      }

      if (task?.dueDate) {
        estimatedHeight += 25; // Add height for due date
      }

      if (task?.labels && task.labels.length > 0) {
        estimatedHeight += 20; // Add height for labels
      }

      if (task?.members && task.members.length > 0) {
        estimatedHeight += 25; // Add height for members
      }

      setActiveTaskHeight(estimatedHeight);
    }

    // Clear any existing drag over state and timeouts
    setDragOverState(null);
    prevDragOverStateRef.current = null;
    pendingStateRef.current = null;
    if (dragOverTimeoutRef.current) {
      clearTimeout(dragOverTimeoutRef.current);
      dragOverTimeoutRef.current = null;
    }
    if (stabilityTimeoutRef.current) {
      clearTimeout(stabilityTimeoutRef.current);
      stabilityTimeoutRef.current = null;
    }

    onDragStart?.(event);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;

    // Clear existing timeouts
    if (dragOverTimeoutRef.current) {
      clearTimeout(dragOverTimeoutRef.current);
      dragOverTimeoutRef.current = null;
    }
    if (stabilityTimeoutRef.current) {
      clearTimeout(stabilityTimeoutRef.current);
      stabilityTimeoutRef.current = null;
    }

    if (!over) {
      // Only update state if it's different
      if (prevDragOverStateRef.current !== null) {
        setDragOverState(null);
        prevDragOverStateRef.current = null;
      }
      pendingStateRef.current = null;
      onDragOver?.(event);
      return;
    }

    const activeData = active.data.current;
    const overData = over.data.current;

    // Only handle task drag overs for cross-category state
    if (activeData?.type === 'task') {
      const sourceCategoryId = activeData.categoryId;

      let targetCategoryId: string;
      let insertionIndex: number = 0;

      if (overData?.type === 'category') {
        // Dragging over a category drop zone (empty area)
        targetCategoryId = overData.categoryId;
        const targetCategory = categories.find(
          (cat) => cat.id === targetCategoryId
        );
        insertionIndex = targetCategory?.tasks?.length || 0;
      } else if (overData?.type === 'task') {
        // Dragging over another task - use same logic as handleDragEnd
        targetCategoryId = overData.categoryId;
        const targetCategory = categories.find(
          (cat) => cat.id === targetCategoryId
        );
        const targetTaskIndex =
          targetCategory?.tasks?.findIndex((task) => task.id === over.id) || 0;
        insertionIndex = targetTaskIndex;
      } else {
        // Only update if state changes
        if (prevDragOverStateRef.current !== null) {
          setDragOverState(null);
          prevDragOverStateRef.current = null;
        }
        pendingStateRef.current = null;
        onDragOver?.(event);
        return;
      }

      // Track ALL drags (both same-category and cross-category) for consistent behavior
      const newState = {
        targetCategoryId,
        insertionIndex,
        sourceCategoryId,
      };

      // Store the pending state
      pendingStateRef.current = newState;

      // Only update state if it's different from the previous state
      if (!isDragOverStateSame(newState, prevDragOverStateRef.current)) {
        // Add stability delay - wait for mouse to "settle" before updating
        stabilityTimeoutRef.current = setTimeout(() => {
          // Check if the pending state is still the same (hasn't changed during the delay)
          if (
            pendingStateRef.current &&
            isDragOverStateSame(newState, pendingStateRef.current)
          ) {
            setDragOverState(newState);
            prevDragOverStateRef.current = newState;
          }
        }, 50); // 50ms stability delay
      }
    } else {
      // Non-task drag - clear state
      if (prevDragOverStateRef.current !== null) {
        setDragOverState(null);
        prevDragOverStateRef.current = null;
      }
      pendingStateRef.current = null;
    }

    onDragOver?.(event);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    // Clear all timeouts
    if (dragOverTimeoutRef.current) {
      clearTimeout(dragOverTimeoutRef.current);
      dragOverTimeoutRef.current = null;
    }
    if (stabilityTimeoutRef.current) {
      clearTimeout(stabilityTimeoutRef.current);
      stabilityTimeoutRef.current = null;
    }

    setActiveId(null);
    setActiveTask(null);
    setActiveTaskHeight(null);
    setDragOverState(null);
    prevDragOverStateRef.current = null;
    pendingStateRef.current = null;
    onDragEnd?.(event);
  };

  // Cleanup timeout on unmount
  React.useEffect(() => {
    return () => {
      if (dragOverTimeoutRef.current) {
        clearTimeout(dragOverTimeoutRef.current);
      }
      if (stabilityTimeoutRef.current) {
        clearTimeout(stabilityTimeoutRef.current);
      }
    };
  }, []);

  const contextValue: DragDropContextValue = {
    onDragStart: handleDragStart,
    onDragOver: handleDragOver,
    onDragEnd: handleDragEnd,
    activeId,
    activeTask,
    activeTaskHeight,
    dragOverState,
  };

  if (Platform.OS === 'web') {
    return (
      <DragDropContext.Provider value={contextValue}>
        <DndContext
          sensors={sensors}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}>
          {children}
          <DragOverlay>
            {activeTask ? (
              <div
                style={{
                  cursor: 'grabbing',
                  transform: 'rotate(5deg)',
                  opacity: 0.95,
                  boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)',
                }}>
                <TaskCard
                  task={activeTask}
                  onPress={() => {}}
                  onDelete={() => {}}
                  onDrop={() => {}}
                  showCompactView={false}
                  taskPropertiesVisibility={{
                    description: true,
                    dueDate: true,
                    labels: true,
                    members: true,
                  }}
                />
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      </DragDropContext.Provider>
    );
  }

  // For mobile, we wrap with View and provide context
  return (
    <View style={{ flex: 1 }}>
      <DragDropContext.Provider value={contextValue}>
        {children}
      </DragDropContext.Provider>
    </View>
  );
};

export { arrayMove };
