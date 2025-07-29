import React, { useState } from 'react';
import {
  View,
  Text,
  Pressable,
  ScrollView,
  Alert,
  TextInput,
} from 'react-native';
import { Category } from '../../types/category';
import { Task } from '../../types/task';
import TaskCard from '../TaskCard/taskCard';
import DraggableTaskCard from '../DraggableTaskCard/draggableTaskCard';
import DropZone from '../DropZone';
import { useDragDropContext } from '../DragDropContext';
import InlineTaskCreator from '../InlineTaskCreator';
import CategoryMenuModal from '../CategoryMenuModal/categoryMenuModal';
import { useThemeColors } from '../../hooks/useThemeColors';

interface CategoryColumnProps {
  category: Category;
  displayTasks: Task[];
  index: number;
  onAddTask: (
    category: Category,
    taskData: { title: string; description?: string }
  ) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (taskId: string) => void;
  onUpdateTask: (taskId: string, updates: Partial<Task>) => void;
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
  boardId?: string;
  userId?: string;
  isMobile?: boolean;
}

const CategoryColumn: React.FC<CategoryColumnProps> = ({
  category,
  displayTasks,
  onAddTask,
  onEditTask,
  onDeleteTask,
  onUpdateTask,
  onTaskDrop,
  onDeleteCategory,
  showCompactView = false,
  taskPropertiesVisibility = {
    description: true,
    dueDate: true,
    labels: true,
    members: true,
  },
  boardId,
  userId,
  isMobile = false,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [categoryName, setCategoryName] = useState(category.name);
  const [insertionIndex, setInsertionIndex] = useState<number | null>(null);
  const { colors } = useThemeColors();
  const { activeId, activeTask, activeTaskHeight, dragOverState } =
    useDragDropContext();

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

  // Show placeholder based on dragOverState (handles both same-category and cross-category)
  const shouldShowDragPlaceholder = (index: number) => {
    const shouldShow =
      dragOverState &&
      dragOverState.targetCategoryId === category.id &&
      dragOverState.insertionIndex === index &&
      // Only show if there's an active task being dragged
      activeTask &&
      activeId;

    return shouldShow;
  };

  const shouldShowDropBorder = (taskIndex: number) => {
    return (
      dragOverState &&
      dragOverState.targetCategoryId === category.id &&
      dragOverState.insertionIndex === taskIndex &&
      activeTask &&
      activeId &&
      // Don't show border on the task being dragged itself
      activeId !== displayTasks[taskIndex]?.id
    );
  };

  // Check if we should show a line indicator between tasks
  const shouldShowLineIndicator = (taskIndex: number) => {
    return (
      dragOverState &&
      dragOverState.targetCategoryId === category.id &&
      dragOverState.insertionIndex === taskIndex &&
      activeTask &&
      activeId &&
      // Only show line for local drags (same category)
      dragOverState.sourceCategoryId === category.id
    );
  };

  return (
    <View
      className={`flex flex-col text-base bg-primary text-text ${
        isMobile
          ? 'w-full h-full rounded-lg border-2 shadow border-accent mx-2'
          : 'self-start p-2 m-1 w-72 rounded-lg border-2 shadow shrink-0 border-neutral'
      }`}>
      {/* Category Name */}
      <View className="p-3 border-b name-wrapper border-accent">
        {!isEditing ? (
          <View className="flex flex-row items-center justify-between w-full">
            <Pressable onPress={() => setIsEditing(true)} className="flex-1">
              <Text className="text-lg font-semibold text-text">
                {category.name}
              </Text>
            </Pressable>
            <CategoryMenuModal category={category} />
          </View>
        ) : (
          <View className="w-full">
            <TextInput
              value={categoryName}
              onChangeText={setCategoryName}
              onBlur={handleEditCategory}
              onEndEditing={handleEditCategory}
              className="w-full p-1 m-1 rounded-md bg-secondary text-text"
              autoFocus
            />
          </View>
        )}
      </View>

      {/* Tasks container */}
      <View className={`flex-1 rounded-lg ${isMobile ? 'pb-16' : ''}`}>
        <DropZone
          id={category.id}
          items={displayTasks?.map((task) => task.id) || []}
          className="flex-1 min-h-[60px] text-text py-1"
          onInsertionIndexChange={setInsertionIndex}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            style={{ flex: 1 }}
            contentContainerStyle={{
              padding: isMobile ? 8 : 8,
            }}
            nestedScrollEnabled={true}>
            <View className={`${isMobile ? 'space-y-2' : 'space-y-1'}`}>
              {/* Line indicator at the top for local drags */}
              {shouldShowLineIndicator(0) && (
                <View
                  style={{
                    height: 2,
                    backgroundColor: '#f6523b',
                    marginHorizontal: 8,
                    marginVertical: 4,
                    borderRadius: 1,
                    opacity: 0.8,
                  }}
                />
              )}

              {displayTasks?.map((task, taskIndex) => (
                <React.Fragment key={task.id}>
                  <View style={{ position: 'relative' }}>
                    <DraggableTaskCard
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
                      onEdit={() => onEditTask(task)}
                      onDuplicate={() => {
                        // You can implement duplicate logic here
                        console.log('Duplicate task:', task.id);
                      }}
                      onToggleComplete={() => {
                        onUpdateTask(task.id, { completed: !task.completed });
                      }}
                      onUpdateTask={onUpdateTask}
                      showCompactView={isMobile ? true : showCompactView}
                      taskPropertiesVisibility={taskPropertiesVisibility}
                      categoryId={category.id}
                      index={taskIndex}
                      boardId={boardId}
                      userId={userId}
                    />

                    {/* Overlay border for drop target */}
                    {shouldShowDropBorder(taskIndex) && (
                      <View
                        style={{
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          right: 0,
                          bottom: 0,
                          borderWidth: 2,
                          borderColor: '#f6523b',
                          borderStyle: 'dashed',
                          borderRadius: 8,
                          backgroundColor: 'rgba(246, 82, 59, 0.05)',
                          pointerEvents: 'none',
                        }}
                      />
                    )}
                  </View>

                  {/* Line indicator after each task for local drags */}
                  {shouldShowLineIndicator(taskIndex + 1) && (
                    <View
                      style={{
                        height: 2,
                        backgroundColor: '#f6523b',
                        marginHorizontal: 8,
                        marginVertical: 4,
                        borderRadius: 1,
                        opacity: 0.8,
                      }}
                    />
                  )}
                </React.Fragment>
              ))}
            </View>
          </ScrollView>
        </DropZone>
      </View>

      {/* Add Task Button */}
      <View className={`${isMobile ? 'p-3 border-t border-accent' : ''}`}>
        <InlineTaskCreator
          category={category}
          onCreate={(taskData) => onAddTask(category, taskData)}
        />
      </View>
    </View>
  );
};

export default CategoryColumn;
