import React, { useState, useEffect } from 'react';
import { View, Text, Modal, Pressable, Platform } from 'react-native';
import { Task } from '../../types/task';
import { useThemeColors } from '../../hooks/useThemeColors';
import SvgIcon from '../svg';
import TaskActions from './TaskActions';
import LabelMenu from './LabelMenu';

interface TaskContextMenuProps {
  task: Task;
  visible: boolean;
  onClose: () => void;
  position: { x: number; y: number };
  onEdit: () => void;
  onDelete: () => void;
  onDuplicate: () => void;
  onToggleComplete: () => void;
  onMoveToCategory?: (categoryId: string) => void;
  onTaskUpdate: (taskId: string, updates: Partial<Task>) => void;
  boardId: string;
  userId: string;
}

type MenuView = 'task' | 'labels';

const TaskContextMenu: React.FC<TaskContextMenuProps> = ({
  task,
  visible,
  onClose,
  position,
  onEdit,
  onDelete,
  onDuplicate,
  onToggleComplete,
  onMoveToCategory,
  onTaskUpdate,
  boardId,
  userId,
}) => {
  const { colors } = useThemeColors();
  const [currentView, setCurrentView] = useState<MenuView>('task');

  useEffect(() => {
    if (visible) {
      setCurrentView('task');
    }
  }, [visible]);

  const handleManageLabelsPress = () => {
    setCurrentView('labels');
  };

  const handleBackToTask = () => {
    setCurrentView('task');
  };

  const handleClose = () => {
    setCurrentView('task');
    onClose();
  };

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}>
      <Pressable
        className="flex-1 cursor-default"
        onPress={handleClose}
        {...(Platform.OS === 'web' && {
          onContextMenu: (e: any) => {
            e.preventDefault();
            handleClose();
          },
        })}
        style={{ backgroundColor: 'rgba(0, 0, 0, 0.1)' }}>
        <View
          className="absolute rounded-lg shadow-lg border border-neutral z-50 cursor-default"
          style={{
            left: Math.max(
              10,
              Math.min(
                position.x,
                Platform.OS === 'web' ? window.innerWidth - 280 : 200
              )
            ),
            top: Math.max(
              10,
              Math.min(
                position.y,
                Platform.OS === 'web' ? window.innerHeight - 500 : position.y
              )
            ),
            width: 260,
            maxHeight: Platform.OS === 'web' ? window.innerHeight - 100 : 450,
            backgroundColor: colors.primary,
            borderColor: colors.neutral,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.25,
            shadowRadius: 3.84,
            elevation: 5,
          }}>
          {/* Header */}
          <View
            className="px-3 py-2 border-b flex-row items-center"
            style={{ borderBottomColor: colors.neutral }}>
            {currentView === 'labels' && (
              <Pressable
                onPress={handleBackToTask}
                className="mr-2 p-1 rounded"
                style={{ backgroundColor: 'transparent' }}>
                <SvgIcon iconName="arrow_left" size={16} color={colors.text} />
              </Pressable>
            )}
            <View className="flex-1">
              <Text
                className="text-sm font-medium truncate"
                style={{ color: colors.text }}
                numberOfLines={1}>
                {task.title}
              </Text>
              <Text
                className="text-xs opacity-75"
                style={{ color: colors.text }}>
                {currentView === 'task' ? 'Task Actions' : 'Manage Labels'}
              </Text>
            </View>
          </View>

          {/* Content */}
          {currentView === 'task' ? (
            <TaskActions
              task={task}
              onEdit={onEdit}
              onDelete={onDelete}
              onDuplicate={onDuplicate}
              onToggleComplete={onToggleComplete}
              onManageLabels={handleManageLabelsPress}
              onClose={handleClose}
            />
          ) : (
            <LabelMenu
              task={task}
              onTaskUpdate={onTaskUpdate}
              boardId={boardId}
              userId={userId}
            />
          )}
        </View>
      </Pressable>
    </Modal>
  );
};

export default TaskContextMenu;
