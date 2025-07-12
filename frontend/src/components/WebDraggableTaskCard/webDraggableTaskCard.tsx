import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Task } from '../../types/task';
import TaskCard from '../TaskCard/taskCard';

interface WebDraggableTaskCardProps {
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

export const WebDraggableTaskCard: React.FC<WebDraggableTaskCardProps> = ({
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
