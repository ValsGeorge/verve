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
  groupId?: string;
  apply: (task: Task) => boolean;
}

export interface FilterGroup {
  id?: string;
  type: FilterType;
  label: string;
  multiSelect: boolean;
  operators: FilterOperator[];
  options: FilterOption[];
  supportsNegation?: boolean;
  activeOptions?: FilterOption[];
  createFilterOption?: (value: any) => FilterOption;
}

export const FILTER_GROUPS: FilterGroup[] = [
  {
    type: 'labels',
    label: 'Labels',
    multiSelect: true,
    operators: ['is', 'is not'],
    supportsNegation: true,
    options: [], // Will be populated dynamically
    createFilterOption: (label: any): FilterOption => ({
      id: label.id,
      label: label.name,
      type: 'labels',
      value: label,
      active: false,
      operator: 'is',
      apply: function (task: Task) {
        if (this.operator === 'is not') {
          return !task.labels.some((l) => l.id === this.id);
        }
        return task.labels.some((l) => l.id === this.id);
      },
    }),
  },
  {
    type: 'dueDate',
    label: 'Due Date',
    multiSelect: false,
    operators: ['before', 'after'],
    supportsNegation: true,
    options: [
      {
        id: 'today',
        label: 'Today',
        type: 'dueDate',
        value: 'today',
        active: false,
        operator: 'before',
        apply: (task: Task) => {
          if (!task.dueDate) return false;
          const today = new Date();
          const dueDate = new Date(task.dueDate);
          return today.toDateString() === dueDate.toDateString();
        },
      },
      {
        id: 'past',
        label: 'Past',
        type: 'dueDate',
        value: 'past',
        active: false,
        apply: (task: Task) => {
          if (!task.dueDate) return false;
          const today = new Date();
          const dueDate = new Date(task.dueDate);
          return dueDate < today;
        },
      },
      {
        id: 'tomorrow',
        label: 'Tomorrow',
        type: 'dueDate',
        value: 'tomorrow',
        active: false,
        apply: (task: Task) => {
          if (!task.dueDate) return false;
          const today = new Date();
          const dueDate = new Date(task.dueDate);
          return dueDate.toDateString() === today.toDateString();
        },
      },
      {
        id: 'week',
        label: 'Next 7 days',
        type: 'dueDate',
        value: 'week',
        active: false,
        apply: (task: Task) => {
          if (!task.dueDate) return false;
          const today = new Date();
          const dueDate = new Date(task.dueDate);
          return dueDate < today;
        },
      },
    ],
  },
  {
    type: 'status',
    label: 'Status',
    multiSelect: false,
    operators: ['is', 'is not'],
    options: [
      {
        id: 'completed',
        label: 'Completed',
        type: 'status',
        value: true,
        active: false,
        apply: (task: Task) => {
          return task.completed;
        },
      },
      {
        id: 'pending',
        label: 'Not Completed',
        type: 'status',
        value: false,
        active: false,
        apply: (task: Task) => {
          return !task.completed;
        },
      },
    ],
  },
];
