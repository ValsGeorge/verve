import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  Pressable,
  Alert,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { boardService } from '../../services/board.service';
import { categoryService } from '../../services/category.service';
import { taskService } from '../../services/task.service';
import { Board } from '../../types/board';
import { Category } from '../../types/category';
import { Task } from '../../types/task';
import Navbar from '../navbar';
import CategoryColumn from '../../components/CategoryColumn/categoryColumn';
import InlineCategoryCreator from '../../components/InlineCategoryCreator';
import TaskDetailModal from '../../components/TaskDetailModal/taskDetailModal';
import Timer from '../../components/Timer';
import SidebarTimer from '../../components/SidebarTimer/sidebarTimer';
import MobileCategoryView from '../../components/MobileCategoryView/mobileCategoryView';
import { DragDropProvider } from '../../components/DragDropContext';
import { DragEndEvent, DragOverEvent, DragStartEvent } from '@dnd-kit/core';
import { arrayMove } from '../../components/DragDropContext';

const MOBILE_WIDTH = 768;

const BoardDetail = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { width } = useWindowDimensions();
  const { isAuthenticated, user } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();
  const isWebMobile = Platform.OS === 'web' && width < MOBILE_WIDTH;
  const isMobile = Platform.OS !== 'web' || isWebMobile;

  const [board, setBoard] = useState<Board | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showTaskDetailModal, setShowTaskDetailModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  // Mobile-specific states
  const [sidebarVisible, setSidebarVisible] = useState(false);
  const [currentCategoryIndex, setCurrentCategoryIndex] = useState(0);

  // Function to get display tasks for a category
  const getDisplayTasks = useCallback((category: Category): Task[] => {
    return category.tasks || [];
  }, []);

  const fetchBoardData = useCallback(async () => {
    try {
      setLoading(true);
      const [boardData, categoriesData, tasksData] = await Promise.all([
        boardService.getBoardById(id),
        categoryService.getCategories(id),
        taskService.getTasks(id),
      ]);

      setBoard(boardData);
      setCategories(categoriesData.sort((a, b) => a.order - b.order));

      // Group tasks by category
      const tasksByCategory = tasksData.reduce(
        (acc, task) => {
          const categoryId = task.category.id;
          if (!acc[categoryId]) {
            acc[categoryId] = [];
          }
          acc[categoryId].push(task);
          return acc;
        },
        {} as Record<string, Task[]>
      );

      // Sort tasks by order within each category
      Object.keys(tasksByCategory).forEach((categoryId) => {
        tasksByCategory[categoryId].sort((a, b) => a.order - b.order);
      });

      setCategories((prev) =>
        prev.map((category) => ({
          ...category,
          tasks: tasksByCategory[category.id] || [],
        }))
      );
    } catch (error) {
      console.error('Error fetching board data:', error);
      showToast('Failed to load board data', 'error');
    } finally {
      setLoading(false);
    }
  }, [id, showToast]);

  useEffect(() => {
    if (id && isAuthenticated) {
      fetchBoardData();
    }
  }, [id, isAuthenticated, fetchBoardData]);

  const handleCreateCategory = async (categoryData: { name: string }) => {
    try {
      const newCategory = await categoryService.createCategory({
        name: categoryData.name,
        board: id,
      });

      setCategories((prev) => [...prev, { ...newCategory, tasks: [] }]);
      showToast('Category created successfully', 'success');
    } catch (error) {
      console.error('Error creating category:', error);
      showToast('Failed to create category', 'error');
    }
  };

  const handleCreateTask = async (
    category: Category,
    taskData: {
      title: string;
      description?: string;
    }
  ) => {
    try {
      const newTask = await taskService.createTask({
        title: taskData.title,
        description: taskData.description,
        categoryId: category.id,
      });

      setCategories((prev) =>
        prev.map((cat) =>
          cat.id === category.id
            ? { ...cat, tasks: [...(cat.tasks || []), newTask] }
            : cat
        )
      );

      showToast('Task created successfully', 'success');
    } catch (error) {
      console.error('Error creating task:', error);
      showToast('Failed to create task', 'error');
    }
  };

  const handleUpdateTask = async (taskId: string, updates: Partial<Task>) => {
    try {
      const updatedTask = await taskService.updateTask(taskId, updates);

      setCategories((prev) =>
        prev.map((category) => ({
          ...category,
          tasks:
            category.tasks?.map((task) =>
              task.id === taskId ? { ...task, ...updatedTask } : task
            ) || [],
        }))
      );

      // Update selectedTask if it's the same task being updated
      if (selectedTask && selectedTask.id === taskId) {
        setSelectedTask({ ...selectedTask, ...updatedTask });
      }

      showToast('Task updated successfully', 'success');
    } catch (error) {
      console.error('Error updating task:', error);
      showToast('Failed to update task', 'error');
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    try {
      await taskService.deleteTask(taskId);

      setCategories((prev) =>
        prev.map((category) => ({
          ...category,
          tasks: category.tasks?.filter((task) => task.id !== taskId) || [],
        }))
      );

      showToast('Task deleted successfully', 'success');
    } catch (error) {
      console.error('Error deleting task:', error);
      showToast('Failed to delete task', 'error');
    }
  };

  const handleTaskDrop = async (
    taskId: string,
    sourceCategoryId: string,
    targetCategoryId: string,
    newOrder: number
  ) => {
    console.log('handleTaskDrop called:', {
      taskId,
      sourceCategoryId,
      targetCategoryId,
      newOrder,
    });

    // Store the original state for rollback if API fails
    const originalCategories = [...categories];

    try {
      // Find the task before making any changes
      const task = categories
        .find((cat) => cat.id === sourceCategoryId)
        ?.tasks?.find((t) => t.id === taskId);

      if (!task) {
        console.error(
          'Task not found:',
          taskId,
          'in category:',
          sourceCategoryId
        );
        console.log(
          'Available categories:',
          categories.map((c) => ({ id: c.id, taskCount: c.tasks?.length }))
        );
        return;
      }

      console.log('Found task:', task.title);

      // Update local state optimistically
      if (sourceCategoryId === targetCategoryId) {
        console.log('Moving within same category');
        // Moving within the same category
        setCategories((prev) =>
          prev.map((category) => {
            if (category.id === sourceCategoryId) {
              const tasks = category.tasks || [];

              // Remove the task from its current position
              const filteredTasks = tasks.filter((t) => t.id !== taskId);

              // Insert the task at the new position
              const updatedTasks = [...filteredTasks];
              updatedTasks.splice(newOrder, 0, task);

              // Recalculate order values to be sequential
              const reorderedTasks = updatedTasks.map((t, index) => ({
                ...t,
                order: index,
              }));

              console.log(
                'Updated tasks in category:',
                reorderedTasks.map((t) => ({
                  id: t.id,
                  title: t.title,
                  order: t.order,
                }))
              );
              return { ...category, tasks: reorderedTasks };
            }
            return category;
          })
        );
      } else {
        console.log('Moving between different categories');
        // Moving between different categories
        setCategories((prev) =>
          prev.map((category) => {
            if (category.id === sourceCategoryId) {
              // Remove from source category and recalculate orders
              console.log(
                'Removing task from source category:',
                sourceCategoryId
              );
              const filteredTasks =
                category.tasks?.filter((t) => t.id !== taskId) || [];
              const reorderedTasks = filteredTasks.map((t, index) => ({
                ...t,
                order: index,
              }));

              return {
                ...category,
                tasks: reorderedTasks,
              };
            }
            if (category.id === targetCategoryId) {
              // Add to target category
              console.log('Adding task to target category:', targetCategoryId);
              const targetCategory = prev.find(
                (cat) => cat.id === targetCategoryId
              );
              const updatedTask = {
                ...task,
                category: targetCategory!,
                order: newOrder,
              };

              // Get current tasks in target category
              const currentTasks = category.tasks || [];

              // Insert the task at the specified position
              const newTasks = [...currentTasks];
              newTasks.splice(newOrder, 0, updatedTask);

              // Recalculate order values to be sequential
              const reorderedTasks = newTasks.map((t, index) => ({
                ...t,
                order: index,
              }));

              console.log(
                'New tasks in target category:',
                reorderedTasks.map((t) => ({
                  id: t.id,
                  title: t.title,
                  order: t.order,
                }))
              );
              return { ...category, tasks: reorderedTasks };
            }
            return category;
          })
        );
      }

      // Make API call
      console.log('Making API call to update task order');
      await taskService.updateTaskOrder({
        taskId,
        boardId: id,
        sourceCategoryId,
        targetCategoryId,
        newOrder,
      });
      console.log('API call successful');
    } catch (error) {
      console.error('Error updating task order:', error);
      // Rollback to original state
      setCategories(originalCategories);
      showToast('Failed to move task', 'error');
    }
  };

  const handleCategoryDrop = async (
    sourceIndex: number,
    targetIndex: number
  ) => {
    try {
      const reorderedCategories = [...categories];
      const [movedCategory] = reorderedCategories.splice(sourceIndex, 1);
      reorderedCategories.splice(targetIndex, 0, movedCategory);

      // Update orders
      const updatedCategories = reorderedCategories.map((category, index) => ({
        ...category,
        order: index,
      }));

      await categoryService.updateCategoryOrders(
        updatedCategories.map((cat) => ({
          categoryId: cat.id,
          boardId: id,
          newOrder: cat.order,
        }))
      );

      setCategories(updatedCategories);
    } catch (error) {
      console.error('Error updating category order:', error);
      showToast('Failed to reorder categories', 'error');
    }
  };

  // Mobile-specific handlers
  const handleCategoryChange = (index: number) => {
    setCurrentCategoryIndex(index);
  };

  const toggleSidebar = () => {
    setSidebarVisible(!sidebarVisible);
  };

  const closeSidebar = () => {
    setSidebarVisible(false);
  };

  const handleCloseBoard = () => {
    router.back();
  };

  const handleDeleteCategory = async (categoryId: string) => {
    Alert.alert(
      'Delete Category',
      'Are you sure you want to delete this category? All tasks in this category will also be deleted.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await categoryService.deleteCategory(categoryId);
              setCategories((prev) =>
                prev.filter((cat) => cat.id !== categoryId)
              );
              showToast('Category deleted successfully', 'success');
            } catch (error) {
              console.error('Error deleting category:', error);
              showToast('Failed to delete category', 'error');
            }
          },
        },
      ]
    );
  };

  const handleDragStart = (event: DragStartEvent) => {
    // Optional: Add any logic for when drag starts
  };

  const handleDragOver = (event: DragOverEvent) => {
    // Simple drag over handler - let SortableContext handle the built-in reordering
    // We'll rely on the existing dnd-kit functionality for visual feedback
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over) return;

    const activeData = active.data.current;
    const overData = over.data.current;

    // Handle task drops only - let handleTaskDrop manage all state updates
    if (activeData?.type === 'task') {
      const taskId = active.id as string;
      const sourceCategoryId = activeData.categoryId;

      // Task dropped on itself, no action needed
      if (over.id === active.id) {
        return;
      }

      // Determine target category and new order
      let targetCategoryId: string;
      let newOrder: number;

      if (overData?.type === 'category') {
        // Dropped on a category (drop zone)
        targetCategoryId = overData.categoryId;
        const targetCategory = categories.find(
          (cat) => cat.id === targetCategoryId
        );
        newOrder = targetCategory?.tasks?.length || 0;
      } else if (overData?.type === 'task') {
        // Dropped on another task (reordering within category)
        targetCategoryId = overData.categoryId;
        const targetCategory = categories.find(
          (cat) => cat.id === targetCategoryId
        );
        const targetTaskIndex =
          targetCategory?.tasks?.findIndex((task) => task.id === over.id) || 0;
        newOrder = targetTaskIndex;
      } else {
        // Invalid drop target
        return;
      }

      // Only proceed if we have valid categories
      const sourceCategory = categories.find(
        (cat) => cat.id === sourceCategoryId
      );
      const targetCategory = categories.find(
        (cat) => cat.id === targetCategoryId
      );

      if (!sourceCategory || !targetCategory) return;

      const task = sourceCategory.tasks?.find((t) => t.id === taskId);
      if (!task) return;

      // Call handleTaskDrop to handle both state update and API call
      handleTaskDrop(taskId, sourceCategoryId, targetCategoryId, newOrder);
    }
  };

  if (!isAuthenticated) {
    return (
      <View className="flex-1 bg-primary">
        {Platform.OS === 'web' && !isWebMobile && <Navbar />}
        <View className="flex-1 justify-center items-center">
          <Text className="text-text">Please log in to view this board</Text>
        </View>
      </View>
    );
  }

  if (loading) {
    return (
      <View className="flex-1 bg-primary">
        {Platform.OS === 'web' && !isWebMobile && <Navbar />}
        <View className="flex-1 justify-center items-center">
          <Text className="text-text">Loading board...</Text>
        </View>
      </View>
    );
  }

  if (!board) {
    return (
      <View className="flex-1 bg-primary">
        {Platform.OS === 'web' && !isWebMobile && <Navbar />}
        <View className="flex-1 justify-center items-center">
          <Text className="text-text">Board not found</Text>
        </View>
      </View>
    );
  }

  return (
    <DragDropProvider
      categories={categories}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}>
      <View className="flex flex-col w-screen h-screen text-base bg-primary body">
        {Platform.OS === 'web' && !isWebMobile && <Navbar />}

        {/* Mobile Header - Removed, now handled in MobileCategoryView */}

        {/* Desktop Layout */}
        {!isMobile && (
          <View className="flex flex-row flex-1 z-[1]">
            <View className="w-[240px]">
              <View className="bg-secondary bg-opacity-20 h-full w-[240px] rounded-md flex flex-col justify-between py-4 shadow-lg shadow-accent border-r border-accent">
                <Timer boardId={id} />
              </View>
            </View>
            <View className="overflow-hidden flex-1 todos">
              <View className="flex flex-col h-full text-base test text-text">
                {/* Fixed top bar */}
                <View className="flex flex-row justify-between items-center py-1 mx-4 rounded-lg border bg-primary border-accent">
                  <View className="flex items-center">
                    <Text className="p-1 mr-2 rounded-md hover:bg-hover text-text">
                      Filter
                    </Text>
                  </View>
                  <View className="flex items-center space-x-2">
                    <Text className="p-1 rounded-md bg-accent hover:bg-hover text-text">
                      Display
                    </Text>
                  </View>
                </View>

                {/* Board View */}
                <View
                  className="overflow-x-auto overflow-y-hidden flex-1"
                  style={{
                    backgroundColor: 'red',
                    height: '100%',
                  }}>
                  <View className="flex flex-row items-start min-w-[1000px]">
                    {categories.map((category, index) => (
                      <CategoryColumn
                        key={category.id}
                        category={category}
                        displayTasks={getDisplayTasks(category)}
                        index={index}
                        onAddTask={handleCreateTask}
                        onEditTask={(task: Task) => {
                          setSelectedTask(task);
                          setShowTaskDetailModal(true);
                        }}
                        onDeleteTask={handleDeleteTask}
                        onUpdateTask={handleUpdateTask}
                        onTaskDrop={handleTaskDrop}
                        onCategoryDrop={handleCategoryDrop}
                        onDeleteCategory={handleDeleteCategory}
                        boardId={id}
                        userId={user?.id}
                      />
                    ))}
                    {/* Add Category Column */}
                    <InlineCategoryCreator onCreate={handleCreateCategory} />
                  </View>
                </View>
              </View>
            </View>
          </View>
        )}

        {/* Mobile Layout */}
        {isMobile && (
          <View className="flex-1">
            <MobileCategoryView
              categories={categories}
              currentCategoryIndex={currentCategoryIndex}
              onCategoryChange={handleCategoryChange}
              onAddTask={handleCreateTask}
              onEditTask={(task: Task) => {
                setSelectedTask(task);
                setShowTaskDetailModal(true);
              }}
              onDeleteTask={handleDeleteTask}
              onUpdateTask={handleUpdateTask}
              onTaskDrop={handleTaskDrop}
              onCategoryDrop={handleCategoryDrop}
              onDeleteCategory={handleDeleteCategory}
              onCreateCategory={handleCreateCategory}
              displayTasks={getDisplayTasks}
              boardId={id}
              userId={user?.id}
              boardName={board?.name}
              onToggleSidebar={toggleSidebar}
              onCloseBoard={handleCloseBoard}
            />
          </View>
        )}

        {/* Sidebar Timer for Mobile */}
        {isMobile && (
          <SidebarTimer
            boardId={id}
            isVisible={sidebarVisible}
            onClose={closeSidebar}
          />
        )}
      </View>

      {/* Modals */}
      <TaskDetailModal
        visible={showTaskDetailModal}
        onClose={() => {
          setShowTaskDetailModal(false);
          setSelectedTask(null);
        }}
        task={selectedTask}
        onUpdate={handleUpdateTask}
        onDelete={handleDeleteTask}
        boardId={id}
        userId={user?.id || ''}
      />
    </DragDropProvider>
  );
};

export default BoardDetail;
