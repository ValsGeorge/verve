import React, { createContext, useContext, ReactNode } from 'react';
import { Platform, View } from 'react-native';
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragStartEvent,
  DragOverlay,
  PointerSensor,
  KeyboardSensor,
  TouchSensor,
  MouseSensor,
  useSensor,
  useSensors,
  closestCenter,
  closestCorners,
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
  // Platform detection
  isWeb: boolean;
  isMobile: boolean;
}

const DragDropContext = createContext<DragDropContextValue>({
  isWeb: Platform.OS === 'web',
  isMobile: Platform.OS !== 'web',
});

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
  categories: Category[];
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

  const isWeb = Platform.OS === 'web';
  const isMobile = Platform.OS !== 'web';

  // Enhanced sensors for better drag experience
  const sensors = useSensors(
    // Mouse sensor for desktop
    useSensor(MouseSensor, {
      activationConstraint: {
        distance: 10,
      },
    }),
    // Touch sensor for mobile web
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 250,
        tolerance: 5,
      },
    }),
    // Pointer sensor as fallback
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    // Keyboard sensor for accessibility
    useSensor(KeyboardSensor)
  );

  // Stable refs for drag over state management
  const prevDragOverStateRef = React.useRef<{
    targetCategoryId: string;
    insertionIndex: number;
    sourceCategoryId: string;
  } | null>(null);

  const dragOverTimeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(
    null
  );
  const stabilityTimeoutRef = React.useRef<ReturnType<
    typeof setTimeout
  > | null>(null);
  const pendingStateRef = React.useRef<{
    targetCategoryId: string;
    insertionIndex: number;
    sourceCategoryId: string;
  } | null>(null);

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
    console.log('🚀 Drag started:', event.active.id);
    setActiveId(event.active.id as string);

    // Extract task from drag data
    const task = event.active.data.current?.task;
    if (task) {
      setActiveTask(task);
      console.log('📝 Active task set:', task.title);
    }

    // Measure task height for better placeholder rendering
    if (isWeb) {
      const draggedElement = document.querySelector(
        `[data-task-id="${event.active.id}"]`
      );
      if (draggedElement) {
        const height = draggedElement.getBoundingClientRect().height;
        setActiveTaskHeight(height);
        console.log('📏 Measured task height:', height);
      }
    } else {
      // Estimate height for React Native
      setActiveTaskHeight(estimateTaskHeight(task));
    }

    // Clear any existing drag over state
    clearDragOverState();

    onDragStart?.(event);
  };

  const estimateTaskHeight = (task: Task | null): number => {
    if (!task) return 60;

    let height = 40; // Base height

    if (task.title) {
      height += Math.ceil(task.title.length / 30) * 20;
    }

    if (task.description?.length) {
      height += 20;
    }

    if (task.dueDate) {
      height += 25;
    }

    if (task.labels?.length) {
      height += 20;
    }

    if (task.members?.length) {
      height += 25;
    }

    return Math.min(height, 200); // Cap at reasonable height
  };

  const clearDragOverState = () => {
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

    // Handle task drag overs
    if (activeData?.type === 'task') {
      const sourceCategoryId = activeData.categoryId;
      let targetCategoryId: string;
      let insertionIndex: number = 0;

      if (overData?.type === 'category') {
        // Dragging over a category drop zone
        targetCategoryId = overData.categoryId;
        const targetCategory = categories.find(
          (cat) => cat.id === targetCategoryId
        );
        insertionIndex = targetCategory?.tasks?.length || 0;
      } else if (overData?.type === 'task') {
        // Dragging over another task
        targetCategoryId = overData.categoryId;
        const targetCategory = categories.find(
          (cat) => cat.id === targetCategoryId
        );
        const targetTaskIndex =
          targetCategory?.tasks?.findIndex((task) => task.id === over.id) || 0;
        insertionIndex = targetTaskIndex;
      } else {
        if (prevDragOverStateRef.current !== null) {
          setDragOverState(null);
          prevDragOverStateRef.current = null;
        }
        pendingStateRef.current = null;
        onDragOver?.(event);
        return;
      }

      const newState = {
        targetCategoryId,
        insertionIndex,
        sourceCategoryId,
      };

      pendingStateRef.current = newState;

      // Update state only if different with stability delay
      if (!isDragOverStateSame(newState, prevDragOverStateRef.current)) {
        stabilityTimeoutRef.current = setTimeout(() => {
          if (
            pendingStateRef.current &&
            isDragOverStateSame(newState, pendingStateRef.current)
          ) {
            setDragOverState(newState);
            prevDragOverStateRef.current = newState;
          }
        }, 30); // Reduced delay for better responsiveness
      }
    } else {
      if (prevDragOverStateRef.current !== null) {
        setDragOverState(null);
        prevDragOverStateRef.current = null;
      }
      pendingStateRef.current = null;
    }

    onDragOver?.(event);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    console.log('🏁 Drag ended:', event.active.id);

    // Clear all timeouts and state
    clearDragOverState();

    setActiveId(null);
    setActiveTask(null);
    setActiveTaskHeight(null);

    onDragEnd?.(event);
  };

  // Cleanup on unmount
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
    isWeb,
    isMobile,
  };

  if (isWeb) {
    return (
      <DragDropContext.Provider value={contextValue}>
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}>
          {children}
          <DragOverlay
            dropAnimation={{
              duration: 200,
              easing: 'cubic-bezier(0.18, 0.67, 0.6, 1.22)',
            }}>
            {activeTask ? (
              <div
                style={{
                  cursor: 'grabbing',
                  transform: 'rotate(3deg)',
                  opacity: 0.95,
                  boxShadow: '0 15px 35px rgba(0, 0, 0, 0.25)',
                  borderRadius: '8px',
                  maxWidth: '280px',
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

  // For React Native, provide context without dnd-kit
  return (
    <View style={{ flex: 1 }}>
      <DragDropContext.Provider value={contextValue}>
        {children}
      </DragDropContext.Provider>
    </View>
  );
};

export { arrayMove };
