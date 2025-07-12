import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  Modal,
  Alert,
  Image,
} from 'react-native';
import { Task } from '../../types/task';
import { formatDate } from '../../utils/dateUtils';
import { useThemeColors } from '../../hooks/useThemeColors';
import SvgIcon from '../svg';
import LabelContextMenu from '../LabelContextMenu/labelContextMenu';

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
  const [isEditing, setIsEditing] = useState(false);
  const [labelMenuVisible, setLabelMenuVisible] = useState(false);
  const [labelMenuPosition, setLabelMenuPosition] = useState({ x: 0, y: 0 });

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

  if (!task) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}>
      <View className="flex-1 justify-center items-center p-4 bg-black bg-opacity-50">
        <View
          className="p-6 w-full max-w-lg rounded-xl border transition-all duration-200"
          style={{
            backgroundColor: colors.secondary,
            borderColor: colors.neutral,
            shadowColor: colors.primary,
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.15,
            shadowRadius: 12,
            elevation: 8,
          }}>
          {/* Header */}
          <View className="flex-row justify-between items-center mb-6">
            <Text style={{ color: colors.text }} className="text-xl font-bold">
              Task Details
            </Text>
            <View className="flex-row space-x-2">
              {!isEditing && (
                <Pressable
                  onPress={() => setIsEditing(true)}
                  className="px-3 py-1.5 rounded-lg transition-all duration-200"
                  style={{
                    backgroundColor: colors.accent,
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 1 },
                    shadowOpacity: 0.1,
                    shadowRadius: 2,
                    elevation: 2,
                  }}>
                  <View className="flex-row items-center">
                    <SvgIcon
                      iconName="pencil_edit_01"
                      size={14}
                      color={colors.text}
                    />
                    <Text
                      style={{ color: colors.text }}
                      className="ml-1 text-sm font-medium">
                      Edit
                    </Text>
                  </View>
                </Pressable>
              )}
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
            </View>
          </View>

          {/* Title Section */}
          <View className="mb-5">
            <Text
              style={{ color: colors.text }}
              className="mb-2 text-sm font-semibold">
              Title
            </Text>
            {isEditing ? (
              <TextInput
                value={title}
                onChangeText={setTitle}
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
            ) : (
              <Text
                style={{ color: colors.text }}
                className="text-base font-medium leading-snug">
                {task.title}
              </Text>
            )}
          </View>

          {/* Description Section */}
          <View className="mb-5">
            <Text
              style={{ color: colors.text }}
              className="mb-2 text-sm font-semibold">
              Description
            </Text>
            {isEditing ? (
              <TextInput
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={3}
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
            ) : (
              <Text
                style={{ color: colors['text-faded'] }}
                className="text-sm leading-relaxed">
                {task.description || 'No description'}
              </Text>
            )}
          </View>

          {/* Status Section */}
          <View className="mb-5">
            <Text
              style={{ color: colors.text }}
              className="mb-2 text-sm font-semibold">
              Status
            </Text>
            <Pressable
              onPress={() => onUpdate(task.id, { completed: !task.completed })}
              className="flex-row items-center p-2 rounded-lg transition-all duration-200"
              style={{
                backgroundColor: colors.primary,
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: 0.05,
                shadowRadius: 2,
                elevation: 1,
              }}>
              <View
                className="justify-center items-center mr-3 w-5 h-5 rounded border-2 transition-all duration-200"
                style={{
                  borderColor: task.completed ? '#10b981' : colors.neutral,
                  backgroundColor: task.completed ? '#10b981' : 'transparent',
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
                className={`text-sm font-medium ${task.completed ? 'line-through opacity-75' : ''}`}>
                {task.completed ? 'Completed' : 'In Progress'}
              </Text>
            </Pressable>
          </View>

          {/* Due Date Section */}
          {task.dueDate && (
            <View className="mb-5">
              <Text
                style={{ color: colors.text }}
                className="mb-2 text-sm font-semibold">
                Due Date
              </Text>
              <View
                className="inline-flex flex-row items-center self-start px-3 py-2 rounded-lg"
                style={{
                  backgroundColor: getTaskColor(task),
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: 1 },
                  shadowOpacity: 0.1,
                  shadowRadius: 2,
                  elevation: 1,
                }}>
                <SvgIcon iconName="clock" size={16} color="white" />
                <Text className="ml-2 text-sm font-medium text-white">
                  {formatDate(task.dueDate)}
                </Text>
              </View>
            </View>
          )}

          {/* Labels Section */}
          <View className="mb-5">
            <View className="flex-row justify-between items-center mb-2">
              <Text
                style={{ color: colors.text }}
                className="text-sm font-semibold">
                Labels
              </Text>
              <Pressable
                onPress={(event) => {
                  const { pageX, pageY } = event.nativeEvent;
                  setLabelMenuPosition({ x: pageX || 0, y: pageY || 0 });
                  setLabelMenuVisible(true);
                }}
                className="px-2 py-1 rounded-lg"
                style={{ backgroundColor: colors.accent }}>
                <Text
                  style={{ color: colors.text }}
                  className="text-xs font-medium">
                  Manage
                </Text>
              </Pressable>
            </View>
            {task.labels && task.labels.length > 0 ? (
              <View className="flex-row flex-wrap">
                {task.labels.map((label) => (
                  <View
                    key={label.id}
                    className="px-2 py-1 mr-2 mb-2 rounded-lg"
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
                  </View>
                ))}
              </View>
            ) : (
              <Text style={{ color: colors['text-faded'] }} className="text-sm">
                No labels assigned. Click "Manage" to add labels.
              </Text>
            )}
          </View>

          {/* Members Section */}
          {task.members && task.members.length > 0 && (
            <View className="mb-6">
              <Text
                style={{ color: colors.text }}
                className="mb-2 text-sm font-semibold">
                Members
              </Text>
              <View className="flex-row flex-wrap">
                {task.members.map((member) => (
                  <View
                    key={member.id}
                    className="flex-row items-center px-2 py-1 mr-3 mb-2 rounded-lg"
                    style={{
                      backgroundColor: colors.primary,
                      shadowColor: '#000',
                      shadowOffset: { width: 0, height: 1 },
                      shadowOpacity: 0.05,
                      shadowRadius: 2,
                      elevation: 1,
                    }}>
                    <View
                      className="overflow-hidden justify-center items-center mr-2 w-6 h-6 rounded-full"
                      style={{
                        backgroundColor: colors.accent,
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
                        <Text
                          style={{ color: colors.text }}
                          className="text-xs font-medium">
                          {member.username.charAt(0).toUpperCase()}
                        </Text>
                      )}
                    </View>
                    <Text
                      style={{ color: colors.text }}
                      className="text-sm font-medium">
                      {member.username}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Action Buttons */}
          <View className="flex-row justify-end space-x-3">
            {isEditing && (
              <>
                <Pressable
                  onPress={() => setIsEditing(false)}
                  className="px-4 py-2 rounded-lg transition-all duration-200"
                  style={{
                    backgroundColor: colors.neutral,
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 1 },
                    shadowOpacity: 0.05,
                    shadowRadius: 2,
                    elevation: 1,
                  }}>
                  <Text style={{ color: colors.text }} className="font-medium">
                    Cancel
                  </Text>
                </Pressable>
                <Pressable
                  onPress={handleSave}
                  disabled={!title.trim()}
                  className="px-4 py-2 rounded-lg transition-all duration-200"
                  style={{
                    backgroundColor: title.trim()
                      ? colors.accent
                      : colors.neutral,
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 1 },
                    shadowOpacity: 0.1,
                    shadowRadius: 2,
                    elevation: title.trim() ? 2 : 1,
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
                className="px-4 py-2 rounded-lg transition-all duration-200"
                style={{
                  backgroundColor: colors.neutral,
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: 1 },
                  shadowOpacity: 0.05,
                  shadowRadius: 2,
                  elevation: 1,
                }}>
                <Text style={{ color: colors.text }} className="font-medium">
                  Close
                </Text>
              </Pressable>
            )}
          </View>
        </View>
      </View>

      {/* Label Context Menu */}
      {task && (
        <LabelContextMenu
          visible={labelMenuVisible}
          onClose={() => setLabelMenuVisible(false)}
          task={task}
          onTaskUpdate={onUpdate}
          position={labelMenuPosition}
          boardId={boardId}
          userId={userId}
        />
      )}
    </Modal>
  );
};

export default TaskDetailModal;
