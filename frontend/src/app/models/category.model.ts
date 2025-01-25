import { Task } from './task.model';

export interface Category {
  id: string;
  name: string;
  tasks: Task[];
  order: number;
  isEditing: boolean;
  isFiltering: boolean;
}
