import { User } from './users.interface';

export interface Boards {
  id: string;
  name: string;
  description: string;
  owner: User;
  members: User[];
  code: string;
  createdAt: Date;
  updatedAt: Date;
}
