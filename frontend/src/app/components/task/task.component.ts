import {
  Component,
  OnDestroy,
  OnInit,
  ViewChild,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  ViewEncapsulation,
} from '@angular/core';
import { Task } from 'src/app/models/task.model';
import { Category } from 'src/app/models/category.model';
import {
  CdkDragDrop,
  moveItemInArray,
  transferArrayItem,
  CdkDrag,
} from '@angular/cdk/drag-drop';
import { Subscription } from 'rxjs';
import { TaskService } from 'src/app/services/task/task.service';
import { CategoryService } from 'src/app/services/category/category.service';
import { ActivatedRoute } from '@angular/router';
import { BoardNameService } from 'src/app/services/board-name/board-name.service';
import { SocketService } from '../../services/socket/socket.service';
import { ToastService } from 'src/app/services/toast/toast.service';
import { Label } from 'src/app/models/label.model';
import { LabelService } from 'src/app/services/label/label.service';
import { FilterOptions } from 'src/app/components/pop-ups/filter/filter.component';
import {
  FilterOption,
  FilterGroup,
  FILTER_GROUPS,
  FilterType,
} from 'src/app/models/filter.model';
import { FilterComponent } from 'src/app/components/pop-ups/filter/filter.component';
import { FilterService } from 'src/app/services/filter/filter.service';
import {
  DisplayService,
  ViewType,
} from '../../services/display/display.service';
import { Board } from 'src/app/models/board.model';
import { BoardService } from 'src/app/services/board.service';

interface TaskPropertiesVisibility {
  description: boolean;
  dueDate: boolean;
  labels: boolean;
  members: boolean;
}

