import React, { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { Task } from '../../../types/task';
import { useThemeColors } from '../../../hooks/useThemeColors';
import SvgIcon from '../../svg';
import { IconName } from '../../svg/types';

interface TaskActionsProps {
  task: Task;
  onEdit: () => void;
  onDelete: () => void;
  onDuplicate: () => void;
  onToggleComplete: () => void;
  onManageLabels: () => void;
  onClose: () => void;
}

const TaskActions: React.FC<TaskActionsProps> = ({
  task,
  onEdit,
  onDelete,
  onDuplicate,
  onToggleComplete,
  onManageLabels,
  onClose,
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

  const taskMenuItems: Array<{
    key: string;
    icon: IconName;
    label: string;
    action: () => void;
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
    {
      key: 'labels',
      icon: 'label',
      label: 'Manage Labels',
      action: onManageLabels,
    },
    {
      key: 'delete',
      icon: 'trash',
      label: 'Delete Task',
      action: () => handlePress('delete', onDelete),
      danger: true,
    },
  ];

  return (
    <View className="py-1">
      {taskMenuItems.map((item) => (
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
            color={item.danger ? colors.danger : colors.text}
          />
          <Text
            className="ml-3 text-sm"
            style={{ color: item.danger ? colors.danger : colors.text }}>
            {item.label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
};

export default TaskActions;
