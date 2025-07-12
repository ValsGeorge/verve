import React from 'react';
import { Platform } from 'react-native';
import { Task } from '../../types/task';
import TaskCard from '../TaskCard/taskCard';
import { WebDraggableTaskCard } from '../WebDraggableTaskCard/webDraggableTaskCard';
import { MobileDraggableTaskCard } from '../MobileDraggableTaskCard/mobileDraggableTaskCard';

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
  if (Platform.OS === 'web') {
    return <WebDraggableTaskCard {...props} />;
  }

  return <MobileDraggableTaskCard {...props} />;
};

export default DraggableTaskCard;
