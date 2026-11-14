import { CreateBoardDto } from '@/dtos/boards.dto';
import { HttpException } from '@/exceptions/HttpException';
import { Boards } from '@/interfaces/boards.interface';
import boardModel from '@/models/boards.model';
import userModel, { PUBLIC_USER_FIELDS } from '@/models/users.model';
import categoryModel from '@/models/categories.model';
import taskModel from '@/models/tasks.model';
import checklistModel from '@/models/checklist.model';
import activityModel from '@/models/activities.model';
import labelModel from '@/models/labels.model';
import messageModel from '@/models/messages.model';
import timerModel from '@/models/timers.model';
import { isEmpty } from '@/utils/util';
import { runInTransaction } from '@/utils/transaction';
import { ClientSession, Types } from 'mongoose';
import { User } from '@/interfaces/users.interface';
import userService from '@/services/users.service';
import timerService from '@/services/timers.service';
import labelService from '@/services/labels.service';
class BoardService {
  public boards = boardModel;

  public userService = userService;

  public timerService = timerService;

  public labelService = labelService;

  public async findAllBoard(): Promise<Boards[]> {
    const boards: Boards[] = await this.boards.find();
    return boards;
  }

  public async findBoardsByUserId(userId: string): Promise<Boards[]> {
    if (isEmpty(userId)) throw new HttpException(400, 'User Id is empty');

    const findUser: User = await new userService().findUserById(userId);
    if (!findUser) throw new HttpException(404, 'User not found');

    const [boards, savedOrder] = await Promise.all([
      this.boards
        .find(this.boardsOfUser(userId))
        .sort({ createdAt: 1 })
        .populate('owner', PUBLIC_USER_FIELDS)
        .populate('members', PUBLIC_USER_FIELDS),
      this.getBoardOrder(userId),
    ]);

    return this.sortByUserOrder(boards, savedOrder);
  }

  public async findBoardByUserId(userId: string): Promise<Boards> {
    if (isEmpty(userId)) throw new HttpException(400, 'User Id is empty');

    const findUser: User = await new userService().findUserById(userId);
    if (!findUser) throw new HttpException(404, 'User not found');

    const board: Boards = await this.boards
      .findOne(this.boardsOfUser(userId))
      .populate('owner', PUBLIC_USER_FIELDS)
      .populate('members', PUBLIC_USER_FIELDS);

    return board;
  }

  /**
   * Saves this user's own board order: the full list of their board ids, top
   * to bottom. Only this user's list changes; boards and other users are not
   * touched. It is one write to one document, so it is atomic on its own.
   */
  public async updateBoardOrder(userId: string, boardIds: string[]): Promise<string[]> {
    const userBoards = await this.boards.find(this.boardsOfUser(userId)).select('_id').lean();
    const allowed = new Set(userBoards.map((board) => board._id.toString()));

    // The list must be exactly this user's boards, each once. If it isn't, the
    // client's copy is out of date (a board was created, joined, left or
    // deleted) or it holds a board this user can't see. Either way, reject it
    // and let the client reload.
    const exactlyMine =
      boardIds.length === allowed.size &&
      new Set(boardIds).size === boardIds.length &&
      boardIds.every((id) => allowed.has(id));
    if (!exactlyMine) {
      throw new HttpException(409, 'Your board list has changed. Reload and try again.');
    }

    await userModel.updateOne({ _id: userId }, { $set: { boardOrder: boardIds } });

    return boardIds;
  }

  // Boards the user owns or is a member of.
  private boardsOfUser(userId: string) {
    return { $or: [{ owner: new Types.ObjectId(userId) }, { members: new Types.ObjectId(userId) }] };
  }

  private async getBoardOrder(userId: string): Promise<string[]> {
    const user = await userModel.findById(userId).select('+boardOrder').lean();
    return (user?.boardOrder ?? []).map(String);
  }

