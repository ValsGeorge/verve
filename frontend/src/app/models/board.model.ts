import { User } from './user.model';

export interface Board {
  id: string;
  name: string;
  description: string;
  user: User;
  order: number;
}
