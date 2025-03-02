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

        console.log('Group type:', group.type);
        console.log('Active options before:', group.activeOptions);

        return {
          ...group,
          activeOptions: group.activeOptions?.map((option: any) => {
            let apply;

            switch (group.type) {
              case 'labels':
                console.log('Label option value:', option.value);
                console.log('Label option operator:', option.operator);
                const labelOption = templateGroup.createFilterOption(
                  option.value
                );
                console.log('Created label option:', labelOption);

                type LabelContext = {
                  value: { id: string };
                  operator: string;
                };

                // Create a custom apply function for labels
                apply = function (this: LabelContext, task: any) {
                  console.log('Checking task labels:', task.labels);
                  console.log('Against filter label:', this.value.id);
                  if (this.operator === 'is not') {
                    return !task.labels.some(
                      (l: any) => l.id === this.value.id
                    );
                  }
                  return task.labels.some((l: any) => l.id === this.value.id);
                }.bind({
                  value: option.value,
                  operator: option.operator,
                });
                break;
              case 'text':
                const textOption = templateGroup.createFilterOption(
                  option.value
                );
                apply = textOption.apply.bind({
                  ...textOption,
                  ...option,
                  operator: option.operator,
                });
                break;
              case 'dueDate':
              case 'createdAt':
              case 'updatedAt':
                const templateOption = templateGroup.options.find(
                  (o) => o.id === option.id
                );
                if (templateOption) {
                  apply = templateOption.apply.bind({
                    ...templateOption,
                    ...option,
                    operator: option.operator,
                  });
                }
                break;
            }

            const result = {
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

            if (group.type === 'labels') {
              console.log('Final label option:', result);
            }

            return result;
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
