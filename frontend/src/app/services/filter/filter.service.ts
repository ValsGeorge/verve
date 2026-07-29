import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import {
  FilterGroup,
  FILTER_GROUPS,
  FilterOperator,
  FilterOption,
  FilterType,
} from 'src/app/models/filter.model';
import { Task } from 'src/app/models/task.model';

export interface FilterEditingState {
  isEditing: boolean;
  groupId: string | null;
  filterType: FilterType | 'main' | null;
  customRange?: { start: Date | null; end: Date | null };
  event?: MouseEvent;
}

@Injectable({
  providedIn: 'root',
})
export class FilterService {
  filters: FilterGroup[] = [];
  private filterSubject = new BehaviorSubject<FilterGroup[]>([]);
  filter$ = this.filterSubject.asObservable();

  // Filter editing state management
  private editingStateSubject = new BehaviorSubject<FilterEditingState>({
    isEditing: false,
    groupId: null,
    filterType: null,
  });
  editingState$: Observable<FilterEditingState> =
    this.editingStateSubject.asObservable();

  constructor() {}

  private getFilterTimestamp(groupId: string): number {
    const timestamp = groupId.split('_')[1];
    return timestamp ? parseInt(timestamp) : 0;
  }

  /**
   * The function `addFilter` sorts and merges new filters with existing ones while preserving
   * non-conflicting filters.
   * @param {FilterGroup[]} filters - An array of FilterGroup objects that you want to add to the
   * existing filters. Each FilterGroup object typically contains an id and other properties related to
   * filtering data.
   */
  addFilter(filters: FilterGroup[]) {
    // Sort filters by creation timestamp
    const sortedFilters = filters.sort((a, b) => {
      if (!a.id || !b.id) return 0;
      return this.getFilterTimestamp(a.id) - this.getFilterTimestamp(b.id);
    });

    // Merge new filters with existing ones, preserving existing filters that don't conflict
    const existingFilters = this.filters.filter((existingGroup) => {
      return !sortedFilters.some((newGroup) => {
        return newGroup.id === existingGroup.id;
      });
    });

    this.filters = [...existingFilters, ...sortedFilters].sort((a, b) => {
      if (!a.id || !b.id) return 0;
      return this.getFilterTimestamp(a.id) - this.getFilterTimestamp(b.id);
    });

    this.filterSubject.next(this.filters);
  }

  /**
   * The `removeFilter` function removes a filter group based on its ID from both the application state
   * and local storage.
   * @param {string} groupId - The `groupId` parameter in the `removeFilter` function represents the
   * unique identifier of the filter group that needs to be removed.
   * @param {string} boardId - The `boardId` parameter in the `removeFilter` function represents the
   * unique identifier of the board from which you want to remove a filter. This identifier is used to
   * locate and update the filters associated with that specific board in the local storage.
   */
  removeFilter(groupId: string, boardId: string) {
    this.filters = this.filters.filter((f) => f.id !== groupId);
    this.filterSubject.next(this.filters);

    // remove the filter from the local storage
    const savedFilters = localStorage.getItem('filters');
    if (savedFilters) {
      const allFilters = JSON.parse(savedFilters);
      allFilters[boardId] = allFilters[boardId].filter(
        (group: any) => group.id !== groupId
      );
      localStorage.setItem('filters', JSON.stringify(allFilters));
    }
  }

  /**
   * The `clearFilters` function resets all filters and active options in FILTER_GROUPS.
   */
  clearFilters() {
    this.filters = [];
    this.filterSubject.next(this.filters);
    // Reset any active options in FILTER_GROUPS
    FILTER_GROUPS.forEach((group) => {
      group.activeOptions = [];
      group.options?.forEach((option) => {
        option.selected = false;
        if (option.customRange) {
          option.customRange = { start: null, end: null };
        }
      });
    });
  }

  getFilters() {
    return this.filters;
  }

