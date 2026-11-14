import { Request } from 'express';
import { User } from '@interfaces/users.interface';
import { Boards } from '@interfaces/boards.interface';
export interface RequestWithUser extends Request {
  user: User;
  header: any;
  params: any;
  body: any;
  cookies: any;
  file?: any;
}

export interface RequestWithBoard extends RequestWithUser {
  board: Boards;
}
