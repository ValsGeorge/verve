import { Types } from 'mongoose';
import { Boards } from '@/interfaces/boards.interface';
import boardModel from '@models/boards.model';
import { HttpException } from '@/exceptions/HttpException';

export const boardsOfUser = (userId: string) => ({
  $or: [
    {
      owner: new Types.ObjectId(userId),
    },
    {
      members: new Types.ObjectId(userId),
    },
  ],
});
class AccessService {
  public async findBoardForMember(boardId: string, userId: string): Promise<Boards> {
    if (!Types.ObjectId.isValid(boardId)) throw new HttpException(404, 'Board not found');

    const board: Boards = await boardModel.findOne({ _id: boardId, ...boardsOfUser(userId) });
    if (!board) throw new HttpException(404, 'Board not found');

    return board;
  }
}

export default AccessService;
