import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  Pressable,
  TextInput,
  Dimensions,
  Modal,
} from 'react-native';

import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
  FlatList as GHFlatList,
} from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  runOnJS,
  withSpring,
  useDerivedValue,
} from 'react-native-reanimated';
import { Category } from '../../types/category';
import { Task } from '../../types/task';
import DraggableTaskCard from '../DraggableTaskCard/draggableTaskCard';
import InlineTaskCreator from '../InlineTaskCreator';

// Define the mobile scroll context interface
export interface MobileScrollContext {
  isSnapMode: boolean;
  screenWidth: number;
  itemWidth: number;
  EDGE_THRESHOLD: number;
  currentOffsetShared: Animated.SharedValue<number>;
  isScrollingLeft: Animated.SharedValue<boolean>;
  isScrollingRight: Animated.SharedValue<boolean>;
  categories: Category[];
  currentCategoryIndex: number;
  flatListRef: React.RefObject<GHFlatList<any> | null>;
}

// Define placeholder state interface
interface PlaceholderState {
  categoryId: string;
  insertionIndex: number;
  type: 'local' | 'cross-category';
  draggedTaskId: string;
  draggedTask?: Task;
}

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
  const [isSnapMode, setIsSnapMode] = useState(true);
  const [isComponentReady, setIsComponentReady] = useState(false);
  const [placeholderState, setPlaceholderState] =
    useState<PlaceholderState | null>(null);
  const currentOffsetRef = useRef(0);
  const currentOffsetShared = useSharedValue(0);

  // Carousel setup
  const screenWidth = Dimensions.get('window').width;
  const itemWidth = screenWidth - 32;
  const flatListRef = useRef<GHFlatList<any>>(null);
  const flatListGestureRef = useRef(Gesture.Pan());

  // Edge detection constants
  const EDGE_THRESHOLD = 100;
  const AUTO_SCROLL_SPEED = 5;
  const SCROLL_STEP = Math.round((itemWidth + 16) * 0.7);

  // Shared values for continuous scrolling
  const scrollOffset = useSharedValue(0);
  const isScrollingLeft = useSharedValue(false);
  const isScrollingRight = useSharedValue(false);

  // Create mobile scroll context to pass to DraggableTaskCard
  const mobileScrollContext: MobileScrollContext = {
    isSnapMode,
    screenWidth,
    itemWidth,
    EDGE_THRESHOLD,
    currentOffsetShared,
    isScrollingLeft,
    isScrollingRight,
    categories,
    currentCategoryIndex,
    flatListRef,
  };

  // Animated styles for edge indicators
  const leftEdgeIndicatorStyle = useAnimatedStyle(() => ({
    opacity: 0, // Keep it hidden, we can change this for debugging
  }));

  const rightEdgeIndicatorStyle = useAnimatedStyle(() => ({
    opacity: 0, // Keep it hidden, we can change this for debugging
  }));

  // Initialize and update local tasks state
  useEffect(() => {
    const tasksMap: Record<string, Task[]> = {};
    categories.forEach((category) => {
      const tasks = displayTasks(category);
      tasksMap[category.id] = tasks;
    });
    setLocalTasks(tasksMap);
  }, [categories, displayTasks]);

  // Debug effect to log component state
  useEffect(() => {
    console.log('MobileCategoryView state:', {
      categoriesLength: categories.length,
      currentCategoryIndex,
      isSnapMode,
      isComponentReady,
      hasFlatListRef: !!flatListRef.current,
      screenWidth,
      itemWidth,
    });
  }, [
    categories.length,
    currentCategoryIndex,
    isSnapMode,
    isComponentReady,
    screenWidth,
    itemWidth,
  ]);

  // Ensure gesture handler is properly initialized
  useEffect(() => {
    if (categories.length > 0) {
      flatListGestureRef.current = Gesture.Pan();
      console.log('Gesture handler re-initialized');
    }
  }, [categories.length]);

  // Set component as ready when everything is initialized
  useEffect(() => {
    if (categories.length > 0) {
      const timer = setTimeout(() => {
        if (flatListRef.current) {
          setIsComponentReady(true);
          console.log('Component is ready for gestures');
        }
      }, 100);

      return () => clearTimeout(timer);
    }
  }, [categories.length]);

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
    try {
      console.log('🔄 Handling manual reorder:', {
        categoryId,
        fromIndex,
        toIndex,
      });

      // Safety checks
      if (
        !categoryId ||
        typeof fromIndex !== 'number' ||
        typeof toIndex !== 'number'
      ) {
        console.warn('Invalid reorder parameters:', {
          categoryId,
          fromIndex,
          toIndex,
        });
        return;
      }

      const currentTasks = localTasks[categoryId] || [];

      if (
        fromIndex < 0 ||
        fromIndex >= currentTasks.length ||
        toIndex < 0 ||
        toIndex >= currentTasks.length ||
        fromIndex === toIndex
      ) {
        console.warn('Invalid reorder indices:', {
          fromIndex,
          toIndex,
          tasksLength: currentTasks.length,
        });
        return;
      }

      const newTasks = [...currentTasks];
      const [movedTask] = newTasks.splice(fromIndex, 1);

      if (!movedTask || !movedTask.id) {
        console.error('Invalid moved task:', movedTask);
        return;
      }

      newTasks.splice(toIndex, 0, movedTask);

      console.log('✅ Reorder successful:', {
        taskId: movedTask.id,
        taskTitle: movedTask.title,
        categoryId,
        fromIndex,
        toIndex,
      });

      // Update local state immediately
      setLocalTasks((prev) => ({
        ...prev,
        [categoryId]: newTasks,
      }));

      // Call the API
      if (onTaskDrop && typeof onTaskDrop === 'function') {
        onTaskDrop(movedTask.id, categoryId, categoryId, toIndex);
      } else {
        console.error('onTaskDrop is not a function:', onTaskDrop);
      }
    } catch (error) {
      console.error('Error in handleManualReorder:', error);
    }
  };

  // Function to determine which category a gesture position is over
  const getCategoryAtPosition = (
    absoluteX: number
  ): { category: Category; index: number } | null => {
    try {
      console.log('🎯 Getting category at position:', {
        absoluteX,
        currentOffset: currentOffsetShared.value,
      });

      // Safety checks
      if (!absoluteX || typeof absoluteX !== 'number' || !isFinite(absoluteX)) {
        console.warn('Invalid absoluteX:', absoluteX);
        return null;
      }

      if (!categories || categories.length === 0) {
        console.warn('No categories available');
        return null;
      }

      if (!itemWidth || itemWidth <= 0) {
        console.warn('Invalid itemWidth:', itemWidth);
        return null;
      }

      // Calculate which category index the x position corresponds to
      const offsetX = absoluteX + currentOffsetShared.value;
      const categoryIndex = Math.floor(offsetX / (itemWidth + 16));

      console.log('🧮 Category calculation:', {
        offsetX,
        itemWidth,
        categoryIndex,
        totalCategories: categories.length,
      });

      if (categoryIndex >= 0 && categoryIndex < categories.length) {
        const category = categories[categoryIndex];
        if (category && category.id) {
          return {
            category,
            index: categoryIndex,
          };
        } else {
          console.warn('Invalid category at index:', categoryIndex);
          return null;
        }
      }

      console.log('Category index out of bounds:', {
        categoryIndex,
        totalCategories: categories.length,
      });
      return null;
    } catch (error) {
      console.error('Error in getCategoryAtPosition:', error);
      return null;
    }
  };

  // Calculate insertion index within a category based on Y position
  const calculateInsertionIndex = (
    categoryId: string,
    absoluteY: number,
    categoryTopY: number
  ): number => {
    try {
      const tasks = localTasks[categoryId] || [];

      // Very conservative measurements + adjustment offset
      const mainHeaderHeight = 60; // Further reduced
      const categoryHeaderHeight = 40; // Further reduced
      const containerPadding = 8;
      const taskCardHeight = 60; // Further reduced
      const taskMarginVertical = 8;
      const totalTaskHeight = taskCardHeight + taskMarginVertical;
      const positionAdjustment = 20; // Add extra offset to push placeholder down

      // Calculate with adjustment
      const tasksAreaStartY =
        mainHeaderHeight +
        categoryHeaderHeight +
        containerPadding -
        positionAdjustment;
      const relativeY = absoluteY - tasksAreaStartY;

      console.log('📐 Ultra-conservative calculation:', {
        absoluteY,
        mainHeaderHeight,
        categoryHeaderHeight,
        containerPadding,
        positionAdjustment,
        tasksAreaStartY,
        relativeY,
        taskCardHeight,
        totalTaskHeight,
        tasksCount: tasks.length,
      });

      // Even more lenient threshold
      if (relativeY <= -20) {
        console.log('📍 Insert at beginning (way above)');
        return 0;
      }

      // Simplified calculation - just divide by task height
      const rawIndex = Math.floor(relativeY / totalTaskHeight);
      const insertionIndex = Math.max(0, Math.min(rawIndex, tasks.length));

      console.log('📍 Simplified insertion calculation:', {
        rawIndex,
        insertionIndex,
        totalTasks: tasks.length,
        relativeY,
        totalTaskHeight,
      });

      return insertionIndex;
    } catch (error) {
      console.error('Error calculating insertion index:', error);
      return 0;
    }
  };

  // Get category position information for more accurate calculations
  const getCategoryPosition = (categoryIndex: number) => {
    // For mobile, categories are in a horizontal carousel
    // Y position is consistent across all categories
    const mainHeaderHeight = 60; // Match the ultra-conservative calculation
    return mainHeaderHeight;
  };

  // Update placeholder state during drag
  const updatePlaceholderState = (
    draggedTask: Task,
    sourceCategoryId: string,
    absoluteX: number,
    absoluteY: number
  ) => {
    try {
      const targetCategoryInfo = getCategoryAtPosition(absoluteX);

      if (!targetCategoryInfo) {
        setPlaceholderState(null);
        return;
      }

      // Get more accurate category position
      const categoryTopY = getCategoryPosition(targetCategoryInfo.index);
      const insertionIndex = calculateInsertionIndex(
        targetCategoryInfo.category.id,
        absoluteY,
        categoryTopY
      );

      const isLocalDrag = targetCategoryInfo.category.id === sourceCategoryId;

      setPlaceholderState({
        categoryId: targetCategoryInfo.category.id,
        insertionIndex,
        type: isLocalDrag ? 'local' : 'cross-category',
        draggedTaskId: draggedTask.id,
        draggedTask: draggedTask,
      });

      console.log('📍 Placeholder updated:', {
        categoryId: targetCategoryInfo.category.id,
        categoryName: targetCategoryInfo.category.name,
        insertionIndex,
        type: isLocalDrag ? 'local' : 'cross-category',
        taskTitle: draggedTask.title,
        absoluteY,
        categoryTopY,
      });
    } catch (error) {
      console.error('Error updating placeholder state:', error);
    }
  };

  // Clear placeholder state
  const clearPlaceholderState = () => {
    setPlaceholderState(null);
  };

  // Handle cross-category drops
  const handleCrossCategoryDrop = (
    task: Task,
    sourceCategoryId: string,
    absoluteX: number,
    absoluteY: number
  ): boolean => {
    try {
      console.log('🎯 Handling cross-category drop:', {
        taskId: task?.id,
        taskTitle: task?.title,
        sourceCategoryId,
        absoluteX,
        absoluteY,
      });

      // Safety checks
      if (!task || !task.id || !sourceCategoryId) {
        console.warn('Invalid task or sourceCategoryId:', {
          task,
          sourceCategoryId,
        });
        return false;
      }

      const targetCategoryInfo = getCategoryAtPosition(absoluteX);

      if (!targetCategoryInfo) {
        console.log(
          'No target category found - treating as same category reorder'
        );
        return false;
      }

      if (targetCategoryInfo.category.id === sourceCategoryId) {
        console.log('Same category drop - treating as reorder');
        return false;
      }

      // Use placeholder state for insertion index if available
      let newOrder = 0;
      if (
        placeholderState &&
        placeholderState.categoryId === targetCategoryInfo.category.id
      ) {
        newOrder = placeholderState.insertionIndex;
      } else {
        // Fallback: calculate insertion index with improved positioning
        const categoryTopY = getCategoryPosition(targetCategoryInfo.index);
        newOrder = calculateInsertionIndex(
          targetCategoryInfo.category.id,
          absoluteY,
          categoryTopY
        );
      }

      console.log('✅ Cross-category drop confirmed:', {
        taskId: task.id,
        taskTitle: task.title,
        from: sourceCategoryId,
        to: targetCategoryInfo.category.id,
        targetCategoryName: targetCategoryInfo.category.name,
        newOrder,
      });

      // Call the cross-category drop handler
      if (onTaskDrop && typeof onTaskDrop === 'function') {
        onTaskDrop(
          task.id,
          sourceCategoryId,
          targetCategoryInfo.category.id,
          newOrder
        );
        return true;
      } else {
        console.error('onTaskDrop is not a function:', onTaskDrop);
        return false;
      }
    } catch (error) {
      console.error('Error in handleCrossCategoryDrop:', error);
      return false;
    }
  };

  // Continuous scrolling function
  const performContinuousScroll = (direction: 'left' | 'right') => {
    'worklet';

    if (!flatListRef.current || isSnapMode || categories.length === 0) {
      runOnJS(console.log)('Scroll blocked:', {
        hasRef: !!flatListRef.current,
        isSnapMode,
        categoriesLength: categories.length,
      });
      return;
    }

    const currentOffset = currentOffsetShared.value;
    let newOffset = currentOffset;

    if (direction === 'left') {
      newOffset = Math.max(0, currentOffset - AUTO_SCROLL_SPEED);
    } else {
      const maxOffset = (categories.length - 1) * (itemWidth + 16);
      newOffset = Math.min(maxOffset, currentOffset + AUTO_SCROLL_SPEED);
    }

    if (newOffset !== currentOffset) {
      runOnJS(console.log)(
        `Scrolling ${direction}: ${currentOffset} -> ${newOffset}`
      );

      runOnJS(() => {
        try {
          if (flatListRef.current) {
            flatListRef.current.scrollToOffset({
              offset: newOffset,
              animated: false,
            });
          }
        } catch (error) {
          console.error('Error during scroll:', error);
        }
      })();

      currentOffsetShared.value = newOffset;
      scrollOffset.value = newOffset;
    }
  };

  // Animation loop for continuous scrolling
  useEffect(() => {
    let animationFrame: number;

    const animateScroll = () => {
      if (isScrollingLeft.value) {
        performContinuousScroll('left');
      } else if (isScrollingRight.value) {
        performContinuousScroll('right');
      }
      animationFrame = requestAnimationFrame(animateScroll);
    };

    console.log('Starting animation loop');
    animateScroll();

    return () => {
      if (animationFrame) {
        cancelAnimationFrame(animationFrame);
      }
    };
  }, [isSnapMode, categories.length]);

  // Render placeholder component
  const renderPlaceholder = (categoryId: string, index: number) => {
    if (
      !placeholderState ||
      placeholderState.categoryId !== categoryId ||
      placeholderState.insertionIndex !== index
    ) {
      return null;
    }

    const draggedTask = placeholderState.draggedTask;
    if (!draggedTask) {
      return null;
    }

    // Match the exact TaskCard styling for mobile with showCompactView={true}
    return (
      <View
        style={{
          opacity: 0.4, // Lower opacity for placeholder effect
          marginVertical: 4,
          marginHorizontal: 8,
        }}>
        <View
          className="flex flex-row justify-between overflow-hidden rounded-xl border bg-secondary align-items-start text-text border-neutral mb-0.5 min-h-[32px]"
          style={{
            shadowColor: '#000000',
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.05,
            shadowRadius: 2,
            elevation: 1,
          }}>
          {/* Label bars - show multiple (same as TaskCard) */}
          {draggedTask.labels && draggedTask.labels.length > 0 && (
            <View className="flex flex-row">
              {draggedTask.labels.map((label, labelIndex) => (
                <View
                  key={label.id || labelIndex}
                  className="w-1.5 rounded-r-sm min-h-[32px]"
                  style={{ backgroundColor: label.color }}
                />
              ))}
            </View>
          )}

          {/* Task content (same structure as TaskCard) */}
          <View
            className={`flex-1 px-2 py-1 ${
              draggedTask.labels && draggedTask.labels.length > 0 ? 'pl-4' : ''
            }`}>
            <View className="flex flex-row items-center justify-between">
              <View className="flex-1 pr-1">
                <Text
                  className={`font-medium text-text text-sm leading-tight ${
                    draggedTask.completed ? 'line-through opacity-60' : ''
                  }`}
                  numberOfLines={1}>
                  {draggedTask.title}
                </Text>
              </View>

              {/* Right side controls (simplified for placeholder) */}
              <View className="flex flex-row items-center space-x-1">
                {/* Completion checkbox (same as TaskCard) */}
                <View className="p-0.5">
                  <View
                    className="items-center justify-center w-3 h-3 border-2 rounded"
                    style={{
                      borderColor: draggedTask.completed
                        ? '#10b981'
                        : '#6b7280',
                      backgroundColor: draggedTask.completed
                        ? '#10b981'
                        : 'transparent',
                    }}>
                    {draggedTask.completed && (
                      <View style={{ width: 8, height: 8 }}>
                        {/* Simple checkmark representation */}
                        <View
                          style={{
                            width: 8,
                            height: 8,
                            backgroundColor: 'white',
                            borderRadius: 1,
                          }}
                        />
                      </View>
                    )}
                  </View>
                </View>

                {/* Menu icon for compact view if has additional properties */}
                {(draggedTask.description ||
                  draggedTask.dueDate ||
                  (draggedTask.members && draggedTask.members.length > 0)) && (
                  <View className="relative items-center justify-center p-1 rounded bg-primary">
                    <View
                      style={{
                        width: 16,
                        height: 16,
                        backgroundColor: '#6b7280',
                        borderRadius: 2,
                      }}
                    />
                  </View>
                )}
              </View>
            </View>
          </View>
        </View>
      </View>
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
        <View className="flex flex-row items-center justify-between p-3 border-b rounded-t-lg bg-opacity-20 border-accent bg-secondary">
          <Text className="text-lg font-semibold text-text">{item.name}</Text>
          <Pressable
            onPress={() => onDeleteCategory(item.id)}
            className="p-2 rounded-lg hover:bg-hover">
            <Text className="text-text">✕</Text>
          </Pressable>
        </View>

        {/* Tasks Container */}
        <View className="flex-1 rounded-b-lg bg-opacity-20 bg-secondary">
          <View style={{ flex: 1 }}>
            <View style={{ flex: 1, padding: 8 }}>
              {/* Placeholder at the top */}
              {renderPlaceholder(item.id, 0)}

              {tasks.map((task, taskIndex) => (
                <React.Fragment key={task.id}>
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
                      console.log('Duplicate task:', task.id);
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
                    categoryId={item.id}
                    index={taskIndex}
                    boardId={boardId}
                    userId={userId}
                    // Mobile-specific props
                    onReorder={(fromIndex, toIndex) =>
                      handleManualReorder(item.id, fromIndex, toIndex)
                    }
                    categoryIndex={index}
                    // Pass mobile scroll context
                    mobileScrollContext={mobileScrollContext}
                    onCrossCategoryDrop={handleCrossCategoryDrop}
                    // Placeholder callbacks
                    onDragUpdate={updatePlaceholderState}
                    onDragEnd={clearPlaceholderState}
                  />

                  {/* Placeholder after each task */}
                  {renderPlaceholder(item.id, taskIndex + 1)}
                </React.Fragment>
              ))}

              {tasks.length === 0 && (
                <View>
                  {/* Placeholder in empty category */}
                  {renderPlaceholder(item.id, 0)}
                  <Text
                    style={{
                      color: 'blue',
                      textAlign: 'center',
                      marginTop: 20,
                    }}>
                    No tasks in this category
                  </Text>
                </View>
              )}
            </View>
          </View>

          {/* Add Task Button */}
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

  // Keep currentOffsetRef in sync with FlatList scroll
  const handleCategoryScroll = (event: any) => {
    const contentOffset = event.nativeEvent.contentOffset.x;
    currentOffsetRef.current = contentOffset;
    currentOffsetShared.value = contentOffset;
    scrollOffset.value = contentOffset;

    // Only update category index in snap mode or when scrolling ends
    if (isSnapMode || event.nativeEvent.velocity === 0) {
      const index = Math.round(contentOffset / (itemWidth + 16));
      if (
        index !== currentCategoryIndex &&
        index >= 0 &&
        index < categories.length
      ) {
        onCategoryChange(index);
      }
    }
  };

  const toggleScrollMode = () => {
    setIsSnapMode(!isSnapMode);
  };

  if (categories.length === 0) {
    return (
      <View className="items-center justify-center flex-1 p-4">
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
    <GestureHandlerRootView style={{ flex: 1 }}>
      {/* Main Header */}
      <View className="flex flex-row items-center px-4 pt-12 pb-4 border-b bg-opacity-20 border-accent bg-secondary">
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
          <View className="flex flex-row items-center ml-2">
            <Text className="text-xs opacity-70 text-text">Free Mode</Text>
          </View>
        )}

        {/* Close Button */}
        <Pressable
          onPress={onCloseBoard}
          className="p-3 rounded-lg hover:bg-hover">
          <Text className="text-xl text-text">✕</Text>
        </Pressable>
      </View>

      {/* Categories Carousel */}
      <View className="relative flex-1">
        {/* Edge detection indicators for free mode */}
        {!isSnapMode && (
          <>
            {/* Left edge indicator */}
            <Animated.View
              style={[
                {
                  position: 'absolute',
                  top: 0,
                  bottom: 0,
                  left: 0,
                  width: EDGE_THRESHOLD,
                  backgroundColor: 'rgba(59, 130, 246, 0.3)',
                  zIndex: 10,
                  pointerEvents: 'none',
                },
                leftEdgeIndicatorStyle,
              ]}
            />
            {/* Right edge indicator */}
            <Animated.View
              style={[
                {
                  position: 'absolute',
                  top: 0,
                  bottom: 0,
                  right: 0,
                  width: EDGE_THRESHOLD,
                  backgroundColor: 'rgba(59, 130, 246, 0.3)',
                  zIndex: 10,
                  pointerEvents: 'none',
                },
                rightEdgeIndicatorStyle,
              ]}
            />
          </>
        )}

        <GHFlatList
          ref={flatListRef}
          data={categories}
          renderItem={renderCategoryItem}
          keyExtractor={(item) => item.id}
          horizontal
          pagingEnabled={isSnapMode}
          showsHorizontalScrollIndicator={false}
          onScroll={handleCategoryScroll}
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
      <View className="flex flex-row items-center justify-center p-4 space-x-2 border-t bg-opacity-20 bg-secondary border-accent">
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
          className="flex items-center justify-center w-8 h-8 mx-4 bg-opacity-50 rounded-full bg-accent">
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
            <View className="w-full max-w-sm p-6 m-4 rounded-lg bg-primary">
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
    </GestureHandlerRootView>
  );
};

export default MobileCategoryView;
