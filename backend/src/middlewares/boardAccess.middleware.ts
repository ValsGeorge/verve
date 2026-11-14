import { NextFunction, Response } from 'express';
import boardModel from '@models/boards.model';
import { HttpException } from '@exceptions/HttpException';
import { RequestWithBoard } from '@/types/express';
import { Types } from 'mongoose';

const boardAccessMiddleware = async (req: RequestWithBoard, res: Response, next: NextFunction) => {
  try {
    const boardId = req.params.boardId;
    if (!Types.ObjectId.isValid(boardId)) throw new HttpException(404, 'Board not found');

    const board = await boardModel.findById(boardId);
    if (!board) throw new HttpException(404, 'Board not found');

    const isOwner = board.owner.toString() === req.user.id;
    const isMember = board.members.some((member) => member.toString() === req.user.id);
    if (!isOwner && !isMember) throw new HttpException(404, 'Board not found');

    (req as RequestWithBoard).board = board;
    next();
  } catch (error) {
    next(error);
  }
};

export default boardAccessMiddleware;
