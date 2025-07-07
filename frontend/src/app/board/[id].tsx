import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  Pressable,
  Alert,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { boardService } from '../../services/board.service';
import { categoryService } from '../../services/category.service';
import { taskService } from '../../services/task.service';
import { Board, Category, Task } from '../../types/board';
import Navbar from '../navbar';
import CategoryColumn from '../../components/CategoryColumn';
import CreateCategoryModal from '../../components/CreateCategoryModal';
import CreateTaskModal from '../../components/CreateTaskModal';
import TaskDetailModal from '../../components/TaskDetailModal';
import Timer from '../../components/Timer';
import { DragDropProvider } from '../../components/DragDropContext';
import { DragEndEvent, DragOverEvent, DragStartEvent } from '@dnd-kit/core';
import { arrayMove } from '../../components/DragDropContext';

const MOBILE_WIDTH = 768;

const BoardDetail = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { width } = useWindowDimensions();
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const isWebMobile = Platform.OS === 'web' && width < MOBILE_WIDTH;

  const [board, setBoard] = useState<Board | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateCategoryModal, setShowCreateCategoryModal] = useState(false);
  const [showCreateTaskModal, setShowCreateTaskModal] = useState(false);
  const [showTaskDetailModal, setShowTaskDetailModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(
    null
  );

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
        boardId: id,
      });

      setCategories((prev) => [...prev, { ...newCategory, tasks: [] }]);
      setShowCreateCategoryModal(false);
      showToast('Category created successfully', 'success');
    } catch (error) {
      console.error('Error creating category:', error);
      showToast('Failed to create category', 'error');
    }
  };

  const handleCreateTask = async (taskData: {
    title: string;
    description?: string;
  }) => {
    if (!selectedCategory) return;

    try {
      const newTask = await taskService.createTask({
        title: taskData.title,
        description: taskData.description,
        categoryId: selectedCategory.id,
      });

      setCategories((prev) =>
        prev.map((category) =>
          category.id === selectedCategory.id
            ? { ...category, tasks: [...(category.tasks || []), newTask] }
            : category
        )
      );

      setShowCreateTaskModal(false);
      setSelectedCategory(null);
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
    try {
      await taskService.updateTaskOrder({
        taskId,
        boardId: id,
        sourceCategoryId,
        targetCategoryId,
        newOrder,
      });

      // Update local state
      const task = categories
        .find((cat) => cat.id === sourceCategoryId)
        ?.tasks?.find((t) => t.id === taskId);

      if (task) {
        setCategories((prev) =>
          prev.map((category) => {
            if (category.id === sourceCategoryId) {
              return {
                ...category,
                tasks: category.tasks?.filter((t) => t.id !== taskId) || [],
              };
            }
            if (category.id === targetCategoryId) {
              const updatedTask = {
                ...task,
                category,
                order: newOrder,
              };
              const newTasks = [...(category.tasks || []), updatedTask].sort(
                (a, b) => a.order - b.order
              );
              return { ...category, tasks: newTasks };
            }
            return category;
          })
        );
      }
    } catch (error) {
      console.error('Error updating task order:', error);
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
    // Optional: Add any logic for when dragging over
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over) return;

    const activeData = active.data.current;
    const overData = over.data.current;

    // Handle task reordering
    if (activeData?.type === 'task' && overData?.type === 'category') {
      const taskId = active.id as string;
      const sourceCategoryId = activeData.categoryId;
      const targetCategoryId = overData.categoryId;

      // Find the task and categories
      const sourceCategory = categories.find(
        (cat) => cat.id === sourceCategoryId
      );
      const targetCategory = categories.find(
        (cat) => cat.id === targetCategoryId
      );

      if (!sourceCategory || !targetCategory) return;

      const task = sourceCategory.tasks?.find((t) => t.id === taskId);
      if (!task) return;

      // Calculate new order
      const newOrder = targetCategory.tasks?.length || 0;

      // Call the existing handleTaskDrop function
      handleTaskDrop(taskId, sourceCategoryId, targetCategoryId, newOrder);
    }

    // Handle task reordering within same category
    if (activeData?.type === 'task' && over.id === active.id) {
      // Task dropped on itself, no action needed
      return;
    }

    // Handle task reordering within the same category
    if (
      activeData?.type === 'task' &&
      activeData.categoryId === overData?.categoryId
    ) {
      const categoryId = activeData.categoryId;
      const category = categories.find((cat) => cat.id === categoryId);

      if (!category || !category.tasks) return;

      const oldIndex = category.tasks.findIndex(
        (task) => task.id === active.id
      );
      const newIndex = category.tasks.findIndex((task) => task.id === over.id);

      if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
        // Update local state immediately for smooth UX
        setCategories((prev) =>
          prev.map((cat) => {
            if (cat.id === categoryId) {
              const newTasks = arrayMove(cat.tasks || [], oldIndex, newIndex);
              return { ...cat, tasks: newTasks };
            }
            return cat;
          })
        );

        // Call API to update order
        handleTaskDrop(active.id as string, categoryId, categoryId, newIndex);
      }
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
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}>
      <View className="flex flex-col w-screen h-screen text-base bg-primary body">
        {Platform.OS === 'web' && !isWebMobile && <Navbar />}
        <View className="flex flex-row z-[1] h-full">
          <View className="w-[240px] side-panel">
            <View className="bg-secondary bg-opacity-20 h-[92vh] w-[240px] rounded-md flex flex-col justify-between py-4 shadow-lg shadow-accent border-r border-accent">
              <Timer boardId={id} />
            </View>
          </View>
          <View className="overflow-hidden flex-1 todos">
            <View className="flex flex-col h-[92vh] text-base test text-text">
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
              <View className="overflow-x-auto overflow-y-hidden flex-1">
                <View className="flex flex-row items-start min-w-[1000px]">
                  {categories.map((category, index) => (
                    <CategoryColumn
                      key={category.id}
                      category={category}
                      index={index}
                      onAddTask={(cat: Category) => {
                        setSelectedCategory(cat);
                        setShowCreateTaskModal(true);
                      }}
                      onEditTask={(task: Task) => {
                        setSelectedTask(task);
                        setShowTaskDetailModal(true);
                      }}
                      onDeleteTask={handleDeleteTask}
                      onTaskDrop={handleTaskDrop}
                      onCategoryDrop={handleCategoryDrop}
                      onDeleteCategory={handleDeleteCategory}
                    />
                  ))}
                  {/* Add Category Column */}
                  <View className="inline-block p-2 m-1 w-72 h-full rounded-lg border-2 shadow bg-primary text-text border-accent">
                    <Pressable
                      onPress={() => setShowCreateCategoryModal(true)}
                      className="flex flex-row justify-center w-72 shrink-0 add-btn hover:bg-hover">
                      <Text className="mr-1 text-text">+</Text>
                      <Text className="text-text">Add Category</Text>
                    </Pressable>
                  </View>
                </View>
              </View>
            </View>
          </View>
        </View>
      </View>

      {/* Modals */}
      <CreateCategoryModal
        visible={showCreateCategoryModal}
        onClose={() => setShowCreateCategoryModal(false)}
        onCreate={handleCreateCategory}
      />

      <CreateTaskModal
        visible={showCreateTaskModal}
        onClose={() => {
          setShowCreateTaskModal(false);
          setSelectedCategory(null);
        }}
        onCreate={handleCreateTask}
        category={selectedCategory}
      />

      <TaskDetailModal
        visible={showTaskDetailModal}
        onClose={() => {
          setShowTaskDetailModal(false);
          setSelectedTask(null);
        }}
        task={selectedTask}
        onUpdate={handleUpdateTask}
        onDelete={handleDeleteTask}
      />
    </DragDropProvider>
  );
};

export default BoardDetail;
