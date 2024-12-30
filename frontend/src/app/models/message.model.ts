import { User } from './user.model';
export interface Message {
  id: string;
  user: User;
  content: string;
  createdAt: Date;
  updatedAt: Date;
  isEditing: boolean;
  seenBy: User[];
  board: string;
}
