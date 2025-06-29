import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, Modal } from 'react-native';
import { Category } from '../../types/board';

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
        <View className="w-96 p-6 rounded-lg bg-secondary border border-neutral">
          <Text className="text-xl font-bold text-text mb-4">
            Create New Task
          </Text>

          {category && (
            <Text className="text-sm text-text-faded mb-4">
              Adding to: {category.name}
            </Text>
          )}

          <View className="mb-4">
            <Text className="text-sm font-medium text-text mb-2">
              Task Title *
            </Text>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="Enter task title"
              placeholderTextColor="#6B7280"
              className="w-full p-3 border border-neutral rounded-lg bg-primary text-text"
            />
          </View>

          <View className="mb-6">
            <Text className="text-sm font-medium text-text mb-2">
              Description
            </Text>
            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder="Enter task description (optional)"
              placeholderTextColor="#6B7280"
              multiline
              numberOfLines={3}
              className="w-full p-3 border border-neutral rounded-lg bg-primary text-text"
            />
          </View>

          <View className="flex-row justify-end space-x-3">
            <Pressable
              onPress={handleClose}
              className="px-4 py-2 rounded-lg bg-neutral hover:bg-hover">
              <Text className="text-text">Cancel</Text>
            </Pressable>
            <Pressable
              onPress={handleCreate}
              disabled={!title.trim()}
              className={`px-4 py-2 rounded-lg ${
                title.trim() ? 'bg-accent hover:bg-hover' : 'bg-neutral'
              }`}>
              <Text className="text-text font-medium">Create</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default CreateTaskModal;
