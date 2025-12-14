import { User } from './users.interface';
import { Task } from './tasks.interface';

export interface Activities {
  id: string;
  task: Task;
  type: ActivityType;
  performedBy: User;
  createdAt: Date;
  updatedAt: Date;
  changes?: {
    field: string;
    oldValue: any;
    newValue: any;
  }[];
}

export interface PaginatedActivities {
  items: Activities[];
  nextCursor: string | null;
  hasMore: boolean;
}

export enum ActivityType {
  TASK_CREATED = 'task_created',
  TASK_UPDATED = 'task_updated',
  TASK_DELETED = 'task_deleted',
  TASK_MOVED = 'task_moved',
  LABEL_ADDED = 'label_added',
  LABEL_REMOVED = 'label_removed',
  MEMBER_ADDED = 'member_added',
  MEMBER_REMOVED = 'member_removed',
  DUE_DATE_SET = 'due_date_set',
  DUE_DATE_CHANGED = 'due_date_changed',
  TASK_COMPLETED = 'task_completed',
  TASK_UNCOMPLETED = 'task_uncompleted',
  CHECKLIST_ADDED = 'checklist_added',
  CHECKLIST_REMOVED = 'checklist_removed',
  CHECKLIST_COMPLETED = 'checklist_completed',
  CHECKLIST_UNCOMPLETED = 'checklist_uncompleted',
}
