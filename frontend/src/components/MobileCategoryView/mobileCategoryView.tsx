import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  Pressable,
  TextInput,
  Dimensions,
  FlatList,
  Modal,
} from 'react-native';

import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  runOnJS,
  withSpring,
} from 'react-native-reanimated';
import { Category } from '../../types/category';
import { Task } from '../../types/task';
import TaskCard from '../TaskCard/taskCard';
import InlineTaskCreator from '../InlineTaskCreator';

interface MobileCategoryViewProps {
  categories: Category[];
  currentCategoryIndex: number;
  onCategoryChange: (index: number) => void;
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
  onDeleteCategory: (categoryId: string) => void;
  onCreateCategory: (categoryData: { name: string }) => void;
  displayTasks: (category: Category) => Task[];
  boardId: string;
  userId?: string;
  boardName?: string;
  onToggleSidebar: () => void;
  onCloseBoard: () => void;
}

const MobileCategoryView: React.FC<MobileCategoryViewProps> = ({
  categories,
  currentCategoryIndex,
  onCategoryChange,
  onAddTask,
  onEditTask,
  onDeleteTask,
  onUpdateTask,
  onTaskDrop,

  onDeleteCategory,
  onCreateCategory,
  displayTasks,
  boardId,
  userId,
  boardName,
  onToggleSidebar,
  onCloseBoard,
}) => {
  const [showCategoryCreator, setShowCategoryCreator] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [localTasks, setLocalTasks] = useState<Record<string, Task[]>>({});
  const [isSnapMode, setIsSnapMode] = useState(true); // New state for scroll mode

  // Carousel setup
  const screenWidth = Dimensions.get('window').width;
  const itemWidth = screenWidth - 32; // 16px padding on each side
  const flatListRef = useRef<FlatList>(null);

  // Initialize and update local tasks state
  useEffect(() => {
    const tasksMap: Record<string, Task[]> = {};
    categories.forEach((category) => {
      const tasks = displayTasks(category);
      tasksMap[category.id] = tasks;
    });
    setLocalTasks(tasksMap);
  }, [categories, displayTasks]);

  // Scroll to current category when it changes (only in snap mode)
  useEffect(() => {
    if (flatListRef.current && categories.length > 0 && isSnapMode) {
      flatListRef.current.scrollToIndex({
        index: currentCategoryIndex,
        animated: true,
        viewPosition: 0.5,
      });
    }
  }, [currentCategoryIndex, categories.length, isSnapMode]);

  const handleCreateCategory = () => {
    if (newCategoryName.trim()) {
      onCreateCategory({ name: newCategoryName.trim() });
      setNewCategoryName('');
      setShowCategoryCreator(false);
    }
  };

  const handleManualReorder = (
    categoryId: string,
    fromIndex: number,
    toIndex: number
  ) => {
    const currentTasks = localTasks[categoryId] || [];
    if (
      fromIndex < 0 ||
      fromIndex >= currentTasks.length ||
      toIndex < 0 ||
      toIndex >= currentTasks.length
    ) {
      return;
    }

    const newTasks = [...currentTasks];
    const [movedTask] = newTasks.splice(fromIndex, 1);
    newTasks.splice(toIndex, 0, movedTask);

    // Update local state immediately
    setLocalTasks((prev) => ({
      ...prev,
      [categoryId]: newTasks,
    }));

    // Call the API
    onTaskDrop(movedTask.id, categoryId, categoryId, toIndex);
  };

  const DraggableTaskItem = ({
    task,
    index,
    onReorder,
    categoryIndex,
  }: {
    task: Task;
    index: number;
    onReorder: (fromIndex: number, toIndex: number) => void;
    categoryIndex: number;
  }) => {
    const translateY = useSharedValue(0);
    const translateX = useSharedValue(0);
    const isDragging = useSharedValue(false);

    const panGesture = Gesture.Pan()
      .onStart(() => {
        isDragging.value = true;
      })
      .onUpdate((event) => {
        translateY.value = event.translationY;
        translateX.value = event.translationX;
      })
      .onEnd((event) => {
        isDragging.value = false;

        const taskHeight = 80; // Approximate height of task item
        const fromIndex = index;
        const toIndex = Math.round(event.translationY / taskHeight) + index;

        if (fromIndex !== toIndex && toIndex >= 0) {
          runOnJS(onReorder)(fromIndex, toIndex);
        }

        translateY.value = withSpring(0);
        translateX.value = withSpring(0);
      });

    const animatedStyle = useAnimatedStyle(() => ({
      transform: [
        { translateY: translateY.value },
        { translateX: translateX.value },
      ],
      opacity: isDragging.value ? 0.8 : 1,
      zIndex: isDragging.value ? 1000 : 1,
    }));

    return (
      <Animated.View style={[{ marginVertical: 4 }, animatedStyle]}>
        <GestureDetector gesture={panGesture}>
          <Animated.View>
            <TaskCard
              task={task}
              onPress={() => onEditTask(task)}
              onDelete={() => onDeleteTask(task.id)}
              onDrop={() => {}} // Not used in mobile
              onEdit={() => onEditTask(task)}
              onDuplicate={() => {
                // TODO: Implement duplicate functionality
              }}
              onToggleComplete={() => {
                onUpdateTask(task.id, { completed: !task.completed });
              }}
              onUpdateTask={onUpdateTask}
              showCompactView={true}
              taskPropertiesVisibility={{
                description: true,
                dueDate: true,
                labels: true,
                members: true,
              }}
              boardId={boardId}
              userId={userId}
            />
          </Animated.View>
        </GestureDetector>
      </Animated.View>
    );
  };

  const renderCategoryItem = ({
    item,
    index,
  }: {
    item: Category;
    index: number;
  }) => {
    const tasks = localTasks[item.id] || [];

    return (
      <View
        style={{
          width: itemWidth,
          marginHorizontal: 8,
        }}>
        {/* Category Header */}
        <View className="flex flex-row justify-between items-center p-3 bg-opacity-20 rounded-t-lg border-b border-accent bg-secondary">
          <Text className="text-lg font-semibold text-text">{item.name}</Text>
          <Pressable
            onPress={() => onDeleteCategory(item.id)}
            className="p-2 rounded-lg hover:bg-hover">
            <Text className="text-text">✕</Text>
          </Pressable>
        </View>

        {/* Tasks Container */}
        <View className="flex-1 bg-opacity-20 rounded-b-lg bg-secondary">
          <View style={{ flex: 1 }}>
            <View style={{ flex: 1, padding: 8 }}>
              {tasks.map((task, taskIndex) => (
                <DraggableTaskItem
                  key={task.id}
                  task={task}
                  index={taskIndex}
                  onReorder={(fromIndex, toIndex) =>
                    handleManualReorder(item.id, fromIndex, toIndex)
                  }
                  categoryIndex={index}
                />
              ))}
              {tasks.length === 0 && (
                <Text
                  style={{
                    color: 'blue',
                    textAlign: 'center',
                    marginTop: 20,
                  }}>
                  No tasks in this category
                </Text>
              )}
            </View>
          </View>

          {/* Add Task Button - show for all categories */}
          <View className="p-3 border-t border-accent">
            <InlineTaskCreator
              category={item}
              onCreate={(taskData) => onAddTask(item, taskData)}
            />
          </View>
        </View>
      </View>
    );
  };

  const handleCategoryScroll = (event: any) => {
    const contentOffset = event.nativeEvent.contentOffset.x;
    const index = Math.round(contentOffset / (itemWidth + 16));
    if (
      index !== currentCategoryIndex &&
      index >= 0 &&
      index < categories.length
    ) {
      onCategoryChange(index);
    }
  };

  const toggleScrollMode = () => {
    setIsSnapMode(!isSnapMode);
  };

  if (categories.length === 0) {
    return (
      <View className="flex-1 justify-center items-center p-4">
        <Text className="mb-4 text-lg text-text">No categories yet</Text>
        <Pressable
          onPress={() => setShowCategoryCreator(true)}
          className="px-4 py-2 rounded-lg bg-accent">
          <Text className="text-text">Create Category</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View className="flex-1">
      {/* Main Header */}
      <View className="flex flex-row items-center px-4 pt-12 pb-4 bg-opacity-20 border-b border-accent bg-secondary">
        {/* Timer Button */}
        <Pressable
          onPress={onToggleSidebar}
          className="p-3 rounded-lg hover:bg-hover">
          <Text className="text-xl text-text">⏱</Text>
        </Pressable>

        {/* Board Name */}
        <Text className="flex-1 ml-3 text-xl font-semibold text-text">
          {boardName}
        </Text>

        {/* Scroll Mode Toggle */}
        <Pressable
          onPress={toggleScrollMode}
          className="p-3 rounded-lg hover:bg-hover">
          <Text className="text-lg text-text">{isSnapMode ? '🔒' : '🔓'}</Text>
        </Pressable>

        {/* Mode Indicator */}
        {!isSnapMode && (
          <Text className="ml-2 text-xs opacity-70 text-text">Free Mode</Text>
        )}

        {/* Close Button */}
        <Pressable
          onPress={onCloseBoard}
          className="p-3 rounded-lg hover:bg-hover">
          <Text className="text-xl text-text">✕</Text>
        </Pressable>
      </View>

      {/* Categories Carousel */}
      <View className="flex-1">
        <FlatList
          ref={flatListRef}
          data={categories}
          renderItem={renderCategoryItem}
          keyExtractor={(item) => item.id}
          horizontal
          pagingEnabled={isSnapMode}
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={isSnapMode ? handleCategoryScroll : undefined}
          onScrollEndDrag={isSnapMode ? handleCategoryScroll : undefined}
          getItemLayout={(data, index) => ({
            length: itemWidth + 16,
            offset: (itemWidth + 16) * index,
            index,
          })}
          contentContainerStyle={{ paddingHorizontal: 8 }}
          decelerationRate={isSnapMode ? 'fast' : 'normal'}
          snapToInterval={isSnapMode ? itemWidth + 16 : undefined}
          snapToAlignment={isSnapMode ? 'center' : undefined}
        />
      </View>

      {/* Category Dots Indicator */}
      <View className="flex flex-row justify-center items-center p-4 space-x-2 bg-opacity-20 border-t bg-secondary border-accent">
        {/* Current category indicator */}
        <Text className="mr-4 text-sm opacity-70 text-text">
          {currentCategoryIndex + 1} of {categories.length}
        </Text>

        {categories.map((_, index) => (
          <Pressable
            key={index}
            onPress={() => onCategoryChange(index)}
            className={`w-3 h-3 rounded-full ${
              index === currentCategoryIndex
                ? 'bg-accent'
                : 'bg-neutral opacity-50'
            }`}
          />
        ))}

        {/* Add Category Button */}
        <Pressable
          onPress={() => setShowCategoryCreator(true)}
          className="flex justify-center items-center mx-4 w-8 h-8 bg-opacity-50 rounded-full bg-accent">
          <Text className="text-lg text-text">+</Text>
        </Pressable>
      </View>

      {/* Create Category Modal */}
      {showCategoryCreator && (
        <Modal
          visible={showCategoryCreator}
          transparent
          animationType="fade"
          onRequestClose={() => setShowCategoryCreator(false)}>
          <View
            style={{
              flex: 1,
              backgroundColor: 'rgba(0, 0, 0, 0.5)',
              justifyContent: 'center',
              alignItems: 'center',
            }}>
            <View className="p-6 m-4 w-full max-w-sm rounded-lg bg-primary">
              <Text className="mb-4 text-lg text-text">
                Create New Category
              </Text>

              <TextInput
                value={newCategoryName}
                onChangeText={setNewCategoryName}
                placeholder="Category name"
                className="p-3 mb-4 rounded-lg bg-secondary text-text"
                autoFocus
              />

              <View className="flex flex-row justify-end space-x-2">
                <Pressable
                  onPress={() => {
                    setShowCategoryCreator(false);
                    setNewCategoryName('');
                  }}
                  className="px-4 py-2 bg-opacity-50 rounded-lg bg-neutral">
                  <Text className="text-text">Cancel</Text>
                </Pressable>

                <Pressable
                  onPress={handleCreateCategory}
                  className="px-4 py-2 rounded-lg bg-accent">
                  <Text className="text-text">Create</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
};

export default MobileCategoryView;
