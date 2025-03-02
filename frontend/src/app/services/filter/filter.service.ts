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

  loadFiltersFromStorage(boardId: string): FilterGroup[] | null {
    console.log('Loading filters from storage');
    const savedFilters = localStorage.getItem('filters');
    if (!savedFilters) return null;

    try {
      const allFilters = JSON.parse(savedFilters);
      const boardFilters = allFilters[boardId];
      if (!boardFilters) return null;

      return boardFilters.map((group: any) => {
        // Get the template group from FILTER_GROUPS
        const templateGroup = FILTER_GROUPS.find((g) => g.type === group.type);
        if (!templateGroup) return group;

        return {
          ...group,
          activeOptions: group.activeOptions?.map((option: any) => {
            let apply;

            switch (group.type) {
              case 'labels':
                apply = templateGroup.createFilterOption(option.value).apply;
                break;
              case 'text':
                apply = templateGroup.createFilterOption(option.value).apply;
                break;
              case 'dueDate':
              case 'createdAt':
              case 'updatedAt':
                // For date filters, find the matching template option
                const templateOption = templateGroup.options.find(
                  (o) => o.id === option.id
                );
                apply = templateOption?.apply;
                break;
            }

            return {
              ...option,
              apply,
              customRange: option.customRange
                ? {
                    start: option.customRange.start
                      ? new Date(option.customRange.start)
                      : null,
                    end: option.customRange.end
                      ? new Date(option.customRange.end)
                      : null,
                  }
                : undefined,
            };
          }),
        };
      });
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
