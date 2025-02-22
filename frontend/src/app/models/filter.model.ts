import { Task } from './task.model';

export type FilterType = 'labels' | 'dueDate' | 'status' | 'sortBy';
export type FilterOperator =
  | 'is'
  | 'is not'
  | 'before'
  | 'after'
  | 'is any of'
  | 'all';

export interface FilterOption {
  id: string;
  label: string;
  type: FilterType;
  value: any;
  active: boolean;
  operator?: FilterOperator;
  operators?: FilterOperator[];
  groupId?: string;
  apply: (task: Task) => boolean;
}

export interface FilterGroup {
  id?: string;
  type: FilterType;
  label: string;
  multiSelect: boolean;
  options: FilterOption[];
  supportsNegation?: boolean;
  activeOptions?: FilterOption[];
  createFilterOption: (label: any) => FilterOption;
}

export const FILTER_GROUPS: FilterGroup[] = [
  {
    type: 'labels',
    label: 'Labels',
    multiSelect: true,
    supportsNegation: true,
    options: [], // Will be populated dynamically
    createFilterOption: (label: any): FilterOption => ({
      id: label.id,
      label: label.name,
      type: 'labels',
      value: label,
      active: false,
      operator: 'is',
      operators: ['is', 'is not'], // Default operators for single selection
      apply: function (task: Task) {
        const activeFilters = this.groupId
          ? FILTER_GROUPS[0].activeOptions?.filter(
              (opt) => opt.groupId === this.groupId
            ) || []
          : [];

        // Update operators based on number of active filters
        if (activeFilters.length > 1) {
          this.operators = ['is any of', 'all', 'is not'];
          this.operator = this.operator === 'is' ? 'is any of' : this.operator;
        } else {
          this.operators = ['is', 'is not'];
          this.operator = this.operator === 'is any of' ? 'is' : this.operator;
        }

        if (this.operator === 'is not') {
          return !task.labels.some((l) => l.id === this.id);
        }
        if (this.operator === 'all') {
          return activeFilters.every((filter) =>
            task.labels.some((label) => label.id === filter.id)
          );
        }
        // 'any' operator or 'is' for single selection
        return activeFilters.some((filter) =>
          task.labels.some((label) => label.id === filter.id)
        );
      },
    }),
  },
];
