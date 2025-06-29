import React from 'react';
import { View, Text, Pressable, Image } from 'react-native';
import { Task } from '../../types/board';
import { formatDate } from '../../utils/dateUtils';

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
}

const TaskCard: React.FC<TaskCardProps> = ({
  task,
  onPress,
  onDelete,
  onDrop,
}) => {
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
      className="p-3 bg-accent border border-neutral rounded-lg hover:bg-hover">
      <View className="flex-row items-start justify-between">
        <View className="flex-1">
          {/* Labels */}
          {task.labels && task.labels.length > 0 && (
            <View className="flex-row mb-2">
              {task.labels.map((label, index) => (
                <View
                  key={label.id}
                  className="w-1 h-full mr-1"
                  style={{ backgroundColor: label.color }}
                />
              ))}
            </View>
          )}

          {/* Task Content */}
          <View
            className={`${task.labels && task.labels.length > 0 ? 'pl-4' : ''}`}>
            <Text
              className={`text-text font-medium ${task.completed ? 'line-through' : ''}`}
              numberOfLines={2}>
              {task.title}
            </Text>

            {task.description && (
              <Text className="text-sm text-text-faded mt-1" numberOfLines={2}>
                {task.description}
              </Text>
            )}

            {/* Task Meta */}
            <View className="flex-row items-center justify-between mt-2">
              {/* Due Date */}
              {task.dueDate && (
                <View
                  className="flex-row items-center px-2 py-1 rounded"
                  style={{ backgroundColor: getTaskColor(task) }}>
                  <Text className="text-xs text-white">
                    {formatDate(task.dueDate)}
                  </Text>
                </View>
              )}

              {/* Members */}
              {task.members && task.members.length > 0 && (
                <View className="flex-row">
                  {task.members.slice(0, 3).map((member, index) => (
                    <View
                      key={member.id}
                      className="w-5 h-5 rounded-full border border-accent overflow-hidden">
                      {member.profilePicture ? (
                        <Image
                          source={{ uri: member.profilePicture }}
                          className="w-full h-full"
                        />
                      ) : (
                        <View className="w-full h-full bg-accent justify-center items-center">
                          <Text className="text-xs text-text">
                            {member.username.charAt(0).toUpperCase()}
                          </Text>
                        </View>
                      )}
                    </View>
                  ))}
                  {task.members.length > 3 && (
                    <View className="w-5 h-5 rounded-full bg-accent justify-center items-center">
                      <Text className="text-xs text-text">
                        +{task.members.length - 3}
                      </Text>
                    </View>
                  )}
                </View>
              )}
            </View>
          </View>
        </View>

        {/* Completion Status */}
        <Pressable
          onPress={() => {
            // TODO: Implement task completion toggle
            console.log('Toggle completion for task:', task.id);
          }}
          className="ml-2 p-1">
          <View className="w-5 h-5 border border-neutral rounded justify-center items-center">
            {task.completed && <Text className="text-text">✓</Text>}
          </View>
        </Pressable>
      </View>
    </Pressable>
  );
};

export default TaskCard;
