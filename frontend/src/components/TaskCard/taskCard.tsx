import React from 'react';
import { View, Text, Pressable, Image } from 'react-native';
import { Task } from '../../types/task';
import { formatDate } from '../../utils/dateUtils';
import SvgIcon from '../svg';
import { useThemeColors } from '../../hooks/useThemeColors';

interface TaskCardProps {
  task: Task;
  onPress: () => void;
  onDelete: () => void;
  onDrop: (
    taskId: string,
    sourceCategoryId: string,
    targetCategoryId: string,
    newOrder: number
  ) => void;
  showCompactView?: boolean;
  taskPropertiesVisibility?: {
    description: boolean;
    dueDate: boolean;
    labels: boolean;
    members: boolean;
  };
}

const TaskCard: React.FC<TaskCardProps> = ({
  task,
  onPress,
  onDelete,
  onDrop,
  showCompactView = false,
  taskPropertiesVisibility = {
    description: true,
    dueDate: true,
    labels: true,
    members: true,
  },
}) => {
  const { colors } = useThemeColors();
  const getTaskColor = (task: Task): string => {
    if (task.completed) return 'green';
    if (!task.dueDate) return 'green';

    const dueDate = new Date(task.dueDate);
    const today = new Date();

    if (dueDate.toDateString() === today.toDateString()) {
      const dueTime =
        dueDate.getHours() * 3600 +
        dueDate.getMinutes() * 60 +
        dueDate.getSeconds();
      const currentTime =
        today.getHours() * 3600 + today.getMinutes() * 60 + today.getSeconds();
      return dueTime <= currentTime ? 'red' : 'orange';
    }
    return dueDate > today ? 'green' : 'red';
  };

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onDelete}
      className={`flex flex-row justify-between h-auto overflow-hidden text-base border rounded-lg cursor-move bg-secondary align-items-start text-text border-neutral hover:bg-hover ${
        showCompactView ? 'my-0.5' : 'my-1'
      }`}>
      {/* Label bars - show multiple */}
      {task.labels &&
        task.labels.length > 0 &&
        taskPropertiesVisibility.labels && (
          <View className="flex flex-row">
            {task.labels.map((label, index) => (
              <View
                key={label.id}
                className="w-1 min-h-full"
                style={{ backgroundColor: label.color }}
              />
            ))}
          </View>
        )}

      {/* Task content */}
      <View
        className={`flex-1 ${
          task.labels &&
          task.labels.length > 0 &&
          taskPropertiesVisibility.labels
            ? 'pl-4'
            : ''
        } ${showCompactView ? 'p-1' : 'p-2'}`}>
        <View className="flex flex-row justify-between items-center mr-1 text-text">
          <Text className="text-text">{task.title}</Text>
          {showCompactView &&
            ((task.description && taskPropertiesVisibility.description) ||
              (task.dueDate && taskPropertiesVisibility.dueDate) ||
              (task.members &&
                task.members.length > 0 &&
                taskPropertiesVisibility.members)) && (
              <View className="flex flex-row items-center">
                <View className="relative justify-center items-center mr-1 group">
                  <SvgIcon iconName="menu" size={16} color={colors.text} />
                </View>
              </View>
            )}
        </View>

        {!showCompactView && (
          <View className="flex flex-row justify-end">
            {/* Description icon */}
            {task.description && taskPropertiesVisibility.description && (
              <View className="flex flex-row justify-end mt-1 text-text">
                <View className="relative mr-1 group flex justify-center items-center">
                  <SvgIcon iconName="note_edit" size={16} color={colors.text} />
                </View>
              </View>
            )}

            {/* Due date */}
            {task.dueDate && taskPropertiesVisibility.dueDate && (
              <View className="flex flex-row justify-end mt-1 mr-1">
                <View
                  className="flex flex-row items-center px-2 py-1 rounded"
                  style={{ backgroundColor: getTaskColor(task) }}>
                  <View className="mr-1 flex justify-center items-center">
                    <SvgIcon iconName="clock" size={16} color={colors.text} />
                  </View>
                  <Text className="text-sm text-text">
                    {formatDate(task.dueDate)}
                  </Text>
                </View>
              </View>
            )}

            {/* Members */}
            {task.members &&
              task.members.length > 0 &&
              taskPropertiesVisibility.members && (
                <View className="flex flex-row items-center mt-1 mr-1">
                  {task.members.map((member, index) => (
                    <View
                      key={member.id}
                      className="h-[20px] w-[20px] overflow-hidden rounded-full ml-1">
                      {member.profilePicture ? (
                        <Image
                          source={{ uri: member.profilePicture }}
                          className="object-cover w-full h-full"
                        />
                      ) : (
                        <View className="justify-center items-center w-full h-full bg-accent">
                          <Text className="text-xs text-text">
                            {member.username.charAt(0).toUpperCase()}
                          </Text>
                        </View>
                      )}
                    </View>
                  ))}
                </View>
              )}
          </View>
        )}
      </View>
    </Pressable>
  );
};

export default TaskCard;
