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
  @Input() set visible(value: boolean) {
    if (this._visible !== value) {
      this._visible = value;
      if (!value) {
        // Reset view when closing
        setTimeout(() => {
          this.currentView = 'main';
        }, 100);
      } else {
        // Generate new IDs when opening
        this.filterGroups.forEach((group) => {
          group.id = `filter_${Date.now()}_${Math.random()
            .toString(36)
            .substr(2, 9)}`;
          console.log(`Generated new ID for group ${group.type}:`, group.id);
        });
      }
    }
  }
  get visible(): boolean {
    return this._visible;
  }
  private _visible: boolean = false;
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

  existingFilterGroups: FilterGroup[] = [];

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
    console.log('Toggling filter:', option);
    // Find group by type first to get the ID
    const group = this.filterGroups.find((g) => g.type === option.type);
    console.log('Group:', group);
    if (!group) return;

    // Now use the group's ID for all operations
    if (group.multiSelect) {
      option.active = !option.active;
      // Assign the group ID to the option
      option.groupId = group.id;
      console.log(
        'Multi-select filter toggled:',
        option.label,
        'is now',
        option.active,
        'groupId:',
        option.groupId
      );
    } else {
      group.options.forEach((opt) => {
        opt.active = opt === option;
        if (opt.active) {
          opt.groupId = group.id;
          console.log(
            'Single-select filter selected:',
            opt.label,
            'groupId:',
            opt.groupId
          );
        }
      });
    }

    this.updateActiveFilters();
  }

  updateActiveFilters() {
    console.log('Updating active filters...');
    this.activeFilters = this.filterGroups.flatMap((group) =>
      group.options
        .filter((option) => option.active)
        .map((option) => ({
          ...option,
          groupId: group.id, // Include the group ID
          operator: option.operator || 'is',
        }))
    );

    console.log('New active filters:', this.activeFilters);
    this.filterChange.emit(this.activeFilters);
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['visible']) {
      if (changes['visible'].currentValue === true) {
        // Opening the filter
        this.currentView = this.initialView;

        // If editing an existing filter, sync the active states
        if (this.currentView !== 'main' && this.currentFilters) {
          const activeFiltersForType = this.currentFilters.filter(
            (f) => f.type === this.currentView
          );

          // Reset all options first
          this.filterGroups.forEach((group) => {
            if (group.type === this.currentView) {
              group.options.forEach((opt) => (opt.active = false));
            }
          });

          // Set active state for matching filters
          activeFiltersForType.forEach((filter) => {
            const group = this.filterGroups.find((g) => g.type === filter.type);
            if (group) {
              const option = group.options.find((o) => o.id === filter.id);
              if (option) {
                option.active = true;
                option.operator = filter.operator;
              }
            }
          });
        }
      }
    }

    if (changes['currentFilters']) {
      this.syncFiltersFromInput();
    }

    if (changes['availableLabels']?.currentValue) {
      this.initializeLabelFilters();
      this.syncFiltersFromInput();
    }
  }

  showView(view: FilterType | 'main') {
    this.currentView = view;

    // Reset active states if opening a new filter
    if (
      view !== 'main' &&
      (!this.currentFilters ||
        !this.currentFilters.some((f) => f.type === view))
    ) {
      const group = this.filterGroups.find((g) => g.type === view);
      if (group) {
        group.options.forEach((opt) => (opt.active = false));
      }
    }
  }

  applyFilters() {
    this.filterChange.emit(this.activeFilters);
  }

  applyAndClose() {
    this.applyFilters();
    this.close();
  }

  close() {
    console.log('Closing filter');

    // Save groups with active filters to existingFilterGroups
    this.filterGroups.forEach((group) => {
      const hasActiveFilters = group.options.some((opt) => opt.active);
      if (hasActiveFilters) {
        if (!this.existingFilterGroups.some((g) => g.id === group.id)) {
          this.existingFilterGroups.push({ ...group });
          console.log(`Added group to existingFilterGroups:`, group);
        }
      }
    });

    // Emit current active filters
    this.updateActiveFilters();

    this.visible = false;
    this.visibleChange.emit(false);
  }

  goToMain() {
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
    console.log('Syncing filters from input:', this.currentFilters);

    // Reset all options
    this.filterGroups.forEach((group) => {
      group.options.forEach((option) => {
        option.active = false;
        option.operator = 'is';
        option.groupId = undefined;
      });
    });

    if (!this.currentFilters) {
      console.log('No current filters, resetting to empty');
      this.activeFilters = [];
      return;
    }

    // Set active state and operator from currentFilters
    this.currentFilters.forEach((filter) => {
      const group = this.filterGroups.find((g) => g.type === filter.type);
      if (group) {
        const option = group.options.find((o) => o.id === filter.id);
        if (option) {
          console.log(
            'Setting filter active:',
            option.label,
            'with operator:',
            filter.operator,
            'groupId:',
            filter.groupId
          );
          option.active = true;
          option.operator = filter.operator;
          option.groupId = filter.groupId;
        }
      }
    });

    this.activeFilters = [...this.currentFilters];
    console.log(
      'Finished syncing filters, active filters:',
      this.activeFilters
    );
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