@Component({
  selector: 'app-task',
  templateUrl: './task.component.html',
  styleUrls: ['./task.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class TaskComponent implements OnInit, OnDestroy {
  showTaskPopUp: string | null = null;
  isCreatingTask: boolean = false;
  taskBeingEdited: Task | null = null;

  newCategoryName: string = '';
  categoryName: string = '';

  tasks: Task[] = [];
  categories: Category[] = [];
  isLoadingCategories: boolean = true;
  skeletonCategories: any[] = [1, 2, 3]; // Dummy categories for skeleton
  skeletonTasks: any[] = [1, 2, 3]; // Dummy tasks for skeleton

  contextMenuTask: Task | null = null;
  contextMenuX = 0;
  contextMenuY = 0;

  boardId: string = '';
  board: Board | null = null;

  taskDragged: boolean = false;

  today: Date = new Date();

  private subscriptions: Subscription[] = [];

  labels: Label[] = [];

  filterTask: string = '';

  showLabelsPopup = false;
  labelsPopupX = 0;
  labelsPopupY = 0;

  contextDialogX = 0;
  contextDialogY = 0;
  showContextDialog = false;
  contextDialogOptions: any[] = [];

  originalTasks: { [categoryId: string]: Task[] } = {};
  categoryFilters: { [categoryId: string]: string } = {};

  showFilterPopup = false;
  filterPopupX = 0;
  filterPopupY = 0;
  currentFilters: FilterOption[] | null = null;
  currentFilterGroups: FilterGroup[] | null = null;
  currentFilterView: FilterType | 'main' | 'labels' | 'dueDate' = 'main';

  filterGroups = FILTER_GROUPS;

  editingGroupId: string | null = null;

  @ViewChild('filterComponent') filterComponent!: FilterComponent;

  currentView: ViewType = 'board';

  showDisplayPopup = false;
  displayPopupX = 0;
  displayPopupY = 0;
  showCompactView = false;
  taskPropertiesVisibility: TaskPropertiesVisibility = {
    description: true,
    dueDate: true,
    labels: true,
    members: true,
  };

  taskPropertiesPopupTask: Task | null = null;
  taskPropertiesPopupX = 0;
  taskPropertiesPopupY = 0;

  // Optimized predicate for category sorting
  sortPredicate = () => true;

  // Optimized predicate for task sorting
  sortTaskPredicate = () => true;

  constructor(
    private taskService: TaskService,
    private categoryService: CategoryService,
    private route: ActivatedRoute,
    private boardNameService: BoardNameService,
    private socketService: SocketService,
    private toastService: ToastService,
    private labelService: LabelService,
    private filterService: FilterService,
    private displayService: DisplayService,
    private boardService: BoardService,
    private cdr: ChangeDetectorRef
  ) {
    this.subscriptions.push(
      this.route.params.subscribe((params) => {
        const boardId = params['boardId'];
        this.boardId = boardId;
        this.isLoadingCategories = true;
        this.fetchLabels();
        this.getCategories(this.boardId);

        // Fetch board to get members
        this.boardService.getBoard(this.boardId).subscribe((board) => {
          this.board = board;
        });
      })
    );

    // Subscribe to task updates
    this.subscriptions.push(
      this.socketService.taskUpdate$.subscribe((data) => {
        if (data.action === 'create') {
          // Add new task to the appropriate category
          const category = this.categories.find(
            (c) => c.id === data.task.category.id
          );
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
              members: data.task.members || [],
              createdAt: new Date(data.task.createdAt),
              updatedAt: new Date(data.task.updatedAt),
              completedAt: data.task.completedAt
                ? new Date(data.task.completedAt)
                : null,
              labels: data.task.labels || [],
            };
            if (!category.tasks) {
              category.tasks = [];
            }
            category.tasks.push(newTask);
            // Sort tasks by order after adding new task
            category.tasks.sort((a, b) => a.order - b.order);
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

    // Subscribe to task updates
    this.subscriptions.push(
      this.taskService.taskUpdated$.subscribe((data) => {
        if (data.action === 'create') {
          this.categories.forEach((category) => {
            if (category.id === data.task.category.id) {
              category.tasks.push(data.task);
            }
          });
        } else if (data.action === 'update') {
          this.categories.forEach((category) => {
            if (category.id === data.task.category.id) {
              category.tasks.push(data.task);
            }
          });
        } else if (data.action === 'delete') {
          this.categories.forEach((category) => {
            if (category.id === data.task.category.id) {
              category.tasks = category.tasks.filter(
                (t) => t.id !== data.task.id
              );
            }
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
          // find the category and update the name
          const category = this.categories.find(
            (c) => c.id === data.category.id
          );
          if (category) {
            category.name = data.category.name;
          }
        } else if (data.action === 'delete') {
          this.categories = this.categories.filter(
            (c) => c.id !== data.category.id
          );
        }
      })
    );

    // Subscribe to task reorder updates
    this.subscriptions.push(
      this.socketService.taskReorder$.subscribe((data) => {
        console.log('Processing task reorder data:', data);
        const sourceCategory = this.categories.find(
          (c) => c.id === data.sourceCategory
        );

        console.log('Source Category:', sourceCategory);
        const targetCategory = this.categories.find(
          (c) => c.id === data.targetCategory
        );
        console.log('Target Category:', targetCategory);

        if (
          sourceCategory &&
          targetCategory &&
          data.sourceTasks &&
          data.targetTasks
        ) {
          // Normalize to Set of ids for quick lookup
          const sourceIds = new Set<string>(
            (data.sourceTasks || []).map((t: any) => t.id)
          );
          const targetIds = new Set<string>(
            (data.targetTasks || []).map((t: any) => t.id)
          );

          // Move tasks that left the source category to the target category
          const movedOut: Task[] = [];
          sourceCategory.tasks = sourceCategory.tasks.filter((t) => {
            if (!sourceIds.has(t.id)) {
              movedOut.push(t);
              return false; // remove from source
            }
            return true;
          });

          movedOut.forEach((t) => {
            // Only add if not already present in target
            if (!targetCategory.tasks.find((x) => x.id === t.id)) {
              t.category.id = targetCategory.id; // reflect new category
              targetCategory.tasks.push(t);
            }
          });

          // Update orders in source category
          (data.sourceTasks || []).forEach(({ id, order }: any) => {
            const task = sourceCategory.tasks.find((t) => t.id === id);
            if (task) task.order = order;
          });

          // Ensure any tasks missing in target (edge case) are not duplicated
          // and update orders in target category
          (data.targetTasks || []).forEach(({ id, order }: any) => {
            let task = targetCategory.tasks.find((t) => t.id === id);
            if (!task) {
              // Edge case: not found in target; try to locate in source (should not be there now)
              task = movedOut.find((t) => t.id === id);
              if (task) {
                if (!targetCategory.tasks.find((x) => x.id === task!.id)) {
                  task.category.id = targetCategory.id;
                  targetCategory.tasks.push(task);
                }
              }
            }
            if (task) task.order = order;
          });

          // Sort both categories after updates
          sourceCategory.tasks.sort((a, b) => a.order - b.order);
          targetCategory.tasks.sort((a, b) => a.order - b.order);

          this.cdr.detectChanges();
        }
      })
    );

    // Subscribe to category reorder updates
    // Data received should be categoryId and order | use this to update the order of the categories
    this.subscriptions.push(
      this.socketService.categoryReorder$.subscribe((data) => {
        // Update category orders from socket data
        data.categories.forEach((updatedCategory: any) => {
          const category = this.categories.find(
            (c) => c.id === updatedCategory.id
          );
          if (category) {
            category.order = updatedCategory.order;
          }
        });
        // Sort categories by order
        this.categories.sort((a, b) => a.order - b.order);
        // Trigger change detection to ensure UI updates
        this.cdr.detectChanges();
      })
    );

    //? Subscribe to filter updates
    this.subscriptions.push(
      this.filterService.filter$.subscribe((filters) => {
        if (filters && filters.length > 0) {
          this.currentFilterGroups = filters;
          // Update currentFilters for backward compatibility
          this.currentFilters = filters.flatMap(
            (group) => group.activeOptions || []
          );
          this.handleFilterChange(filters);
        }
      })
    );

    // Subscribe to view type changes
    this.subscriptions.push(
      this.displayService.displaySettings$.subscribe((settings) => {
        const boardSettings = settings[this.boardId] || {
          viewType: 'board',
          compactView: false,
          taskProperties: {
            description: true,
            dueDate: true,
            labels: true,
          },
        };
        this.currentView = boardSettings.viewType;
        this.showCompactView = boardSettings.compactView;
        this.taskPropertiesVisibility = boardSettings.taskProperties;
      })
    );

    // Subscribe to attachment updates
    this.subscriptions.push(
      this.socketService.taskAttachment$.subscribe((data) => {
        this.categories.forEach((category) => {
          const taskIndex = category.tasks.findIndex(
            (t) => t.id === data.task.id
          );
          if (taskIndex !== -1) {
            // Make sure task has attachments array
            if (!category.tasks[taskIndex].attachments) {
              category.tasks[taskIndex].attachments = [];
            }

            if (data.action === 'add') {
              // Add new attachment
              category.tasks[taskIndex].attachments!.push(data.attachment);
            } else if (data.action === 'delete') {
              // Remove attachment
              category.tasks[taskIndex].attachments = category.tasks[
                taskIndex
              ].attachments!.filter(
                (attachment) =>
                  attachment.public_id !== data.attachment.public_id
              );
            }

            // Update other task properties
            category.tasks[taskIndex] = {
              ...category.tasks[taskIndex],
              ...data.task,
              dueDate: data.task.dueDate ? new Date(data.task.dueDate) : null,
              createdAt: new Date(data.task.createdAt),
              updatedAt: new Date(data.task.updatedAt),
            };
          }
        });
      })
    );
  }

  ngOnInit() {
    // Update the subscription to handle specific task updates
    const taskUpdateSub = this.taskService.taskUpdated$.subscribe((update) => {
      if (update.action === 'update') {
        // Find and update the specific task
        this.categories.forEach((category) => {
          const taskIndex = category.tasks.findIndex(
            (t) => t.id === update.task.id
          );
          if (taskIndex !== -1) {
            // Update the task while maintaining array reference
            category.tasks[taskIndex] = {
              ...category.tasks[taskIndex],
              ...update.task,
              dueDate: update.task.dueDate
                ? new Date(update.task.dueDate as any)
                : null,
              createdAt: new Date(update.task.createdAt as any),
              updatedAt: new Date(update.task.updatedAt as any),
            };
          }
        });
        this.cdr.detectChanges();
      }
    });
    this.subscriptions.push(taskUpdateSub);

    // Initialize display settings for this board if needed
    if (!this.displayService.getViewType(this.boardId)) {
      this.displayService.setViewType('board', this.boardId);
      this.displayService.setCompactView(false, this.boardId);
      this.displayService.setTaskPropertyVisibility(
        {
          description: true,
          dueDate: true,
          labels: true,
          members: true,
        },
        this.boardId
      );
    }

    // Load saved filters
    const savedFilters = this.filterService.loadFiltersFromStorage(
      this.boardId
    );
    if (savedFilters !== null) {
      this.currentFilterGroups = savedFilters;
      this.handleFilterChange(savedFilters);
    }
  }

  fetchCategories() {
    this.isLoadingCategories = true;
    this.categoryService.getCategories(this.boardId).subscribe(
      (categories) => {
        this.categories = categories;
        this.categories.sort((a, b) => a.order - b.order);

        // Get tasks for each category
        this.getTasks();

        // Manually trigger change detection
        this.cdr.detectChanges();
      },
      (error) => {
        console.error('Error:', error);
        this.isLoadingCategories = false;
        this.cdr.detectChanges();
      }
    );
  }

  drop(event: CdkDragDrop<Task[]>): void {
    const sourceCategory = this.categories.find(
      (cat) => cat.tasks === event.previousContainer.data
    );
    const targetCategory = this.categories.find(
      (cat) => cat.tasks === event.container.data
    );

    if (!sourceCategory || !targetCategory) return;

    if (event.previousContainer === event.container) {
      // Same category reorder
      moveItemInArray(
        event.container.data,
        event.previousIndex,
        event.currentIndex
      );
    } else {
      // Moving between categories
      transferArrayItem(
        event.previousContainer.data,
        event.container.data,
        event.previousIndex,
        event.currentIndex
      );

      // Update the task's category reference
      const movedTask = event.container.data[event.currentIndex];
      movedTask.category.id = targetCategory.id;
    }

    // Update orders in both affected categories
    this.updateTaskOrders(sourceCategory);
    if (sourceCategory !== targetCategory) {
      this.updateTaskOrders(targetCategory);
    }

    // Save changes to backend
    const movedTask = event.container.data[event.currentIndex];
    this.saveTaskOrder(movedTask, sourceCategory.id, targetCategory.id);
  }

  private updateTaskOrders(category: Category): void {
    category.tasks.forEach((task, index) => {
      task.order = index;
    });
  }

  private saveTaskOrder(
    task: Task,
    sourceCategory: string,
    targetCategory: string
  ): void {
    this.taskService
      .updateTaskOrder(task, this.boardId, sourceCategory, targetCategory)
      .subscribe(
        (res) => {
          // Emit socket event for real-time updates
          this.socketService.emitTaskUpdate({
            action: 'reorder',
            task: task,
            board: this.boardId,
          });
        },
        (err) => {
          console.error('Error updating task order:', err);
          this.fetchCategories(); // Rollback on error
        }
      );
  }

  getTasks() {
    this.taskService.getTasks(this.boardId).subscribe(
      (tasks: Task[]) => {
        // Store original unfiltered tasks first
        this.categories.forEach((category) => {
          this.originalTasks[category.id] = tasks
            .filter((task) => task.category.id === category.id)
            .sort((a, b) => a.order - b.order);
        });

        // Apply filters immediately if they exist, otherwise show all tasks
        if (this.currentFilters && this.currentFilters.length > 0) {
          this.categories.forEach((category) => {
            category.tasks = this.originalTasks[category.id].filter((task) => {
              return this.currentFilters!.every((filter) => {
                const result = filter.apply(task);
                return result;
              });
            });
            category.tasks.sort((a, b) => a.order - b.order);
          });
        } else {
          // Only assign all tasks if no filters exist
          this.categories.forEach((category) => {
            category.tasks = [...this.originalTasks[category.id]];
          });
        }

        // Loading complete
        this.isLoadingCategories = false;

        // Manually trigger change detection once, after filtering is applied
        this.cdr.detectChanges();
      },
      (error) => {
        console.error('Error:', error);
        this.isLoadingCategories = false;
        this.cdr.detectChanges();
      }
    );
  }

  createTask(category: Category) {
    this.showTaskPopUp = category.id;
  }

  deleteTask(task: Task) {
    this.taskService.deleteTask(task, this.boardId).subscribe(
      (res: any) => {},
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
      (categories) => {
        this.categories = categories;
        this.categories.sort((a, b) => a.order - b.order);

        // Get tasks for each category
        this.getTasks();

        // Manually trigger change detection
        this.cdr.detectChanges();
      },
      (error) => {
        console.error('Error:', error);
      }
    );
  }

  createCategory() {
    try {
      this.categoryService
        .createCategory(this.newCategoryName, this.boardId)
        .subscribe(
          (res: any) => {
            this.newCategoryName = '';
            this.fetchCategories();
          },
          (err) => {
            console.error('err: ', err);
            this.toastService.showToast(
              'error-toast',
              'Error',
              err.error.message
            );
          }
        );
    } catch (error: any) {
      console.error('Error creating category:', error);
      this.toastService.showToast('error-toast', 'Error', error.message);
    }
  }

  private updateCategoryOrders(): void {
    // Update the order of categories
    this.categories.forEach((category, index) => (category.order = index));
    // Save the updated orders to the backend
    this.saveCategoryOrders(this.categories);
  }

  private saveCategoryOrders(categories: Category[]): void {
    this.categoryService
      .updateCategoryOrders(categories, this.boardId)
      .subscribe(
        (res) => {},
        (err) => {
          console.error('Error updating category orders:', err);
        }
      );
  }

  startEditingCategory(category: Category) {
    this.categoryName = category.name;
    category.isEditing = true;
  }

  startFilteringCategory(category: Category) {
    category.isFiltering = true;
    this.categoryFilters[category.id] = '';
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

  filterTasks(category: Category) {
    if (!this.categoryFilters[category.id]) {
      // Just reset the tasks without closing the filter
      category.tasks = [...this.originalTasks[category.id]];
      return;
    }

    category.tasks = this.originalTasks[category.id].filter((task) =>
      task.labels.some((label) =>
        label.name
          ?.toLowerCase()
          .includes(this.categoryFilters[category.id].toLowerCase())
      )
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
    this.boardNameService.clearBoardName();

    // Clear filters when leaving the board
    this.filterService.clearFilters();

    // Clean up subscriptions
    this.subscriptions.forEach((sub) => sub.unsubscribe());
  }

  dragTask(value: boolean) {
    this.taskDragged = value;
  }

  toggleTaskCompletion(task: Task, event: Event) {
    event.stopPropagation(); // Prevent opening the edit dialog
    task.completed = !task.completed;

    this.taskService.updateTaskCompletion(task).subscribe(
      (res) => {
        // Task completion status updated successfully
        this.socketService.emitTaskUpdate({
          action: 'update',
          task: res,
          board: this.boardId,
        });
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
      const dueTime =
        dueDate.getHours() * 3600 +
        dueDate.getMinutes() * 60 +
        dueDate.getSeconds();
      const currentTime =
        this.today.getHours() * 3600 +
        this.today.getMinutes() * 60 +
        this.today.getSeconds();
      return dueTime <= currentTime ? 'red' : 'orange';
    }
    return dueDate > this.today ? 'green' : 'red';
  }

  toggleLabel(task: Task, label: Label) {
    if (!task.labels) {
      task.labels = [];
    }

    const labelIndex = task.labels.findIndex((l) => l.id === label.id);
    if (labelIndex === -1) {
      task.labels.push(label);
    } else {
      task.labels.splice(labelIndex, 1);
    }

    // Update task in backend
    this.taskService.updateTask(task, this.boardId).subscribe(
      (res) => {
        this.socketService.emitTaskUpdate({
          action: 'update',
          task: res,
          board: this.boardId,
        });
      },
      (err) => {
        console.error('Error updating task labels:', err);
      }
    );
  }

  openLabelsPopup(event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.showLabelsPopup = true;

    // Calculate position to avoid going off screen
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const popupWidth = 288; // w-72 = 18rem = 288px
    const popupHeight = 400; // approximate height

    this.labelsPopupX = Math.min(event.clientX, viewportWidth - popupWidth);
    this.labelsPopupY = Math.min(
      event.clientY + window.scrollY,
      viewportHeight - popupHeight
    );
  }

  updateTaskLabels(labels: Label[]): void {
    if (this.contextMenuTask) {
      this.contextMenuTask.labels = labels;
      this.taskService.updateTask(this.contextMenuTask, this.boardId).subscribe(
        (res) => {},
        (err) => {
          console.error('Error updating task labels:', err);
        }
      );
    }
  }

  isLabelSelected(label: Label, task: Task): boolean {
    return !!label.id && task.labels.some((l) => l.id === label.id);
  }

  handleLabelClick(label: Label, task: Task, event: Event): void {
    if (label.id) {
      this.toggleLabel(task, label);
      event.stopPropagation();
    }
  }

  //? Category context menu
  /**
   * Open the category context menu
   * @param event - The mouse event
   * @param category - The category
   */
  openCategoryContextMenu(event: MouseEvent, category: Category) {
    event.preventDefault();
    event.stopPropagation();

    this.contextDialogX = event.clientX;
    this.contextDialogY = event.clientY;

    this.contextDialogOptions = [
      {
        label: 'Add Task',
        action: () => this.createTask(category),
        icon: 'plus',
      },
      {
        label: 'Edit Category',
        action: () => this.startEditingCategory(category),
        icon: 'pencil_edit_01',
      },
      {
        label: 'Filter Tasks',
        action: () => this.startFilteringCategory(category),
        icon: 'filter',
      },
      {
        label: 'Delete Category',
        action: () => this.deleteCategory(category),
        icon: 'trash',
      },
      // Add more options as needed
    ];

    this.showContextDialog = true;
  }

  openTaskContextMenu(event: MouseEvent, task: Task) {
    event.preventDefault();
    event.stopPropagation();

    this.contextDialogX = event.clientX;
    this.contextDialogY = event.clientY;
    this.contextMenuTask = task;

    this.contextDialogOptions = [
      {
        label: 'Edit',
        action: () => this.openEditDialog(task),
        icon: 'pencil_edit_01',
      },
      {
        label: 'Delete',
        action: () => this.deleteTask(task),
        icon: 'trash',
      },
      {
        label: 'Labels',
        action: () => {
          const fakeEvent = new MouseEvent('click', {
            clientX: this.contextDialogX,
            clientY: this.contextDialogY,
          });
          this.showContextDialog = false;
          setTimeout(() => {
            this.openLabelsPopup(fakeEvent);
          }, 0);
        },
        icon: 'label',
      },
    ];

    this.showContextDialog = true;
  }

  fetchLabels() {
    if (this.boardId) {
      this.labelService.getLabelsByBoardId(this.boardId).subscribe(
        (labels) => {
          this.labels = labels;
        },
        (error) => {
          console.error('Error fetching labels:', error);
        }
      );
    }
  }

  getLabelName(labelId: string): string {
    const label = this.labels.find((l) => l.id === labelId);
    return label?.name || '';
  }

  openFilterPopup(event: MouseEvent) {
    event.preventDefault();
    event.stopPropagation();

    // Calculate position
    const buttonElement = event.target as HTMLElement;
    const rect = buttonElement.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const popupWidth = 320; // Approximate width

    this.filterPopupX = Math.min(rect.left, viewportWidth - popupWidth - 20);
    this.filterPopupY = rect.bottom + 10;

    // Make sure we have board data before opening filter
    if (!this.board || !this.board.members || this.board.members.length === 0) {
      this.boardService.getBoard(this.boardId).subscribe((board) => {
        this.board = board;
        this.showFilterPopup = true;
      });
    } else {
      this.showFilterPopup = true;
    }
    // Add this line to reset the view after opening the popup
    setTimeout(() => {
      this.currentFilterView = 'main';
    }, 0);
  }

  handleFilterChange(filters: FilterGroup[]) {
    // Only update if we have filters
    if (filters && filters.length > 0) {
      // Merge new filter groups with existing ones
      if (this.currentFilterGroups) {
        // Remove any existing groups with the same id
        const existingGroups = this.currentFilterGroups.filter(
          (existingGroup) =>
            !filters.some((newGroup) => newGroup.id === existingGroup.id)
        );
        console.log('Merging filter groups:', existingGroups, filters);
        this.currentFilterGroups = [...existingGroups, ...filters];
      } else {
        console.log('Setting filter groups:', filters);
        this.currentFilterGroups = filters;
      }

      // Update currentFilters for backward compatibility
      this.currentFilters = this.currentFilterGroups.flatMap(
        (group) => group.activeOptions || []
      );

      this.filterService.saveFiltersToStorage(
        this.boardId,
        this.currentFilterGroups
      );
      this.categories.forEach((category) => {
        category.tasks = this.originalTasks[category.id].filter((task) => {
          return this.currentFilterGroups!.every((group) => {
            // If group has no active options, consider it passed
            if (!group.activeOptions?.length) return true;

            // For labels and members, evaluate using the group's activeOptions directly
            // This ensures separate filter groups work correctly
            if (group.type === 'labels' || group.type === 'members') {
              const activeOptions = group.activeOptions;
              if (activeOptions.length === 0) return true;

              // Get the operator from the first option (all options in a group share the same operator)
              const operator = activeOptions[0].operator || 'is';

              if (activeOptions.length === 1) {
                // Single filter
                const option = activeOptions[0];
                if (group.type === 'labels') {
                  if (operator === 'is') {
                    return task.labels.some((l) => l.id === option.id);
                  }
                  if (operator === 'is not') {
                    return !task.labels.some((l) => l.id === option.id);
                  }
                } else if (group.type === 'members') {
                  if (operator === 'is') {
                    return (
                      task.members?.some((m) => m.id === option.id) || false
                    );
                  }
                  if (operator === 'is not') {
                    return !task.members?.some((m) => m.id === option.id);
                  }
                }
              } else {
                // Multiple filters in same group
                if (operator === 'is any of') {
                  if (group.type === 'labels') {
                    return task.labels.some((taskLabel) =>
                      activeOptions.some((filter) => filter.id === taskLabel.id)
                    );
                  } else if (group.type === 'members') {
                    return (
                      task.members?.some((taskMember) =>
                        activeOptions.some(
                          (filter) => filter.id === taskMember.id
                        )
                      ) || false
                    );
                  }
                } else if (operator === 'all') {
                  if (group.type === 'labels') {
                    return activeOptions.every((filter) =>
                      task.labels.some(
                        (taskLabel) => taskLabel.id === filter.id
                      )
                    );
                  } else if (group.type === 'members') {
                    return activeOptions.every((filter) =>
                      task.members?.some(
                        (taskMember) => taskMember.id === filter.id
                      )
                    );
                  }
                } else if (operator === 'is not') {
                  if (group.type === 'labels') {
                    return !task.labels.some((taskLabel) =>
                      activeOptions.some((filter) => filter.id === taskLabel.id)
                    );
                  } else if (group.type === 'members') {
                    return !task.members?.some((taskMember) =>
                      activeOptions.some(
                        (filter) => filter.id === taskMember.id
                      )
                    );
                  }
                }
              }
              return false;
            }

            // For other filter types, use the apply function
            return group.activeOptions.some((option) => option.apply(task));
          });
        });
        category.tasks.sort((a, b) => a.order - b.order);
      });
    }
  }

  handleFilterRemove(groupId: string) {
    // Remove from filter component
    const filterComponent = this.filterComponent;
    if (filterComponent) {
      filterComponent.removeFilterGroup(groupId);
    }

    // Remove from service
    this.filterService.removeFilter(groupId, this.boardId);

    // Update local state
    if (this.currentFilterGroups) {
      this.currentFilterGroups = this.currentFilterGroups.filter(
        (group) => group.id !== groupId
      );

      if (this.currentFilterGroups.length === 0) {
        this.clearAllFilters();
      } else {
        // Update tasks with remaining filters
        this.categories.forEach((category) => {
          category.tasks = this.originalTasks[category.id].filter((task) => {
            return this.currentFilterGroups!.every((group) => {
              if (!group.activeOptions?.length) return true;

              // For labels and members, evaluate using the group's activeOptions directly
              if (group.type === 'labels' || group.type === 'members') {
                const activeOptions = group.activeOptions;
                if (activeOptions.length === 0) return true;

                const operator = activeOptions[0].operator || 'is';

                if (activeOptions.length === 1) {
                  const option = activeOptions[0];
                  if (group.type === 'labels') {
                    if (operator === 'is') {
                      return task.labels.some((l) => l.id === option.id);
                    }
                    if (operator === 'is not') {
                      return !task.labels.some((l) => l.id === option.id);
                    }
                  } else if (group.type === 'members') {
                    if (operator === 'is') {
                      return (
                        task.members?.some((m) => m.id === option.id) || false
                      );
                    }
                    if (operator === 'is not') {
                      return !task.members?.some((m) => m.id === option.id);
                    }
                  }
                } else {
                  if (operator === 'is any of') {
                    if (group.type === 'labels') {
                      return task.labels.some((taskLabel) =>
                        activeOptions.some(
                          (filter) => filter.id === taskLabel.id
                        )
                      );
                    } else if (group.type === 'members') {
                      return (
                        task.members?.some((taskMember) =>
                          activeOptions.some(
                            (filter) => filter.id === taskMember.id
                          )
                        ) || false
                      );
                    }
                  } else if (operator === 'all') {
                    if (group.type === 'labels') {
                      return activeOptions.every((filter) =>
                        task.labels.some(
                          (taskLabel) => taskLabel.id === filter.id
                        )
                      );
                    } else if (group.type === 'members') {
                      return activeOptions.every((filter) =>
                        task.members?.some(
                          (taskMember) => taskMember.id === filter.id
                        )
                      );
                    }
                  } else if (operator === 'is not') {
                    if (group.type === 'labels') {
                      return !task.labels.some((taskLabel) =>
                        activeOptions.some(
                          (filter) => filter.id === taskLabel.id
                        )
                      );
                    } else if (group.type === 'members') {
                      return !task.members?.some((taskMember) =>
                        activeOptions.some(
                          (filter) => filter.id === taskMember.id
                        )
                      );
                    }
                  }
                }
                return false;
              }

              // For other filter types, use the apply function
              return group.activeOptions.some((option) => option.apply(task));
            });
          });
          category.tasks.sort((a, b) => a.order - b.order);
        });

        // Save updated filters
        this.filterService.saveFiltersToStorage(
          this.boardId,
          this.currentFilterGroups
        );
      }
    }
  }

  clearAllFilters() {
    this.currentFilters = null;
    this.currentFilterGroups = null;
    this.showFilterPopup = false;
    this.filterService.clearFilters(); // Clear service state first
    this.filterService.clearStoredFilters(this.boardId); // Then clear storage

    this.categories.forEach((category) => {
      category.tasks = [...this.originalTasks[category.id]];
      category.tasks.sort((a, b) => a.order - b.order);
    });
  }

  handleFilterClick(event: {
    type: FilterType;
    groupId: string;
    event: MouseEvent;
    customRange?: { start: Date | null; end: Date | null };
  }) {
    this.currentFilterView = event.type;
    this.editingGroupId = event.groupId;

    if (event.customRange) {
      // Only show date range picker, not the filter popup
      this.filterComponent.showDateRangePicker = true;
      this.filterComponent.selectedCustomRange = {
        start: new Date(event.customRange.start!),
        end: new Date(event.customRange.end!),
      };
      this.filterComponent.currentView = event.type;

      // Position the date range picker
      const rect = (event.event.target as HTMLElement).getBoundingClientRect();
      const viewportWidth = window.innerWidth;
      const dateRangeWidth = 300; // Width of date range picker

      // Ensure the date range picker stays within viewport
      this.filterComponent.dateRangeX = Math.min(
        rect.right + 10,
        viewportWidth - dateRangeWidth - 20
      );
      this.filterComponent.dateRangeY = rect.top;
      return;
    }

    this.openFilterPopup(event.event);
  }

  toggleFilterOperator(data: { type: FilterType; filter: FilterOption }) {
    if (!this.currentFilterGroups) return;

    this.filterService.toggleFilterOperator(data.filter);

    // const group = this.currentFilterGroups.find((g) =>
    //   g.activeOptions?.some((opt) => opt.id === data.filter.id)
    // );
    // if (group && group.activeOptions) {
    //   const option = group.activeOptions.find(
    //     (opt) => opt.id === data.filter.id
    //   );
    //   if (option) {
    //     option.operator = data.filter.operator;
    //     this.handleFilterChange(this.currentFilterGroups);
    //   }
    // }
  }

  openDisplayPopup(event: MouseEvent) {
    event.preventDefault();
    event.stopPropagation();

    const button = event.currentTarget as HTMLElement;
    const buttonRect = button.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const popupWidth = 256; // w-64 = 16rem = 256px

    // Calculate position to avoid going off screen
    this.displayPopupX = Math.min(
      buttonRect.left,
      viewportWidth - popupWidth - 20
    );
    this.displayPopupY = buttonRect.bottom + 5;

    this.showDisplayPopup = true;
  }

  openTaskPropertiesPopup(event: MouseEvent, task: Task) {
    event.preventDefault();
    event.stopPropagation();

    const button = event.currentTarget as HTMLElement;
    const buttonRect = button.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const popupWidth = 200; // Approximate width of the popup

    this.taskPropertiesPopupX = Math.min(
      buttonRect.right + 5,
      viewportWidth - popupWidth - 20
    );
    this.taskPropertiesPopupY = buttonRect.top;
    this.taskPropertiesPopupTask = task;
  }

  closeTaskPropertiesPopup() {
    this.taskPropertiesPopupTask = null;
  }

  trackByCategory(index: number, category: Category): string {
    return category.id;
  }

  trackByTask(index: number, task: Task): string {
    return task.id;
  }
}
