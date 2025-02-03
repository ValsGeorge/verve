export type FilterType = 'labels' | 'dueDate' | 'status' | 'sortBy';

export interface FilterOption {
  id: string;
  label: string;
  type: FilterType;
  value: any;
  active: boolean;
}

export interface FilterGroup {
  type: FilterType;
  label: string;
  options: FilterOption[];
  multiSelect?: boolean;
  customInput?: boolean;
}

export const FILTER_GROUPS: FilterGroup[] = [
  {
    type: 'labels',
    label: 'Labels',
    multiSelect: true,
    options: [],
  },
  {
    type: 'dueDate',
    label: 'Due Date',
    options: [
      {
        id: 'past',
        label: 'Past Due',
        type: 'dueDate',
        value: 'past',
        active: false,
      },
      {
        id: 'today',
        label: 'Due Today',
        type: 'dueDate',
        value: 'today',
        active: false,
      },
      {
        id: 'tomorrow',
        label: 'Due Tomorrow',
        type: 'dueDate',
        value: 'tomorrow',
        active: false,
      },
      {
        id: 'week',
        label: 'Due This Week',
        type: 'dueDate',
        value: 'week',
        active: false,
      },
      {
        id: 'custom',
        label: 'Custom Date',
        type: 'dueDate',
        value: null,
        active: false,
      },
    ],
    customInput: true,
  },
  {
    type: 'status',
    label: 'Status',
    options: [
      {
        id: 'completed',
        label: 'Completed',
        type: 'status',
        value: true,
        active: false,
      },
      {
        id: 'pending',
        label: 'Not Completed',
        type: 'status',
        value: false,
        active: false,
      },
    ],
  },
];
