import { User } from './user.model';
import { Board } from './board.model';

export interface Label {
  id?: string;
  color: string;
  name?: string;
  user?: User;
  board?: Board;
}
