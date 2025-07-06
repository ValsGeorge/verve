import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, Modal, Alert } from 'react-native';
import { Task } from '../../types/board';
import { formatDate } from '../../utils/dateUtils';
import { useThemeColors } from '../../hooks/useThemeColors';

interface TaskDetailModalProps {
  visible: boolean;
  onClose: () => void;
  task: Task | null;
  onUpdate: (taskId: string, updates: Partial<Task>) => void;
  onDelete: (taskId: string) => void;
}

const TaskDetailModal: React.FC<TaskDetailModalProps> = ({
  visible,
  onClose,
  task,
  onUpdate,
  onDelete,
}) => {
  const { colors } = useThemeColors();
  const [title, setTitle] = useState(task?.title || '');
  const [description, setDescription] = useState(task?.description || '');
  const [isEditing, setIsEditing] = useState(false);

  React.useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDescription(task.description);
    }
  }, [task]);

  const handleSave = () => {
    if (!task || !title.trim()) {
      return;
    }

    onUpdate(task.id, {
      title: title.trim(),
      description: description.trim() || undefined,
    });

    setIsEditing(false);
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
    setIsEditing(false);
    onClose();
  };

  if (!task) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}>
      <View className="flex-1 justify-center items-center bg-black bg-opacity-50">
        <View
          className="p-6 w-96 rounded-lg border"
          style={{
            backgroundColor: colors.secondary,
            borderColor: colors.neutral,
          }}>
          <View className="flex-row justify-between items-center mb-4">
            <Text style={{ color: colors.text }} className="text-xl font-bold">
              Task Details
            </Text>
            <View className="flex-row">
              {!isEditing && (
                <Pressable
                  onPress={() => setIsEditing(true)}
                  className="px-3 py-1 mr-2 rounded"
                  style={{ backgroundColor: colors.accent }}>
                  <Text style={{ color: colors.text }} className="text-sm">
                    Edit
                  </Text>
                </Pressable>
              )}
              <Pressable
                onPress={handleDelete}
                className="px-3 py-1 rounded"
                style={{ backgroundColor: '#dc2626' }}>
                <Text className="text-sm text-white">Delete</Text>
              </Pressable>
            </View>
          </View>

          <View className="mb-4">
            <Text
              style={{ color: colors.text }}
              className="mb-2 text-sm font-medium">
              Title
            </Text>
            {isEditing ? (
              <TextInput
                value={title}
                onChangeText={setTitle}
                className="p-3 w-full rounded-lg border"
                style={{
                  backgroundColor: colors.primary,
                  borderColor: colors.neutral,
                  color: colors.text,
                }}
              />
            ) : (
              <Text style={{ color: colors.text }}>{task.title}</Text>
            )}
          </View>

          <View className="mb-4">
            <Text
              style={{ color: colors.text }}
              className="mb-2 text-sm font-medium">
              Description
            </Text>
            {isEditing ? (
              <TextInput
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={3}
                className="p-3 w-full rounded-lg border"
                style={{
                  backgroundColor: colors.primary,
                  borderColor: colors.neutral,
                  color: colors.text,
                }}
              />
            ) : (
              <Text style={{ color: colors['text-faded'] }}>
                {task.description || 'No description'}
              </Text>
            )}
          </View>

          <View className="mb-4">
            <Text
              style={{ color: colors.text }}
              className="mb-2 text-sm font-medium">
              Status
            </Text>
            <View className="flex-row items-center">
              <Pressable
                onPress={() =>
                  onUpdate(task.id, { completed: !task.completed })
                }
                className="justify-center items-center mr-2 w-5 h-5 rounded border"
                style={{ borderColor: colors.neutral }}>
                {task.completed && (
                  <Text style={{ color: colors.text }}>✓</Text>
                )}
              </Pressable>
              <Text
                style={{ color: colors.text }}
                className={task.completed ? 'line-through' : ''}>
                {task.completed ? 'Completed' : 'In Progress'}
              </Text>
            </View>
          </View>

          {task.dueDate && (
            <View className="mb-4">
              <Text
                style={{ color: colors.text }}
                className="mb-2 text-sm font-medium">
                Due Date
              </Text>
              <Text style={{ color: colors.text }}>
                {formatDate(task.dueDate)}
              </Text>
            </View>
          )}

          {task.labels && task.labels.length > 0 && (
            <View className="mb-4">
              <Text
                style={{ color: colors.text }}
                className="mb-2 text-sm font-medium">
                Labels
              </Text>
              <View className="flex-row flex-wrap">
                {task.labels.map((label) => (
                  <View
                    key={label.id}
                    className="px-2 py-1 mr-2 mb-2 rounded"
                    style={{ backgroundColor: label.color }}>
                    <Text className="text-xs text-white">{label.name}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {task.members && task.members.length > 0 && (
            <View className="mb-6">
              <Text
                style={{ color: colors.text }}
                className="mb-2 text-sm font-medium">
                Members
              </Text>
              <View className="flex-row flex-wrap">
                {task.members.map((member) => (
                  <View
                    key={member.id}
                    className="flex-row items-center mr-3 mb-2">
                    <View
                      className="justify-center items-center mr-1 w-6 h-6 rounded-full"
                      style={{ backgroundColor: colors.accent }}>
                      <Text style={{ color: colors.text }} className="text-xs">
                        {member.username.charAt(0).toUpperCase()}
                      </Text>
                    </View>
                    <Text style={{ color: colors.text }} className="text-sm">
                      {member.username}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          <View className="flex-row justify-end space-x-3">
            {isEditing && (
              <>
                <Pressable
                  onPress={() => setIsEditing(false)}
                  className="px-4 py-2 rounded-lg"
                  style={{ backgroundColor: colors.neutral }}>
                  <Text style={{ color: colors.text }}>Cancel</Text>
                </Pressable>
                <Pressable
                  onPress={handleSave}
                  disabled={!title.trim()}
                  className="px-4 py-2 rounded-lg"
                  style={{
                    backgroundColor: title.trim()
                      ? colors.accent
                      : colors.neutral,
                  }}>
                  <Text style={{ color: colors.text }} className="font-medium">
                    Save
                  </Text>
                </Pressable>
              </>
            )}
            {!isEditing && (
              <Pressable
                onPress={handleClose}
                className="px-4 py-2 rounded-lg"
                style={{ backgroundColor: colors.neutral }}>
                <Text style={{ color: colors.text }}>Close</Text>
              </Pressable>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default TaskDetailModal;
