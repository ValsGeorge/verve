import {
  Component,
  EventEmitter,
  Input,
  Output,
  OnInit,
  SimpleChanges,
  HostListener,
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
  @Input() visible: boolean = false;
  @Input() x: number = 0;
  @Input() y: number = 0;
  @Input() availableLabels: Label[] = [];
  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() filterChange = new EventEmitter<FilterOption[]>();

  filterGroups: FilterGroup[] = FILTER_GROUPS;
  activeFilters: FilterOption[] = [];
  currentView: FilterType | 'main' = 'main';

  @Input() initialView: FilterType | 'main' = 'main';
  @Input() currentFilters: FilterOption[] | null = null;

  constructor() {}

  ngOnInit() {
    this.initializeLabelFilters();
    this.syncFiltersFromInput();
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
          apply: (task: Task) => {
            return task.labels.some((l) => l.id === label.id);
          },
        }));
    }
  }

  toggleFilter(option: FilterOption) {
    const group = this.filterGroups.find((g) => g.type === option.type);
    if (!group) return;

    if (group.multiSelect) {
      option.active = !option.active;
    } else {
      group.options.forEach((opt) => {
        opt.active = opt === option;
      });
    }

    this.updateActiveFilters();
  }

  updateActiveFilters() {
    this.activeFilters = this.filterGroups
      .flatMap((group) => group.options)
      .filter((option) => option.active);

    // Always emit the filters, even if empty
    this.filterChange.emit(this.activeFilters);
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['currentFilters']) {
      if (!changes['currentFilters'].currentValue) {
        this.filterGroups.forEach((group) => {
          group.options.forEach((option) => {
            option.active = false;
          });
        });
        this.activeFilters = [];
      } else {
        this.syncFiltersFromInput();
      }
    }

    if (changes['availableLabels'] && changes['availableLabels'].currentValue) {
      this.initializeLabelFilters();
      if (this.currentFilters) {
        this.syncFiltersFromInput();
      }
    }

    if (changes['visible'] && changes['visible'].currentValue) {
      this.currentView = this.initialView;
    }
  }

  showView(view: 'main' | 'labels' | 'dueDate') {
    this.currentView = view;
  }

  applyFilters() {
    this.filterChange.emit(this.activeFilters);
  }

  applyAndClose() {
    this.currentView = 'main';
    this.applyFilters();
    this.close();
  }

  close() {
    // Reset filters when closing
    this.filterGroups.forEach((group) => {
      group.options.forEach((option) => {
        option.active = false;
      });
    });
    this.currentView = 'main';
    this.activeFilters = [];
    this.visible = false;
    this.visibleChange.emit(false);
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
        apply: (task: Task) => {
          return task.labels.some((l) => l.id === labelId);
        },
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

  syncFiltersFromInput() {
    this.filterGroups.forEach((group) => {
      group.options.forEach((option) => {
        option.active = false;
      });
    });

    if (!this.currentFilters) {
      this.activeFilters = [];
      return;
    }

    this.currentFilters.forEach((activeFilter) => {
      this.filterGroups.forEach((group) => {
        if (group.type === activeFilter.type) {
          const option = group.options.find((o) => o.id === activeFilter.id);
          if (option) {
            option.active = true;
          }
        }
      });
    });

    this.activeFilters = this.filterGroups
      .flatMap((group) => group.options)
      .filter((option) => option.active)
      .map((option) => ({
        ...option,
        active: true,
      }));
  }

  @HostListener('document:click', ['$event'])
  handleClickOutside(event: MouseEvent) {
    // Get the clicked element
    const clickedElement = event.target as HTMLElement;

    // Check if the click was outside the filter component
    if (
      !clickedElement.closest('.filter-container') &&
      !clickedElement.closest('[data-filter-trigger]')
    ) {
      this.close();
    }
  }
}