  /**
   * The function `toggleFilterOperator` updates the operator and apply function for a given filter
   * option within a filter group.
   * @param {FilterOption} filter - The `filter` parameter in the `toggleFilterOperator` function
   * represents a specific filter option that needs to be updated. It contains information such as the
   * `id` of the filter option, the `groupId` of the filter group to which it belongs, the `operator`
   * that needs to be applied
   */
  toggleFilterOperator(filter: FilterOption) {
    const filterGroup = this.filters.find((f) => f.id === filter.groupId);
    if (filterGroup) {
      const option = filterGroup.activeOptions?.find((o) => o.id === filter.id);
      if (option) {
        // Find the template group and option to get the correct apply function
        const templateGroup = FILTER_GROUPS.find(
          (g) => g.type === filterGroup.type
        );
        let templateOption: any;

        if (templateGroup) {
          if (
            ['dueDate', 'createdAt', 'updatedAt'].includes(filterGroup.type)
          ) {
            templateOption = templateGroup.options.find(
              (o) => o.id === option.id
            );
          } else {
            templateOption = templateGroup.createFilterOption(option.value);
          }

          // For labels type, handle multiple filters case
          if (['labels', 'members'].includes(filterGroup.type)) {
            const activeFilters = filterGroup.activeOptions || [];

            // Update operators based on number of active filters
            if (activeFilters.length > 1) {
              option.operators = [
                'is any of',
                'all',
                'is not',
              ] as FilterOperator[];
            } else {
              option.operators = ['is', 'is not'] as FilterOperator[];

              // Reset to single-filter operator if needed
              if (
                filter.operator &&
                ['is any of', 'all'].includes(filter.operator)
              ) {
                filter.operator = 'is';
              }
            }

            // Set operator
            option.operator = filter.operator;

            // Update all active options in the group to have the same operator
            filterGroup.activeOptions?.forEach((opt) => {
              opt.operator = filter.operator;
              opt.operators = option.operators;

              // Rebind the apply function with the updated context
              if (templateOption) {
                opt.apply = templateOption.apply.bind(opt);
              }
            });
          } else {
            // For non-label filters, just update the operator
            option.operator = filter.operator;
            if (templateOption) {
              option.apply = templateOption.apply.bind(option);
            }
          }
        }
      }
      this.filterSubject.next(this.filters);
    }
  }

  /**
   * The function `saveFiltersToStorage` saves filter groups for a specific board to local storage,
   * merging new filters and updating existing ones.
   * @param {string} boardId - A string representing the ID of the board for which the filters are
   * being saved.
   * @param {FilterGroup[]} filters - The `filters` parameter in the `saveFiltersToStorage` function is
   * an array of `FilterGroup` objects. Each `FilterGroup` object typically contains information about
   * a group of filters that a user has applied or saved. These filters can include various options
   * such as filter ID, active options,
   */
  saveFiltersToStorage(boardId: string, filters: FilterGroup[]) {
    let allFilters: { [key: string]: any } = {};
    const savedFilters = localStorage.getItem('filters');
    if (savedFilters) {
      try {
        allFilters = JSON.parse(savedFilters);
      } catch (error) {
        console.error('Error parsing saved filters:', error);
      }
    }

    if (filters.length > 0) {
      // Get existing filters for this board
      const existingBoardFilters = allFilters[boardId] || [];

      // Merge filters, removing any existing ones with same ID
      const mergedFilters = [
        ...existingBoardFilters.filter(
          (existingGroup: any) =>
            !filters.some((newGroup) => newGroup.id === existingGroup.id)
        ),
        ...filters.map((group) => ({
          ...group,
          activeOptions: group.activeOptions?.map((option) => ({
            ...option,
            customRange: option.customRange
              ? {
                  start: option.customRange.start?.toISOString(),
                  end: option.customRange.end?.toISOString(),
                }
              : undefined,
          })),
        })),
      ];

      allFilters = { ...allFilters, [boardId]: mergedFilters };
    } else {
      delete allFilters[boardId];
    }

    localStorage.setItem('filters', JSON.stringify(allFilters));
  }

  private processFilterOption(option: any, filterType: string): any {
    // Common properties that should be preserved
    const baseOption = {
      ...option,
      operator: option.operator,
      groupId: option.groupId,
    };

    // Process custom range dates if they exist
    if (option.customRange) {
      return {
        ...baseOption,
        customRange: {
          start: option.customRange.start
            ? new Date(option.customRange.start)
            : null,
          end: option.customRange.end ? new Date(option.customRange.end) : null,
        },
      };
    }

    // Process specific filter types
    switch (filterType) {
      case 'labels':
        return {
          ...baseOption,
          id: option.value.id,
          value: option.value,
        };
      case 'text':
        return {
          ...baseOption,
          value: option.value,
        };
      default:
        return baseOption;
    }
  }

