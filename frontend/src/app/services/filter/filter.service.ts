import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { FilterGroup, FILTER_GROUPS } from 'src/app/models/filter.model';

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
        if (templateIndex !== -1 && group.activeOptions) {
          // Process active options for the template group
          FILTER_GROUPS[templateIndex].activeOptions = group.activeOptions.map(
            (option: any) => this.processFilterOption(option, group.type)
          );
        }

        return {
          ...group,
          activeOptions: group.activeOptions?.map((option: any) => {
            let apply;
            const processedOption = this.processFilterOption(
              option,
              group.type
            );

            // Get the appropriate template option based on filter type
            let templateOption;
            if (['dueDate', 'createdAt', 'updatedAt'].includes(group.type)) {
              templateOption = templateGroup.options.find(
                (o) => o.id === option.id
              );
            } else {
              templateOption = templateGroup.createFilterOption(option.value);
            }

            if (templateOption) {
              apply = templateOption.apply.bind(processedOption);
            }

            return {
              ...processedOption,
              apply,
            };
          }),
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
