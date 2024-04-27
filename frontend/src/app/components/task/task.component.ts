import { Component } from '@angular/core';
import { Task } from 'src/app/models/task.model';
import { Category } from 'src/app/models/category.model';
import {
  CdkDragDrop,
  moveItemInArray,
  transferArrayItem,
} from '@angular/cdk/drag-drop';
import { TaskService } from 'src/app/services/task/task.service';
import { CategoryService } from 'src/app/services/category/category.service';

@Component({
  selector: 'app-task',
  templateUrl: './task.component.html',
  styleUrls: ['./task.component.css'],
})
export class TaskComponent {
  showTaskPopUp: string | null = null;
  isCreatingTask: boolean = false;
  taskBeingEdited: Task | null = null;

  newCategoryName: string = '';

  tasks: Task[] = [];
  categories: Category[] = [];

  contextMenuTask: Task | null = null;
  contextMenuX = 0;
  contextMenuY = 0;

  constructor(
    private taskService: TaskService,
    private categoryService: CategoryService
  ) {}

  ngOnInit() {
    this.taskService.taskUpdated$.subscribe(() => {
      this.fetchCategories();
    });

    this.fetchCategories();
  }

  fetchCategories() {
    // Get all categories
    this.getCategories();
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

  getTasks() {
    this.taskService.getTasks().subscribe(
      (res: any) => {
        res.forEach((task: Task) => {
          const category = this.categories.find(
            (category) => category.id === task.category
          );
          if (category) {
            // Ensure category.task is initialized as an array
            if (!category.task) {
              category.task = [];
            }
            category.task.push(task);
          }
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

  saveTask(task: Task, index: number): void {}

  private updateTaskOrders(): void {}

  private saveTaskOrders(tasks: Task[]): void {}

  deleteTask(task: Task) {
    this.taskService.deleteTask(task).subscribe(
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

  getCategories() {
    this.categoryService.getCategories().subscribe(
      (res: any) => {
        console.log('res: ', res);
        this.categories = res;
        this.categories.sort((a, b) => a.order - b.order);
        this.getTasks();
      },
      (err) => {
        console.error('err: ', err);
      }
    );
  }

  private updateCategoryOrders(): void {}

  private saveCategoryOrders(categories: Category[]): void {}

  createCategory() {
    this.categoryService.createCategory(this.newCategoryName).subscribe(
      (res: any) => {
        this.newCategoryName = '';
        this.fetchCategories();
      },
      (err) => {
        console.error('err: ', err);
      }
    );
  }

  editCategory(category: Category) {
    category.isEditing = false;
  }

  deleteCategory(category: Category) {
    console.log('delete category');
    this.categoryService.deleteCategory(category).subscribe(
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
}
