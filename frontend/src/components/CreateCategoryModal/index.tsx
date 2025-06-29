import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, Modal } from 'react-native';

interface CreateCategoryModalProps {
  visible: boolean;
  onClose: () => void;
  onCreate: (categoryData: { name: string }) => void;
}

const CreateCategoryModal: React.FC<CreateCategoryModalProps> = ({
  visible,
  onClose,
  onCreate,
}) => {
  const [name, setName] = useState('');

  const handleCreate = () => {
    if (!name.trim()) {
      return;
    }

    onCreate({
      name: name.trim(),
    });

    // Reset form
    setName('');
  };

  const handleClose = () => {
    setName('');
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
            Create New Category
          </Text>

          <View className="mb-6">
            <Text className="text-sm font-medium text-text mb-2">
              Category Name *
            </Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Enter category name"
              placeholderTextColor="#6B7280"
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
              disabled={!name.trim()}
              className={`px-4 py-2 rounded-lg ${
                name.trim() ? 'bg-accent hover:bg-hover' : 'bg-neutral'
              }`}>
              <Text className="text-text font-medium">Create</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default CreateCategoryModal;
