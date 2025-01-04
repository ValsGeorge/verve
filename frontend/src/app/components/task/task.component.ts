import { Component, OnDestroy, OnInit } from '@angular/core';
import { Task } from 'src/app/models/task.model';
import { Category } from 'src/app/models/category.model';
import {
  CdkDragDrop,
  moveItemInArray,
  transferArrayItem,
} from '@angular/cdk/drag-drop';
import { TaskService } from 'src/app/services/task/task.service';
import { CategoryService } from 'src/app/services/category/category.service';
import { ActivatedRoute } from '@angular/router';
import { BoardNameService } from 'src/app/services/board-name/board-name.service';
import { SocketService } from '../../services/socket/socket.service';

@Component({
  selector: 'app-task',
  templateUrl: './task.component.html',
  styleUrls: ['./task.component.css'],
})
export class TaskComponent implements OnInit, OnDestroy {
  showTaskPopUp: string | null = null;
  isCreatingTask: boolean = false;
  taskBeingEdited: Task | null = null;

  newCategoryName: string = '';
  categoryName: string = '';

  tasks: Task[] = [];
  categories: Category[] = [];

  contextMenuTask: Task | null = null;
  contextMenuX = 0;
  contextMenuY = 0;

  boardId: string = '';

  taskDragged: boolean = false;

  today: Date = new Date();

  private subscriptions: any[] = [];

  constructor(
    private taskService: TaskService,
    private categoryService: CategoryService,
    private route: ActivatedRoute,
    private boardNameService: BoardNameService,
    private socketService: SocketService
  ) {
    if (this.route.snapshot.paramMap.get('boardId'))
      this.boardId = this.route.snapshot.paramMap.get('boardId') as string;

    // Subscribe to task updates
    this.subscriptions.push(
      this.socketService.taskUpdate$.subscribe((data) => {
        console.log('Task update received:', data);
        if (data.action === 'create') {
          // Add new task to the appropriate category
          const category = this.categories.find(
            (c) => c.id === data.task.category.id
          );
          console.log('category:', category);
          if (category) {
            // Create a new Task object with all required properties
            const newTask: Task = {
              id: data.task.id,
              title: data.task.title,
              description: data.task.description,
              dueDate: data.task.dueDate ? new Date(data.task.dueDate) : null,
              category: data.task.category,
              order: data.task.order,
              completed: data.task.completed || false,
              user: data.task.user,
              createdAt: new Date(data.task.createdAt),
              updatedAt: new Date(data.task.updatedAt),
            };
            console.log('newTask:', newTask);
            category.tasks.push(newTask);
            // Sort tasks by order after adding new task
            console.log('category.tasks:', category.tasks);
            category.tasks.sort((a, b) => a.order - b.order);
            console.log('category.tasks after sorting:', category.tasks);
          }
        } else if (data.action === 'update') {
          // Update existing task
          this.categories.forEach((category) => {
            const taskIndex = category.tasks.findIndex(
              (t) => t.id === data.task.id
            );
            if (taskIndex !== -1) {
              // Update task with new data while preserving the Task interface
              category.tasks[taskIndex] = {
                ...category.tasks[taskIndex],
                ...data.task,
                dueDate: data.task.dueDate ? new Date(data.task.dueDate) : null,
                createdAt: new Date(data.task.createdAt),
                updatedAt: new Date(data.task.updatedAt),
              };
            }
          });
        } else if (data.action === 'delete') {
          // Remove task from all categories
          this.categories.forEach((category) => {
            category.tasks = category.tasks.filter(
              (t) => t.id !== data.task.id
            );
          });
        }
      })
    );

    // Subscribe to category updates
    this.subscriptions.push(
      this.socketService.categoryUpdate$.subscribe((data) => {
        if (data.action === 'create') {
          this.categories.push(data.category);
        } else if (data.action === 'update') {
          const index = this.categories.findIndex(
            (c) => c.id === data.category.id
          );
          if (index !== -1) {
            this.categories[index] = data.category;
          }
        } else if (data.action === 'delete') {
          this.categories = this.categories.filter(
            (c) => c.id !== data.category.id
          );
        }
      })
    );
  }

  ngOnInit() {
    this.taskService.taskUpdated$.subscribe(() => {
      this.fetchCategories();
    });

    this.fetchCategories();
  }

  fetchCategories() {
    // Get all categories
    if (this.boardId) {
      this.getCategories(this.boardId);
    } else {
      console.error('Board ID is null');
    }
  }

  drop(event: CdkDragDrop<Task[]>): void {
    if (event.previousContainer === event.container) {
      const movedTask = event.container.data[event.previousIndex];
      moveItemInArray(
        event.container.data,
        event.previousIndex,
        event.currentIndex
      );
      this.updateTaskOrders();
      this.saveTaskOrder(movedTask);
    } else {
      const movedTask = event.previousContainer.data[event.previousIndex];
      transferArrayItem(
        event.previousContainer.data,
        event.container.data,
        event.previousIndex,
        event.currentIndex
      );
      this.updateTaskOrders();
      this.saveTaskOrder(movedTask);
    }
  }

  getTasks() {
    this.taskService.getTasks(this.boardId).subscribe(
      (res: any) => {
        this.categories.forEach((category) => {
          category.tasks = res.filter(
            (task: Task) => task.category === category.id
          );

          category.tasks.sort((a, b) => a.order - b.order);
        });
      },
      (err) => {
        console.error('err: ', err);
      }
    );
  }

