import { Category } from './category.model';
import { Label } from './label.model';
import { User } from './user.model';

export interface Task {
  id: string;
  title: string;
  description: string;
  createdAt: string | Date;
  updatedAt: string | Date;
  completedAt: Date | null;
  dueDate: string | Date | null;
  order: number;
  user: string;
  completed: boolean;
  category: Category;
  labels: Label[];
  members: User[];
  attachments?: Array<{
    url: string;
    public_id: string;
    filename: string;
  }>;
  time_spent: number;
}
