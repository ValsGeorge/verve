import { User } from './auth';
import { Category } from './category';

export interface Label {
  id: string;
  name: string;
  color: string;
  board: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  createdAt: Date | string;
  updatedAt: Date | string;
  dueDate?: Date | string;
  order: number;
  user: User;
  category: Category;
  completed: boolean;
  labels: Label[];
  members?: User[];
  completedAt?: Date | string;
  attachments?: Array<{
    url: string;
    public_id: string;
    filename: string;
  }>;
}

export interface CreateTaskDto {
  title: string;
  description?: string;
  categoryId: string;
  dueDate?: Date | string;
  labels?: string[];
  members?: string[];
}

export interface UpdateTaskDto
  extends Partial<Omit<CreateTaskDto, 'labels' | 'members'>> {
  completed?: boolean;
  labels?: string[] | Label[];
  members?: string[] | User[];
}

export interface UpdateTaskOrderDto {
  taskId: string;
  boardId: string;
  sourceCategoryId: string;
  targetCategoryId: string;
  newOrder: number;
}
