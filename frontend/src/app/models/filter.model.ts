import { Task } from './task.model';

export type FilterType =
  | 'labels'
  | 'dueDate'
  | 'status'
  | 'sortBy'
  | 'createdAt'
  | 'updatedAt'
  | 'text'
  | 'members';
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
  | 'does not contain'
  | 'not between';

export interface FilterOption {
  id: string;
  label: string;
  type: FilterType;
  value: any;
  selected: boolean;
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
  activeOptions: FilterOption[];
  createFilterOption: (label: any) => FilterOption;
}

// Base class for date filters
abstract class DateFilterBase {
  static getDateFilterOptions(type: FilterType): FilterOption[] {
    return [
      {
        id: 'today',
        label: 'Today',
        type,
        value: 'today',
        selected: false,
        operators: ['is', 'is not'],
        apply: function (task: Task) {
          const date = DateFilterBase.getDateFromTask(task, type);
          if (!date) return false;
          const today = new Date();
          return this.operator === 'is not'
            ? !DateFilterBase.isSameDay(today, date)
            : DateFilterBase.isSameDay(today, date);
        },
      },
      {
        id: type === 'dueDate' ? 'tomorrow' : 'yesterday',
        label: type === 'dueDate' ? 'Tomorrow' : 'Yesterday',
        type,
        value: type === 'dueDate' ? 'tomorrow' : 'yesterday',
        selected: false,
        operators: ['is', 'is not'],
        apply: function (task: Task) {
          const date = DateFilterBase.getDateFromTask(task, type);
          if (!date) return false;
          const compareDate = new Date();
          compareDate.setDate(
            compareDate.getDate() + (type === 'dueDate' ? 1 : -1)
          );
          return this.operator === 'is not'
            ? !DateFilterBase.isSameDay(compareDate, date)
            : DateFilterBase.isSameDay(compareDate, date);
        },
      },
      {
        id: type === 'dueDate' ? 'next3days' : 'last7days',
        label: type === 'dueDate' ? 'Next 3 days' : 'Last 7 days',
        type,
        value: type === 'dueDate' ? 'next3days' : 'last7days',
        selected: false,
        operators: ['before', 'after'],
        apply: function (task: Task) {
          const date = DateFilterBase.getDateFromTask(task, type);
          if (!date) return false;
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          const compareDate = new Date(today);
          compareDate.setDate(today.getDate() + (type === 'dueDate' ? 3 : -7));
          return this.operator === (type === 'dueDate' ? 'before' : 'after')
            ? date >= today && date <= compareDate
            : date > compareDate;
        },
      },
      {
        id: type === 'dueDate' ? 'thisWeek' : 'last30days',
        label: type === 'dueDate' ? 'Next 7 days' : 'Last 30 days',
        type,
        value: type === 'dueDate' ? 'thisWeek' : 'last30days',
        selected: false,
        operators: ['before', 'after'],
        apply: function (task: Task) {
          const date = DateFilterBase.getDateFromTask(task, type);
          if (!date) return false;
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          const compareDate = new Date(today);
          compareDate.setDate(today.getDate() + (type === 'dueDate' ? 7 : -30));
          return this.operator === (type === 'dueDate' ? 'before' : 'after')
            ? date >= today && date <= compareDate
            : date > compareDate;
        },
      },
      DateFilterBase.getCustomRangeOption(type),
    ];
  }

  private static getCustomRangeOption(type: FilterType): FilterOption {
    return {
      id: 'customRange',
      label: 'Custom Range',
      type,
      value: 'customRange',
      selected: false,
      operators: ['between', 'not between'],
      customRange: {
        start: null,
        end: null,
      },
      apply: function (task: Task) {
        const date = DateFilterBase.getDateFromTask(task, type);
        if (!date || !this.customRange?.start || !this.customRange?.end)
          return false;
        date.setHours(0, 0, 0, 0);
        const start = new Date(this.customRange.start);
        const end = new Date(this.customRange.end);
        return this.operator === 'not between'
          ? date < start || date > end
          : date >= start && date <= end;
      },
    };
  }

  private static getDateFromTask(task: Task, type: FilterType): Date | null {
    switch (type) {
      case 'dueDate':
        return task.dueDate ? new Date(task.dueDate) : null;
      case 'createdAt':
        return task.createdAt ? new Date(task.createdAt) : null;
      case 'updatedAt':
        return task.updatedAt ? new Date(task.updatedAt) : null;
      default:
        return null;
    }
  }

  private static isSameDay(date1: Date, date2: Date): boolean {
    return date1.toDateString() === date2.toDateString();
  }
}

