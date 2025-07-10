import React, { useState } from 'react';
import { View, Text, TextInput, Pressable } from 'react-native';
import { useThemeColors } from '../../hooks/useThemeColors';

interface InlineCategoryCreatorProps {
  onCreate: (categoryData: { name: string }) => void;
}

const InlineCategoryCreator: React.FC<InlineCategoryCreatorProps> = ({
  onCreate,
}) => {
  const { colors } = useThemeColors();
  const [isCreating, setIsCreating] = useState(false);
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
    setIsCreating(false);
  };

  const handleCancel = () => {
    setName('');
    setIsCreating(false);
  };

  if (!isCreating) {
    return (
      <View className="inline-block p-2 m-1 w-72 h-full rounded-lg border-2 shadow bg-primary text-text border-accent">
        <Pressable
          onPress={() => setIsCreating(true)}
          className="flex flex-row justify-center w-72 shrink-0 add-btn hover:bg-hover"
          style={{
            backgroundColor: colors.primary,
          }}>
          <Text className="mr-1 text-text" style={{ color: colors.text }}>
            +
          </Text>
          <Text className="text-text" style={{ color: colors.text }}>
            Add Category
          </Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View className="inline-block p-2 m-1 w-72 rounded-lg border-2 shadow bg-primary text-text border-accent">
      <View className="p-2">
        <Text
          className="mb-2 text-sm font-medium text-text"
          style={{ color: colors.text }}>
          Category Name
        </Text>

        <View className="mb-3">
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Enter category name"
            placeholderTextColor={colors['text-faded']}
            className="p-2 rounded-md border border-neutral bg-secondary"
            style={{
              backgroundColor: colors.secondary,
              color: colors.text,
              borderColor: colors.neutral,
            }}
            autoFocus
          />
        </View>

        <View className="flex-row justify-end space-x-2">
          <Pressable
            onPress={handleCancel}
            className="px-3 py-1 rounded-md bg-neutral hover:bg-hover"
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
            className={`px-3 py-1 rounded-md ${
              name.trim() ? 'bg-accent hover:bg-hover' : 'bg-neutral'
            }`}
            style={{
              backgroundColor: name.trim() ? colors.accent : colors.neutral,
            }}>
            <Text
              className="font-medium text-text"
              style={{ color: colors.text }}>
              Add
            </Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
};

export default InlineCategoryCreator;
