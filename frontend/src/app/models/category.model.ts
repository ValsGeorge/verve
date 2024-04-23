import { Task } from './task.model';

export interface Category {
  id: string;
  name: string;
  task: Task[];
  order: number;
  isEditing: boolean;
}