// Filter groups using the base classes
export const FILTER_GROUPS: FilterGroup[] = [
  {
    type: 'labels',
    label: 'Labels',
    multiSelect: true,
    options: [],
    activeOptions: [],
    createFilterOption: (label: any): FilterOption => ({
      id: label.id,
      label: label.name,
      type: 'labels',
      value: label,
      selected: false,
      operator: 'is',
      operators: ['is', 'is not'],
      apply: function (task: Task) {
        // Try to find active filters in the same group from the template
        // This works when filters are grouped together in the same session
        const activeFilters = this.groupId
          ? FILTER_GROUPS[0].activeOptions?.filter(
              (opt) => opt.groupId === this.groupId
            ) || []
          : [];

        // If no active filters found in template (separate filter groups),
        // use this option as a single filter
        const filtersToUse = activeFilters.length > 0 ? activeFilters : [this];

        // Set available operators based on number of filters
        this.operators =
          filtersToUse.length > 1
            ? ['is any of', 'all', 'is not']
            : ['is', 'is not'];

        // Default to 'is any of' if multiple filters and current operator is 'is'
        this.operator =
          filtersToUse.length > 1 && this.operator === 'is'
            ? 'is any of'
            : this.operator;

        // Single filter cases
        if (filtersToUse.length === 1) {
          if (this.operator === 'is') {
            // Return tasks that have this label
            return task.labels.some((l) => l.id === filtersToUse[0].id);
          }
          if (this.operator === 'is not') {
            // Return tasks that don't have this label
            return !task.labels.some((l) => l.id === filtersToUse[0].id);
          }
        }

        // Multiple filter cases
        if (filtersToUse.length > 1) {
          if (this.operator === 'is any of') {
            // Return tasks that have any of the selected labels
            return task.labels.some((taskLabel) =>
              filtersToUse.some((filter) => filter.id === taskLabel.id)
            );
          }
          if (this.operator === 'all') {
            // Return tasks that have all selected labels
            return filtersToUse.every((filter) =>
              task.labels.some((taskLabel) => taskLabel.id === filter.id)
            );
          }
          if (this.operator === 'is not') {
            // Return tasks that have none of the selected labels
            return !task.labels.some((taskLabel) =>
              filtersToUse.some((filter) => filter.id === taskLabel.id)
            );
          }
        }

        return false;
      },
    }),
  },
  {
    type: 'members',
    label: 'Members',
    multiSelect: true,
    options: [],
    activeOptions: [],
    createFilterOption: (member: any): FilterOption => ({
      id: member.id,
      label: member.username,
      type: 'members',
      value: member,
      selected: false,
      operator: 'is',
      operators: ['is', 'is not'],
      apply: function (task: Task) {
        // Try to find active filters in the same group from the template
        // This works when filters are grouped together in the same session
        const activeFilters = this.groupId
          ? FILTER_GROUPS.find(
              (g) => g.type === 'members'
            )?.activeOptions?.filter((opt) => opt.groupId === this.groupId) ||
            []
          : [];

        // If no active filters found in template (separate filter groups),
        // use this option as a single filter
        const filtersToUse = activeFilters.length > 0 ? activeFilters : [this];

        // Set available operators based on number of filters
        this.operators =
          filtersToUse.length > 1
            ? ['is any of', 'all', 'is not']
            : ['is', 'is not'];

        // Default to 'is any of' if multiple filters and current operator is 'is'
        this.operator =
          filtersToUse.length > 1 && this.operator === 'is'
            ? 'is any of'
            : this.operator;

        // Single filter cases
        if (filtersToUse.length === 1) {
          if (this.operator === 'is') {
            // Return tasks that have this member
            return (
              task.members?.some((m) => m.id === filtersToUse[0].id) || false
            );
          }
          if (this.operator === 'is not') {
            // Return tasks that don't have this member
            return !task.members?.some((m) => m.id === filtersToUse[0].id);
          }
        }

        // Multiple filter cases
        if (filtersToUse.length > 1) {
          if (this.operator === 'is any of') {
            // Return tasks that have any of the selected members
            return (
              task.members?.some((taskMember) =>
                filtersToUse.some((filter) => filter.id === taskMember.id)
              ) || false
            );
          }
          if (this.operator === 'all') {
            // Return tasks that have all selected members
            return filtersToUse.every((filter) =>
              task.members?.some((taskMember) => taskMember.id === filter.id)
            );
          }
          if (this.operator === 'is not') {
            // Return tasks that have none of the selected members
            return !task.members?.some((taskMember) =>
              filtersToUse.some((filter) => filter.id === taskMember.id)
            );
          }
        }

        return false;
      },
    }),
  },
  {
    type: 'dueDate',
    label: 'Due Date',
    multiSelect: false,
    options: DateFilterBase.getDateFilterOptions('dueDate'),
    createFilterOption: () => DateFilterBase.getDateFilterOptions('dueDate')[0],
    activeOptions: [],
  },
  {
    type: 'createdAt',
    label: 'Created Date',
    multiSelect: false,
    options: DateFilterBase.getDateFilterOptions('createdAt'),
    createFilterOption: () =>
      DateFilterBase.getDateFilterOptions('createdAt')[0],
    activeOptions: [],
  },
  {
    type: 'updatedAt',
    label: 'Updated Date',
    multiSelect: false,
    options: DateFilterBase.getDateFilterOptions('updatedAt'),
    createFilterOption: () =>
      DateFilterBase.getDateFilterOptions('updatedAt')[0],
    activeOptions: [],
  },
  {
    type: 'text',
    label: 'Text Search',
    multiSelect: false,
    activeOptions: [],
    options: [
      {
        id: 'contains',
        label: 'Contains',
        type: 'text',
        value: '',
        selected: false,
        operators: ['contains', 'does not contain'],
        apply: function (task: Task) {
          const searchText = this.value.toLowerCase();
          const taskText = task.title.toLowerCase();
          const descText = task.description?.toLowerCase() || '';
          return this.operator === 'does not contain'
            ? !taskText.includes(searchText) && !descText.includes(searchText)
            : taskText.includes(searchText) || descText.includes(searchText);
        },
      },
    ],
    createFilterOption: (text: string): FilterOption => ({
      id: 'contains',
      label: text,
      type: 'text',
      value: text,
      selected: false,
      operators: ['contains', 'does not contain'],
      operator: 'contains',
      apply: function (task: Task) {
        const searchText = this.value.toLowerCase();
        const taskText = task.title.toLowerCase();
        const descText = task.description?.toLowerCase() || '';
        return this.operator === 'does not contain'
          ? !taskText.includes(searchText) && !descText.includes(searchText)
          : taskText.includes(searchText) || descText.includes(searchText);
      },
    }),
  },
];
