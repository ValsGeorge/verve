import { Task } from './task.model';

export type FilterType = 'labels' | 'dueDate' | 'status' | 'sortBy';
export type FilterOperator = 'is' | 'is not' | 'before' | 'after';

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
      operators: ['is', 'is not'], // Available operators for this option
      apply: function (task: Task) {
        if (this.operator === 'is not') {
          return !task.labels.some((l) => l.id === this.id);
        }
        return task.labels.some((l) => l.id === this.id);
      },
    }),
  },
];
