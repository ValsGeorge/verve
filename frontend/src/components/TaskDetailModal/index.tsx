import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, Modal, Alert } from 'react-native';
import { Task } from '../../types/board';
import { formatDate } from '../../utils/dateUtils';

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
        <View className="w-96 p-6 rounded-lg bg-secondary border border-neutral">
          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-xl font-bold text-text">Task Details</Text>
            <View className="flex-row">
              {!isEditing && (
                <Pressable
                  onPress={() => setIsEditing(true)}
                  className="px-3 py-1 rounded bg-accent hover:bg-hover mr-2">
                  <Text className="text-text text-sm">Edit</Text>
                </Pressable>
              )}
              <Pressable
                onPress={handleDelete}
                className="px-3 py-1 rounded bg-red-600 hover:bg-red-700">
                <Text className="text-white text-sm">Delete</Text>
              </Pressable>
            </View>
          </View>

          <View className="mb-4">
            <Text className="text-sm font-medium text-text mb-2">Title</Text>
            {isEditing ? (
              <TextInput
                value={title}
                onChangeText={setTitle}
                className="w-full p-3 border border-neutral rounded-lg bg-primary text-text"
              />
            ) : (
              <Text className="text-text">{task.title}</Text>
            )}
          </View>

          <View className="mb-4">
            <Text className="text-sm font-medium text-text mb-2">
              Description
            </Text>
            {isEditing ? (
              <TextInput
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={3}
                className="w-full p-3 border border-neutral rounded-lg bg-primary text-text"
              />
            ) : (
              <Text className="text-text-faded">
                {task.description || 'No description'}
              </Text>
            )}
          </View>

          <View className="mb-4">
            <Text className="text-sm font-medium text-text mb-2">Status</Text>
            <View className="flex-row items-center">
              <Pressable
                onPress={() =>
                  onUpdate(task.id, { completed: !task.completed })
                }
                className="w-5 h-5 border border-neutral rounded justify-center items-center mr-2">
                {task.completed && <Text className="text-text">✓</Text>}
              </Pressable>
              <Text
                className={`text-text ${task.completed ? 'line-through' : ''}`}>
                {task.completed ? 'Completed' : 'In Progress'}
              </Text>
            </View>
          </View>

          {task.dueDate && (
            <View className="mb-4">
              <Text className="text-sm font-medium text-text mb-2">
                Due Date
              </Text>
              <Text className="text-text">{formatDate(task.dueDate)}</Text>
            </View>
          )}

          {task.labels && task.labels.length > 0 && (
            <View className="mb-4">
              <Text className="text-sm font-medium text-text mb-2">Labels</Text>
              <View className="flex-row flex-wrap">
                {task.labels.map((label) => (
                  <View
                    key={label.id}
                    className="px-2 py-1 rounded mr-2 mb-2"
                    style={{ backgroundColor: label.color }}>
                    <Text className="text-white text-xs">{label.name}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {task.members && task.members.length > 0 && (
            <View className="mb-6">
              <Text className="text-sm font-medium text-text mb-2">
                Members
              </Text>
              <View className="flex-row flex-wrap">
                {task.members.map((member) => (
                  <View
                    key={member.id}
                    className="flex-row items-center mr-3 mb-2">
                    <View className="w-6 h-6 rounded-full bg-accent justify-center items-center mr-1">
                      <Text className="text-text text-xs">
                        {member.username.charAt(0).toUpperCase()}
                      </Text>
                    </View>
                    <Text className="text-text text-sm">{member.username}</Text>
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
                  className="px-4 py-2 rounded-lg bg-neutral hover:bg-hover">
                  <Text className="text-text">Cancel</Text>
                </Pressable>
                <Pressable
                  onPress={handleSave}
                  disabled={!title.trim()}
                  className={`px-4 py-2 rounded-lg ${
                    title.trim() ? 'bg-accent hover:bg-hover' : 'bg-neutral'
                  }`}>
                  <Text className="text-text font-medium">Save</Text>
                </Pressable>
              </>
            )}
            {!isEditing && (
              <Pressable
                onPress={handleClose}
                className="px-4 py-2 rounded-lg bg-neutral hover:bg-hover">
                <Text className="text-text">Close</Text>
              </Pressable>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default TaskDetailModal;