  // Boards the user has placed come first, in their saved order. Boards not in
  // the list yet (just created or joined) follow, oldest first. Saved ids of
  // boards the user no longer has simply match nothing.
  private sortByUserOrder(boards: Boards[], savedOrder: string[]): Boards[] {
    const position = new Map(savedOrder.map((id, index) => [id, index]));
    const placed = boards.filter((board) => position.has(board.id));
    const unplaced = boards.filter((board) => !position.has(board.id));

    placed.sort((a, b) => position.get(a.id) - position.get(b.id));

    return [...placed, ...unplaced];
  }

  public async findBoardById(boardId: string): Promise<Boards> {
    if (isEmpty(boardId)) throw new HttpException(400, 'Boards Id is empty');

    const findBoard: Boards = await this.boards
      .findOne({
        _id: boardId,
      })
      .populate('owner', PUBLIC_USER_FIELDS)
      .populate('members', PUBLIC_USER_FIELDS);
    if (!findBoard) throw new HttpException(404, 'Boards not found');

    return findBoard;
  }

  public async createBoard(boardData: CreateBoardDto, ownerId: string): Promise<Boards> {
    try {
      if (isEmpty(boardData)) {
        throw new HttpException(400, 'Boards Data is empty');
      }

      const findUser: User = await new userService().findUserById(ownerId);
      if (!findUser) {
        throw new HttpException(404, 'User not found');
      }

      const boardWithOwnerId = {
        ...boardData,
        owner: findUser,
        members: [findUser],
      };

      const createBoardData: Boards = await this.boards.create(boardWithOwnerId);

      // Generate code after board creation (generateBoardCode persists it)
      createBoardData.code = await this.generateBoardCode(createBoardData.id);

      // Create default timer for the board
      await new timerService().createTimer(
        {
          type: 'board',
          workHours: 0,
          workMinutes: 25,
          workSeconds: 0,
          breakHours: 0,
          breakMinutes: 5,
          breakSeconds: 0,
          autoRestart: true,
          board: createBoardData.id,
        },
        findUser.id,
      );

      // Create default labels for the board
      await new labelService().createLabel({
        name: '',
        color: '#F2D600', // yellow
        board: createBoardData.id,
        user: findUser.id,
      });

      await new labelService().createLabel({
        name: '',
        color: '#61BD4F', // green
        board: createBoardData.id,
        user: findUser.id,
      });

      await new labelService().createLabel({
        name: '',
        color: '#FF9F1A', // orange
        board: createBoardData.id,
        user: findUser.id,
      });

      await new labelService().createLabel({
        name: '',
        color: '#EB5A46', // red
        board: createBoardData.id,
        user: findUser.id,
      });

      await new labelService().createLabel({
        name: '',
        color: '#C377E0', // purple
        board: createBoardData.id,
        user: findUser.id,
      });

      await new labelService().createLabel({
        name: '',
        color: '#0079BF', // blue
        board: createBoardData.id,
        user: findUser.id,
      });

      return createBoardData;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(500, 'An error occurred while creating board');
    }
  }

  public async findBoardByCode(code: string): Promise<Boards> {
    const board: Boards = await this.boards
      .findOne({ code })
      .populate('owner', PUBLIC_USER_FIELDS)
      .populate('members', PUBLIC_USER_FIELDS);
    if (!board) throw new HttpException(404, 'Board not found');
    return board;
  }

  public async generateBoardCode(boardId: string): Promise<string> {
    const code = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    await this.boards.findByIdAndUpdate(boardId, { code });
    return code;
  }

