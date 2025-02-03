import {
  Component,
  EventEmitter,
  Input,
  Output,
  ElementRef,
  HostListener,
  OnInit,
} from '@angular/core';
import { Task } from 'src/app/models/task.model';
import { Label } from 'src/app/models/label.model';
import {
  FilterOption,
  FilterGroup,
  FilterType,
  FILTER_GROUPS,
} from 'src/app/models/filter.model';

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
export class FilterComponent implements OnInit {
  @Input() visible = false;
  @Input() position = { x: 0, y: 0 };
  @Input() availableLabels: Label[] = [];
  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() filterChange = new EventEmitter<FilterOption[]>();

  filterGroups: FilterGroup[] = FILTER_GROUPS;
  activeFilters: FilterOption[] = [];
  currentView: FilterType | 'main' = 'main';

  @Input() initialView: 'main' | 'labels' | 'dueDate' = 'main';

  constructor(private elementRef: ElementRef) {}

  @HostListener('document:click', ['$event'])
  handleClickOutside(event: MouseEvent) {
    setTimeout(() => {
      if (!this.elementRef.nativeElement.contains(event.target)) {
        this.close();
      }
    }, 0);
  }

  ngOnInit() {
    this.initializeLabelFilters();
  }

  initializeLabelFilters() {
    const labelGroup = this.filterGroups.find((g) => g.type === 'labels');
    if (labelGroup && this.availableLabels) {
      labelGroup.options = this.availableLabels
        .filter((label) => label.id)
        .map((label) => ({
          id: label.id!,
          label: label.name!,
          type: 'labels' as FilterType,
          value: label,
          active: false,
        }));
    }
  }

  toggleFilter(option: FilterOption) {
    const group = this.filterGroups.find((g) => g.type === option.type);
    if (!group) return;

    if (group.multiSelect) {
      option.active = !option.active;
    } else {
      group.options.forEach((opt) => (opt.active = opt === option));
    }

    this.updateActiveFilters();
  }

  updateActiveFilters() {
    this.activeFilters = this.filterGroups
      .flatMap((group) => group.options)
      .filter((option) => option.active);
    this.filterChange.emit(this.activeFilters);
  }

  ngOnChanges() {
    if (this.visible) {
      this.currentView = this.initialView;
    }
    if (this.availableLabels) {
      this.initializeLabelFilters();
    }
  }

  showView(view: 'main' | 'labels' | 'dueDate') {
    this.currentView = view;
  }

  applyFilters() {
    this.filterChange.emit(this.activeFilters);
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
    const index = this.activeFilters.findIndex(
      (filter) => filter.id === labelId
    );
    if (index === -1) {
      this.activeFilters.push({
        id: labelId,
        label: labelId,
        type: 'labels',
        value: this.availableLabels.find((l) => l.id === labelId)!,
        active: true,
      });
    } else {
      this.activeFilters[index].active = !this.activeFilters[index].active;
    }
    this.updateActiveFilters();
  }

  selectDueDate(
    type: 'past' | 'today' | 'tomorrow' | 'threeDays' | 'week' | 'custom'
  ) {
    const dueDateGroup = this.filterGroups.find((g) => g.type === 'dueDate');
    if (dueDateGroup) {
      dueDateGroup.options.forEach((opt) => (opt.active = opt.id === type));
    }
    this.updateActiveFilters();
  }

  hasActiveOptions(group: FilterGroup): boolean {
    return group.options.some((opt) => opt.active);
  }

  getActiveOptionsCount(group: FilterGroup): number {
    return group.options.filter((opt) => opt.active).length;
  }
}