  createTask(category: Category) {
    this.showTaskPopUp = category.id;
  }

  private updateTaskOrders(): void {
    // re-order the tasks in each category
    this.categories.forEach((category) => {
      category.tasks.forEach((task, index) => {
        task.order = index;
      });
    });
  }

  private saveTaskOrder(task: Task): void {
    const categoryContainingTask = this.categories.find((category) =>
      category.tasks.some((t) => t === task)
    );

    if (categoryContainingTask) {
      task.category = categoryContainingTask.id;
    }
    this.taskService.updateTaskOrder(task).subscribe();
  }

  deleteTask(task: Task) {
    this.taskService.deleteTask(task, this.boardId).subscribe(
      (res: any) => {
        this.fetchCategories();
      },
      (err: any) => {
        console.error('err: ', err);
      }
    );

    this.closeContextMenu();
  }

  dropCategory(event: CdkDragDrop<Category[]>): void {
    if (event.previousContainer === event.container) {
      // If a category was reordered within the same list
      moveItemInArray(this.categories, event.previousIndex, event.currentIndex);
      this.updateCategoryOrders();
    } else {
      // If a category was moved from one list to another
      transferArrayItem(
        event.previousContainer.data,
        event.container.data,
        event.previousIndex,
        event.currentIndex
      );
      this.updateCategoryOrders();
    }
  }

  getCategories(boardId: string) {
    this.categoryService.getCategories(boardId).subscribe(
      (res: any) => {
        this.categories = res;
        this.categories.sort((a, b) => a.order - b.order);
        // this.getTasks();

        // Get all tasks for each category
        this.getTasks();
      },
      (err) => {
        console.error('err: ', err);
      }
    );
  }

  createCategory() {
    this.categoryService
      .createCategory(this.newCategoryName, this.boardId)
      .subscribe(
        (res: any) => {
          this.newCategoryName = '';
          this.fetchCategories();
        },
        (err) => {
          console.error('err: ', err);
        }
      );
  }

  private updateCategoryOrders(): void {
    // Update the order of categories
    this.categories.forEach((category, index) => (category.order = index));
    // Save the updated orders to the backend
    this.saveCategoryOrders(this.categories);
  }

  private saveCategoryOrders(categories: Category[]): void {
    this.categoryService.updateCategoryOrders(categories).subscribe();
  }

  startEditingCategory(category: Category) {
    this.categoryName = category.name;
    category.isEditing = true;
  }

  editCategory(category: Category, newName: string) {
    category.isEditing = false;
    if (!category.name) {
      return;
    }
    if (category.name === newName) {
      return;
    }
    category.name = newName;
    this.categoryService.updateCategory(category, this.boardId).subscribe(
      (res: any) => {
        this.fetchCategories();
      },
      (err: any) => {
        console.error('err: ', err);
      }
    );
  }

  deleteCategory(category: Category) {
    this.categoryService.deleteCategory(category, this.boardId).subscribe(
      (res: any) => {
        this.fetchCategories();
      },
      (err: any) => {
        console.error('err: ', err);
      }
    );
  }

  setContextMenuPosition(event: MouseEvent): void {
    this.contextMenuX = event.clientX;
    this.contextMenuY = event.clientY + window.scrollY;
  }
  openContextMenu(event: MouseEvent, task: Task): void {
    event.preventDefault();
    this.contextMenuTask = task;
    this.setContextMenuPosition(event);
  }

  closeContextMenu(): void {
    this.contextMenuTask = null;
  }

  closeModal() {
    this.showTaskPopUp = null;
  }

  openEditDialog(task: Task) {
    this.taskBeingEdited = task;
  }

  closeEditDialog() {
    this.taskBeingEdited = null;
  }

  ngOnDestroy() {
    // Clear board name on component destruction
    this.boardNameService.updateBoardName('');
  }

  dragTask(value: boolean) {
    if (value) {
      this.taskDragged = true;
      // Remove the flash effect after 1 second
      setTimeout(() => {
        this.taskDragged = false;
      }, 500); // 1 second
    }
  }

  toggleTaskCompletion(task: Task, event: Event) {
    event.stopPropagation(); // Prevent opening the edit dialog
    task.completed = !task.completed;

    this.taskService.updateTaskCompletion(task).subscribe(
      (res) => {
        // Task completion status updated successfully
      },
      (err) => {
        console.error('Error updating task completion:', err);
        // Revert the change if there's an error
        task.completed = !task.completed;
      }
    );
  }

  isSameDay(date1: Date, date2: Date): boolean {
    return (
      date1.getFullYear() === date2.getFullYear() &&
      date1.getMonth() === date2.getMonth() &&
      date1.getDate() === date2.getDate()
    );
  }

  getTaskColor(task: Task): string {
    if (task.completed) return 'green';
    if (!task.dueDate) return 'green';

    // Create a new Date object instead of modifying the original
    const dueDate = new Date(task.dueDate);

    if (this.isSameDay(dueDate, this.today)) {
      return dueDate.getHours() <= this.today.getHours() ? 'red' : 'orange';
    }
    return dueDate > this.today ? 'green' : 'red';
  }
}
