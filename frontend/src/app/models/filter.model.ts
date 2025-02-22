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
  activeOptions?: FilterOption[];
  createFilterOption: (label: any) => FilterOption;
}

export const FILTER_GROUPS: FilterGroup[] = [
  {
    type: 'labels',
    label: 'Labels',
    multiSelect: true,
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
  {
    type: 'dueDate',
    label: 'Due Date',
    multiSelect: false,
    options: [
      {
        id: 'today',
        label: 'Today',
        type: 'dueDate',
        value: 'today',
        active: false,
        operator: 'is',
        operators: ['is', 'is not'],
        apply: function (task: Task) {
          if (!task.dueDate) return false;
          const today = new Date();
          const dueDate = new Date(task.dueDate);

          if (this.operator === 'is not') {
            return today.toDateString() !== dueDate.toDateString();
          }
          return today.toDateString() === dueDate.toDateString();
        },
      },
      {
        id: 'tomorrow',
        label: 'Tomorrow',
        type: 'dueDate',
        value: 'tomorrow',
        active: false,
        operator: 'is',
        operators: ['is', 'is not'],
        apply: function (task: Task) {
          if (!task.dueDate) return false;
          const tomorrow = new Date();
          tomorrow.setDate(tomorrow.getDate() + 1);
          const dueDate = new Date(task.dueDate);

          if (this.operator === 'is not') {
            return tomorrow.toDateString() !== dueDate.toDateString();
          }
          return tomorrow.toDateString() === dueDate.toDateString();
        },
      },
      {
        id: 'thisWeek',
        label: 'Next 7 days',
        type: 'dueDate',
        value: 'thisWeek',
        active: false,
        operator: 'is',
        operators: ['before', 'after'],
        apply: function (task: Task) {
          if (!task.dueDate) return false;
          const sevenDaysFromNow = new Date();
          sevenDaysFromNow.setDate(sevenDaysFromNow.getDate() + 7);
          const dueDate = new Date(task.dueDate);

          if (this.operator === 'before') {
            return dueDate < sevenDaysFromNow;
          }
          if (this.operator === 'after') {
            return dueDate > sevenDaysFromNow;
          }
          return false;
        },
      },
    ],
    createFilterOption: (dueDate: any): FilterOption => ({
      id: dueDate.id,
      label: dueDate.name,
      type: 'dueDate',
      value: dueDate.value,
      active: false,
      operator: 'is',
      operators: ['is', 'is not'],
      apply: function (task: Task) {
        if (!task.dueDate) return false;
        const dueDate = new Date(task.dueDate);
        const today = new Date();

        if (this.value === 'today') {
          return today.toDateString() === dueDate.toDateString();
        }
        if (this.value === 'tomorrow') {
          const tomorrow = new Date(
            new Date().setDate(new Date().getDate() + 1)
          );
          return tomorrow.toDateString() === dueDate.toDateString();
        }
        if (this.value === 'thisWeek') {
          return (
            dueDate >= today &&
            dueDate < new Date(today.setDate(today.getDate() + 7))
          );
        }
        if (this.operator === 'is not') {
          return task.dueDate !== this.value;
        }
        return task.dueDate === this.value;
      },
    }),
  },
];
