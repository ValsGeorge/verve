import React from 'react';
import { Platform } from 'react-native';
import { Task } from '../../types/task';
import TaskCard from '../TaskCard/taskCard';
import { WebDraggableTaskCard } from '../WebDraggableTaskCard/webDraggableTaskCard';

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
}

const DraggableTaskCard: React.FC<DraggableTaskCardProps> = (props) => {
  // Only render for web platform since mobile uses react-native-draggable-flatlist
  if (Platform.OS === 'web') {
    return <WebDraggableTaskCard {...props} />;
  }

  // For mobile, return null since we handle dragging differently
  return null;
};

export default DraggableTaskCard;
