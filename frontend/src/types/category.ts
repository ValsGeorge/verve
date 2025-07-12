import { User } from './auth';
import { Board } from './board';
import { Task } from './task';

export interface Category {
  id: string;
  name: string;
  user: User;
  board: Board;
  order: number;
  createdAt: Date | string;
  updatedAt: Date | string;
  tasks?: Task[];
  isEditing?: boolean;
  isFiltering?: boolean;
}

export interface CreateCategoryDto {
  name: string;
  board: string;
}
