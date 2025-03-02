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

  addFilter(filters: FilterGroup[]) {
    this.filters = [...filters];
    this.filterSubject.next(this.filters);
  }

  removeFilter(filter: FilterGroup) {
    this.filters = this.filters.filter((f) => f !== filter);
    this.filterSubject.next(this.filters);
  }

  clearFilters() {
    this.filters = [];
    this.filterSubject.next(this.filters);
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
      const filtersToSave = filters.map((group) => ({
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
      }));
      allFilters = { ...allFilters, [boardId]: filtersToSave };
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
    console.log('Loading filters from storage');
    const savedFilters = localStorage.getItem('filters');
    if (!savedFilters) return null;

    try {
      const allFilters = JSON.parse(savedFilters);
      const boardFilters = allFilters[boardId];
      if (!boardFilters) return null;

      // First, process all groups to set up FILTER_GROUPS correctly
      const processedGroups = boardFilters.map((group: any) => {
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
              console.log(
                `${group.type} template apply:`,
                templateOption.apply.toString()
              );
              apply = templateOption.apply.bind(processedOption);
              console.log(`Final ${group.type} apply:`, apply.toString());
            }

            return {
              ...processedOption,
              apply,
            };
          }),
        };
      });

      return processedGroups;
    } catch (error) {
      console.error('Error loading filters:', error);
      localStorage.removeItem('filters');
      return null;
    }
  }

  clearStoredFilters(boardId: string) {
    console.log('Clearing filters from storage');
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
