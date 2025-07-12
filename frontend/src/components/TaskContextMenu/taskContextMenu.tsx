import React, { useState, useRef } from 'react';
import { View, Text, Modal, Pressable, Platform } from 'react-native';
import { Task } from '../../types/task';
import { useThemeColors } from '../../hooks/useThemeColors';
import SvgIcon from '../svg';
import { IconName } from '../svg/types';

interface TaskContextMenuProps {
  task: Task;
  visible: boolean;
  onClose: () => void;
  position: { x: number; y: number };
  onEdit: () => void;
  onDelete: () => void;
  onDuplicate: () => void;
  onToggleComplete: () => void;
  onMoveToCategory?: (categoryId: string) => void;
  onManageLabels?: (position: { x: number; y: number }) => void;
  boardId?: string;
  userId?: string;
}

const TaskContextMenu: React.FC<TaskContextMenuProps> = ({
  task,
  visible,
  onClose,
  position,
  onEdit,
  onDelete,
  onDuplicate,
  onToggleComplete,
  onMoveToCategory,
  onManageLabels,
}) => {
  const { colors } = useThemeColors();
  const [pressedStates, setPressedStates] = useState<{
    [key: string]: boolean;
  }>({});
  const [hoveredStates, setHoveredStates] = useState<{
    [key: string]: boolean;
  }>({});

  const handlePress = (action: string, callback: () => void) => {
    callback();
    onClose();
  };

  const handleManageLabelsPress = (event: any) => {
    if (onManageLabels) {
      const { pageX, pageY } = event.nativeEvent;
      onManageLabels({ x: pageX, y: pageY });
    }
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

  const menuItems: Array<{
    key: string;
    icon: IconName;
    label: string;
    action: (event?: any) => void;
    danger?: boolean;
  }> = [
    {
      key: 'edit',
      icon: 'pencil_edit_01',
      label: 'Edit Task',
      action: () => handlePress('edit', onEdit),
    },
    {
      key: 'toggle',
      icon: task.completed ? 'check_box_marked' : 'check_box_unmarked',
      label: task.completed ? 'Mark as Incomplete' : 'Mark as Complete',
      action: () => handlePress('toggle', onToggleComplete),
    },
    {
      key: 'duplicate',
      icon: 'plus',
      label: 'Duplicate Task',
      action: () => handlePress('duplicate', onDuplicate),
    },
    ...(onManageLabels
      ? [
          {
            key: 'labels',
            icon: 'label' as IconName,
            label: 'Manage Labels',
            action: handleManageLabelsPress,
          },
        ]
      : []),
    {
      key: 'delete',
      icon: 'trash',
      label: 'Delete Task',
      action: () => handlePress('delete', onDelete),
      danger: true,
    },
  ];

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}>
      <Pressable
        className="flex-1 cursor-default"
        onPress={onClose}
        {...(Platform.OS === 'web' && {
          onContextMenu: (e: any) => {
            e.preventDefault();
            onClose();
          },
        })}
        style={{ backgroundColor: 'rgba(0, 0, 0, 0.1)' }}>
        <View
          className="absolute rounded-lg shadow-lg border border-neutral min-w-[180px] max-w-[280px] z-50 cursor-default"
          style={{
            left: Math.max(
              10,
              Math.min(
                position.x,
                Platform.OS === 'web' ? window.innerWidth - 300 : 200
              )
            ),
            top: Math.max(10, position.y),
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
            {task.description && (
              <Text
                className="mt-1 text-xs opacity-75"
                style={{ color: colors.text }}
                numberOfLines={2}>
                {task.description}
              </Text>
            )}
          </View>

          {/* Menu items */}
          <View className="py-1">
            {menuItems.map((item, index) => (
              <Pressable
                key={item.key}
                className="flex flex-row items-center px-3 py-2 cursor-pointer"
                style={getButtonStyle(item.key)}
                onPress={item.action}
                onPressIn={() => setPressState(item.key, true)}
                onPressOut={() => setPressState(item.key, false)}
                onHoverIn={() => setHoverState(item.key, true)}
                onHoverOut={() => setHoverState(item.key, false)}>
                <SvgIcon
                  iconName={item.icon}
                  size={16}
                  color={item.danger ? '#ef4444' : colors.text}
                />
                <Text
                  className="ml-3 text-sm"
                  style={{ color: item.danger ? '#ef4444' : colors.text }}>
                  {item.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      </Pressable>
    </Modal>
  );
};

export default TaskContextMenu;
