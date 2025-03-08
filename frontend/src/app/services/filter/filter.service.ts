import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import {
  FilterGroup,
  FILTER_GROUPS,
  FilterOperator,
  FilterOption,
} from 'src/app/models/filter.model';

@Injectable({
  providedIn: 'root',
})
export class FilterService {
  filters: FilterGroup[] = [];
  private filterSubject = new BehaviorSubject<FilterGroup[]>([]);
  filter$ = this.filterSubject.asObservable();

  constructor() {}

  private getFilterTimestamp(groupId: string): number {
    const timestamp = groupId.split('_')[1];
    return timestamp ? parseInt(timestamp) : 0;
  }

  addFilter(filters: FilterGroup[]) {
    // Sort filters by creation timestamp
    const sortedFilters = filters.sort((a, b) => {
      if (!a.id || !b.id) return 0;
      return this.getFilterTimestamp(a.id) - this.getFilterTimestamp(b.id);
    });

    // Merge new filters with existing ones, preserving existing filters that don't conflict
    const existingFilters = this.filters.filter(
      (existingGroup) =>
        !sortedFilters.some((newGroup) => newGroup.id === existingGroup.id)
    );

    this.filters = [...existingFilters, ...sortedFilters].sort((a, b) => {
      if (!a.id || !b.id) return 0;
      return this.getFilterTimestamp(a.id) - this.getFilterTimestamp(b.id);
    });

    this.filterSubject.next(this.filters);
  }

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
          if (filterGroup.type === 'labels') {
            const activeFilters = filterGroup.activeOptions || [];

            // Update operators based on number of active filters
            option.operators =
              activeFilters.length > 1
                ? ['is any of', 'all', 'is not']
                : ['is', 'is not'];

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
}
