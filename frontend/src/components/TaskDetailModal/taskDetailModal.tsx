import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  Modal,
  Alert,
  Image,
  ScrollView,
  Platform,
} from 'react-native';
import { Task } from '../../types/task';
import { formatDate } from '../../utils/dateUtils';
import { useThemeColors } from '../../hooks/useThemeColors';
import SvgIcon from '../svg';
import LabelMenu from '../TaskContextMenu/LabelMenu';

interface TaskDetailModalProps {
  visible: boolean;
  onClose: () => void;
  task: Task | null;
  onUpdate: (taskId: string, updates: Partial<Task>) => void;
  onDelete: (taskId: string) => void;
  boardId: string;
  userId: string;
}

const TaskDetailModal: React.FC<TaskDetailModalProps> = ({
  visible,
  onClose,
  task,
  onUpdate,
  onDelete,
  boardId,
  userId,
}) => {
  const { colors } = useThemeColors();
  const [title, setTitle] = useState(task?.title || '');
  const [description, setDescription] = useState(task?.description || '');
  const [labelMenuVisible, setLabelMenuVisible] = useState(false);
  const [labelMenuPosition, setLabelMenuPosition] = useState({ x: 0, y: 0 });

  // Debounce refs
  const titleTimeoutRef = useRef<number | null>(null);
  const descriptionTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDescription(task.description || '');
    }
  }, [task]);

  // Debounced update functions
  const handleTitleChange = (newTitle: string) => {
    setTitle(newTitle);

    if (titleTimeoutRef.current) {
      clearTimeout(titleTimeoutRef.current);
    }

    titleTimeoutRef.current = setTimeout(() => {
      if (task && newTitle.trim() && newTitle !== task.title) {
        onUpdate(task.id, { title: newTitle.trim() });
      }
    }, 500);
  };

  const handleDescriptionChange = (newDescription: string) => {
    setDescription(newDescription);

    if (descriptionTimeoutRef.current) {
      clearTimeout(descriptionTimeoutRef.current);
    }

    descriptionTimeoutRef.current = setTimeout(() => {
      if (task && newDescription !== task.description) {
        onUpdate(task.id, { description: newDescription.trim() || undefined });
      }
    }, 500);
  };

  const handleDelete = () => {
    if (!task) return;

    Alert.alert('Delete Task', 'Are you sure you want to delete this task?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          onDelete(task.id);
          onClose();
        },
      },
    ]);
  };

  const handleClose = () => {
    // Clear any pending timeouts
    if (titleTimeoutRef.current) {
      clearTimeout(titleTimeoutRef.current);
    }
    if (descriptionTimeoutRef.current) {
      clearTimeout(descriptionTimeoutRef.current);
    }
    onClose();
  };

  const getTaskColor = (task: Task): string => {
    if (task.completed) return 'green';
    if (!task.dueDate) return 'green';

    const dueDate = new Date(task.dueDate);
    const today = new Date();

    if (dueDate.toDateString() === today.toDateString()) {
      const dueTime =
        dueDate.getHours() * 3600 +
        dueDate.getMinutes() * 60 +
        dueDate.getSeconds();
      const currentTime =
        today.getHours() * 3600 + today.getMinutes() * 60 + today.getSeconds();
      return dueTime <= currentTime ? 'red' : 'orange';
    }
    return dueDate > today ? 'green' : 'red';
  };

  const getDueDateColors = (task: Task) => {
    if (!task.dueDate)
      return { backgroundColor: colors.primary, textColor: colors.text };

    if (task.completed) {
      return { backgroundColor: colors.success, textColor: 'white' }; // Green
    }

    const dueDate = new Date(task.dueDate);
    const today = new Date();

    if (dueDate.toDateString() === today.toDateString()) {
      const dueTime =
        dueDate.getHours() * 3600 +
        dueDate.getMinutes() * 60 +
        dueDate.getSeconds();
      const currentTime =
        today.getHours() * 3600 + today.getMinutes() * 60 + today.getSeconds();

      if (dueTime <= currentTime) {
        return { backgroundColor: colors.danger, textColor: 'white' }; // Red - overdue
      } else {
        return { backgroundColor: colors.warning, textColor: 'white' }; // Orange - due today
      }
    }

    if (dueDate < today) {
      return { backgroundColor: colors.danger, textColor: 'white' }; // Red - overdue
    } else {
      return { backgroundColor: colors.success, textColor: 'white' }; // Green - future
    }
  };

  if (!task) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}>
      <Pressable
        className="flex-1 justify-center items-center p-4 bg-black bg-opacity-50"
        onPress={handleClose}>
        <Pressable
          className="w-full max-w-lg max-h-[90%] rounded-xl border transition-all duration-200"
          onPress={(e) => e.stopPropagation()}
          style={{
            backgroundColor: colors.secondary,
            borderColor: colors.neutral,
            shadowColor: colors.primary,
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.15,
            shadowRadius: 12,
            elevation: 8,
          }}>
          <ScrollView
            className="p-6"
            showsVerticalScrollIndicator={false}
            bounces={false}>
            {/* Header */}
            <View className="flex-row justify-between items-center mb-6">
              <Text
                style={{ color: colors.text }}
                className="text-xl font-bold">
                Edit Task
              </Text>
              <View className="flex-row space-x-2">
                <Pressable
                  onPress={handleDelete}
                  className="px-3 py-1.5 rounded-lg transition-all duration-200"
                  style={{
                    backgroundColor: '#dc2626',
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 1 },
                    shadowOpacity: 0.1,
                    shadowRadius: 2,
                    elevation: 2,
                  }}>
                  <View className="flex-row items-center">
                    <SvgIcon iconName="trash" size={14} color="white" />
                    <Text className="ml-1 text-sm font-medium text-white">
                      Delete
                    </Text>
                  </View>
                </Pressable>
                <Pressable
                  onPress={handleClose}
                  className="px-3 py-1.5 rounded-lg transition-all duration-200"
                  style={{
                    backgroundColor: colors.neutral,
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 1 },
                    shadowOpacity: 0.05,
                    shadowRadius: 2,
                    elevation: 1,
                  }}>
                  <Text
                    style={{ color: colors.text }}
                    className="text-sm font-medium">
                    Close
                  </Text>
                </Pressable>
              </View>
            </View>

            {/* Title Section */}
            <View className="mb-5">
              <Text
                style={{ color: colors.text }}
                className="mb-2 text-sm font-semibold">
                Title
              </Text>
              <TextInput
                value={title}
                onChangeText={handleTitleChange}
                placeholder="Enter task title..."
                className="p-3 w-full rounded-xl border transition-all duration-200"
                style={{
                  backgroundColor: colors.primary,
                  borderColor: colors.neutral,
                  color: colors.text,
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: 1 },
                  shadowOpacity: 0.05,
                  shadowRadius: 2,
                  elevation: 1,
                }}
              />
            </View>

            {/* Description Section */}
            <View className="mb-5">
              <Text
                style={{ color: colors.text }}
                className="mb-2 text-sm font-semibold">
                Description
              </Text>
              <TextInput
                value={description}
                onChangeText={handleDescriptionChange}
                multiline
                numberOfLines={3}
                placeholder="Enter task description..."
                className="p-3 w-full rounded-xl border transition-all duration-200"
                style={{
                  backgroundColor: colors.primary,
                  borderColor: colors.neutral,
                  color: colors.text,
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: 1 },
                  shadowOpacity: 0.05,
                  shadowRadius: 2,
                  elevation: 1,
                }}
              />
            </View>

            {/* Due Date & Completion Status */}
            <View className="mb-5">
              <Text
                style={{ color: colors.text }}
                className="mb-2 text-sm font-semibold">
                {task.dueDate ? 'Due Date & Status' : 'Status'}
              </Text>

              {/* Due Date Row (if available) */}
              {task.dueDate &&
                (() => {
                  const dueDateColors = getDueDateColors(task);
                  return (
                    <View
                      className="flex-row items-center p-3 mb-2 rounded-lg"
                      style={{
                        backgroundColor: dueDateColors.backgroundColor,
                        shadowColor: '#000',
                        shadowOffset: { width: 0, height: 1 },
                        shadowOpacity: 0.05,
                        shadowRadius: 2,
                        elevation: 1,
                      }}>
                      <SvgIcon
                        iconName="clock"
                        size={16}
                        color={dueDateColors.textColor}
                      />
                      <Text
                        style={{ color: dueDateColors.textColor }}
                        className="ml-2 text-sm">
                        {formatDate(task.dueDate)}
                      </Text>
                    </View>
                  );
                })()}

              {/* Completion Status Row */}
              <Pressable
                onPress={() =>
                  onUpdate(task.id, { completed: !task.completed })
                }
                className="flex-row items-center">
                <View
                  className="justify-center items-center mr-3 w-5 h-5 rounded border-2 transition-all duration-200"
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
                      size={12}
                      color="white"
                    />
                  )}
                </View>
                <Text
                  style={{ color: colors.text }}
                  className={`text-sm font-medium ${task.completed ? 'line-through opacity-60' : ''}`}>
                  {task.completed ? 'Completed' : 'Mark as complete'}
                </Text>
              </Pressable>
            </View>

            {/* Labels Section */}
            <View className="mb-5">
              <Text
                style={{ color: colors.text }}
                className="mb-2 text-sm font-semibold">
                Labels
              </Text>
              <View className="flex-row flex-wrap gap-2">
                {task.labels && task.labels.length > 0 ? (
                  task.labels.map((label) => (
                    <Pressable
                      key={label.id}
                      onPress={(event) => {
                        const { pageX, pageY } = event.nativeEvent;
                        setLabelMenuPosition({ x: pageX, y: pageY });
                        setLabelMenuVisible(true);
                      }}
                      className="px-3 py-1.5 rounded-full transition-all duration-200"
                      style={{
                        backgroundColor: label.color,
                        shadowColor: '#000',
                        shadowOffset: { width: 0, height: 1 },
                        shadowOpacity: 0.1,
                        shadowRadius: 2,
                        elevation: 1,
                      }}>
                      <Text className="text-xs font-medium text-white">
                        {label.name}
                      </Text>
                    </Pressable>
                  ))
                ) : (
                  <Pressable
                    onPress={(event) => {
                      const { pageX, pageY } = event.nativeEvent;
                      setLabelMenuPosition({ x: pageX, y: pageY });
                      setLabelMenuVisible(true);
                    }}
                    className="px-3 py-1.5 rounded-lg border border-dashed transition-all duration-200"
                    style={{
                      borderColor: colors.neutral,
                      backgroundColor: colors.primary,
                    }}>
                    <Text
                      style={{ color: colors['text-faded'] }}
                      className="text-xs">
                      Add labels
                    </Text>
                  </Pressable>
                )}
              </View>
            </View>

            {/* Attachments Section */}
            {task.attachments && task.attachments.length > 0 && (
              <View className="mb-5">
                <Text
                  style={{ color: colors.text }}
                  className="mb-2 text-sm font-semibold">
                  Attachments
                </Text>
                <View className="space-y-2">
                  {task.attachments.map((attachment, index) => (
                    <View
                      key={index}
                      className="flex-row items-center p-3 rounded-lg transition-all duration-200"
                      style={{
                        backgroundColor: colors.primary,
                        shadowColor: '#000',
                        shadowOffset: { width: 0, height: 1 },
                        shadowOpacity: 0.05,
                        shadowRadius: 2,
                        elevation: 1,
                      }}>
                      <Image
                        source={{ uri: attachment.url }}
                        className="mr-3 w-8 h-8 rounded"
                        resizeMode="cover"
                      />
                      <Text
                        style={{ color: colors.text }}
                        className="flex-1 text-sm">
                        {attachment.filename}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* Creation Date */}
            <View
              className="pt-4 border-t"
              style={{ borderTopColor: colors.neutral }}>
              <Text style={{ color: colors['text-faded'] }} className="text-xs">
                Created: {formatDate(task.createdAt)}
              </Text>
              {task.updatedAt && task.updatedAt !== task.createdAt && (
                <Text
                  style={{ color: colors['text-faded'] }}
                  className="mt-1 text-xs">
                  Updated: {formatDate(task.updatedAt)}
                </Text>
              )}
            </View>
          </ScrollView>
        </Pressable>
      </Pressable>

      {/* Label Menu */}
      {task && (
        <Modal
          visible={labelMenuVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setLabelMenuVisible(false)}>
          <Pressable
            className="flex-1 cursor-default"
            onPress={() => setLabelMenuVisible(false)}
            {...(Platform.OS === 'web' && {
              onContextMenu: (e: any) => {
                e.preventDefault();
                setLabelMenuVisible(false);
              },
            })}
            style={{ backgroundColor: 'rgba(0, 0, 0, 0.1)' }}>
            <View
              className="absolute z-50 rounded-lg border shadow-lg cursor-default border-neutral"
              style={{
                left: Math.max(
                  10,
                  Math.min(
                    labelMenuPosition.x,
                    Platform.OS === 'web' ? window.innerWidth - 250 : 200
                  )
                ),
                top: Math.max(
                  10,
                  Math.min(
                    labelMenuPosition.y,
                    Platform.OS === 'web'
                      ? window.innerHeight - 450
                      : labelMenuPosition.y
                  )
                ),
                width: 240,
                maxHeight:
                  Platform.OS === 'web' ? window.innerHeight - 100 : 400,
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
                className="px-3 py-2 border-b"
                style={{ borderBottomColor: colors.neutral }}>
                <Text
                  className="text-sm font-medium truncate"
                  style={{ color: colors.text }}
                  numberOfLines={1}>
                  {task.title}
                </Text>
                <Text
                  className="text-xs opacity-75"
                  style={{ color: colors.text }}>
                  Manage Labels
                </Text>
              </View>

              {/* Label Menu Content */}
              <LabelMenu
                task={task}
                onTaskUpdate={onUpdate}
                boardId={boardId}
                userId={userId}
              />
            </View>
          </Pressable>
        </Modal>
      )}
    </Modal>
  );
};

export default TaskDetailModal;
