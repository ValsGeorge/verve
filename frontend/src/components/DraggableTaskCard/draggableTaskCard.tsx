import React, { useRef } from 'react';
import { Platform, View } from 'react-native';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  runOnJS,
  withSpring,
  useDerivedValue,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { Task } from '../../types/task';
import TaskCard from '../TaskCard/taskCard';
import { useDragDropContext } from '../DragDropContext';
import { MobileScrollContext } from '../MobileCategoryView/mobileCategoryView';

interface DraggableTaskCardProps {
  task: Task;
  onPress: () => void;
  onDelete: () => void;
  onDrop: (
    taskId: string,
    sourceCategoryId: string,
    targetCategoryId: string,
    newOrder: number
  ) => void;
  onEdit?: () => void;
  onDuplicate?: () => void;
  onToggleComplete?: () => void;
  onUpdateTask?: (taskId: string, updates: Partial<Task>) => void;
  showCompactView?: boolean;
  taskPropertiesVisibility?: {
    description: boolean;
    dueDate: boolean;
    labels: boolean;
    members: boolean;
  };
  categoryId: string;
  index: number;
  boardId?: string;
  userId?: string;
  // Mobile-specific props
  onReorder?: (fromIndex: number, toIndex: number) => void;
  categoryIndex?: number;
  mobileScrollContext?: MobileScrollContext;
  onCrossCategoryDrop?: (
    task: Task,
    sourceCategoryId: string,
    absoluteX: number,
    absoluteY: number
  ) => boolean;
  // Placeholder callbacks for mobile
  onDragUpdate?: (
    draggedTask: Task,
    sourceCategoryId: string,
    absoluteX: number,
    absoluteY: number
  ) => void;
  onDragEnd?: () => void;
}

// Web Implementation using dnd-kit
const WebDraggableTaskCard: React.FC<DraggableTaskCardProps> = ({
  task,
  onPress,
  onDelete,
  onDrop,
  onEdit,
  onDuplicate,
  onToggleComplete,
  onUpdateTask,
  showCompactView,
  taskPropertiesVisibility,
  categoryId,
  index,
  boardId,
  userId,
}) => {
  const [contextMenuVisible, setContextMenuVisible] = React.useState(false);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    data: {
      type: 'task',
      task,
      categoryId,
      index,
    },
    disabled: contextMenuVisible,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0 : 1,
    cursor: isDragging ? 'grabbing' : 'grab',
  };

  // Debug logging to check if isDragging is working
  React.useEffect(() => {
    if (isDragging) {
      console.log(
        '🎯 Task is being dragged:',
        task.title,
        'isDragging:',
        isDragging
      );
    }
  }, [isDragging, task.title]);

  return (
    <div
      ref={setNodeRef}
      style={{
        ...style,
        touchAction: contextMenuVisible ? 'auto' : 'none',
        userSelect: contextMenuVisible ? 'auto' : 'none',
        cursor: contextMenuVisible
          ? 'default'
          : isDragging
            ? 'grabbing'
            : 'grab',
        // Ensure opacity is explicitly set and not overridden
        opacity: isDragging ? 0 : 1,
      }}
      data-task-id={task.id}
      {...(contextMenuVisible ? {} : attributes)}
      {...(contextMenuVisible ? {} : listeners)}>
      <TaskCard
        task={task}
        onPress={onPress}
        onDelete={onDelete}
        onDrop={onDrop}
        onEdit={onEdit}
        onDuplicate={onDuplicate}
        onToggleComplete={onToggleComplete}
        onUpdateTask={onUpdateTask}
        onContextMenuVisibilityChange={setContextMenuVisible}
        showCompactView={showCompactView}
        taskPropertiesVisibility={taskPropertiesVisibility}
        boardId={boardId}
        userId={userId}
      />
    </div>
  );
};

