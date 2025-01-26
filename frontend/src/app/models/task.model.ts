import { Category } from './category.model';
import { Label } from './label.model';

export interface Task {
  id: string;
  title: string;
  description: string;
  createdAt: Date | null;
  updatedAt: Date | null;
  completedAt: Date | null;
  dueDate: Date | null;
  order: number;
  user: string;
  completed: boolean;
  category: Category;
  labels: Label[]; // Changed from string[] to Label[]
}
