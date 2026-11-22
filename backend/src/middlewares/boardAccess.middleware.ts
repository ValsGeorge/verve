import { NextFunction, Response } from 'express';
import { RequestWithBoard } from '@/types/express';
import AccessService from '@/services/access.service';

const accessService = new AccessService();

const boardAccessMiddleware = async (req: RequestWithBoard, res: Response, next: NextFunction) => {
  try {
    req.board = await accessService.findBoardForMember(req.params.boardId, req.user.id);
    next();
  } catch (error) {
    next(error);
  }
};

export default boardAccessMiddleware;
