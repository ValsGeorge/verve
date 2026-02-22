import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
} from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { take } from 'rxjs/operators';
import { Category } from 'src/app/models/category.model';
import { Task } from 'src/app/models/task.model';
import { CategoryService } from 'src/app/services/category/category.service';
import { ModalPanelService } from 'src/app/services/modal-panel/modal-panel.service';
import { TaskService } from 'src/app/services/task/task.service';
import { TimerTasksService } from 'src/app/services/timer-tasks/timer-tasks.service';

@Component({
  selector: 'app-task-to-timer',
  templateUrl: './task-to-timer.component.html',
  styleUrl: './task-to-timer.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskToTimerComponent implements OnChanges {
  @Input() visible = false;
  @Input() boardId: string | undefined;

  @Output() close = new EventEmitter<void>();
  @Output() tasksSelected = new EventEmitter<Task[]>();

  tasks: Task[] = [];
  categories: Category[] = [];
  tasksByCategory: { category: Category; tasks: Task[] }[] = [];
  searchTerm = '';
  selectedTaskIds: Set<string> = new Set();

  constructor(
    private taskService: TaskService,
    private categoryService: CategoryService,
    private route: ActivatedRoute,
    private modalPanelService: ModalPanelService,
    private timerTasksService: TimerTasksService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['visible']?.currentValue === true) {
      this.searchTerm = '';
      this.selectedTaskIds.clear();
      // Pre-select tasks already in the timer queue
      for (const task of this.timerTasksService.tasks) {
        this.selectedTaskIds.add(task.id);
      }
      this.loadTasks();
    }
  }

  closePopUp(): void {
    this.searchTerm = '';
    this.selectedTaskIds.clear();
    this.close.emit();
    this.cdr.markForCheck();
  }

  confirmSelection(): void {
    const selectedTasks = this.tasks.filter((t) => this.selectedTaskIds.has(t.id));
    this.tasksSelected.emit(selectedTasks);
    this.closePopUp();
  }

  toggleTaskSelection(task: Task): void {
    if (this.selectedTaskIds.has(task.id)) {
      this.selectedTaskIds.delete(task.id);
    } else {
      this.selectedTaskIds.add(task.id);
    }
    this.cdr.markForCheck();
  }

  isTaskSelected(task: Task): boolean {
    return this.selectedTaskIds.has(task.id);
  }

  loadTasks(): void {
    const boardId =
      this.boardId ?? this.route.snapshot.params['boardId'];
    if (!boardId) {
      this.modalPanelService
        .getPanelState()
        .pipe(take(1))
        .subscribe((panelState) => {
          if (panelState.data?.boardId) {
            this.fetchTasksAndCategories(panelState.data.boardId);
          } else {
            this.tasksByCategory = [];
            this.cdr.markForCheck();
          }
        });
    } else {
      this.fetchTasksAndCategories(boardId);
    }
  }

  private fetchTasksAndCategories(boardId: string): void {
    this.categoryService.getCategories(boardId).subscribe({
      next: (categories: Category[]) => {
        this.categories = categories.sort((a, b) => a.order - b.order);
        this.taskService.getTasksForBoard$(boardId).subscribe({
          next: (tasks: Task[]) => {
            this.tasks = Array.isArray(tasks) ? tasks : [];
            this.filterAndGroupTasks();
            this.cdr.markForCheck();
          },
          error: (err) => console.error('Error fetching tasks:', err),
        });
      },
      error: (error) => {
        console.error('Error fetching categories:', error);
      },
    });
  }

  filterAndGroupTasks(): void {
    let filteredTasks = this.tasks;
    if (this.searchTerm.trim()) {
      const searchLower = this.searchTerm.toLowerCase().trim();
      filteredTasks = this.tasks.filter((task) =>
        task.title.toLowerCase().includes(searchLower),
      );
    }

    this.tasksByCategory = this.categories
      .map((category) => ({
        category,
        tasks: filteredTasks
          .filter((task) => task.category.id === category.id)
          .sort((a, b) => a.order - b.order),
      }))
      .filter((group) => group.tasks.length > 0);

    this.cdr.markForCheck();
  }

  onSearchChange(): void {
    this.filterAndGroupTasks();
  }
}
