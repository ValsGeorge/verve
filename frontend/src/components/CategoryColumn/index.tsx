import React, { useState } from 'react';
import {
  View,
  Text,
  Pressable,
  ScrollView,
  Alert,
  TextInput,
} from 'react-native';
import { Category, Task } from '../../types/board';
import TaskCard from '../TaskCard';

interface CategoryColumnProps {
  category: Category;
  index: number;
  onAddTask: (category: Category) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (taskId: string) => void;
  onTaskDrop: (
    taskId: string,
    sourceCategoryId: string,
    targetCategoryId: string,
    newOrder: number
  ) => void;
  onCategoryDrop: (sourceIndex: number, targetIndex: number) => void;
  onDeleteCategory: (categoryId: string) => void;
}

const CategoryColumn: React.FC<CategoryColumnProps> = ({
  category,
  index,
  onAddTask,
  onEditTask,
  onDeleteTask,
  onTaskDrop,
  onCategoryDrop,
  onDeleteCategory,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [categoryName, setCategoryName] = useState(category.name);

  const handleEditCategory = async () => {
    if (!categoryName.trim() || categoryName === category.name) {
      setIsEditing(false);
      setCategoryName(category.name);
      return;
    }

    try {
      // TODO: Implement category update
      setIsEditing(false);
    } catch (error) {
      console.error('Error updating category:', error);
      setCategoryName(category.name);
    }
  };

  const handleDeleteCategory = () => {
    Alert.alert(
      'Delete Category',
      `Are you sure you want to delete "${category.name}"? All tasks in this category will also be deleted.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => onDeleteCategory(category.id),
        },
      ]
    );
  };

  return (
    <View className="w-72 bg-primary border-2 border-neutral rounded-lg p-4 flex-shrink-0">
      {/* Category Header */}
      <View className="flex-row items-center justify-between mb-4">
        {isEditing ? (
          <View className="flex-1 mr-2">
            <TextInput
              value={categoryName}
              onChangeText={setCategoryName}
              onBlur={handleEditCategory}
              onEndEditing={handleEditCategory}
              className="text-lg font-semibold text-text bg-secondary p-2 rounded"
              autoFocus
            />
          </View>
        ) : (
          <Pressable onPress={() => setIsEditing(true)} className="flex-1">
            <Text className="text-lg font-semibold text-text">
              {category.name}
            </Text>
          </Pressable>
        )}

        <View className="flex-row">
          <Pressable
            onPress={() => onAddTask(category)}
            className="p-2 rounded bg-accent hover:bg-hover mr-1">
            <Text className="text-text">+</Text>
          </Pressable>
          <Pressable
            onPress={handleDeleteCategory}
            className="p-2 rounded bg-red-600 hover:bg-red-700">
            <Text className="text-white">×</Text>
          </Pressable>
        </View>
      </View>

      {/* Tasks */}
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="space-y-2">
          {category.tasks?.map((task, taskIndex) => (
            <TaskCard
              key={task.id}
              task={task}
              onPress={() => onEditTask(task)}
              onDelete={() => onDeleteTask(task.id)}
              onDrop={(
                taskId: string,
                sourceCategoryId: string,
                targetCategoryId: string,
                newOrder: number
              ) =>
                onTaskDrop(taskId, sourceCategoryId, targetCategoryId, newOrder)
              }
            />
          ))}
        </View>
      </ScrollView>

      {/* Add Task Button */}
      <Pressable
        onPress={() => onAddTask(category)}
        className="mt-4 p-3 border-2 border-dashed border-neutral rounded-lg hover:bg-accent">
        <Text className="text-center text-text-faded">Add Task</Text>
      </Pressable>
    </View>
  );
};

export default CategoryColumn;
