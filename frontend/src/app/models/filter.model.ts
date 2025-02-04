export type FilterType = 'labels' | 'dueDate' | 'status' | 'sortBy';
export type FilterOperator = 'is' | 'is not' | 'before' | 'after';

export interface FilterOption {
  id: string;
  label: string;
  type: FilterType;
  value: any;
  active: boolean;
  operator?: FilterOperator;
}

export interface FilterGroup {
  type: FilterType;
  label: string;
  multiSelect: boolean;
  options: FilterOption[];
  supportsNegation?: boolean;
}

export const FILTER_GROUPS: FilterGroup[] = [
  {
    type: 'labels',
    label: 'Labels',
    multiSelect: true,
    supportsNegation: true,
    options: [],
  },
  {
    type: 'dueDate',
    label: 'Due Date',
    multiSelect: false,
    supportsNegation: true,
    options: [
      {
        id: 'today',
        label: 'Today',
        type: 'dueDate',
        value: 'today',
        active: false,
        operator: 'before',
      },
      {
        id: 'past',
        label: 'Past',
        type: 'dueDate',
        value: 'past',
        active: false,
      },
      {
        id: 'tomorrow',
        label: 'Tomorrow',
        type: 'dueDate',
        value: 'tomorrow',
        active: false,
      },
      {
        id: 'week',
        label: 'Next 7 days',
        type: 'dueDate',
        value: 'week',
        active: false,
      },
    ],
  },
  {
    type: 'status',
    label: 'Status',
    multiSelect: false,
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
