import { Types } from 'mongoose';
import { Boards } from '@/interfaces/boards.interface';
import boardModel from '@models/boards.model';
import { HttpException } from '@/exceptions/HttpException';
import { Categories } from '@/interfaces/categories.interface';
import { Task } from '@/interfaces/tasks.interface';
import categoryModel from '@/models/categories.model';
import taskModel from '@/models/tasks.model';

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

  public async findCategoryWithBoardForMember(
    categoryId: string,
    userId: string,
  ): Promise<{ category: Categories; board: Boards }> {
    if (!Types.ObjectId.isValid(categoryId)) throw new HttpException(404, 'Category not found');

    const category: Categories = await categoryModel.findById(categoryId);
    if (!category) throw new HttpException(404, 'Category not found');

    const board = await this.findBoardForMember(String(category.board), userId);
    return { category, board };
  }

  public async findCategoryForMember(categoryId: string, userId: string): Promise<Categories> {
    const { category } = await this.findCategoryWithBoardForMember(categoryId, userId);

    return category;
  }

  public async findTaskWithBoardForMember(
    taskId: string,
    userId: string,
  ): Promise<{ task: Task; category: Categories; board: Boards }> {
    if (!Types.ObjectId.isValid(taskId)) throw new HttpException(404, 'Task not found');

    const task: Task = await taskModel.findById(taskId);
    if (!task) throw new HttpException(404, 'Task not found');

    const { category, board } = await this.findCategoryWithBoardForMember(String(task.category), userId);
    return { task, category, board };
  }

  public async findTaskForMember(taskId: string, userId: string): Promise<Task> {
    const { task } = await this.findTaskWithBoardForMember(taskId, userId);

    return task;
  }
}

export default AccessService;
