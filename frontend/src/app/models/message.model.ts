import { User } from './user.model';
export interface Message {
  id: string;
  user: User;
  content: string;
  created_at: Date;
  updated_at: Date;
}
