import React, { useState } from 'react';
import { View, Text, Pressable, Image, Platform } from 'react-native';
import { Task } from '../../types/task';
import { formatDate } from '../../utils/dateUtils';
import SvgIcon from '../svg';
import { useThemeColors } from '../../hooks/useThemeColors';
import TaskContextMenu from '../TaskContextMenu/taskContextMenu';
import LabelContextMenu from '../LabelContextMenu/labelContextMenu';

interface TaskCardProps {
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
  onContextMenuVisibilityChange?: (visible: boolean) => void;
  showCompactView?: boolean;
  taskPropertiesVisibility?: {
    description: boolean;
    dueDate: boolean;
    labels: boolean;
    members: boolean;
  };
  boardId?: string;
  userId?: string;
}

const TaskCard: React.FC<TaskCardProps> = ({
  task,
  onPress,
  onDelete,
  onDrop,
  onEdit,
  onDuplicate,
  onToggleComplete,
  onUpdateTask,
  onContextMenuVisibilityChange,
  showCompactView = false,
  taskPropertiesVisibility = {
    description: true,
    dueDate: true,
    labels: true,
    members: true,
  },
  boardId,
  userId,
}) => {
  const { colors } = useThemeColors();
  const [contextMenuVisible, setContextMenuVisible] = useState(false);
  const [contextMenuPosition, setContextMenuPosition] = useState({
    x: 0,
    y: 0,
  });
  const [labelMenuVisible, setLabelMenuVisible] = useState(false);
  const [labelMenuPosition, setLabelMenuPosition] = useState({ x: 0, y: 0 });

  const handleContextMenu = (event: any) => {
    event.preventDefault();
    if (Platform.OS === 'web') {
      setContextMenuPosition({
        x: event.nativeEvent.pageX,
        y: event.nativeEvent.pageY,
      });
    } else {
      setContextMenuPosition({
        x: event.nativeEvent.locationX,
        y: event.nativeEvent.locationY,
      });
    }
    setContextMenuVisible(true);
    onContextMenuVisibilityChange?.(true);
  };

  const handleLongPress = (event: any) => {
    if (Platform.OS !== 'web') {
      const { pageX, pageY } = event.nativeEvent;
      setContextMenuPosition({ x: pageX || 0, y: pageY || 0 });
      setContextMenuVisible(true);
      onContextMenuVisibilityChange?.(true);
    }
  };

  const handleEdit = () => {
    if (onEdit) {
      onEdit();
    } else {
      onPress(); // Fallback to onPress if onEdit is not provided
    }
  };

  const handleDuplicate = () => {
    if (onDuplicate) {
      onDuplicate();
    }
  };

  const handleToggleComplete = () => {
    if (onToggleComplete) {
      onToggleComplete();
    }
  };

  const handleManageLabels = (position: { x: number; y: number }) => {
    setLabelMenuVisible(true);
    setLabelMenuPosition(position);
  };

  const getTaskColor = (task: Task): string => {
    if (task.completed) return colors.success;
    if (!task.dueDate) return colors.success;

    const dueDate = new Date(task.dueDate);
    const today = new Date();

    if (dueDate.toDateString() === today.toDateString()) {
      const dueTime =
        dueDate.getHours() * 3600 +
        dueDate.getMinutes() * 60 +
        dueDate.getSeconds();
      const currentTime =
        today.getHours() * 3600 + today.getMinutes() * 60 + today.getSeconds();
      return dueTime <= currentTime ? colors.danger : colors.warning;
    }
    return dueDate > today ? colors.success : colors.danger;
  };

  return (
    <>
      <Pressable
        onPress={contextMenuVisible ? undefined : onPress}
        onLongPress={contextMenuVisible ? undefined : handleLongPress}
        {...(Platform.OS === 'web' && { onContextMenu: handleContextMenu })}
        className={`flex flex-row justify-between h-auto overflow-hidden rounded-xl border ${
          contextMenuVisible ? 'cursor-default' : 'cursor-move'
        } bg-secondary align-items-start text-text border-neutral hover:bg-hover transition-all duration-200 ${
          showCompactView ? 'mb-0.5' : 'mb-1'
        }`}
        style={{
          pointerEvents: contextMenuVisible ? 'none' : 'auto',
          shadowColor: colors.primary,
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.05,
          shadowRadius: 2,
          elevation: 1,
        }}>
        {/* Label bars - show multiple */}
        {task.labels &&
          task.labels.length > 0 &&
          taskPropertiesVisibility.labels && (
            <View className="flex flex-row">
              {task.labels.map((label, index) => (
                <View
                  key={label.id}
                  className="w-1.5 min-h-full rounded-r-sm"
                  style={{ backgroundColor: label.color }}
                />
              ))}
            </View>
          )}

        {/* Task content */}
        <View
          className={`flex-1 ${
            task.labels &&
            task.labels.length > 0 &&
            taskPropertiesVisibility.labels
              ? 'pl-4'
              : ''
          } ${showCompactView ? 'p-2' : 'p-3'}`}>
          <View className="flex flex-row justify-between items-start">
            <View className="flex-1 pr-2">
              <Text
                className={`text-sm font-medium leading-snug text-text ${task.completed ? 'line-through opacity-60' : ''}`}>
                {task.title}
              </Text>
            </View>

            {/* Right side controls */}
            <View className="flex flex-row items-center space-x-2">
              {/* Completion checkbox */}
              <Pressable
                onPress={(e) => {
                  e.stopPropagation(); // Prevent opening the task modal
                  handleToggleComplete();
                }}
                className="p-1">
                <View
                  className="justify-center items-center w-4 h-4 rounded border-2 transition-all duration-200"
                  style={{
                    borderColor: task.completed
                      ? colors.success
                      : colors.neutral,
                    backgroundColor: task.completed
                      ? colors.success
                      : 'transparent',
                  }}>
                  {task.completed && (
                    <SvgIcon
                      iconName="check_box_marked"
                      size={10}
                      color="white"
                    />
                  )}
                </View>
              </Pressable>

              {/* Menu icon for compact view */}
              {showCompactView &&
                ((task.description && taskPropertiesVisibility.description) ||
                  (task.dueDate && taskPropertiesVisibility.dueDate) ||
                  (task.members &&
                    task.members.length > 0 &&
                    taskPropertiesVisibility.members)) && (
                  <View className="relative justify-center items-center p-1 rounded bg-primary">
                    <SvgIcon iconName="menu" size={16} color={colors.text} />
                  </View>
                )}
            </View>
          </View>

          {!showCompactView && (
            <View className="flex flex-row justify-between items-end mt-2">
              {/* Left side - Metadata icons */}
              <View className="flex flex-row items-center space-x-1.5">
                {/* Description icon */}
                {task.description && taskPropertiesVisibility.description && (
                  <View className="flex justify-center items-center p-1 rounded">
                    <SvgIcon
                      iconName="note_edit"
                      size={16}
                      color={colors.text}
                    />
                  </View>
                )}

                {/* Members */}
                {task.members &&
                  task.members.length > 0 &&
                  taskPropertiesVisibility.members && (
                    <View className="flex flex-row items-center">
                      {task.members.slice(0, 3).map((member, index) => (
                        <View
                          key={member.id}
                          className="h-[20px] w-[20px] overflow-hidden rounded-full -ml-1 first:ml-0"
                          style={{
                            zIndex: (task.members?.length || 0) - index,
                            borderWidth: 2,
                            borderColor: colors['text-faded'],
                            shadowColor: '#000',
                            shadowOffset: { width: 0, height: 1 },
                            shadowOpacity: 0.1,
                            shadowRadius: 1,
                            elevation: 1,
                          }}>
                          {member.profilePicture ? (
                            <Image
                              source={{ uri: member.profilePicture }}
                              className="object-cover w-full h-full"
                            />
                          ) : (
                            <View className="justify-center items-center w-full h-full bg-accent">
                              <Text className="text-xs font-medium text-text">
                                {member.username.charAt(0).toUpperCase()}
                              </Text>
                            </View>
                          )}
                        </View>
                      ))}
                      {(task.members?.length || 0) > 3 && (
                        <View
                          className="h-[20px] w-[20px] justify-center items-center rounded-full bg-neutral -ml-1"
                          style={{
                            zIndex: -1,
                            borderWidth: 2,
                            borderColor: '#ffffff',
                            shadowColor: '#000',
                            shadowOffset: { width: 0, height: 1 },
                            shadowOpacity: 0.1,
                            shadowRadius: 1,
                            elevation: 1,
                          }}>
                          <Text className="text-xs font-medium text-text">
                            +{(task.members?.length || 0) - 3}
                          </Text>
                        </View>
                      )}
                    </View>
                  )}
              </View>

              {/* Right side - Due date */}
              {task.dueDate && taskPropertiesVisibility.dueDate && (
                <View
                  className="flex flex-row items-center px-2 py-1 rounded-md"
                  style={{
                    backgroundColor: getTaskColor(task),
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 1 },
                    shadowOpacity: 0.1,
                    shadowRadius: 2,
                    elevation: 1,
                  }}>
                  <View className="flex justify-center items-center mr-1">
                    <SvgIcon iconName="clock" size={16} color="white" />
                  </View>
                  <Text className="text-xs font-medium text-white">
                    {formatDate(task.dueDate)}
                  </Text>
                </View>
              )}
            </View>
          )}
        </View>
      </Pressable>

      <TaskContextMenu
        task={task}
        visible={contextMenuVisible}
        onClose={() => {
          setContextMenuVisible(false);
          onContextMenuVisibilityChange?.(false);
        }}
        position={contextMenuPosition}
        onEdit={handleEdit}
        onDelete={onDelete}
        onDuplicate={handleDuplicate}
        onToggleComplete={handleToggleComplete}
        onManageLabels={boardId && userId ? handleManageLabels : undefined}
        boardId={boardId}
        userId={userId}
      />

      {/* Label Context Menu */}
      {labelMenuVisible && boardId && userId && onUpdateTask && (
        <LabelContextMenu
          visible={labelMenuVisible}
          onClose={() => setLabelMenuVisible(false)}
          task={task}
          onTaskUpdate={onUpdateTask}
          position={labelMenuPosition}
          boardId={boardId}
          userId={userId}
        />
      )}
    </>
  );
};

export default TaskCard;
