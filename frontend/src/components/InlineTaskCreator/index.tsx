import React, { useState } from 'react';
import { View, Text, TextInput, Pressable } from 'react-native';
import { Category } from '../../types/category';
import { useThemeColors } from '../../hooks/useThemeColors';

interface InlineTaskCreatorProps {
  category: Category;
  onCreate: (taskData: { title: string; description?: string }) => void;
}

const InlineTaskCreator: React.FC<InlineTaskCreatorProps> = ({
  category,
  onCreate,
}) => {
  const { colors } = useThemeColors();
  const [isCreating, setIsCreating] = useState(false);
  const [title, setTitle] = useState('');

  const handleCreate = () => {
    if (!title.trim()) {
      return;
    }

    onCreate({
      title: title.trim(),
    });

    // Reset form
    setTitle('');
    setIsCreating(false);
  };

  const handleCancel = () => {
    setTitle('');
    setIsCreating(false);
  };

  if (!isCreating) {
    return (
      <Pressable
        onPress={() => setIsCreating(true)}
        className="flex flex-row justify-center add-btn hover:bg-hover"
        style={{
          backgroundColor: colors.primary,
        }}>
        <Text className="mr-1 text-text" style={{ color: colors.text }}>
          +
        </Text>
        <Text className="text-text" style={{ color: colors.text }}>
          Add Task
        </Text>
      </Pressable>
    );
  }

  return (
    <View
      className="p-2 rounded-lg bg-secondary"
      style={{ backgroundColor: colors.secondary }}>
      <View className="mb-2">
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="Task title"
          placeholderTextColor={colors['text-faded']}
          className="p-2 rounded-md border border-neutral bg-primary"
          style={{
            backgroundColor: colors.primary,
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
          disabled={!title.trim()}
          className={`px-3 py-1 rounded-md ${
            title.trim() ? 'bg-accent hover:bg-hover' : 'bg-neutral'
          }`}
          style={{
            backgroundColor: title.trim() ? colors.accent : colors.neutral,
          }}>
          <Text
            className="font-medium text-text"
            style={{ color: colors.text }}>
            Add
          </Text>
        </Pressable>
      </View>
    </View>
  );
};

export default InlineTaskCreator;
