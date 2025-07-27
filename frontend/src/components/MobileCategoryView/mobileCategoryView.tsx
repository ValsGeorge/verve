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
  const [isComponentReady, setIsComponentReady] = useState(false);
  const currentOffsetRef = useRef(0);
  const currentOffsetShared = useSharedValue(0);

  // Carousel setup
  const screenWidth = Dimensions.get('window').width;
  const itemWidth = screenWidth - 32; // 16px padding on each side
  const flatListRef = useRef<GHFlatList<any>>(null);
  // Use a dummy Pan gesture for simultaneousHandlers
  const flatListGestureRef = useRef(Gesture.Pan());

  // Edge detection constants
  const EDGE_THRESHOLD = 100; // pixels from edge to trigger auto-scroll
  const AUTO_SCROLL_SPEED = 5; // pixels per frame for smooth scrolling
  const SCROLL_STEP = Math.round((itemWidth + 16) * 0.7); // 70% of item width

  // Shared values for continuous scrolling
  const scrollOffset = useSharedValue(0);
  const isScrollingLeft = useSharedValue(false);
  const isScrollingRight = useSharedValue(false);

  // Animated styles for edge indicators
  const leftEdgeIndicatorStyle = useAnimatedStyle(() => ({
    opacity: isScrollingLeft.value ? 1 : 0.5,
  }));

  const rightEdgeIndicatorStyle = useAnimatedStyle(() => ({
    opacity: isScrollingRight.value ? 1 : 0.5,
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
    // Re-initialize the gesture ref when categories change
    if (categories.length > 0) {
      flatListGestureRef.current = Gesture.Pan();
      console.log('Gesture handler re-initialized');
    }
  }, [categories.length]);

  // Set component as ready when everything is initialized
  useEffect(() => {
    if (categories.length > 0) {
      // Add a small delay to ensure FlatList is fully rendered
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

  // Continuous scrolling function
  const performContinuousScroll = (direction: 'left' | 'right') => {
    'worklet';

    // Add more robust checks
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

      // Use runOnJS for the FlatList scroll operation
      runOnJS(() => {
        try {
          if (flatListRef.current) {
            flatListRef.current.scrollToOffset({
              offset: newOffset,
              animated: false, // Use false for immediate pixel-by-pixel scrolling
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

    // Start animation loop
    animateScroll();

    return () => {
      if (animationFrame) {
        cancelAnimationFrame(animationFrame);
      }
    };
  }, [isSnapMode, categories.length]); // Add dependencies to restart loop when these change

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
    const dragStartTime = useRef<number>(0);
    const initialScrollOffset = useSharedValue(0);
    const gestureTranslationX = useSharedValue(0);

    // Derived value that automatically compensates for scroll movement
    const compensatedTranslateX = useDerivedValue(() => {
      if (isDragging.value) {
        const scrollCompensation =
          currentOffsetShared.value - initialScrollOffset.value;
        return gestureTranslationX.value + scrollCompensation;
      }
      return gestureTranslationX.value;
    });

    const panGesture = Gesture.Pan()
      .enabled(isComponentReady)
      .simultaneousWithExternalGesture(flatListGestureRef.current)
      .onStart(() => {
        console.log('Pan gesture started');
        isDragging.value = true;
        dragStartTime.current = Date.now();
        // Store the initial scroll offset
        initialScrollOffset.value = currentOffsetShared.value;
        // Stop any ongoing scrolling when starting to drag
        isScrollingLeft.value = false;
        isScrollingRight.value = false;
      })
      .onUpdate((event) => {
        translateY.value = event.translationY;
        gestureTranslationX.value = event.translationX;

        // Auto-scroll logic for free mode
        if (!isSnapMode) {
          const absoluteX = event.absoluteX;
          console.log('Pan update:', {
            absoluteX,
            isSnapMode,
            currentCategoryIndex,
          });

          // Check if we're near the left edge
          if (absoluteX < EDGE_THRESHOLD && currentOffsetShared.value > 0) {
            console.log('Near left edge, starting left scroll');
            isScrollingLeft.value = true;
            isScrollingRight.value = false;
          }
          // Check if we're near the right edge
          else if (
            absoluteX > screenWidth - EDGE_THRESHOLD &&
            currentOffsetShared.value <
              (categories.length - 1) * (itemWidth + 16)
          ) {
            console.log('Near right edge, starting right scroll');
            isScrollingRight.value = true;
            isScrollingLeft.value = false;
          }
          // Stop scrolling if not near edges
          else {
            if (isScrollingLeft.value || isScrollingRight.value) {
              console.log('Not near edges, stopping scroll');
            }
            isScrollingLeft.value = false;
            isScrollingRight.value = false;
          }
        }
      })
      .onEnd((event) => {
        isDragging.value = false;

        // Stop scrolling when drag ends
        isScrollingLeft.value = false;
        isScrollingRight.value = false;

        const taskHeight = 80; // Approximate height of task item
        const fromIndex = index;
        const toIndex = Math.round(event.translationY / taskHeight) + index;

        if (fromIndex !== toIndex && toIndex >= 0) {
          runOnJS(onReorder)(fromIndex, toIndex);
        }

        translateY.value = withSpring(0);
        gestureTranslationX.value = withSpring(0);
      });

    const animatedStyle = useAnimatedStyle(() => ({
      transform: [
        { translateY: translateY.value },
        { translateX: compensatedTranslateX.value },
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
      {/* FlatList must use gesture handler version for simultaneousHandlers */}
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
