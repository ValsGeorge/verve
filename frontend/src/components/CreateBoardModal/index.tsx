import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, Modal } from 'react-native';

interface CreateBoardModalProps {
  visible: boolean;
  onClose: () => void;
  onCreate: (boardData: { name: string; description?: string }) => void;
}

const CreateBoardModal: React.FC<CreateBoardModalProps> = ({
  visible,
  onClose,
  onCreate,
}) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const handleCreate = () => {
    if (!name.trim()) {
      return;
    }

    onCreate({
      name: name.trim(),
      description: description.trim() || undefined,
    });

    // Reset form
    setName('');
    setDescription('');
  };

  const handleClose = () => {
    setName('');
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
        <View className="p-6 w-96 rounded-lg border bg-secondary border-neutral">
          <Text className="mb-4 text-xl font-bold text-text">
            Create New Board
          </Text>

          <View className="mb-4">
            <Text className="mb-2 text-sm font-medium text-text">
              Board Name *
            </Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Enter board name"
              placeholderTextColor="#6B7280"
              className="p-3 w-full rounded-lg border border-neutral bg-primary text-text"
            />
          </View>

          <View className="mb-6">
            <Text className="mb-2 text-sm font-medium text-text">
              Description
            </Text>
            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder="Enter board description (optional)"
              placeholderTextColor="#6B7280"
              multiline
              numberOfLines={3}
              className="p-3 w-full rounded-lg border border-neutral bg-primary text-text"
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
              disabled={!name.trim()}
              className={`px-4 py-2 rounded-lg ${
                name.trim() ? 'bg-accent hover:bg-hover' : 'bg-neutral'
              }`}>
              <Text className="font-medium text-text">Create</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default CreateBoardModal;
