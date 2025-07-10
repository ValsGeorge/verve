import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, Modal } from 'react-native';
import { Category } from '../../types/board';
import { useThemeColors } from '../../hooks/useThemeColors';

interface CreateTaskModalProps {
  visible: boolean;
  onClose: () => void;
  onCreate: (taskData: { title: string; description?: string }) => void;
  category: Category | null;
}

const CreateTaskModal: React.FC<CreateTaskModalProps> = ({
  visible,
  onClose,
  onCreate,
  category,
}) => {
  const { colors } = useThemeColors();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const handleCreate = () => {
    if (!title.trim()) {
      return;
    }

    onCreate({
      title: title.trim(),
      description: description.trim() || undefined,
    });

    // Reset form
    setTitle('');
    setDescription('');
  };

  const handleClose = () => {
    setTitle('');
    setDescription('');
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}>
      <View className="flex-1 justify-center items-center bg-black bg-opacity-50">
        <View
          className="p-6 w-96 rounded-lg border bg-secondary border-neutral"
          style={{
            backgroundColor: colors.secondary,
            borderColor: colors.neutral,
          }}>
          <Text
            className="mb-4 text-xl font-bold"
            style={{
              color: colors.text,
            }}>
            Create New Task
          </Text>

          {category && (
            <Text
              className="mb-4 text-sm"
              style={{
                color: colors['text-faded'],
              }}>
              Adding to: {category.name}
            </Text>
          )}

          <View className="mb-4">
            <Text
              className="mb-2 text-sm font-medium"
              style={{
                color: colors.text,
              }}>
              Task Title *
            </Text>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="Enter task title"
              placeholderTextColor={colors['text-faded']}
              className="p-3 w-full rounded-lg border border-neutral bg-primary"
              style={{
                backgroundColor: colors.primary,
                color: colors.text,
              }}
            />
          </View>

          <View className="mb-6">
            <Text
              className="mb-2 text-sm font-medium"
              style={{
                color: colors.text,
              }}>
              Description
            </Text>
            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder="Enter task description (optional)"
              placeholderTextColor={colors['text-faded']}
              multiline
              numberOfLines={3}
              className="p-3 w-full rounded-lg border border-neutral bg-primary"
              style={{
                backgroundColor: colors.primary,
                color: colors.text,
              }}
            />
          </View>

          <View className="flex-row justify-end space-x-3">
            <Pressable
              onPress={handleClose}
              className="px-4 py-2 rounded-lg bg-neutral hover:bg-hover"
              style={{
                backgroundColor: colors.neutral,
              }}>
              <Text
                className="text-text"
                style={{
                  color: colors.text,
                }}>
                Cancel
              </Text>
            </Pressable>
            <Pressable
              onPress={handleCreate}
              disabled={!title.trim()}
              className={`px-4 py-2 rounded-lg ${
                title.trim() ? 'bg-accent hover:bg-hover' : 'bg-neutral'
              }`}
              style={{
                backgroundColor: colors.accent,
              }}>
              <Text
                className="font-medium text-text"
                style={{
                  color: colors.text,
                }}>
                Create
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default CreateTaskModal;
