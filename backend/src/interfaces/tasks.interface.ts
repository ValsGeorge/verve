import { User } from './users.interface';
import { Categories } from './categories.interface';
import { Labels } from './labels.interface';

export interface Task {
  id: string;
  title: string;
  description: string;
  createdAt: Date;
  updatedAt: Date;
  dueDate: Date;
  order: number;
  user: User;
  category: Categories;
  completed: boolean;
  labels: Labels[]; // Changed from string[] to Labels[]
  members?: any[]; // Array of user ids
  completedAt?: Date;
  attachments?: Array<{
    url: string;
    public_id: string;
    filename: string;
  }>;
}

// One task's place in a column, as returned after a reorder.
export interface TaskPosition {
  id: string;
  order: number;
}
