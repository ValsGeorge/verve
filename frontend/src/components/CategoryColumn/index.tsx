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
import DraggableTaskCard from '../DraggableTaskCard';
import DropZone from '../DropZone';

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
  showCompactView?: boolean;
  taskPropertiesVisibility?: {
    description: boolean;
    dueDate: boolean;
    labels: boolean;
    members: boolean;
  };
}

const CategoryColumn: React.FC<CategoryColumnProps> = ({
  category,
  onAddTask,
  onEditTask,
  onDeleteTask,
  onTaskDrop,
  onDeleteCategory,
  showCompactView = false,
  taskPropertiesVisibility = {
    description: true,
    dueDate: true,
    labels: true,
    members: true,
  },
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
    <View className="flex flex-col self-start p-2 m-1 w-72 text-base rounded-lg border-2 shadow shrink-0 bg-primary text-text border-neutral">
      {/* Display the category name */}
      <View className="name-wrapper">
        {!isEditing ? (
          <View className="flex flex-row justify-between items-center w-full">
            <Pressable onPress={() => setIsEditing(true)} className="flex-1">
              <Text className="text-lg font-semibold text-text">
                {category.name}
              </Text>
            </Pressable>
            <Pressable className="flex justify-center items-center p-1 m-1 rounded transition-transform transform bg-accent hover:bg-hover">
              <Text className="text-text">...</Text>
            </Pressable>
          </View>
        ) : (
          <View className="w-full">
            <TextInput
              value={categoryName}
              onChangeText={setCategoryName}
              onBlur={handleEditCategory}
              onEndEditing={handleEditCategory}
              className="p-1 m-1 w-full rounded-md bg-secondary text-text"
              autoFocus
            />
          </View>
        )}
      </View>

      {/* Tasks container */}
      <View className="flex-1 rounded-lg">
        <DropZone
          id={category.id}
          items={category.tasks?.map((task) => task.id) || []}
          className="min-h-[60px] text-text py-1">
          <ScrollView showsVerticalScrollIndicator={false}>
            <View className="space-y-1">
              {category.tasks?.map((task, taskIndex) => (
                <DraggableTaskCard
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
                    onTaskDrop(
                      taskId,
                      sourceCategoryId,
                      targetCategoryId,
                      newOrder
                    )
                  }
                  showCompactView={showCompactView}
                  taskPropertiesVisibility={taskPropertiesVisibility}
                  categoryId={category.id}
                  index={taskIndex}
                />
              ))}
            </View>
          </ScrollView>
        </DropZone>
        <Pressable
          onPress={() => onAddTask(category)}
          className="flex flex-row justify-center add-btn hover:bg-hover">
          <Text className="mr-1 text-text">+</Text>
          <Text className="text-text">Add Task</Text>
        </Pressable>
      </View>
    </View>
  );
};

export default CategoryColumn;
