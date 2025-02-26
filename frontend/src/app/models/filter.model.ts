import { Task } from './task.model';

export type FilterType =
  | 'labels'
  | 'dueDate'
  | 'status'
  | 'sortBy'
  | 'createdAt'
  | 'updatedAt'
  | 'text';
export type FilterOperator =
  | 'is'
  | 'is not'
  | 'before'
  | 'after'
  | 'is any of'
  | 'all'
  | 'between'
  | 'within'
  | 'not within'
  | 'contains'
  | 'does not contain';

export interface FilterOption {
  id: string;
  label: string;
  type: FilterType;
  value: any;
  active: boolean;
  operator?: FilterOperator;
  operators?: FilterOperator[];
  groupId?: string;
  customRange?: {
    start: Date | null;
    end: Date | null;
  };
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
        id: 'next3days',
        label: 'Next 3 days',
        type: 'dueDate',
        value: 'next3days',
        active: false,
        operator: 'before',
        operators: ['before', 'after'],
        apply: function (task: Task) {
          if (!task.dueDate) return false;
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          const threeDaysFromNow = new Date(today);
          threeDaysFromNow.setDate(today.getDate() + 3);
          const dueDate = new Date(task.dueDate);
          dueDate.setHours(0, 0, 0, 0);

          if (this.operator === 'before') {
            return dueDate >= today && dueDate <= threeDaysFromNow;
          }
          return dueDate > threeDaysFromNow;
        },
      },
      {
        id: 'thisWeek',
        label: 'Next 7 days',
        type: 'dueDate',
        value: 'thisWeek',
        active: false,
        operators: ['before', 'after'],
        apply: function (task: Task) {
          if (!task.dueDate) return false;
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          const sevenDaysFromNow = new Date(today);
          sevenDaysFromNow.setDate(today.getDate() + 7);
          const dueDate = new Date(task.dueDate);
          dueDate.setHours(0, 0, 0, 0);

          if (this.operator === 'before') {
            return dueDate >= today && dueDate <= sevenDaysFromNow;
          }
          return dueDate > sevenDaysFromNow;
        },
      },
      {
        id: 'thisMonth',
        label: 'Next 30 days',
        type: 'dueDate',
        value: 'thisMonth',
        active: false,
        operators: ['before', 'after'],
        apply: function (task: Task) {
          if (!task.dueDate) return false;
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          const thirtyDaysFromNow = new Date(today);
          thirtyDaysFromNow.setDate(today.getDate() + 30);
          const dueDate = new Date(task.dueDate);
          dueDate.setHours(0, 0, 0, 0);

          if (this.operator === 'before') {
            return dueDate >= today && dueDate <= thirtyDaysFromNow;
          }
          return dueDate > thirtyDaysFromNow;
        },
      },
      {
        id: 'customRange',
        label: 'Custom Range',
        type: 'dueDate',
        value: 'customRange',
        active: false,
        operators: ['between'],
        customRange: {
          start: null as Date | null,
          end: null as Date | null,
        },
        apply: function (task: Task) {
          if (
            !task.dueDate ||
            !this.customRange?.start ||
            !this.customRange?.end
          )
            return false;
          const dueDate = new Date(task.dueDate);
          dueDate.setHours(0, 0, 0, 0);
          const start = new Date(this.customRange.start);
          const end = new Date(this.customRange.end);
          return dueDate >= start && dueDate <= end;
        },
      },
    ],
    createFilterOption: (dueDate: any): FilterOption => ({
      id: dueDate.id,
      label: dueDate.name,
      type: 'dueDate',
      value: dueDate.value,
      active: false,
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
        if (this.value == 'next3days') {
          return (
            dueDate >= today &&
            dueDate < new Date(today.setDate(today.getDate() + 3))
          );
        }
        if (this.value === 'thisWeek') {
          return (
            dueDate >= today &&
            dueDate < new Date(today.setDate(today.getDate() + 7))
          );
        }
        if (this.value === 'thisMonth') {
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          const thirtyDaysFromNow = new Date(today);
          thirtyDaysFromNow.setDate(today.getDate() + 30);
          return dueDate >= today && dueDate <= thirtyDaysFromNow;
        }
        if (this.operator === 'is not') {
          return task.dueDate !== this.value;
        }
        return task.dueDate === this.value;
      },
    }),
  },
  {
    type: 'createdAt',
    label: 'Created Date',
    multiSelect: false,
    options: [
      {
        id: 'today',
        label: 'Today',
        type: 'createdAt',
        value: 'today',
        active: false,
        operators: ['is', 'is not'],
        apply: function (task: Task) {
          if (!task.createdAt) return false;
          const today = new Date();
          const createdDate = new Date(task.createdAt);

          if (this.operator === 'is not') {
            return today.toDateString() !== createdDate.toDateString();
          }
          return today.toDateString() === createdDate.toDateString();
        },
      },
      {
        id: 'yesterday',
        label: 'Yesterday',
        type: 'createdAt',
        value: 'yesterday',
        active: false,
        operators: ['is', 'is not'],
        apply: function (task: Task) {
          if (!task.createdAt) return false;
          const yesterday = new Date();
          yesterday.setDate(yesterday.getDate() - 1);
          const createdDate = new Date(task.createdAt);

          if (this.operator === 'is not') {
            return yesterday.toDateString() !== createdDate.toDateString();
          }
          return yesterday.toDateString() === createdDate.toDateString();
        },
      },
      {
        id: 'last7days',
        label: 'Last 7 days',
        type: 'createdAt',
        value: 'last7days',
        active: false,
        operators: ['before', 'after'],
        apply: function (task: Task) {
          if (!task.createdAt) return false;
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          const sevenDaysAgo = new Date(today);
          sevenDaysAgo.setDate(today.getDate() - 7);
          const createdDate = new Date(task.createdAt);
          createdDate.setHours(0, 0, 0, 0);

          if (this.operator === 'after') {
            return createdDate > sevenDaysAgo;
          }
          return createdDate < sevenDaysAgo;
        },
      },
      {
        id: 'last30days',
        label: 'Last 30 days',
        type: 'createdAt',
        value: 'last30days',
        active: false,
        operators: ['before', 'after'],
        apply: function (task: Task) {
          if (!task.createdAt) return false;
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          const thirtyDaysAgo = new Date(today);
          thirtyDaysAgo.setDate(today.getDate() - 30);
          const createdDate = new Date(task.createdAt);
          createdDate.setHours(0, 0, 0, 0);

          if (this.operator === 'after') {
            return createdDate > thirtyDaysAgo;
          }
          return createdDate < thirtyDaysAgo;
        },
      },
      {
        id: 'customRange',
        label: 'Custom Range',
        type: 'createdAt',
        value: 'customRange',
        active: false,
        operators: ['between'],
        customRange: {
          start: null as Date | null,
          end: null as Date | null,
        },
        apply: function (task: Task) {
          if (
            !task.createdAt ||
            !this.customRange?.start ||
            !this.customRange?.end
          )
            return false;
          const createdDate = new Date(task.createdAt);
          createdDate.setHours(0, 0, 0, 0);
          const start = new Date(this.customRange.start);
          const end = new Date(this.customRange.end);
          return createdDate >= start && createdDate <= end;
        },
      },
    ],
    createFilterOption: (createdAt: any): FilterOption => ({
      id: createdAt.id,
      label: createdAt.name,
      type: 'createdAt',
      value: createdAt.value,
      active: false,
      operators: ['is', 'is not'],
      apply: function (task: Task) {
        if (!task.createdAt) return false;
        const createdDate = new Date(task.createdAt);
        const today = new Date();

        if (this.value === 'today') {
          return today.toDateString() === createdDate.toDateString();
        }
        if (this.value === 'yesterday') {
          const yesterday = new Date(today);
          yesterday.setDate(today.getDate() - 1);
          return yesterday.toDateString() === createdDate.toDateString();
        }
        if (this.value === 'last7days') {
          const sevenDaysAgo = new Date(today);
          sevenDaysAgo.setDate(today.getDate() - 7);
          return createdDate >= sevenDaysAgo && createdDate <= today;
        }
        if (this.value === 'last30days') {
          const thirtyDaysAgo = new Date(today);
          thirtyDaysAgo.setDate(today.getDate() - 30);
          return createdDate >= thirtyDaysAgo && createdDate <= today;
        }
        if (this.operator === 'is not') {
          return task.createdAt !== this.value;
        }
        return task.createdAt === this.value;
      },
    }),
  },
  {
    type: 'updatedAt',
    label: 'Updated Date',
    multiSelect: false,
    options: [
      {
        id: 'today',
        label: 'Today',
        type: 'updatedAt',
        value: 'today',
        active: false,
        operators: ['is', 'is not'],
        apply: function (task: Task) {
          if (!task.updatedAt) return false;
          const today = new Date();
          const updatedDate = new Date(task.updatedAt);

          if (this.operator === 'is not') {
            return today.toDateString() !== updatedDate.toDateString();
          }
          return today.toDateString() === updatedDate.toDateString();
        },
      },
      {
        id: 'yesterday',
        label: 'Yesterday',
        type: 'updatedAt',
        value: 'yesterday',
        active: false,
        operators: ['is', 'is not'],
        apply: function (task: Task) {
          if (!task.updatedAt) return false;
          const yesterday = new Date();
          yesterday.setDate(yesterday.getDate() - 1);
          const updatedDate = new Date(task.updatedAt);

          if (this.operator === 'is not') {
            return yesterday.toDateString() !== updatedDate.toDateString();
          }
          return yesterday.toDateString() === updatedDate.toDateString();
        },
      },
      {
        id: 'last7days',
        label: 'Last 7 days',
        type: 'updatedAt',
        value: 'last7days',
        active: false,
        operators: ['before', 'after'],
        apply: function (task: Task) {
          if (!task.updatedAt) return false;
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          const sevenDaysAgo = new Date(today);
          sevenDaysAgo.setDate(today.getDate() - 7);
          const updatedDate = new Date(task.updatedAt);
          updatedDate.setHours(0, 0, 0, 0);

          if (this.operator === 'after') {
            return updatedDate > sevenDaysAgo;
          }
          return updatedDate < sevenDaysAgo;
        },
      },
      {
        id: 'last30days',
        label: 'Last 30 days',
        type: 'updatedAt',
        value: 'last30days',
        active: false,
        operators: ['before', 'after'],
        apply: function (task: Task) {
          if (!task.updatedAt) return false;
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          const thirtyDaysAgo = new Date(today);
          thirtyDaysAgo.setDate(today.getDate() - 30);
          const updatedDate = new Date(task.updatedAt);
          updatedDate.setHours(0, 0, 0, 0);

          if (this.operator === 'after') {
            return updatedDate > thirtyDaysAgo;
          }
          return updatedDate < thirtyDaysAgo;
        },
      },
      {
        id: 'customRange',
        label: 'Custom Range',
        type: 'updatedAt',
        value: 'customRange',
        active: false,
        operators: ['between'],
        customRange: {
          start: null as Date | null,
          end: null as Date | null,
        },
        apply: function (task: Task) {
          if (
            !task.updatedAt ||
            !this.customRange?.start ||
            !this.customRange?.end
          )
            return false;
          const updatedDate = new Date(task.updatedAt);
          updatedDate.setHours(0, 0, 0, 0);
          const start = new Date(this.customRange.start);
          const end = new Date(this.customRange.end);
          return updatedDate >= start && updatedDate <= end;
        },
      },
    ],
    createFilterOption: (updatedAt: any): FilterOption => ({
      id: updatedAt.id,
      label: updatedAt.name,
      type: 'updatedAt',
      value: updatedAt.value,
      active: false,
      operators: ['is', 'is not'],
      apply: function (task: Task) {
        if (!task.updatedAt) return false;
        const updatedDate = new Date(task.updatedAt);
        const today = new Date();

        if (this.value === 'today') {
          return today.toDateString() === updatedDate.toDateString();
        }
        if (this.value === 'yesterday') {
          const yesterday = new Date(today);
          yesterday.setDate(today.getDate() - 1);
          return yesterday.toDateString() === updatedDate.toDateString();
        }
        if (this.value === 'last7days') {
          const sevenDaysAgo = new Date(today);
          sevenDaysAgo.setDate(today.getDate() - 7);
          return updatedDate >= sevenDaysAgo && updatedDate <= today;
        }
        if (this.value === 'last30days') {
          const thirtyDaysAgo = new Date(today);
          thirtyDaysAgo.setDate(today.getDate() - 30);
          return updatedDate >= thirtyDaysAgo && updatedDate <= today;
        }
        if (this.operator === 'is not') {
          return task.updatedAt !== this.value;
        }
        return task.updatedAt === this.value;
      },
    }),
  },
  {
    type: 'text',
    label: 'Text Search',
    multiSelect: false,
    options: [
      {
        id: 'contains',
        label: 'Contains',
        type: 'text',
        value: '',
        active: false,
        operators: ['contains', 'does not contain'],
        apply: function (task: Task) {
          const searchText = this.value.toLowerCase();
          return (
            task.title.toLowerCase().includes(searchText) ||
            (task.description?.toLowerCase() || '').includes(searchText)
          );
        },
      },
    ],
    createFilterOption: (text: string): FilterOption => ({
      id: 'contains',
      label: 'Contains',
      type: 'text',
      value: text,
      active: false,
      operators: ['contains'],
      apply: function (task: Task) {
        const searchText = this.value.toLowerCase();
        return (
          task.title.toLowerCase().includes(searchText) ||
          (task.description?.toLowerCase() || '').includes(searchText)
        );
      },
    }),
  },
];
