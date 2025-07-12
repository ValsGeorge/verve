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
  const [isAddCategoryHovered, setIsAddCategoryHovered] = useState(false);
  const [isCancelHovered, setIsCancelHovered] = useState(false);
  const [isAddHovered, setIsAddHovered] = useState(false);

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
      <View
        className="inline-block p-2 m-1 w-72 rounded-lg border-2 shadow text-text"
        style={{
          backgroundColor: colors.primary,
          borderColor: colors.neutral,
        }}>
        <Pressable
          onPress={() => {
            setIsCreating(true);
            setIsAddCategoryHovered(false);
          }}
          onHoverIn={() => setIsAddCategoryHovered(true)}
          onHoverOut={() => setIsAddCategoryHovered(false)}
          className="flex flex-row justify-center w-72 shrink-0 add-btn"
          style={{
            backgroundColor: isAddCategoryHovered
              ? colors.hover
              : colors.primary,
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
            onPress={() => {
              handleCancel();
              setIsCancelHovered(false);
            }}
            onHoverIn={() => setIsCancelHovered(true)}
            onHoverOut={() => setIsCancelHovered(false)}
            className="px-3 py-1 rounded-md"
            style={{
              backgroundColor: isCancelHovered ? colors.hover : colors.neutral,
            }}>
            <Text className="text-text" style={{ color: colors.text }}>
              Cancel
            </Text>
          </Pressable>
          <Pressable
            onPress={() => {
              handleCreate();
              setIsAddHovered(false);
            }}
            disabled={!name.trim()}
            onHoverIn={() => setIsAddHovered(true)}
            onHoverOut={() => setIsAddHovered(false)}
            className="px-3 py-1 rounded-md"
            style={{
              backgroundColor: !name.trim()
                ? colors.neutral
                : isAddHovered
                  ? colors.accent
                  : colors.neutral,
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
