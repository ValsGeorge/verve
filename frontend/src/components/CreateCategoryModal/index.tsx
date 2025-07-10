import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, Modal } from 'react-native';
import { useThemeColors } from '../../hooks/useThemeColors';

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
  const { colors } = useThemeColors();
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
        <View
          className="p-6 w-96 rounded-lg border bg-secondary border-neutral"
          style={{
            backgroundColor: colors.secondary,
            borderColor: colors.neutral,
          }}>
          <Text
            className="mb-4 text-xl font-bold"
            style={{ color: colors.text }}>
            Create New Category
          </Text>

          <View className="mb-6">
            <Text
              className="mb-2 text-sm font-medium"
              style={{ color: colors.text }}>
              Category Name *
            </Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Enter category name"
              placeholderTextColor={colors['text-faded']}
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
              <Text className="text-text" style={{ color: colors.text }}>
                Cancel
              </Text>
            </Pressable>
            <Pressable
              onPress={handleCreate}
              disabled={!name.trim()}
              className={`px-4 py-2 rounded-lg ${
                name.trim() ? 'bg-accent hover:bg-hover' : 'bg-neutral'
              }`}
              style={{
                backgroundColor: colors.accent,
              }}>
              <Text
                className="font-medium text-text"
                style={{ color: colors.text }}>
                Create
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default CreateCategoryModal;