  /**
   * The function `loadFiltersFromStorage` retrieves and processes saved filters from local storage for
   * a specific board, updating the service's state with the sorted filters.
   * @param {string} boardId - The `loadFiltersFromStorage` function takes a `boardId` parameter as
   * input. This parameter is used to identify the specific board for which the filters need to be
   * loaded from the storage. The function retrieves the saved filters from the local storage based on
   * the `boardId` provided.
   * @returns The `loadFiltersFromStorage` function returns an array of `FilterGroup` objects after
   * processing and sorting the filters retrieved from local storage. If there are no saved filters or
   * if an error occurs during the process, the function returns `null`.
   */
  loadFiltersFromStorage(boardId: string): FilterGroup[] | null {
    this.filters = [];
    const savedFilters = localStorage.getItem('filters');
    if (!savedFilters) return null;

    try {
      const allFilters = JSON.parse(savedFilters);
      const boardFilters = allFilters[boardId];
      if (!boardFilters) return null;

      // Sort board filters by creation timestamp
      const sortedBoardFilters = boardFilters.sort((a: any, b: any) => {
        if (!a.id || !b.id) return 0;
        return this.getFilterTimestamp(a.id) - this.getFilterTimestamp(b.id);
      });

      // First, process all groups to set up FILTER_GROUPS correctly
      const processedGroups = sortedBoardFilters.map((group: any) => {
        const templateGroup = FILTER_GROUPS.find((g) => g.type === group.type);
        if (!templateGroup) return group;

        // Update the corresponding template group's activeOptions
        const templateIndex = FILTER_GROUPS.findIndex(
          (g) => g.type === group.type
        );

        // Process active options for the template group
        const processedOptions = group.activeOptions?.map((option: any) => {
          const processedOption = this.processFilterOption(option, group.type);

          // Get the appropriate template option based on filter type
          let templateOption;
          if (['dueDate', 'createdAt', 'updatedAt'].includes(group.type)) {
            templateOption = templateGroup.options.find(
              (o) => o.id === option.id
            );
          } else {
            templateOption = templateGroup.createFilterOption(option.value);
          }

          // Bind the apply function from the template
          if (templateOption) {
            return {
              ...processedOption,
              apply: templateOption.apply.bind(processedOption),
            };
          }
          return processedOption;
        });

        if (templateIndex !== -1) {
          FILTER_GROUPS[templateIndex].activeOptions = processedOptions;
        }

        return {
          ...group,
          activeOptions: processedOptions,
        };
      });

      // Update the service's state with the sorted filters
      this.filters = processedGroups;
      this.filterSubject.next(this.filters);

      return processedGroups;
    } catch (error) {
      console.error('Error loading filters:', error);
      localStorage.removeItem('filters');
      return null;
    }
  }

  /**
   * The function `clearStoredFilters` removes filters associated with a specific board from local
   * storage in TypeScript.
   * @param {string} boardId - The `boardId` parameter is a string that represents the identifier of a
   * specific board for which the filters need to be cleared from the localStorage.
   */
  clearStoredFilters(boardId: string) {
    const savedFilters = localStorage.getItem('filters');
    if (savedFilters) {
      try {
        const allFilters = JSON.parse(savedFilters);
        delete allFilters[boardId];
        localStorage.setItem('filters', JSON.stringify(allFilters));
      } catch (error) {
        console.error('Error clearing filters:', error);
      }
    }
  }

  /**
   * Opens the filter popup for editing a specific filter
   * @param groupId - The ID of the filter group to edit
   * @param filterType - The type of filter being edited
   * @param event - Optional mouse event for positioning
   * @param customRange - Optional custom date range for date filters
   */
  openFilterForEdit(
    groupId: string,
    filterType: FilterType,
    event?: MouseEvent,
    customRange?: { start: Date | null; end: Date | null }
  ): void {
    this.editingStateSubject.next({
      isEditing: true,
      groupId,
      filterType,
      customRange,
      event,
    });
  }

