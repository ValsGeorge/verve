import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  Pressable,
  TextInput,
  Dimensions,
  PanResponder,
  Animated,
} from 'react-native';
import { Category } from '../../types/category';
import { Task } from '../../types/task';
import CategoryColumn from '../CategoryColumn/categoryColumn';
import { useThemeColors } from '../../hooks/useThemeColors';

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
  onCategoryDrop: (sourceIndex: number, targetIndex: number) => void;
  onDeleteCategory: (categoryId: string) => void;
  onCreateCategory: (categoryData: { name: string }) => void;
  displayTasks: (category: Category) => Task[];
  boardId: string;
  userId?: string;
  // New props for header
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
  onCategoryDrop,
  onDeleteCategory,
  onCreateCategory,
  displayTasks,
  boardId,
  userId,
  boardName,
  onToggleSidebar,
  onCloseBoard,
}) => {
  const { colors } = useThemeColors();
  const [showCategoryCreator, setShowCategoryCreator] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');

  // Carousel setup
  const screenWidth = Dimensions.get('window').width;
  const itemWidth = screenWidth - 32; // 16px padding on each side
  const scrollX = useRef(new Animated.Value(0)).current;
  const [isAnimating, setIsAnimating] = useState(false);

  // Helper function to calculate exact scroll position for a category index
  const getCategoryPosition = (index: number) => {
    return index * (itemWidth + 16); // Each category takes itemWidth + 16px margin
  };

  // Update scroll position when currentCategoryIndex changes externally
  useEffect(() => {
    if (categories.length > 0 && !isAnimating) {
      const targetPosition = getCategoryPosition(currentCategoryIndex);
      Animated.timing(scrollX, {
        toValue: targetPosition,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [
    currentCategoryIndex,
    categories.length,
    itemWidth,
    scrollX,
    isAnimating,
  ]);

  const handleCreateCategory = () => {
    if (newCategoryName.trim()) {
      onCreateCategory({ name: newCategoryName.trim() });
      setNewCategoryName('');
      setShowCategoryCreator(false);
    }
  };

  // Pan responder for carousel gestures
  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => !isAnimating,
    onMoveShouldSetPanResponder: (evt, gestureState) => {
      // Only respond to horizontal gestures for category navigation
      const isHorizontalGesture =
        Math.abs(gestureState.dx) > Math.abs(gestureState.dy);
      const isSignificantMove = Math.abs(gestureState.dx) > 10;
      return isHorizontalGesture && isSignificantMove;
    },
    onPanResponderGrant: () => {
      setIsAnimating(true);
      scrollX.stopAnimation();
    },
    onPanResponderMove: (evt, gestureState) => {
      const currentPosition = getCategoryPosition(currentCategoryIndex);
      const newPosition = currentPosition - gestureState.dx;

      // Limit the movement to prevent going beyond boundaries
      const maxLeft = getCategoryPosition(categories.length - 1);
      const maxRight = 0; // Minimum position
      const clampedPosition = Math.max(
        maxRight,
        Math.min(maxLeft, newPosition)
      );

      scrollX.setValue(clampedPosition);
    },
    onPanResponderRelease: (evt, gestureState) => {
      const { dx, vx } = gestureState;
      const minSwipeDistance = 50;
      const minSwipeVelocity = 0.5;

      let newIndex = currentCategoryIndex;

      // Determine direction based on distance and velocity
      if (Math.abs(dx) > minSwipeDistance || Math.abs(vx) > minSwipeVelocity) {
        if (dx > 0 || vx > 0) {
          // Swipe right - go to previous category
          newIndex = Math.max(0, currentCategoryIndex - 1);
        } else {
          // Swipe left - go to next category
          newIndex = Math.min(categories.length - 1, currentCategoryIndex + 1);
        }
      }

      // Animate to the target position
      const targetPosition = getCategoryPosition(newIndex);
      Animated.timing(scrollX, {
        toValue: targetPosition,
        duration: 300,
        useNativeDriver: true,
      }).start(() => {
        setIsAnimating(false);
        if (newIndex !== currentCategoryIndex) {
          onCategoryChange(newIndex);
        }
      });
    },
  });

  const goToCategory = (index: number) => {
    if (index >= 0 && index < categories.length && !isAnimating) {
      setIsAnimating(true);
      const targetPosition = getCategoryPosition(index);
      Animated.timing(scrollX, {
        toValue: targetPosition,
        duration: 300,
        useNativeDriver: true,
      }).start(() => {
        setIsAnimating(false);
        onCategoryChange(index);
      });
    }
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
        {/* Time Button */}
        <Pressable
          onPress={onToggleSidebar}
          className="p-3 rounded-lg hover:bg-hover">
          <Text className="text-xl text-text">⏱</Text>
        </Pressable>

        {/* Board Name */}
        <Text className="flex-1 ml-3 text-xl font-semibold text-text">
          {boardName}
        </Text>

        {/* Close Button */}
        <Pressable
          onPress={onCloseBoard}
          className="p-3 rounded-lg hover:bg-hover">
          <Text className="text-xl text-text">✕</Text>
        </Pressable>
      </View>

      {/* Carousel Container */}
      <View className="flex-1 pr-4 pl-2" {...panResponder.panHandlers}>
        <Animated.View
          style={{
            flexDirection: 'row',
            width: itemWidth * categories.length + (categories.length - 1) * 16, // Account for margins between categories
            transform: [{ translateX: Animated.multiply(scrollX, -1) }],
          }}>
          {categories.map((category, index) => (
            <View
              key={category.id}
              style={{
                width: itemWidth,
                marginRight: index < categories.length - 1 ? 16 : 0, // Add 16px margin between categories, except for the last one
              }}>
              <CategoryColumn
                category={category}
                displayTasks={displayTasks(category)}
                index={index}
                onAddTask={onAddTask}
                onEditTask={onEditTask}
                onDeleteTask={onDeleteTask}
                onUpdateTask={onUpdateTask}
                onTaskDrop={onTaskDrop}
                onCategoryDrop={onCategoryDrop}
                onDeleteCategory={onDeleteCategory}
                boardId={boardId}
                userId={userId}
                isMobile={true}
                showCompactView={true}
              />
            </View>
          ))}
        </Animated.View>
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
            onPress={() => goToCategory(index)}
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
        <View
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 1000,
          }}>
          <View className="p-6 m-4 w-full max-w-sm rounded-lg bg-primary">
            <Text className="mb-4 text-lg text-text">Create New Category</Text>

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
      )}
    </View>
  );
};

export default MobileCategoryView;