  public async joinBoard(boardId: string, userId: string): Promise<Boards> {
    try {
      if (isEmpty(boardId)) {
        throw new HttpException(400, 'Board ID is empty');
      }
      if (isEmpty(userId)) {
        throw new HttpException(400, 'User ID is empty');
      }

      // Find board and populate members
      const board: Boards = await this.boards.findById(boardId).populate('members', PUBLIC_USER_FIELDS);
      if (!board) {
        throw new HttpException(404, 'Board not found');
      }

      const user: User = await new userService().findUserById(userId);
      if (!user) {
        throw new HttpException(404, 'User not found');
      }

      // Check if user is already a member
      const isMember = board.members.some((member) => member.id.toString() === userId.toString());
      if (isMember) {
        throw new HttpException(400, 'User is already a member of this board');
      }

      // Add member
      const joinBoard: Boards = await this.boards
        .findByIdAndUpdate(boardId, { $push: { members: userId } }, { new: true })
        .populate('members', PUBLIC_USER_FIELDS);

      return joinBoard;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(500, 'An error occurred while joining board');
    }
  }

  public async updateBoard(boardId: string, userId: string, boardData: CreateBoardDto): Promise<Boards> {
    if (isEmpty(boardData)) throw new HttpException(400, 'Boards Data is empty');
    if (!Types.ObjectId.isValid(boardId)) throw new HttpException(404, 'Board not found');

    const findBoard: Boards = await this.boards.findById(boardId);
    if (!findBoard) throw new HttpException(404, 'Boards not found');

    if (findBoard.owner.toString() !== userId) {
      const isMember = findBoard.members.some((member) => member.toString() === userId);
      // Strangers get 404 so they can't tell the board exists. Members know it does.
      if (!isMember) throw new HttpException(404, 'Board not found');
      throw new HttpException(403, 'Only the board owner can edit it');
    }
    // Only update allowed fields (name and description)
    // Explicitly exclude owner, members, code, etc. to prevent unwanted updates
    const updateData: Partial<CreateBoardDto> = {
      name: boardData.name,
      description: boardData.description,
    };

    const updateBoardById: Boards = await this.boards.findByIdAndUpdate(boardId, updateData, { new: true });

    if (!updateBoardById) throw new HttpException(404, 'Boards not found');

    return updateBoardById;
  }

  /**
   * Only the owner can delete a board, together with everything on it.
   * A member gets 403. Anyone else gets 404, so they can't tell that the
   * board exists.
   */
  public async deleteBoard(boardId: string, userId: string): Promise<Boards> {
    if (!Types.ObjectId.isValid(boardId)) throw new HttpException(404, 'Board not found');

    const findBoard: Boards = await this.boards.findById(boardId);
    if (!findBoard) throw new HttpException(404, 'Board not found');

    if (findBoard.owner.toString() !== userId) {
      const isMember = findBoard.members.some((member) => member.toString() === userId);
      if (!isMember) throw new HttpException(404, 'Board not found');
      throw new HttpException(403, 'Only the board owner can delete it');
    }

    return runInTransaction((session) => this.deleteBoardAndContents(boardId, session));
  }

  /**
   * Deletes the board and everything that belongs to it, in one transaction:
   * either all of it is gone, or none of it is.
   *
   * board -> categories, labels, messages, timers
   *          categories -> tasks -> checklists, activities
   */
  private async deleteBoardAndContents(boardId: string, session: ClientSession): Promise<Boards> {
    const board = new Types.ObjectId(boardId);

    // distinct() returns only the ids. It also skips the task model's find
    // hooks, which would populate labels and members for nothing.
    const categoryIds = await categoryModel.distinct('_id', { board }).session(session);
    const taskIds = await taskModel.distinct('_id', { category: { $in: categoryIds } }).session(session);

    await checklistModel.deleteMany({ task: { $in: taskIds } }, { session });
    await activityModel.deleteMany({ task: { $in: taskIds } }, { session });
    await taskModel.deleteMany({ _id: { $in: taskIds } }, { session });
    await categoryModel.deleteMany({ board }, { session });
    await labelModel.deleteMany({ board }, { session });
    await messageModel.deleteMany({ board }, { session });
    await timerModel.deleteMany({ board }, { session });

    const deletedBoard: Boards = await this.boards.findByIdAndDelete(boardId, { session });
    if (!deletedBoard) throw new HttpException(404, 'Board not found');

    return deletedBoard;
  }
}

export default BoardService;