  /**
   * Closes the filter editing state
   */
  closeFilterEdit(): void {
    this.editingStateSubject.next({
      isEditing: false,
      groupId: null,
      filterType: null,
    });
  }

  /**
   * Gets the current editing state
   */
  getEditingState(): FilterEditingState {
    return this.editingStateSubject.value;
  }

  /**
   * Filters and sorts tasks against a set of filter groups. With no active
   * groups, returns all tasks sorted by order (a clone, not the original array).
   */
  applyFilters(tasks: Task[], groups: FilterGroup[] | null): Task[] {
    if (!groups?.length) return [...tasks].sort((a, b) => a.order - b.order);
    return tasks
      .filter((t) => groups.every((g) => this.taskMatchesGroup(g, t)))
      .sort((a, b) => a.order - b.order);
  }

  /**
   * Evaluates a filter group against a task.
   * This method is extensible - add new filter types by extending the evaluation logic.
   * @param group - The filter group to evaluate
   * @param task - The task to evaluate against
   * @returns true if the task matches the filter group, false otherwise
   */
  taskMatchesGroup(group: FilterGroup, task: Task): boolean {
    if (!group.activeOptions?.length) return true;

    const activeOptions = group.activeOptions;
    const operator = activeOptions[0].operator || 'is';

    // Multi-select filter types that need special handling
    // Add new multi-select filter types here by extending this object
    const multiSelectEvaluators: {
      [key in FilterType]?: (
        task: Task,
        activeOptions: FilterOption[],
        operator: FilterOperator
      ) => boolean;
    } = {
      labels: (task, options, op) => {
        const taskItems = task.labels || [];
        return this.evaluateMultiSelectFilter(
          taskItems,
          options,
          op,
          (item) => item.id
        );
      },
      members: (task, options, op) => {
        const taskItems = task.members || [];
        return this.evaluateMultiSelectFilter(
          taskItems,
          options,
          op,
          (item) => item.id
        );
      },
    };

    // Check if this filter type has a custom evaluator
    const customEvaluator = multiSelectEvaluators[group.type];
    if (customEvaluator) {
      return customEvaluator(task, activeOptions, operator);
    }

    // For other filter types, use the apply function
    // Note: The apply function should work correctly for single filters
    // For multi-select filters, ensure the apply function uses the group's activeOptions
    return activeOptions.some((option) => option.apply(task));
  }

  /**
   * Generic helper to evaluate multi-select filters (labels, members, etc.)
   * @param taskItems - The items from the task (e.g., task.labels, task.members)
   * @param filterOptions - The active filter options
   * @param operator - The filter operator
   * @param getId - Function to extract the ID from a task item
   * @returns true if the task matches the filter criteria
   */
  private evaluateMultiSelectFilter<T>(
    taskItems: T[],
    filterOptions: FilterOption[],
    operator: FilterOperator,
    getId: (item: T) => string | undefined
  ): boolean {
    if (filterOptions.length === 0) return true;

    if (filterOptions.length === 1) {
      // Single filter
      const option = filterOptions[0];
      const hasItem = taskItems.some((item) => getId(item) === option.id);

      if (operator === 'is') {
        return hasItem;
      }
      if (operator === 'is not') {
        return !hasItem;
      }
      return false;
    }

    // Multiple filters
    if (operator === 'is any of') {
      return taskItems.some((item) =>
        filterOptions.some((filter) => getId(item) === filter.id)
      );
    }

    if (operator === 'all') {
      return filterOptions.every((filter) =>
        taskItems.some((item) => getId(item) === filter.id)
      );
    }

    if (operator === 'is not') {
      return !taskItems.some((item) =>
        filterOptions.some((filter) => getId(item) === filter.id)
      );
    }

    return false;
  }

  /**
   * Merges new filter groups into an existing set, replacing any existing
   * group that shares an id with an incoming one.
   */
  mergeFilterGroups(
    existing: FilterGroup[] | null,
    incoming: FilterGroup[]
  ): FilterGroup[] {
    if (!existing) return incoming;
    const remaining = existing.filter(
      (existingGroup) =>
        !incoming.some((newGroup) => newGroup.id === existingGroup.id)
    );
    return [...remaining, ...incoming];
  }
}
