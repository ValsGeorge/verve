import React, { useRef } from 'react';
import { View, PanResponder, Animated } from 'react-native';
import { Task } from '../../types/task';
import TaskCard from '../TaskCard/taskCard';

interface MobileDraggableTaskCardProps {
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
}

export const MobileDraggableTaskCard: React.FC<
  MobileDraggableTaskCardProps
> = ({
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
  const pan = useRef(new Animated.ValueXY()).current;
  const scale = useRef(new Animated.Value(1)).current;
  const [contextMenuVisible, setContextMenuVisible] = React.useState(false);

  const panResponder = PanResponder.create({
    onMoveShouldSetPanResponder: (evt, gestureState) => {
      // Don't start dragging if context menu is visible
      if (contextMenuVisible) return false;

      // Only respond to vertical gestures to avoid conflicts with carousel
      const isVerticalGesture =
        Math.abs(gestureState.dy) > Math.abs(gestureState.dx);
      const isSignificantVerticalMove = Math.abs(gestureState.dy) > 10;

      return isVerticalGesture && isSignificantVerticalMove;
    },
    onPanResponderGrant: () => {
      // Scale up slightly when starting to drag
      Animated.spring(scale, {
        toValue: 1.02,
        useNativeDriver: false,
      }).start();
    },
    onPanResponderMove: Animated.event([null, { dx: pan.x, dy: pan.y }], {
      useNativeDriver: false,
    }),
    onPanResponderRelease: (evt, gestureState) => {
      const isSignificantMove = Math.abs(gestureState.dy) > 50;
      const isVerticalGesture =
        Math.abs(gestureState.dy) > Math.abs(gestureState.dx);

      if (isSignificantMove && isVerticalGesture) {
        // Determine new position based on vertical translation
        const newIndex =
          gestureState.dy > 0 ? index + 1 : Math.max(0, index - 1);

        // Call onDrop with the new position
        onDrop(task.id, categoryId, categoryId, newIndex);
      }

      // Reset position and scale
      Animated.parallel([
        Animated.spring(pan, {
          toValue: { x: 0, y: 0 },
          useNativeDriver: false,
        }),
        Animated.spring(scale, {
          toValue: 1,
          useNativeDriver: false,
        }),
      ]).start();
    },
  });

  return (
    <Animated.View
      style={{
        transform: [
          { translateX: pan.x },
          { translateY: pan.y },
          { scale: scale },
        ],
      }}
      {...(contextMenuVisible ? {} : panResponder.panHandlers)}>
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
    </Animated.View>
  );
};
