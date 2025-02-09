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

  @Input() editingGroupId: string | null = null;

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

    // Find group by type
    const group = this.filterGroups.find((g) => g.type === option.type);
    console.log('Group:', group);
    if (!group) return;

    // Initialize activeOptions array if it doesn't exist
    if (!group.activeOptions) {
      group.activeOptions = [];
    }

    // Use editingGroupId if we're editing an existing filter
    if (this.editingGroupId) {
      group.id = this.editingGroupId;
    } else if (!group.id) {
      // Only generate new ID if we don't have one and we're not editing
      group.id = `filter_${Date.now()}_${Math.random()
        .toString(36)
        .substr(2, 9)}`;
    }

    // Now use the group's ID for all operations
    if (group.multiSelect) {
      option.active = !option.active;
      option.groupId = group.id;

      // Update activeOptions
      if (option.active) {
        group.activeOptions.push({ ...option });
      } else {
        group.activeOptions = group.activeOptions.filter(
          (opt) => opt.id !== option.id
        );
      }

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
          group.activeOptions = [{ ...opt }];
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

    // Get active filters from current groups
    const currentActiveFilters = this.filterGroups.flatMap((group) =>
      group.options
        .filter((option) => option.active)
        .map((option) => ({
          ...option,
          groupId: group.id,
          operator: option.operator || 'is',
        }))
    );

    // Get active filters from existing groups
    const existingActiveFilters = this.existingFilterGroups.flatMap(
      (group) =>
        group.activeOptions?.map((option) => ({
          ...option,
          groupId: group.id,
          operator: option.operator || 'is',
        })) || []
    );

    // Only combine filters with different groupIds
    const combinedFilters = [
      ...existingActiveFilters.filter(
        (existingFilter) =>
          !currentActiveFilters.some(
            (currentFilter) => currentFilter.groupId === existingFilter.groupId
          )
      ),
      ...currentActiveFilters,
    ];

    console.log('Existing active filters:', existingActiveFilters);
    console.log('Current active filters:', currentActiveFilters);
    this.activeFilters = combinedFilters;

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

          if (activeFiltersForType.length > 0) {
            // Find the existing group using the groupId from the first filter
            const groupId = activeFiltersForType[0].groupId;
            const existingGroup = this.existingFilterGroups.find(
              (g) => g.id === groupId
            );

            if (existingGroup) {
              // Find the corresponding filter group and update its state
              const currentGroup = this.filterGroups.find(
                (g) => g.type === this.currentView
              );
              if (currentGroup) {
                // Copy the ID from existing group
                currentGroup.id = existingGroup.id;

                // Reset all options first
                currentGroup.options.forEach((opt) => (opt.active = false));

                // Set active state for matching filters
                existingGroup.activeOptions?.forEach((activeOpt) => {
                  const option = currentGroup.options.find(
                    (o) => o.id === activeOpt.id
                  );
                  if (option) {
                    option.active = true;
                    option.operator = activeOpt.operator;
                  }
                });
              }
            }
          }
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

    if (view !== 'main') {
      const group = this.filterGroups.find((g) => g.type === view);
      if (group) {
        if (this.editingGroupId) {
          // Editing specific existing filter - use the passed groupId
          group.id = this.editingGroupId;

          // Find and apply the existing filter state
          const existingGroup = this.existingFilterGroups.find(
            (g) => g.id === this.editingGroupId
          );
          if (existingGroup) {
            group.options.forEach((opt) => (opt.active = false));
            existingGroup.activeOptions?.forEach((activeOpt) => {
              const option = group.options.find((o) => o.id === activeOpt.id);
              if (option) {
                option.active = true;
                option.operator = activeOpt.operator;
              }
            });
          }
        } else {
          // Creating new filter - generate new ID
          group.id = `filter_${Date.now()}_${Math.random()
            .toString(36)
            .substr(2, 9)}`;
          console.log(`Generated new ID for group ${group.type}:`, group.id);
          group.options.forEach((opt) => (opt.active = false));
        }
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

    // Save all groups with active filters to existingFilterGroups
    this.filterGroups.forEach((group) => {
      const hasActiveFilters = group.options.some((opt) => opt.active);
      if (hasActiveFilters) {
        // Check if a group with this ID already exists
        const existingGroupIndex = this.existingFilterGroups.findIndex(
          (g) => g.id === group.id
        );

        // Create a copy of the group with its active options
        const groupCopy = {
          ...group,
          activeOptions: group.options
            .filter((opt) => opt.active)
            .map((opt) => ({ ...opt })),
        };

        if (existingGroupIndex !== -1) {
          // Update existing group
          this.existingFilterGroups[existingGroupIndex] = groupCopy;
        } else {
          // Add new group
          this.existingFilterGroups.push(groupCopy);
        }

        console.log(`Updated existingFilterGroups:`, this.existingFilterGroups);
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

    // Reset all options and activeOptions
    this.filterGroups.forEach((group) => {
      group.activeOptions = [];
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

          // Add to activeOptions
          if (!group.activeOptions) {
            group.activeOptions = [];
          }
          group.activeOptions.push({ ...option });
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
    // Only handle clicks if the popup is visible
    if (!this._visible) return;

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
