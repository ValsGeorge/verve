import { User } from './auth';

export interface Board {
  id: string;
  name: string;
  description: string;
  owner: User;
  members: User[];
  code: string;
  order: number;
  createdAt: Date | string;
  updatedAt: Date | string;
  unreadCount?: number;
}

export interface CreateBoardDto {
  name: string;
  description?: string;
}

export interface UpdateCategoryOrderDto {
  categoryId: string;
  boardId: string;
  newOrder: number;
}
