import {
  Component,
  EventEmitter,
  Input,
  Output,
  OnInit,
  OnDestroy,
  SimpleChanges,
  HostListener,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
} from '@angular/core';
import { Task } from 'src/app/models/task.model';
import { Label } from 'src/app/models/label.model';
import { User } from 'src/app/models/user.model';
import {
  FilterOption,
  FilterGroup,
  FilterType,
  FILTER_GROUPS,
  FilterOperator,
} from 'src/app/models/filter.model';
import { FilterService } from 'src/app/services/filter/filter.service';
import { Subscription } from 'rxjs';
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
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FilterComponent implements OnInit, OnDestroy {
  @Input() set visible(value: boolean) {
    if (this._visible !== value) {
      this._visible = value;
      if (!value && !this.showDateRangePicker) {
        // Reset view and editingGroupId when closing, but preserve selectedCustomRange
        const savedRange = { ...this.selectedCustomRange };
        setTimeout(() => {
          this.currentView = 'main';
          this.editingGroupId = null;
          // Restore the selectedCustomRange after resetting
          if (savedRange.start && savedRange.end) {
            this.selectedCustomRange = {
              start: new Date(savedRange.start),
              end: new Date(savedRange.end),
            };
          }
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
  @Input() set boardMembers(value: User[]) {
    this._boardMembers = value;
    // Re-initialize member filters whenever board members change
    if (value && value.length > 0) {
      this.initializeMemberFilters();
    }
  }
  get boardMembers(): User[] {
    return this._boardMembers;
  }
  private _boardMembers: User[] = [];
  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() filterChange = new EventEmitter<FilterOption[]>();

  filterGroups: FilterGroup[] = FILTER_GROUPS;
  activeFilterGroups: FilterGroup[] = [];
  currentView: FilterType | 'main' = 'main';

  @Input() initialView: FilterType | 'main' = 'main';
  @Input() currentFilters: FilterOption[] | null = null;

  existingFilterGroups: FilterGroup[] = [];

  @Input() editingGroupId: string | null = null; // Keep for backward compatibility

  showDateRangePicker = false;
  selectedCustomRange: { start: Date | null; end: Date | null } = {
    start: null,
    end: null,
  };

  dateRangeX = 0;
  dateRangeY = 0;

  // Add a map to store custom ranges by group ID
  private customRangesByGroup: Map<
    string,
    { start: Date | null; end: Date | null }
  > = new Map();

  // Add this property to store temporary text value
  private tempTextValue: string = '';

  private originalTextValue: string = '';

  // Subscription for editing state
  private editingStateSubscription?: Subscription;

  // Helper methods to filter groups
  getContainGroups(): FilterGroup[] {
    return this.filterGroups.filter((g) =>
      ['labels', 'text', 'members'].includes(g.type)
    );
  }

  getDateGroups(): FilterGroup[] {
    return this.filterGroups.filter((g) =>
      ['dueDate', 'createdAt', 'updatedAt'].includes(g.type)
    );
  }

  constructor(
    private filterService: FilterService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.initializeLabelFilters();
    this.initializeMemberFilters();
    if (this.currentFilters) {
      this.existingFilterGroups = this.filterGroups
        .filter((group) =>
          this.currentFilters!.some((filter) => filter.type === group.type)
        )
        .map((group) => ({
          ...group,
          id: this.currentFilters!.find((f) => f.type === group.type)?.groupId,
          activeOptions: this.currentFilters!.filter(
            (f) => f.type === group.type
          ),
        }));
    }

    // Subscribe to editing state from service
    this.editingStateSubscription = this.filterService.editingState$.subscribe(
      (editingState) => {
        if (editingState.isEditing && editingState.groupId) {
          // Update editing state
          this.editingGroupId = editingState.groupId;
          this.currentView = editingState.filterType || 'main';

          // Handle custom range for date filters
          if (
            editingState.customRange &&
            ['dueDate', 'createdAt', 'updatedAt'].includes(
              editingState.filterType || ''
            )
          ) {
            this.selectedCustomRange = {
              start: editingState.customRange.start
                ? new Date(editingState.customRange.start)
                : null,
              end: editingState.customRange.end
                ? new Date(editingState.customRange.end)
                : null,
            };

            // Show date range picker directly (no need to open filter popup)
            if (editingState.event) {
              const rect = (
                editingState.event.target as HTMLElement
              ).getBoundingClientRect();
              const viewportWidth = window.innerWidth;
              const dateRangeWidth = 300;
              this.dateRangeX = Math.min(
                rect.right + 10,
                viewportWidth - dateRangeWidth - 20
              );
              this.dateRangeY = rect.top;
            }
            this.showDateRangePicker = true;
            this.cdr.markForCheck();
            return; // Don't sync options for custom range - date range picker handles it
          }

          // For non-custom-range filters, sync options if popup is visible
          if (this.visible) {
            this.syncOptionsFromExistingGroup(editingState.groupId);
          }

          this.cdr.markForCheck();
        } else if (!editingState.isEditing) {
          // Clear editing state when not editing
          this.editingGroupId = null;
          this.cdr.markForCheck();
        }
      }
    );
  }

  ngOnDestroy() {
    if (this.editingStateSubscription) {
      this.editingStateSubscription.unsubscribe();
    }
  }

  initializeLabelFilters() {
    const labelGroup = this.filterGroups.find((g) => g.type === 'labels');
    if (labelGroup && this.availableLabels) {
      labelGroup.options = this.availableLabels
        .filter((label) => label.id)
        .map((label) => labelGroup.createFilterOption?.(label))
        .filter((option): option is FilterOption => option !== undefined);
    }
  }

  initializeMemberFilters() {
    const memberGroup = this.filterGroups.find((g) => g.type === 'members');
    if (memberGroup && this._boardMembers && this._boardMembers.length > 0) {
      // Clear existing options to avoid duplicates
      memberGroup.options = this._boardMembers
        .filter((member) => member.id)
        .map((member) => memberGroup.createFilterOption?.(member))
        .filter((option): option is FilterOption => option !== undefined);
    }
  }

  toggleFilter(option: FilterOption) {
    if (
      option.id === 'customRange' &&
      ['dueDate', 'createdAt', 'updatedAt'].includes(option.type)
    ) {
      const filterElement = document.querySelector('.filter-container');
      if (filterElement) {
        const rect = filterElement.getBoundingClientRect();
        const viewportWidth = window.innerWidth;
        const dateRangeWidth = 300; // Width of date range picker

        // Ensure the date range picker stays within viewport
        this.dateRangeX = Math.min(
          rect.right + 10,
          viewportWidth - dateRangeWidth - 20
        );
        this.dateRangeY = rect.top;
      }

      // Find group by type
      const group = this.filterGroups.find((g) => g.type === option.type);
      if (!group) return;

      // Generate or use existing groupId
      if (this.editingGroupId) {
        // Get the existing filter's custom range
        const existingFilter = this.currentFilters?.find(
          (f) => f.groupId === this.editingGroupId && f.id === 'customRange'
        );
        if (existingFilter?.customRange) {
          // Create a new option instance for editing to avoid modifying shared references
          const newOption = { ...option };
          newOption.groupId = this.editingGroupId;
          newOption.customRange = {
            start: new Date(existingFilter.customRange.start!),
            end: new Date(existingFilter.customRange.end!),
          };
          // Don't set active yet - wait for date range picker apply
          newOption.selected = false;

          // Update the group's options to use this new instance
          group.options = group.options.map((opt) =>
            opt.id === 'customRange' ? newOption : { ...opt, active: false }
          );

          this.selectedCustomRange = newOption.customRange;
          group.id = this.editingGroupId;
        }
      } else {
        // Generate new ID for new filter
        const newGroupId = `filter_${Date.now()}_${Math.random()
          .toString(36)
          .substr(2, 9)}`;

        // Create a new option instance for the new filter
        const newOption = { ...option };
        newOption.groupId = newGroupId;
        // Don't set active yet - wait for date range picker apply
        newOption.selected = false;
        newOption.customRange = { start: null, end: null };

        // Update the group's options to use this new instance
        group.options = group.options.map((opt) =>
          opt.id === 'customRange' ? newOption : { ...opt, active: false }
        );

        group.id = newGroupId;
        this.selectedCustomRange = { start: null, end: null };
      }

      this.showDateRangePicker = true;
      return;
    }
    // Find group by type
    const group = this.filterGroups.find((g) => g.type === option.type);
    if (!group) return;

    // Initialize activeOptions array if it doesn't exist
    if (!group.activeOptions) {
      group.activeOptions = [];
    }

    // Use editingGroupId if we're editing an existing filter
    if (this.editingGroupId) {
      group.id = this.editingGroupId;
    } else {
      // Only generate new ID if group has no active options (fresh start)
      // If group already has active options, reuse the existing ID (same session)
      if (!group.id || group.activeOptions.length === 0) {
        group.id = `filter_${Date.now()}_${Math.random()
          .toString(36)
          .substr(2, 9)}`;
      }
      // Otherwise, reuse the existing group.id (multiple selections in same session)
    }

    // Now use the group's ID for all operations
    if (group.multiSelect) {
      option.selected = !option.selected;
      option.groupId = group.id;

      // Update activeOptions
      if (option.selected) {
        group.activeOptions.push({ ...option });
      } else {
        group.activeOptions = group.activeOptions.filter(
          (opt) => opt.id !== option.id
        );
      }

      // Update operators based on number of active options
      const activeCount = group.activeOptions.length;
      if (activeCount === 1) {
        // If only one option is active, set appropriate operator
        const singleOption = group.activeOptions[0];
        if (['members', 'labels'].includes(group.type)) {
          if (
            singleOption.operator === 'is any of' ||
            singleOption.operator === 'all'
          ) {
            singleOption.operator = 'is';
          }
          singleOption.operators = ['is', 'is not'] as FilterOperator[];
          // Update all options to maintain consistency
          group.options.forEach((opt) => {
            if (opt.selected) {
              opt.operator = singleOption.operator;
              opt.operators = singleOption.operators;
            }
          });
        }
      } else if (activeCount > 1) {
        // If multiple options are active, ensure operators are appropriate
        if (['members', 'labels'].includes(group.type)) {
          const multiOperators: FilterOperator[] = [
            'is any of',
            'all',
            'is not',
          ];
          group.activeOptions.forEach((opt) => {
            opt.operators = multiOperators;
            if (opt.operator === 'is') {
              opt.operator = 'is any of'; // Default to 'is any of' when switching to multi
            }
          });
          // Update all options to maintain consistency
          group.options.forEach((opt) => {
            if (opt.selected) {
              opt.operators = multiOperators;
              if (opt.operator === 'is') {
                opt.operator = 'is any of';
              }
            }
          });
        }
      }
    } else {
      group.options.forEach((opt) => {
        opt.selected = opt === option;
        if (opt.selected) {
          opt.groupId = group.id;
          group.activeOptions = [{ ...opt }];
        }
      });
    }

    this.updateActiveFilters();
  }

  updateActiveFilters() {
    // Get active filters from current groups
    const currentGroups = this.filterGroups
      .filter((group) => group.options.some((option) => option.selected))
      .map((group) => ({
        ...group,
        activeOptions: group.options
          .filter((option) => option.selected)
          .map((option) => {
            // Special handling for text search
            if (option.type === 'text') {
              return {
                ...option,
                operator: option.operator || 'contains',
                value: this.tempTextValue, // Use the actual text value
                label: this.tempTextValue, // Update label to show the search text
              };
            }
            return option;
          }),
      }));

    // Only combine groups with different groupIds
    this.activeFilterGroups = [
      ...this.existingFilterGroups.filter(
        (existingGroup) =>
          !currentGroups.some(
            (currentGroup) => currentGroup.id === existingGroup.id
          )
      ),
      ...currentGroups,
    ];

    // For backward compatibility with filterChange event
    const activeFilters = this.activeFilterGroups.flatMap(
      (group) =>
        group.activeOptions?.map((option) => ({
          ...option,
          groupId: group.id,
          operator:
            option.type === 'text' ? 'contains' : option.operator || 'is',
        })) || []
    );

    this.filterChange.emit(activeFilters);

    // Only update service if there are active filter groups
    // This prevents unnecessary calls with empty arrays
    if (this.activeFilterGroups.length > 0) {
      this.filterService.addFilter(this.activeFilterGroups);
    }
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['visible']) {
      if (changes['visible'].currentValue === true) {
        // Opening the filter
        this.currentView = this.initialView;

        // If editing an existing filter, sync the active states
        if (this.currentView !== 'main' && this.editingGroupId) {
          this.syncOptionsFromExistingGroup(this.editingGroupId);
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

    if (
      changes['boardMembers']?.currentValue &&
      changes['boardMembers'].currentValue.length > 0
    ) {
      this.initializeMemberFilters();
    }
  }

  private syncOptionsFromExistingGroup(groupId: string) {
    // Find the existing group with this ID
    const existingGroup =
      this.existingFilterGroups.find((g) => g.id === groupId) ||
      this.filterService.getFilters().find((g) => g.id === groupId);

    if (!existingGroup) {
      console.log('No existing group found with ID:', groupId);
      return;
    }

    // Find the current group of the same type
    const currentGroup = this.filterGroups.find(
      (g) => g.type === existingGroup.type
    );
    if (!currentGroup) return;

    // Copy the ID and reset all options
    currentGroup.id = existingGroup.id;
    currentGroup.options.forEach((opt) => {
      opt.selected = false;
    });

    // Set active state for matching filters
    existingGroup.activeOptions?.forEach((activeOpt) => {
      const option = currentGroup.options.find((o) => o.id === activeOpt.id);
      if (option) {
        option.selected = true;
        option.operator = activeOpt.operator;
        option.groupId = existingGroup.id;
        // For text type, set the value
        if (option.type === 'text') {
          option.value = activeOpt.value;
          this.tempTextValue = activeOpt.value;
          this.originalTextValue = activeOpt.value;
        }
      }
    });
  }

  showView(view: FilterType | 'main') {
    // Clear editingGroupId if coming from main view
    if (this.currentView === 'main') {
      this.editingGroupId = null;
    }

    this.currentView = view;

    if (view !== 'main') {
      const group = this.filterGroups.find((g) => g.type === view);
      if (group) {
        if (this.editingGroupId) {
          this.syncOptionsFromExistingGroup(this.editingGroupId);
        } else {
          // Reset all options when creating new filter
          group.options.forEach((opt) => {
            opt.selected = false;
            // Only clear text values when creating a new text filter
            if (opt.type === 'text' && !this.editingGroupId) {
              opt.value = '';
              this.tempTextValue = '';
            }
          });
          // Clear activeOptions and generate new ID for fresh filter
          group.activeOptions = [];
          group.id = `filter_${Date.now()}_${Math.random()
            .toString(36)
            .substr(2, 9)}`;
        }
      }
    }
  }

  close() {
    if (this.currentView === 'text') {
      // Only apply text search if we have a temporary value
      if (
        this.tempTextValue !== '' &&
        this.tempTextValue !== this.originalTextValue
      ) {
        this.applyTextSearch();
        // applyTextSearch already calls updateActiveFilters, so we're done
        this.filterService.closeFilterEdit();
        this.visible = false;
        this.visibleChange.emit(false);
        return;
      }
    }

    // Save all groups with active filters to existingFilterGroups
    // This is for internal state management only - filter updates are already
    // handled by toggleFilter(), selectDueDate(), onRangeSelected(), etc.
    this.filterGroups.forEach((group) => {
      const hasActiveFilters = group.options.some((opt) => opt.selected);
      if (hasActiveFilters) {
        // Check if a group with this ID already exists
        const existingGroupIndex = this.existingFilterGroups.findIndex(
          (g) => g.id === group.id
        );

        // Create a copy of the group with its active options
        const groupCopy = {
          ...group,
          activeOptions: group.options
            .filter((opt) => opt.selected)
            .map((opt) => ({ ...opt })),
        };

        if (existingGroupIndex !== -1) {
          // Update existing group
          this.existingFilterGroups[existingGroupIndex] = groupCopy;
        } else {
          // Add new group
          this.existingFilterGroups.push(groupCopy);
        }
      } else {
        // Clear ID and activeOptions for groups without active filters
        // This ensures a clean state for next time the popup opens
        group.id = undefined;
        group.activeOptions = [];
      }
    });

    // Clear temporary text value
    this.tempTextValue = '';

    // Close editing state in service
    this.filterService.closeFilterEdit();

    this.visible = false;
    this.visibleChange.emit(false);
  }

  goToMain() {
    this.currentView = 'main';
    // Clear editingGroupId when going back to main view
    this.editingGroupId = null;
  }

  toggleLabel(labelId: string | undefined) {
    if (!labelId) return;

    // Find the labels group
    const labelsGroup = this.activeFilterGroups.find(
      (group) => group.type === 'labels'
    );

    if (!labelsGroup) {
      // Create new labels group if it doesn't exist
      const newGroup: FilterGroup = {
        type: 'labels',
        label: 'Labels',
        multiSelect: true,
        options: [],
        activeOptions: [],
        createFilterOption: FILTER_GROUPS[0].createFilterOption,
      };

      const option = newGroup.createFilterOption(
        this.availableLabels.find((l) => l.id === labelId)
      );
      if (option) {
        option.selected = true;
        newGroup.options = [option];
        newGroup.activeOptions = [option];
        this.activeFilterGroups.push(newGroup);
      }
    } else {
      // Toggle existing option
      const option = labelsGroup.options.find((opt) => opt.id === labelId);
      if (option) {
        option.selected = !option.selected;
        labelsGroup.activeOptions = labelsGroup.options.filter(
          (opt) => opt.selected
        );
      }
    }

    this.updateActiveFilters();
  }

  selectDueDate(
    type: 'past' | 'today' | 'tomorrow' | 'threeDays' | 'week' | 'custom'
  ) {
    const dueDateGroup = this.filterGroups.find((g) => g.type === 'dueDate');
    if (dueDateGroup) {
      dueDateGroup.options.forEach((opt) => (opt.selected = opt.id === type));
    }
    this.updateActiveFilters();
  }

  hasActiveOptions(group: FilterGroup): boolean {
    return group.options.some((opt) => opt.selected);
  }

  getActiveOptionsCount(group: FilterGroup): number {
    return group.options.filter((opt) => opt.selected).length;
  }

  syncFiltersFromInput() {
    if (!this.currentFilters) {
      this.activeFilterGroups = [];
      return;
    }

    // Group current filters by type
    const filtersByType = this.currentFilters.reduce((acc, filter) => {
      const type = filter.type;
      if (!acc[type]) {
        acc[type] = [];
      }
      acc[type].push(filter);
      return acc;
    }, {} as { [key in FilterType]: FilterOption[] });

    // Create filter groups from grouped filters
    this.activeFilterGroups = Object.entries(filtersByType)
      .map(([type, filters]) => {
        const template = FILTER_GROUPS.find(
          (g) => g.type === (type as FilterType)
        );
        if (!template) return null;

        const group: FilterGroup = {
          ...template,
          options: template.options.map((opt) => ({
            ...opt,
            selected: filters.some((f) => f.id === opt.id),
          })),
          activeOptions: filters.map((f) => ({
            ...f,
            customRange: f.customRange
              ? {
                  start: f.customRange.start
                    ? new Date(f.customRange.start)
                    : null,
                  end: f.customRange.end ? new Date(f.customRange.end) : null,
                }
              : undefined,
          })),
        };

        // Only set id if it exists in filters
        if (filters[0]?.groupId) {
          group.id = filters[0].groupId;
        }

        return group;
      })
      .filter((group): group is FilterGroup => group !== null);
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

  // Add a method to remove a filter group
  removeFilterGroup(groupId: string) {
    // Remove from existingFilterGroups
    this.existingFilterGroups = this.existingFilterGroups.filter((group) => {
      return group.id !== groupId;
    });
    // Reset any active options in filterGroups for this groupId
    const group = this.filterGroups.find((g) => g.id === groupId);
    if (group) {
      group.options.forEach((opt) => (opt.selected = false));
      group.activeOptions = [];
    }

    this.updateActiveFilters();
  }

  onRangeSelected(range: { start: Date | null; end: Date | null }) {
    if (!range.start || !range.end) {
      this.showDateRangePicker = false;
      return;
    }

    // Create the custom range with new Date objects first
    const customRange = {
      start: new Date(range.start),
      end: new Date(range.end),
    };

    // Update selectedCustomRange immediately
    this.selectedCustomRange = { ...customRange };

    // Find the active date filter group (dueDate, createdAt, or updatedAt)
    const group = this.filterGroups.find((g) => g.type === this.currentView);
    if (!group || !['dueDate', 'createdAt', 'updatedAt'].includes(group.type)) {
      console.error('Invalid group type:', this.currentView);
      return;
    }

    // Find or create the custom option with the correct groupId
    let customOption: FilterOption | undefined;
    const groupId = this.editingGroupId || group.id;

    if (!groupId) {
      console.error('No valid groupId found');
      return;
    }

    if (this.editingGroupId) {
      // First try to find in current filters
      customOption = this.currentFilters?.find(
        (f) => f.groupId === this.editingGroupId && f.id === 'customRange'
      );

      // If not found in current filters, check group options
      if (!customOption) {
        customOption = group.options.find(
          (o) => o.id === 'customRange' && o.groupId === this.editingGroupId
        );
      }

      // If still not found, create new option based on template
      if (!customOption) {
        const template = group.options.find((o) => o.id === 'customRange');
        if (template) {
          customOption = { ...template };
        }
      }
    } else {
      // For new filters, use the template option
      customOption = group.options.find((o) => o.id === 'customRange');
    }

    if (!customOption) {
      console.error('Could not find or create custom option');
      return;
    }

    // Create updated option with correct groupId and range
    const updatedOption: FilterOption = {
      ...customOption,
      groupId: groupId,
      customRange: { ...customRange },
      selected: true,
      operator: 'between' as FilterOperator,
      operators: ['between' as FilterOperator, 'not between' as FilterOperator],
    };

    // Update the option in the group's options array
    group.options = group.options.map((opt) =>
      opt.id === 'customRange'
        ? { ...updatedOption, customRange: { ...customRange } }
        : { ...opt, selected: false }
    );

    // Update or create the group's activeOptions
    if (!group.activeOptions) {
      group.activeOptions = [];
    }

    group.activeOptions = [
      { ...updatedOption, customRange: { ...customRange } },
    ];
    group.id = groupId;

    // Store in the custom ranges map
    this.customRangesByGroup.set(groupId, { ...customRange });

    // Save to existingFilterGroups
    const existingGroupIndex = this.existingFilterGroups.findIndex(
      (g) => g.id === groupId
    );

    const groupCopy: FilterGroup = {
      ...group,
      id: groupId,
      activeOptions: [{ ...updatedOption, customRange: { ...customRange } }],
    };

    if (existingGroupIndex !== -1) {
      this.existingFilterGroups[existingGroupIndex] = groupCopy;
    } else {
      this.existingFilterGroups.push(groupCopy);
    }

    this.updateActiveFilters();

    // Hide the date range picker before closing the filter
    this.showDateRangePicker = false;
    this.close();
  }

  getTextSearchValue(): string {
    const textGroup = this.filterGroups.find((g) => g.type === 'text');
    if (!textGroup) return '';

    // If editing, try to find the existing value
    if (this.editingGroupId) {
      const existingGroup = this.existingFilterGroups.find(
        (g) => g.id === this.editingGroupId
      );
      if (existingGroup?.activeOptions?.[0]) {
        return existingGroup.activeOptions[0].value || '';
      }
    }

    // Otherwise return the current value
    const textOption = textGroup.options.find((o) => o.id === 'contains');
    return textOption?.value || '';
  }

  onTextSearchInput(event: Event): void {
    // Just store the value temporarily, don't apply the filter yet
    this.tempTextValue = (event.target as HTMLInputElement).value;
  }

  applyTextSearch(): void {
    const textGroup = this.filterGroups.find((g) => g.type === 'text');
    if (!textGroup) return;

    // Generate or use existing groupId
    if (!textGroup.id || !this.editingGroupId) {
      textGroup.id = `filter_${Date.now()}_${Math.random()
        .toString(36)
        .substr(2, 9)}`;
    } else {
      textGroup.id = this.editingGroupId;
    }

    // Instead of modifying the template option, create a new one
    const newTextOption = textGroup.createFilterOption(this.tempTextValue);
    newTextOption.selected = true;
    newTextOption.groupId = textGroup.id;

    // Update activeOptions
    textGroup.activeOptions =
      this.tempTextValue.length > 0 ? [newTextOption] : [];

    // Save to existingFilterGroups if we have a value
    if (this.tempTextValue.length > 0) {
      const existingGroupIndex = this.existingFilterGroups.findIndex(
        (g) => g.id === textGroup.id
      );
      const groupCopy = {
        ...textGroup,
        activeOptions: [newTextOption],
      };

      if (existingGroupIndex !== -1) {
        this.existingFilterGroups[existingGroupIndex] = groupCopy;
      } else {
        this.existingFilterGroups.push(groupCopy);
      }
    } else {
      // Remove from existingFilterGroups if value is empty
      this.existingFilterGroups = this.existingFilterGroups.filter(
        (g) => g.id !== textGroup.id
      );
    }

    this.updateActiveFilters();

    // Clear the temporary value after applying
    this.tempTextValue = '';
  }

  // Add method to handle Enter key
  onTextSearchKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter') {
      // If we're editing an existing filter, just update it
      if (this.editingGroupId) {
        this.applyTextSearch();
      } else {
        // For new filters, apply and close
        this.applyTextSearch();
        this.close();
      }
    }
  }

  updateFilters(): void {
    const activeFilters = this.filterGroups
      .flatMap((group) => group.options)
      .filter((option) => option.selected);
    this.filterChange.emit(activeFilters);
  }
}
