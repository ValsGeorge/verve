import { User } from './user.model';

export interface Board {
  id: string;
  name: string;
  description: string;
  owner: User;
  code: string;
  order: number;
  members: User[];
  createdAt: Date;
  updatedAt: Date;
  unreadCount?: number;
}