// Mobile Implementation using react-native-gesture-handler
const MobileDraggableTaskCard: React.FC<DraggableTaskCardProps> = ({
  task,
  onPress,
  onDelete,
  onDrop,
  onEdit,
  onDuplicate,
  onToggleComplete,
  onUpdateTask,
  showCompactView,
  taskPropertiesVisibility,
  categoryId,
  index,
  boardId,
  userId,
  onReorder,
  categoryIndex,
  mobileScrollContext,
  onCrossCategoryDrop,
  onDragUpdate,
  onDragEnd,
}) => {
  const translateY = useSharedValue(0);
  const translateX = useSharedValue(0);
  const isDragging = useSharedValue(false);
  const dragStartTime = useRef<number>(0);
  const initialScrollOffset = useSharedValue(0);
  const gestureTranslationX = useSharedValue(0);

  const { activeTask, activeId } = useDragDropContext();

  // Derived value that automatically compensates for scroll movement
  const compensatedTranslateX = useDerivedValue(() => {
    if (isDragging.value && mobileScrollContext) {
      const scrollCompensation =
        mobileScrollContext.currentOffsetShared.value -
        initialScrollOffset.value;
      return gestureTranslationX.value + scrollCompensation;
    }
    return gestureTranslationX.value;
  });

  // Helper function to update placeholder on JS thread
  const updatePlaceholderJS = (absoluteX: number, absoluteY: number) => {
    try {
      if (onDragUpdate) {
        console.log('🎯 Updating placeholder position:', {
          absoluteX,
          absoluteY,
          taskTitle: task.title,
          categoryId,
        });
        onDragUpdate(task, categoryId, absoluteX, absoluteY);
      }
    } catch (error) {
      console.error('Error updating placeholder:', error);
    }
  };

  // Helper function to handle cross-category drop on JS thread
  const handleCrossCategoryDropJS = (
    absoluteX: number,
    absoluteY: number,
    translationY: number
  ) => {
    try {
      console.log('🎯 Handling drop for task:', task.title);

      // Clear placeholder first
      if (onDragEnd) {
        onDragEnd();
      }

      if (onCrossCategoryDrop && mobileScrollContext) {
        const handledAsCrossCategoryDrop = onCrossCategoryDrop(
          task,
          categoryId,
          absoluteX,
          absoluteY
        );

        console.log('Cross-category drop result:', handledAsCrossCategoryDrop);

        // If not handled as cross-category drop, handle as same-category reorder
        if (!handledAsCrossCategoryDrop && onReorder) {
          const taskHeight = 80;
          const fromIndex = index;
          const toIndex = Math.round(translationY / taskHeight) + index;

          console.log('Same-category reorder:', { fromIndex, toIndex });

          if (fromIndex !== toIndex && toIndex >= 0) {
            onReorder(fromIndex, toIndex);
          }
        }
      } else if (onReorder) {
        // Fallback to same-category reorder only
        const taskHeight = 80;
        const fromIndex = index;
        const toIndex = Math.round(translationY / taskHeight) + index;

        console.log('Fallback reorder:', { fromIndex, toIndex });

        if (fromIndex !== toIndex && toIndex >= 0) {
          onReorder(fromIndex, toIndex);
        }
      }
    } catch (error) {
      console.error('Error in handleCrossCategoryDropJS:', error);
    }
  };

  const panGesture = Gesture.Pan()
    .onStart(() => {
      console.log('🎯 Mobile drag started for task:', task.title);
      isDragging.value = true;
      dragStartTime.current = Date.now();

      // Store the initial scroll offset for compensation
      if (mobileScrollContext) {
        initialScrollOffset.value =
          mobileScrollContext.currentOffsetShared.value;
        // Stop any ongoing scrolling when starting to drag
        mobileScrollContext.isScrollingLeft.value = false;
        mobileScrollContext.isScrollingRight.value = false;
      }
    })
    .onUpdate((event) => {
      translateY.value = event.translationY;
      gestureTranslationX.value = event.translationX;

      // Update placeholder position - less aggressive throttling for better accuracy
      if (Math.abs(event.translationY) % 3 < 1) {
        runOnJS(updatePlaceholderJS)(event.absoluteX, event.absoluteY);
      }

      // Auto-scroll logic for mobile
      if (mobileScrollContext && !mobileScrollContext.isSnapMode) {
        const absoluteX = event.absoluteX;

        // Only log occasionally to avoid spam
        if (Math.abs(event.translationX) % 20 < 5) {
          console.log('🔄 Mobile pan update:', {
            absoluteX,
            isSnapMode: mobileScrollContext.isSnapMode,
            currentCategoryIndex: mobileScrollContext.currentCategoryIndex,
          });
        }

        try {
          // Check if we're near the left edge
          if (
            absoluteX < mobileScrollContext.EDGE_THRESHOLD &&
            mobileScrollContext.currentOffsetShared.value > 0
          ) {
            console.log('⬅️ Near left edge, starting left scroll');
            mobileScrollContext.isScrollingLeft.value = true;
            mobileScrollContext.isScrollingRight.value = false;
          }
          // Check if we're near the right edge
          else if (
            absoluteX >
              mobileScrollContext.screenWidth -
                mobileScrollContext.EDGE_THRESHOLD &&
            mobileScrollContext.currentOffsetShared.value <
              (mobileScrollContext.categories.length - 1) *
                (mobileScrollContext.itemWidth + 16)
          ) {
            console.log('➡️ Near right edge, starting right scroll');
            mobileScrollContext.isScrollingRight.value = true;
            mobileScrollContext.isScrollingLeft.value = false;
          }
          // Stop scrolling if not near edges
          else {
            if (
              mobileScrollContext.isScrollingLeft.value ||
              mobileScrollContext.isScrollingRight.value
            ) {
              console.log('⏸️ Not near edges, stopping scroll');
            }
            mobileScrollContext.isScrollingLeft.value = false;
            mobileScrollContext.isScrollingRight.value = false;
          }
        } catch (error) {
          console.error('Error in pan update:', error);
        }
      }
    })
    .onEnd((event) => {
      console.log('🏁 Mobile drag ended for task:', task.title);
      isDragging.value = false;

      // Stop scrolling when drag ends
      if (mobileScrollContext) {
        mobileScrollContext.isScrollingLeft.value = false;
        mobileScrollContext.isScrollingRight.value = false;
      }

      // Handle drop on JS thread with proper error handling
      runOnJS(handleCrossCategoryDropJS)(
        event.absoluteX,
        event.absoluteY,
        event.translationY
      );

      translateY.value = withSpring(0);
      gestureTranslationX.value = withSpring(0);
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: translateY.value },
      { translateX: compensatedTranslateX.value },
    ],
    opacity: isDragging.value ? 0.8 : 1,
    zIndex: isDragging.value ? 1000 : 1,
  }));

  return (
    <Animated.View style={[{ marginVertical: 4 }, animatedStyle]}>
      <GestureDetector gesture={panGesture}>
        <Animated.View>
          <TaskCard
            task={task}
            onPress={onPress}
            onDelete={onDelete}
            onDrop={onDrop}
            onEdit={onEdit}
            onDuplicate={onDuplicate}
            onToggleComplete={onToggleComplete}
            onUpdateTask={onUpdateTask}
            showCompactView={showCompactView}
            taskPropertiesVisibility={taskPropertiesVisibility}
            boardId={boardId}
            userId={userId}
          />
        </Animated.View>
      </GestureDetector>
    </Animated.View>
  );
};

// Unified Component
const DraggableTaskCard: React.FC<DraggableTaskCardProps> = (props) => {
  const { isWeb, isMobile } = useDragDropContext();

  if (isWeb) {
    return <WebDraggableTaskCard {...props} />;
  }

  if (isMobile) {
    return <MobileDraggableTaskCard {...props} />;
  }

  // Fallback for other platforms - just render a static TaskCard
  return (
    <View style={{ marginVertical: 4 }}>
      <TaskCard
        task={props.task}
        onPress={props.onPress}
        onDelete={props.onDelete}
        onDrop={props.onDrop}
        onEdit={props.onEdit}
        onDuplicate={props.onDuplicate}
        onToggleComplete={props.onToggleComplete}
        onUpdateTask={props.onUpdateTask}
        showCompactView={props.showCompactView}
        taskPropertiesVisibility={props.taskPropertiesVisibility}
        boardId={props.boardId}
        userId={props.userId}
      />
    </View>
  );
};

export default DraggableTaskCard;
