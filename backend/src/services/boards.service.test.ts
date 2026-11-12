import { Types } from 'mongoose';
import BoardService from './boards.service';
import AuthService from './auth.service';
import boardModel from '@models/boards.model';
import labelModel from '@models/labels.model';
import timerModel from '@models/timers.model';
import { User } from '@interfaces/users.interface';

describe('BoardService', () => {
  const boardService = new BoardService();
  const authService = new AuthService();

  let userCounter = 0;
  const createUser = (): Promise<User> => {
    userCounter += 1;
    return authService.signup({
      id: '',
      username: `user-${userCounter}`,
      email: `user-${userCounter}@example.com`,
      password: 'Password123!',
      confirmPassword: 'Password123!',
      profilePicture: '',
    });
  };

  const createBoardFor = (owner: User, name: string) => boardService.createBoard({ name, description: '' }, owner.id);

  describe('createBoard', () => {
    it('creates a board owned by the user, seeded with default labels and a timer', async () => {
      const owner = await createUser();
      const board = await boardService.createBoard({ name: 'Sprint board', description: 'desc' }, owner.id);

      expect(board.name).toBe('Sprint board');
      expect(board.code).toEqual(expect.any(String));

      const labels = await labelModel.find({ board: board.id });
      expect(labels).toHaveLength(6);

      const timer = await timerModel.findOne({ board: board.id });
      expect(timer).not.toBeNull();
    });

    it('rejects an unknown owner', async () => {
      await expect(
        boardService.createBoard({ name: 'X', description: '' }, new Types.ObjectId().toString()),
      ).rejects.toMatchObject({ status: 409 });
    });
  });

  describe('joinBoard', () => {
    it('adds a user as a board member', async () => {
      const owner = await createUser();
      const board = await createBoardFor(owner, 'Team board');
      const joiner = await createUser();

      const joined = await boardService.joinBoard(board.id, joiner.id);
      const memberIds = joined.members.map((member: any) => member.id ?? member.toString());

      expect(memberIds).toContain(joiner.id);
    });

    it('rejects joining a board the user already belongs to', async () => {
      const owner = await createUser();
      const board = await createBoardFor(owner, 'Team board');

      await expect(boardService.joinBoard(board.id, owner.id)).rejects.toMatchObject({ status: 400 });
    });

    it('rejects an unknown board', async () => {
      const joiner = await createUser();

      await expect(boardService.joinBoard(new Types.ObjectId().toString(), joiner.id)).rejects.toMatchObject({
        status: 404,
      });
    });
  });

  describe('deleteBoard', () => {
    it('deletes the board entirely when the requester is the owner', async () => {
      const owner = await createUser();
      const board = await createBoardFor(owner, 'Doomed');

      await boardService.deleteBoard(board.id, owner.id);

      const found = await boardModel.findById(board.id);
      expect(found).toBeNull();
    });

    it('only removes a non-owner member, leaving the board intact', async () => {
      const owner = await createUser();
      const board = await createBoardFor(owner, 'Shared');
      const member = await createUser();
      await boardService.joinBoard(board.id, member.id);

      const updated = await boardService.deleteBoard(board.id, member.id);
      const memberIds = updated.members.map((m: any) => m.id);

      expect(memberIds).not.toContain(member.id);

      const stillExists = await boardModel.findById(board.id);
      expect(stillExists).not.toBeNull();
    });
  });
});
