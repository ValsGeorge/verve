import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  Pressable,
  TextInput,
  PanResponder,
  Animated,
  Dimensions,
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

  // Animation setup
  const screenWidth = Dimensions.get('window').width;
  const categorySpacing = 16; // Add 16px spacing between categories
  const categoryWidth = screenWidth - categorySpacing; // Account for spacing
  const slideAnimation = useRef(new Animated.Value(0)).current;
  const [isAnimating, setIsAnimating] = useState(false);

  // Update animation position when currentCategoryIndex changes
  useEffect(() => {
    const targetPosition = -currentCategoryIndex * screenWidth;
    Animated.timing(slideAnimation, {
      toValue: targetPosition,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [currentCategoryIndex, screenWidth]);

  // Pan responder for swipe gestures with smooth animation
  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => !isAnimating,
    onMoveShouldSetPanResponder: (evt, gestureState) => {
      // Much more aggressive gesture detection for immediate response
      return (
        !isAnimating && Math.abs(gestureState.dx) > 1 // Reduced to 1 for immediate response
      );
    },
    onPanResponderGrant: (evt, gestureState) => {
      setIsAnimating(true);
      // Stop any ongoing animation immediately
      slideAnimation.stopAnimation();

      // Set the animation to the current position to prevent jumps
      const currentPosition = -currentCategoryIndex * screenWidth;
      slideAnimation.setValue(currentPosition);
    },
    onPanResponderMove: (evt, gestureState) => {
      // Move the view with the gesture immediately
      const basePosition = -currentCategoryIndex * screenWidth;
      const newPosition = basePosition + gestureState.dx;

      // Limit the movement to prevent going beyond boundaries
      const maxLeft = -(categories.length - 1) * screenWidth;
      const maxRight = 0;

      const clampedPosition = Math.max(
        maxLeft,
        Math.min(maxRight, newPosition)
      );
      slideAnimation.setValue(clampedPosition);
    },
    onPanResponderRelease: (evt, gestureState) => {
      const { dx, vx } = gestureState;
      const minSwipeDistance = 30; // Reduced from 50 to 30
      const minSwipeVelocity = 0.3; // Reduced from 0.5 to 0.3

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
      const targetPosition = -newIndex * screenWidth;
      Animated.timing(slideAnimation, {
        toValue: targetPosition,
        duration: 300,
        useNativeDriver: true,
      }).start(() => {
        setIsAnimating(false);
        // Update the index after animation completes
        if (newIndex !== currentCategoryIndex) {
          onCategoryChange(newIndex);
        }
      });
    },
  });

  const handleCreateCategory = () => {
    if (newCategoryName.trim()) {
      onCreateCategory({ name: newCategoryName.trim() });
      setNewCategoryName('');
      setShowCategoryCreator(false);
    }
  };

  const goToPreviousCategory = () => {
    if (currentCategoryIndex > 0 && !isAnimating) {
      onCategoryChange(currentCategoryIndex - 1);
    }
  };

  const goToNextCategory = () => {
    if (currentCategoryIndex < categories.length - 1 && !isAnimating) {
      onCategoryChange(currentCategoryIndex + 1);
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

      {/* Sliding Categories Container */}
      <View className="flex-1 px-2" {...panResponder.panHandlers}>
        <Animated.View
          style={{
            flexDirection: 'row',
            width: screenWidth * categories.length,
            transform: [{ translateX: slideAnimation }],
          }}>
          {categories.map((category, index) => (
            <View
              key={category.id}
              style={{
                width: screenWidth,
                paddingHorizontal: categorySpacing / 2, // Add padding between categories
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
            onPress={() => !isAnimating && onCategoryChange(index)}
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
          className="flex justify-center items-center ml-4 w-8 h-8 bg-opacity-50 rounded-full bg-accent">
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
