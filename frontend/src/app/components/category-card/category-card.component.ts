import {
  Component,
  Input,
  Output,
  EventEmitter,
  ChangeDetectionStrategy,
} from '@angular/core';
import { CdkDragDrop } from '@angular/cdk/drag-drop';
import { Category } from 'src/app/models/category.model';
import { Task } from 'src/app/models/task.model';
import { TaskPropertiesVisibility } from 'src/app/services/display/display.service';

@Component({
  selector: 'app-category-card',
  templateUrl: './category-card.component.html',
  styleUrls: ['./category-card.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CategoryCardComponent {
  @Input({ required: true }) category!: Category;
  @Input() unfilteredTasks: Task[] = [];
  @Input() connectedListIds: string[] = [];
  @Input() taskDragged = false;
  @Input() showCompactView = false;
  @Input() taskPropertiesVisibility!: TaskPropertiesVisibility;
  @Input() today!: Date;

  @Output() addTask = new EventEmitter<Category>();
  @Output() editCategoryName = new EventEmitter<{
    category: Category;
    newName: string;
  }>();
  @Output() deleteCategoryRequested = new EventEmitter<Category>();
  @Output() categoryContextMenuRequested = new EventEmitter<{
    event: MouseEvent;
    category: Category;
  }>();
  @Output() taskContextMenuRequested = new EventEmitter<{
    event: MouseEvent;
    task: Task;
  }>();
  @Output() taskOpened = new EventEmitter<Task>();
  @Output() taskDragStateChanged = new EventEmitter<boolean>();
  @Output() taskDropped = new EventEmitter<CdkDragDrop<Task[]>>();
  @Output() taskCompletionToggled = new EventEmitter<{
    task: Task;
    event: Event;
  }>();
  @Output() taskPropertiesOpened = new EventEmitter<{
    event: MouseEvent;
    task: Task;
  }>();
  @Output() closeContextMenuRequested = new EventEmitter<void>();

  categoryNameDraft = '';
  filterText = '';
  sortTaskPredicate = () => true;

  /**
   * Fully local, no output round trip: only ever writes this.category.tasks,
   * never a sibling category's array, so OnPush's "local event" auto-dirty-marking
   * covers it safely.
   */
  applyLocalFilter(): void {
    this.category.tasks = this.filterText
      ? this.unfilteredTasks.filter((t) =>
          t.labels.some((l) =>
            l.name?.toLowerCase().includes(this.filterText.toLowerCase())
          )
        )
      : [...this.unfilteredTasks];
  }

  startEditingCategory(): void {
    this.categoryNameDraft = this.category.name;
    this.category.isEditing = true;
  }

  confirmEditCategory(): void {
    this.editCategoryName.emit({
      category: this.category,
      newName: this.categoryNameDraft,
    });
  }

  // Named method (not an inline template arrow), so the existing "construct a
  // fake CdkDragDrop, call the handler directly" test convention keeps working.
  onTaskDropped(event: CdkDragDrop<Task[]>): void {
    this.taskDropped.emit(event);
  }

  trackByTask(index: number, task: Task): string {
    return task.id;
  }
}
