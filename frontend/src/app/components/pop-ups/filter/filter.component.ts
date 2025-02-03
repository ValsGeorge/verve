import {
  Component,
  EventEmitter,
  Input,
  Output,
  ElementRef,
  HostListener,
} from '@angular/core';
import { Task } from 'src/app/models/task.model';
import { Label } from 'src/app/models/label.model';

export interface FilterOptions {
  labels: string[];
  dueDate: {
    type:
      | 'past'
      | 'today'
      | 'tomorrow'
      | 'threeDays'
      | 'week'
      | 'custom'
      | null;
    customDate?: Date;
  };
  completed: boolean | null;
  sortBy: 'createdAt' | 'updatedAt' | 'dueDate' | null;
  sortDirection: 'asc' | 'desc';
}

@Component({
  selector: 'app-filter',
  templateUrl: './filter.component.html',
  styleUrls: ['./filter.component.scss'],
})
export class FilterComponent {
  @Input() visible: boolean = false;
  @Input() position: { x: number; y: number } = { x: 0, y: 0 };
  @Input() availableLabels: Label[] = [];
  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() filterChange = new EventEmitter<FilterOptions>();

  @Input() initialView: 'main' | 'labels' | 'dueDate' = 'main';

  currentView: 'main' | 'labels' | 'dueDate' = 'main';
  selectedLabels: string[] = [];

  filterOptions: FilterOptions = {
    labels: [],
    dueDate: { type: null },
    completed: null,
    sortBy: null,
    sortDirection: 'asc',
  };

  dueDateOptions = ['past', 'today', 'tomorrow', 'threeDays', 'week'] as const;

  constructor(private elementRef: ElementRef) {}

  @HostListener('document:click', ['$event'])
  handleClickOutside(event: MouseEvent) {
    setTimeout(() => {
      if (!this.elementRef.nativeElement.contains(event.target)) {
        this.close();
      }
    }, 0);
  }

  ngOnChanges() {
    if (this.visible) {
      this.currentView = this.initialView;
    }
  }

  showView(view: 'main' | 'labels' | 'dueDate') {
    this.currentView = view;
  }

  applyFilters() {
    this.filterChange.emit(this.filterOptions);
  }

  applyAndClose() {
    this.applyFilters();
    this.close();
  }

  close() {
    this.visible = false;
    this.visibleChange.emit(false);
    this.currentView = 'main';
  }

  toggleLabel(labelId: string | undefined) {
    if (!labelId) return;
    const index = this.filterOptions.labels.indexOf(labelId);
    if (index === -1) {
      this.filterOptions.labels.push(labelId);
    } else {
      this.filterOptions.labels.splice(index, 1);
    }
    this.applyFilters();
  }

  selectDueDate(
    type: 'past' | 'today' | 'tomorrow' | 'threeDays' | 'week' | 'custom'
  ) {
    this.filterOptions.dueDate.type = type;
    if (type !== 'custom') {
      this.filterOptions.dueDate.customDate = undefined;
    }
    this.applyFilters();
  }
}
