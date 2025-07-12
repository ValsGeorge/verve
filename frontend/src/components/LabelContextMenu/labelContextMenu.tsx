import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  Modal,
  ScrollView,
  Alert,
  Platform,
} from 'react-native';
import { Task, Label } from '../../types/task';
import { useThemeColors } from '../../hooks/useThemeColors';
import { labelService } from '../../services/label.service';
import SvgIcon from '../svg';

interface LabelContextMenuProps {
  visible: boolean;
  onClose: () => void;
  task: Task;
  onTaskUpdate: (taskId: string, updates: Partial<Task>) => void;
  position: { x: number; y: number };
  boardId: string;
  userId: string;
}

// Default label colors
const DEFAULT_COLORS = [
  '#F2D600',
  '#61BD4F',
  '#FF9F1A',
  '#EB5A46',
  '#C377E0',
  '#0079BF',
  '#FF78F0',
  '#00C2E0',
  '#51E898',
  '#B39DDB',
  '#B0403F',
  '#FFFFFF',
];

const LabelContextMenu: React.FC<LabelContextMenuProps> = ({
  visible,
  onClose,
  task,
  onTaskUpdate,
  position,
  boardId,
  userId,
}) => {
  const { colors } = useThemeColors();
  const [labels, setLabels] = useState<Label[]>([]);
  const [selectedLabels, setSelectedLabels] = useState<Label[]>(
    task.labels || []
  );
  const [searchText, setSearchText] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingLabel, setEditingLabel] = useState<Label | null>(null);
  const [newLabel, setNewLabel] = useState({
    name: '',
    color: DEFAULT_COLORS[0],
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible && boardId) {
      loadLabels();
    }
  }, [visible, boardId]);

  useEffect(() => {
    setSelectedLabels(task.labels || []);
  }, [task.labels]);

  const loadLabels = async () => {
    try {
      setLoading(true);
      console.log('Loading labels for boardId:', boardId);

      const fetchedLabels = await labelService.getLabelsByBoardId(boardId);

      console.log('Fetched labels:', fetchedLabels);
      setLabels(fetchedLabels || []);
    } catch (error) {
      console.error('Error loading labels:', error);
      Alert.alert(
        'Error',
        `Failed to load labels: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
      setLabels([]);
    } finally {
      setLoading(false);
    }
  };

  const filteredLabels = labels.filter(
    (label) =>
      label.name?.toLowerCase().includes(searchText.toLowerCase()) || ''
  );

  const isLabelSelected = (label: Label): boolean => {
    return selectedLabels.some((l) => l.id === label.id);
  };

  const toggleLabel = async (label: Label) => {
    const index = selectedLabels.findIndex((l) => l.id === label.id);
    let newSelectedLabels: Label[];

    if (index === -1) {
      newSelectedLabels = [...selectedLabels, label];
    } else {
      newSelectedLabels = selectedLabels.filter((l) => l.id !== label.id);
    }

    setSelectedLabels(newSelectedLabels);

    // Send update immediately with only label IDs
    const labelIds = newSelectedLabels.map((l) => l.id);
    onTaskUpdate(task.id, { labels: labelIds as any });
  };

  const startCreatingLabel = () => {
    setIsCreating(true);
    setIsEditing(false);
    setNewLabel({ name: '', color: DEFAULT_COLORS[0] });
  };

  const startEditingLabel = (label: Label, event: any) => {
    event.stopPropagation();
    setIsEditing(true);
    setIsCreating(false);
    setEditingLabel({ ...label });
  };

  const saveLabel = async () => {
    try {
      setLoading(true);

      if (isEditing && editingLabel) {
        const updatedLabel = await labelService.updateLabel(editingLabel.id, {
          name: editingLabel.name,
          color: editingLabel.color,
        });
        setLabels((prev) =>
          prev.map((l) => (l.id === editingLabel.id ? updatedLabel : l))
        );
        setSelectedLabels((prev) =>
          prev.map((l) => (l.id === editingLabel.id ? updatedLabel : l))
        );
      } else if (isCreating && newLabel.name.trim()) {
        const createdLabel = await labelService.createLabel({
          name: newLabel.name.trim(),
          color: newLabel.color,
          board: boardId,
        });
        setLabels((prev) => [...prev, createdLabel]);

        // Automatically add the new label to the task
        const newSelectedLabels = [...selectedLabels, createdLabel];
        setSelectedLabels(newSelectedLabels);
        const labelIds = newSelectedLabels.map((l) => l.id);
        onTaskUpdate(task.id, { labels: labelIds as any });
      }

      cancelEdit();
    } catch (error) {
      console.error('Error saving label:', error);
      Alert.alert('Error', 'Failed to save label');
    } finally {
      setLoading(false);
    }
  };

  const deleteLabel = async () => {
    if (!editingLabel?.id) return;

    Alert.alert('Delete Label', 'Are you sure you want to delete this label?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            setLoading(true);
            await labelService.deleteLabel(editingLabel.id);
            setLabels((prev) => prev.filter((l) => l.id !== editingLabel.id));
            const newSelectedLabels = selectedLabels.filter(
              (l) => l.id !== editingLabel.id
            );
            setSelectedLabels(newSelectedLabels);

            // Update task if the deleted label was selected
            if (selectedLabels.some((l) => l.id === editingLabel.id)) {
              const labelIds = newSelectedLabels.map((l) => l.id);
              onTaskUpdate(task.id, { labels: labelIds as any });
            }
            cancelEdit();
          } catch (error) {
            console.error('Error deleting label:', error);
            Alert.alert('Error', 'Failed to delete label');
          } finally {
            setLoading(false);
          }
        },
      },
    ]);
  };

  const cancelEdit = () => {
    setIsEditing(false);
    setIsCreating(false);
    setEditingLabel(null);
    setNewLabel({ name: '', color: DEFAULT_COLORS[0] });
  };

  const handleClose = () => {
    cancelEdit();
    setSearchText('');
    onClose();
  };

  if (!visible) return null;

  // Calculate optimal positioning
  const getOptimalPosition = () => {
    const menuWidth = 320;
    const menuHeight = 450;
    const padding = 16;

    let left = position.x;
    let top = position.y;

    if (Platform.OS === 'web') {
      const screenWidth = window.innerWidth;
      const screenHeight = window.innerHeight;

      // Adjust horizontal position if menu would go off-screen
      if (left + menuWidth > screenWidth - padding) {
        left = screenWidth - menuWidth - padding;
      }
      if (left < padding) {
        left = padding;
      }

      // Adjust vertical position if menu would go off-screen
      if (top + menuHeight > screenHeight - padding) {
        top = screenHeight - menuHeight - padding;
      }
      if (top < padding) {
        top = padding;
      }
    } else {
      // Mobile positioning (simplified)
      if (left + menuWidth > 300) {
        left = 300 - menuWidth;
      }
      if (left < padding) {
        left = padding;
      }
      if (top < padding) {
        top = padding;
      }
    }

    return { left, top };
  };

  const optimalPosition = getOptimalPosition();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}>
      <Pressable
        className="flex-1 cursor-default"
        onPress={handleClose}
        {...(Platform.OS === 'web' && {
          onContextMenu: (e: any) => {
            e.preventDefault();
            handleClose();
          },
        })}
        style={{ backgroundColor: 'rgba(0, 0, 0, 0.1)' }}>
        <Pressable
          onPress={(e) => e.stopPropagation()}
          className="absolute rounded-xl shadow-lg border border-neutral min-w-[300px] max-w-[320px] z-50 cursor-default flex flex-col"
          style={{
            left: optimalPosition.left,
            top: optimalPosition.top,
            maxHeight:
              Platform.OS === 'web'
                ? Math.min(450, window.innerHeight - 32)
                : 400,
            backgroundColor: colors.secondary,
            borderColor: colors.neutral,
            shadowColor: colors.primary,
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.2,
            shadowRadius: 12,
            elevation: 8,
          }}>
          {/* Header */}
          <View
            className="flex-row justify-between items-center px-4 py-3 border-b"
            style={{ borderBottomColor: colors.neutral }}>
            <View>
              <Text
                style={{ color: colors.text }}
                className="text-lg font-bold">
                Labels
              </Text>
              <Text
                style={{ color: colors['text-faded'] }}
                className="text-xs mt-0.5">
                {task.title}
              </Text>
            </View>
            <Pressable
              onPress={handleClose}
              className="p-2 rounded-lg transition-all duration-200 hover:bg-accent"
              style={{
                backgroundColor: colors.primary,
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: 0.1,
                shadowRadius: 2,
                elevation: 1,
              }}>
              <SvgIcon iconName="close" size={16} color={colors.text} />
            </Pressable>
          </View>

          {/* Content */}
          <ScrollView
            className="flex-1"
            showsVerticalScrollIndicator={false}
            nestedScrollEnabled={true}>
            {/* Create Label Form */}
            {isCreating && (
              <View
                className="p-4 border-b"
                style={{ borderBottomColor: colors.neutral }}>
                <Text
                  style={{ color: colors.text }}
                  className="mb-3 text-sm font-semibold">
                  Create New Label
                </Text>
                <TextInput
                  value={newLabel.name}
                  onChangeText={(text) =>
                    setNewLabel((prev) => ({ ...prev, name: text }))
                  }
                  placeholder="Enter label name"
                  placeholderTextColor={colors['text-faded']}
                  className="p-3 mb-4 rounded-xl border transition-all duration-200"
                  style={{
                    borderColor: colors.neutral,
                    color: colors.text,
                    backgroundColor: colors.primary,
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 1 },
                    shadowOpacity: 0.05,
                    shadowRadius: 2,
                    elevation: 1,
                  }}
                />

                <Text
                  style={{ color: colors.text }}
                  className="mb-2 text-sm font-medium">
                  Choose Color
                </Text>
                <View className="flex-row flex-wrap mb-4">
                  {DEFAULT_COLORS.map((color) => (
                    <Pressable
                      key={color}
                      onPress={() =>
                        setNewLabel((prev) => ({ ...prev, color }))
                      }
                      className={`w-10 h-8 rounded-lg mr-2 mb-2 border-2 ${
                        newLabel.color === color
                          ? 'border-white'
                          : 'border-transparent'
                      }`}
                      style={{
                        backgroundColor: color,
                        shadowColor: '#000',
                        shadowOffset: { width: 0, height: 2 },
                        shadowOpacity: 0.1,
                        shadowRadius: 3,
                        elevation: 2,
                      }}>
                      {newLabel.color === color && (
                        <View className="flex-1 justify-center items-center">
                          <SvgIcon
                            iconName="check_box_marked"
                            size={14}
                            color="white"
                          />
                        </View>
                      )}
                    </Pressable>
                  ))}
                </View>

                <View className="flex-row space-x-2">
                  <Pressable
                    onPress={saveLabel}
                    disabled={!newLabel.name.trim() || loading}
                    className="flex-1 py-2.5 px-4 rounded-lg transition-all duration-200"
                    style={{
                      backgroundColor:
                        newLabel.name.trim() && !loading
                          ? colors.accent
                          : colors.neutral,
                      opacity: newLabel.name.trim() && !loading ? 1 : 0.6,
                      shadowColor: '#000',
                      shadowOffset: { width: 0, height: 1 },
                      shadowOpacity: 0.1,
                      shadowRadius: 2,
                      elevation: newLabel.name.trim() && !loading ? 2 : 1,
                    }}>
                    <Text
                      style={{ color: colors.text }}
                      className="font-semibold text-center">
                      {loading ? 'Creating...' : 'Create'}
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={cancelEdit}
                    className="flex-1 py-2.5 px-4 rounded-lg transition-all duration-200"
                    style={{
                      backgroundColor: colors.neutral,
                      shadowColor: '#000',
                      shadowOffset: { width: 0, height: 1 },
                      shadowOpacity: 0.05,
                      shadowRadius: 2,
                      elevation: 1,
                    }}>
                    <Text
                      style={{ color: colors.text }}
                      className="font-medium text-center">
                      Cancel
                    </Text>
                  </Pressable>
                </View>
              </View>
            )}

            {/* Edit Label Form */}
            {isEditing && editingLabel && (
              <View
                className="p-4 border-b"
                style={{ borderBottomColor: colors.neutral }}>
                <Text
                  style={{ color: colors.text }}
                  className="mb-3 text-sm font-semibold">
                  Edit Label
                </Text>
                <TextInput
                  value={editingLabel.name}
                  onChangeText={(text) =>
                    setEditingLabel((prev) =>
                      prev ? { ...prev, name: text } : null
                    )
                  }
                  placeholder="Enter label name"
                  placeholderTextColor={colors['text-faded']}
                  className="p-3 mb-4 rounded-xl border transition-all duration-200"
                  style={{
                    borderColor: colors.neutral,
                    color: colors.text,
                    backgroundColor: colors.primary,
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 1 },
                    shadowOpacity: 0.05,
                    shadowRadius: 2,
                    elevation: 1,
                  }}
                />

                <Text
                  style={{ color: colors.text }}
                  className="mb-2 text-sm font-medium">
                  Choose Color
                </Text>
                <View className="flex-row flex-wrap mb-4">
                  {DEFAULT_COLORS.map((color) => (
                    <Pressable
                      key={color}
                      onPress={() =>
                        setEditingLabel((prev) =>
                          prev ? { ...prev, color } : null
                        )
                      }
                      className={`w-10 h-8 rounded-lg mr-2 mb-2 border-2 ${
                        editingLabel.color === color
                          ? 'border-white'
                          : 'border-transparent'
                      }`}
                      style={{
                        backgroundColor: color,
                        shadowColor: '#000',
                        shadowOffset: { width: 0, height: 2 },
                        shadowOpacity: 0.1,
                        shadowRadius: 3,
                        elevation: 2,
                      }}>
                      {editingLabel.color === color && (
                        <View className="flex-1 justify-center items-center">
                          <SvgIcon
                            iconName="check_box_marked"
                            size={14}
                            color="white"
                          />
                        </View>
                      )}
                    </Pressable>
                  ))}
                </View>

                <View className="flex-row space-x-2">
                  <Pressable
                    onPress={saveLabel}
                    disabled={!editingLabel.name.trim() || loading}
                    className="flex-1 py-2.5 px-3 rounded-lg transition-all duration-200"
                    style={{
                      backgroundColor:
                        editingLabel.name.trim() && !loading
                          ? colors.accent
                          : colors.neutral,
                      opacity: editingLabel.name.trim() && !loading ? 1 : 0.6,
                      shadowColor: '#000',
                      shadowOffset: { width: 0, height: 1 },
                      shadowOpacity: 0.1,
                      shadowRadius: 2,
                      elevation: editingLabel.name.trim() && !loading ? 2 : 1,
                    }}>
                    <Text
                      style={{ color: colors.text }}
                      className="text-sm font-semibold text-center">
                      {loading ? 'Saving...' : 'Save'}
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={deleteLabel}
                    className="px-3 py-2.5 rounded-lg transition-all duration-200"
                    style={{
                      backgroundColor: '#dc2626',
                      shadowColor: '#000',
                      shadowOffset: { width: 0, height: 1 },
                      shadowOpacity: 0.1,
                      shadowRadius: 2,
                      elevation: 2,
                    }}>
                    <Text className="text-sm font-semibold text-center text-white">
                      Delete
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={cancelEdit}
                    className="flex-1 py-2.5 px-3 rounded-lg transition-all duration-200"
                    style={{
                      backgroundColor: colors.neutral,
                      shadowColor: '#000',
                      shadowOffset: { width: 0, height: 1 },
                      shadowOpacity: 0.05,
                      shadowRadius: 2,
                      elevation: 1,
                    }}>
                    <Text
                      style={{ color: colors.text }}
                      className="text-sm font-medium text-center">
                      Cancel
                    </Text>
                  </Pressable>
                </View>
              </View>
            )}

            {/* Search and Labels List */}
            {!isEditing && !isCreating && (
              <>
                {/* Search */}
                <View className="p-4 pb-2">
                  <TextInput
                    value={searchText}
                    onChangeText={setSearchText}
                    placeholder="Search labels..."
                    placeholderTextColor={colors['text-faded']}
                    className="p-3 rounded-xl border-none transition-all duration-200"
                    style={{
                      color: colors.text,
                      backgroundColor: colors.primary,
                      shadowColor: '#000',
                      shadowOffset: { width: 0, height: 1 },
                      shadowOpacity: 0.05,
                      shadowRadius: 2,
                      elevation: 1,
                    }}
                  />
                </View>

                {/* Labels List */}
                <View className="px-2 pb-2">
                  {loading ? (
                    <Text
                      style={{ color: colors['text-faded'] }}
                      className="py-8 text-sm text-center">
                      Loading labels...
                    </Text>
                  ) : filteredLabels.length === 0 ? (
                    <Text
                      style={{ color: colors['text-faded'] }}
                      className="py-8 text-sm text-center">
                      {searchText ? 'No labels found.' : 'No labels yet.'}
                    </Text>
                  ) : (
                    <View className="space-y-1">
                      {filteredLabels.map((label) => (
                        <Pressable
                          key={label.id}
                          onPress={() => toggleLabel(label)}
                          className="flex-row items-center p-3 rounded-lg transition-all duration-200 hover:bg-accent"
                          style={{
                            backgroundColor: isLabelSelected(label)
                              ? colors.hover
                              : colors.primary,
                            shadowColor: '#000',
                            shadowOffset: { width: 0, height: 1 },
                            shadowOpacity: 0.05,
                            shadowRadius: 2,
                            elevation: 1,
                          }}>
                          <View className="mr-3">
                            {isLabelSelected(label) ? (
                              <SvgIcon
                                iconName="check_box_marked"
                                size={18}
                                color={colors.accent}
                              />
                            ) : (
                              <SvgIcon
                                iconName="check_box_unmarked"
                                size={18}
                                color={colors.text}
                              />
                            )}
                          </View>
                          <View
                            className="mr-3 w-6 h-4 rounded-md"
                            style={{
                              backgroundColor: label.color,
                              shadowColor: '#000',
                              shadowOffset: { width: 0, height: 1 },
                              shadowOpacity: 0.2,
                              shadowRadius: 1,
                              elevation: 1,
                            }}
                          />
                          <Text
                            style={{ color: colors.text }}
                            className="flex-1 font-medium">
                            {label.name}
                          </Text>
                          <Pressable
                            onPress={(e) => startEditingLabel(label, e)}
                            className="p-2 rounded-lg transition-all duration-200 hover:bg-secondary">
                            <SvgIcon
                              iconName="pencil_edit_01"
                              size={14}
                              color={colors['text-faded']}
                            />
                          </Pressable>
                        </Pressable>
                      ))}
                    </View>
                  )}

                  {/* Create New Label Button */}
                  <View
                    className="pt-3 mt-2 border-t"
                    style={{ borderTopColor: colors.neutral }}>
                    <Pressable
                      onPress={startCreatingLabel}
                      className="flex-row justify-center items-center p-3 rounded-lg border-2 border-dashed transition-all duration-200 hover:bg-accent"
                      style={{ borderColor: colors.neutral }}>
                      <SvgIcon iconName="plus" size={16} color={colors.text} />
                      <Text
                        style={{ color: colors.text }}
                        className="ml-2 font-medium">
                        Create new label
                      </Text>
                    </Pressable>
                  </View>
                </View>
              </>
            )}
          </ScrollView>

          {/* Footer */}
          {!isCreating && !isEditing && (
            <View
              className="p-4 border-t"
              style={{ borderTopColor: colors.neutral }}>
              <View className="flex-row justify-between items-center">
                <Text
                  style={{ color: colors['text-faded'] }}
                  className="text-sm">
                  {selectedLabels.length} label
                  {selectedLabels.length !== 1 ? 's' : ''} selected
                </Text>
                <Text
                  style={{ color: colors['text-faded'] }}
                  className="text-xs">
                  {filteredLabels.length} available
                </Text>
              </View>
            </View>
          )}
        </Pressable>
      </Pressable>
    </Modal>
  );
};

export default LabelContextMenu;
