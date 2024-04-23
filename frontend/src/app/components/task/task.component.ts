import { Component } from '@angular/core';
import { Task } from 'src/app/models/task.model';
import { Category } from 'src/app/models/category.model';
import {
  CdkDragDrop,
  moveItemInArray,
  transferArrayItem,
} from '@angular/cdk/drag-drop';

@Component({
  selector: 'app-task',
  templateUrl: './task.component.html',
  styleUrls: ['./task.component.css'],
})
export class TaskComponent {
  showTaskPopUp: boolean = false;
  isCreatingTask: boolean = false;
  taskBeingEdited: Task | null = null;

  newCategoryName: String = '';

  tasks: Task[] = [];
  categories: Category[] = [];

  contextMenuTask: Task | null = null;
  contextMenuX = 0;
  contextMenuY = 0;

  constructor() {}

  ngOnInit() {
    this.fetchCategories();
    this.fetchTasks();
  }

  fetchCategories() {
    // Get all categories

    this.categories = [
      {
        id: '1',
        name: 'Category 1',
        task: [],
        order: 1,
        isEditing: false,
      },
      {
        id: '2',
        name: 'Category 2',
        task: [],
        order: 2,
        isEditing: false,
      },
      {
        id: '3',
        name: 'Category 3',
        task: [],
        order: 3,
        isEditing: false,
      },
    ];
  }

  fetchTasks(): void {
    // get all tasks then I have to populate the tasks in the categories
    const tasks = [
      {
        id: '1',
        title: 'Task 1',
        order: 1,
        description: 'Description 1',
        creation_date: '2021-01-01',
        update_date: '2021-01-01',
        due_date: '2021-01-01',
        category: 'Category 1',
        userID: 1,
      },
      {
        id: '2',
        title: 'Task 2',
        order: 1,
        description: 'Description 2',
        creation_date: '2021-01-01',
        update_date: '2021-01-01',
        due_date: '2021-01-01',
        category: 'Category 1',
        userID: 1,
      },
    ];
    this.populateTasksInCategories(tasks);
  }

  populateTasksInCategories(tasks: Task[]): void {
    this.categories.forEach((category) => {
      tasks.forEach((task) => {
        if (task.category === category.name) {
          category.task.push(task);
        }
      });
    });
  }

  drop(event: CdkDragDrop<Task[]>): void {
    if (event.previousContainer === event.container) {
      moveItemInArray(
        event.container.data,
        event.previousIndex,
        event.currentIndex
      );
      this.updateTaskOrders();
      this.saveTask(
        event.container.data[event.currentIndex],
        event.currentIndex
      );
    } else {
      transferArrayItem(
        event.previousContainer.data,
        event.container.data,
        event.previousIndex,
        event.currentIndex
      );
      this.updateTaskOrders();
      this.saveTask(
        event.container.data[event.currentIndex],
        event.currentIndex
      );
    }
  }

  createTask() {
    this.showTaskPopUp = true;
  }

  saveTask(task: Task, index: number): void {}

  private updateTaskOrders(): void {}

  private saveTaskOrders(tasks: Task[]): void {}

  deleteTask(task: Task) {
    console.log('delete task');
  }

  dropCategory(event: CdkDragDrop<Category[]>): void {
    if (event.previousContainer === event.container) {
      // If a category was reordered within the same list
      moveItemInArray(this.categories, event.previousIndex, event.currentIndex);
      this.updateCategoryOrders();
    } else {
      // If a category was moved from one list to another
      const movedCategory = event.previousContainer.data[event.previousIndex];
      transferArrayItem(
        event.previousContainer.data,
        event.container.data,
        event.previousIndex,
        event.currentIndex
      );
      this.updateCategoryOrders();
    }
  }

  private updateCategoryOrders(): void {}

  private saveCategoryOrders(categories: Category[]): void {}

  createCategory() {}

  editCategory(category: Category) {
    category.isEditing = false;
  }

  deleteCategory(_t8: Category) {
    console.log('delete category');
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
    this.showTaskPopUp = false;
  }

  openEditDialog(task: Task) {
    this.taskBeingEdited = task;
  }

  closeEditDialog() {
    this.taskBeingEdited = null;
  }
}
