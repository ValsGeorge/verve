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
  const [pressedStates, setPressedStates] = useState<{
    [key: string]: boolean;
  }>({});
  const [hoveredStates, setHoveredStates] = useState<{
    [key: string]: boolean;
  }>({});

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

  const setPressState = (key: string, pressed: boolean) => {
    setPressedStates((prev) => ({ ...prev, [key]: pressed }));
  };

  const setHoverState = (key: string, hovered: boolean) => {
    setHoveredStates((prev) => ({ ...prev, [key]: hovered }));
  };

  const getButtonStyle = (key: string) => ({
    backgroundColor:
      pressedStates[key] || hoveredStates[key]
        ? colors.hover
        : colors.secondary,
  });

  if (!visible) return null;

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
        <View
          className="absolute rounded-lg shadow-lg border border-neutral z-50 cursor-default"
          style={{
            left: Math.max(
              10,
              Math.min(
                position.x,
                Platform.OS === 'web' ? window.innerWidth - 250 : 200
              )
            ),
            top: Math.max(
              10,
              Math.min(
                position.y,
                Platform.OS === 'web' ? window.innerHeight - 450 : position.y
              )
            ),
            width: 240,
            maxHeight: Platform.OS === 'web' ? window.innerHeight - 100 : 400,
            backgroundColor: colors.primary,
            borderColor: colors.neutral,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.25,
            shadowRadius: 3.84,
            elevation: 5,
          }}>
          {/* Task info header */}
          <View
            className="px-3 py-2 border-b"
            style={{ borderBottomColor: colors.neutral }}>
            <Text
              className="text-sm font-medium truncate"
              style={{ color: colors.text }}
              numberOfLines={1}>
              {task.title}
            </Text>
            <Text className="text-xs opacity-75" style={{ color: colors.text }}>
              Manage Labels
            </Text>
          </View>

          {/* Create Label Form */}
          {isCreating && (
            <View
              className="px-3 py-2 border-b"
              style={{ borderBottomColor: colors.neutral }}>
              <Text
                className="text-sm font-medium mb-2"
                style={{ color: colors.text }}>
                Create New Label
              </Text>
              <TextInput
                value={newLabel.name}
                onChangeText={(text) =>
                  setNewLabel((prev) => ({ ...prev, name: text }))
                }
                placeholder="Label name"
                placeholderTextColor={colors['text-faded']}
                className="p-2 mb-2 rounded text-sm"
                style={{
                  borderColor: colors.neutral,
                  color: colors.text,
                  backgroundColor: colors.secondary,
                  borderWidth: 1,
                }}
              />
              <View className="flex-row flex-wrap mb-2">
                {DEFAULT_COLORS.map((color) => (
                  <Pressable
                    key={color}
                    onPress={() => setNewLabel((prev) => ({ ...prev, color }))}
                    className={`w-4 h-4 rounded mr-1 mb-1 border ${
                      newLabel.color === color
                        ? 'border-gray-800'
                        : 'border-transparent'
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </View>
              <View className="flex-row space-x-1">
                <Pressable
                  onPress={saveLabel}
                  disabled={!newLabel.name.trim() || loading}
                  className="flex-1 py-1.5 px-2 rounded"
                  style={{
                    backgroundColor:
                      newLabel.name.trim() && !loading
                        ? colors.accent
                        : colors.neutral,
                    opacity: newLabel.name.trim() && !loading ? 1 : 0.6,
                  }}>
                  <Text
                    className="text-xs font-medium text-center"
                    style={{ color: colors.text }}>
                    {loading ? 'Creating...' : 'Create'}
                  </Text>
                </Pressable>
                <Pressable
                  onPress={cancelEdit}
                  className="flex-1 py-1.5 px-2 rounded"
                  style={{ backgroundColor: colors.neutral }}>
                  <Text
                    className="text-xs font-medium text-center"
                    style={{ color: colors.text }}>
                    Cancel
                  </Text>
                </Pressable>
              </View>
            </View>
          )}

          {/* Edit Label Form */}
          {isEditing && editingLabel && (
            <View
              className="px-3 py-2 border-b"
              style={{ borderBottomColor: colors.neutral }}>
              <Text
                className="text-sm font-medium mb-2"
                style={{ color: colors.text }}>
                Edit Label
              </Text>
              <TextInput
                value={editingLabel.name}
                onChangeText={(text) =>
                  setEditingLabel((prev) =>
                    prev ? { ...prev, name: text } : null
                  )
                }
                placeholder="Label name"
                placeholderTextColor={colors['text-faded']}
                className="p-2 mb-2 rounded text-sm"
                style={{
                  borderColor: colors.neutral,
                  color: colors.text,
                  backgroundColor: colors.secondary,
                  borderWidth: 1,
                }}
              />
              <View className="flex-row flex-wrap mb-2">
                {DEFAULT_COLORS.map((color) => (
                  <Pressable
                    key={color}
                    onPress={() =>
                      setEditingLabel((prev) =>
                        prev ? { ...prev, color } : null
                      )
                    }
                    className={`w-4 h-4 rounded mr-1 mb-1 border ${
                      editingLabel.color === color
                        ? 'border-gray-800'
                        : 'border-transparent'
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </View>
              <View className="flex-row space-x-1">
                <Pressable
                  onPress={saveLabel}
                  disabled={!editingLabel.name.trim() || loading}
                  className="flex-1 py-1.5 px-2 rounded"
                  style={{
                    backgroundColor:
                      editingLabel.name.trim() && !loading
                        ? colors.accent
                        : colors.neutral,
                    opacity: editingLabel.name.trim() && !loading ? 1 : 0.6,
                  }}>
                  <Text
                    className="text-xs font-medium text-center"
                    style={{ color: colors.text }}>
                    {loading ? 'Saving...' : 'Save'}
                  </Text>
                </Pressable>
                <Pressable
                  onPress={deleteLabel}
                  className="py-1.5 px-2 rounded"
                  style={{ backgroundColor: '#ef4444' }}>
                  <Text className="text-xs font-medium text-center text-white">
                    Delete
                  </Text>
                </Pressable>
                <Pressable
                  onPress={cancelEdit}
                  className="flex-1 py-1.5 px-2 rounded"
                  style={{ backgroundColor: colors.neutral }}>
                  <Text
                    className="text-xs font-medium text-center"
                    style={{ color: colors.text }}>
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
              {labels.length > 0 && (
                <View
                  className="px-3 py-2 border-b"
                  style={{ borderBottomColor: colors.neutral }}>
                  <TextInput
                    value={searchText}
                    onChangeText={setSearchText}
                    placeholder="Search labels..."
                    placeholderTextColor={colors['text-faded']}
                    className="p-2 rounded text-sm"
                    style={{
                      borderColor: colors.neutral,
                      color: colors.text,
                      backgroundColor: colors.secondary,
                      borderWidth: 1,
                    }}
                  />
                </View>
              )}

              {/* Menu items */}
              <View className="py-1">
                {loading ? (
                  <View className="px-3 py-4">
                    <Text
                      className="text-sm text-center"
                      style={{ color: colors['text-faded'] }}>
                      Loading labels...
                    </Text>
                  </View>
                ) : (
                  <>
                    {/* Labels */}
                    <ScrollView
                      className="max-h-48"
                      showsVerticalScrollIndicator={false}
                      nestedScrollEnabled={true}>
                      {filteredLabels.map((label) => (
                        <Pressable
                          key={label.id}
                          className="flex flex-row items-center px-3 py-2 cursor-pointer"
                          style={getButtonStyle(label.id)}
                          onPress={() => toggleLabel(label)}
                          onPressIn={() => setPressState(label.id, true)}
                          onPressOut={() => setPressState(label.id, false)}
                          onHoverIn={() => setHoverState(label.id, true)}
                          onHoverOut={() => setHoverState(label.id, false)}>
                          <SvgIcon
                            iconName={
                              isLabelSelected(label)
                                ? 'check_box_marked'
                                : 'check_box_unmarked'
                            }
                            size={16}
                            color={
                              isLabelSelected(label)
                                ? colors.accent
                                : colors.text
                            }
                          />
                          <View
                            className="ml-3 mr-2 w-3 h-3 rounded"
                            style={{ backgroundColor: label.color }}
                          />
                          <Text
                            className="flex-1 text-sm truncate"
                            style={{ color: colors.text }}
                            numberOfLines={1}>
                            {label.name}
                          </Text>
                          <Pressable
                            onPress={(e) => startEditingLabel(label, e)}
                            className="p-1 rounded"
                            style={{ backgroundColor: 'transparent' }}>
                            <SvgIcon
                              iconName="pencil_edit_01"
                              size={12}
                              color={colors['text-faded']}
                            />
                          </Pressable>
                        </Pressable>
                      ))}
                    </ScrollView>

                    {/* Create new label */}
                    <Pressable
                      className="flex flex-row items-center px-3 py-2 cursor-pointer"
                      style={getButtonStyle('create')}
                      onPress={startCreatingLabel}
                      onPressIn={() => setPressState('create', true)}
                      onPressOut={() => setPressState('create', false)}
                      onHoverIn={() => setHoverState('create', true)}
                      onHoverOut={() => setHoverState('create', false)}>
                      <SvgIcon iconName="plus" size={16} color={colors.text} />
                      <Text
                        className="ml-3 text-sm"
                        style={{ color: colors.text }}>
                        Create new label
                      </Text>
                    </Pressable>

                    {/* Show count */}
                    {filteredLabels.length > 0 && (
                      <View
                        className="px-3 py-2 border-t"
                        style={{ borderTopColor: colors.neutral }}>
                        <Text
                          className="text-xs text-center"
                          style={{ color: colors['text-faded'] }}>
                          {selectedLabels.length} selected •{' '}
                          {filteredLabels.length} available
                        </Text>
                      </View>
                    )}
                  </>
                )}
              </View>
            </>
          )}
        </View>
      </Pressable>
    </Modal>
  );
};

export default LabelContextMenu;
