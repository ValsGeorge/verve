import { CreateBoardDto } from "@/dtos/boards.dto";
import { HttpException } from "@/exceptions/HttpException";
import { Boards } from "@/interfaces/boards.interface";
import boardModel from "@/models/boards.model";
import { isEmpty } from "@/utils/util";
import { Types } from "mongoose";
import { User } from "@/interfaces/users.interface";
import userService from "@/services/users.service";
import timerService from "@/services/timers.service";
import labelService from "@/services/labels.service";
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
        if (isEmpty(userId)) throw new HttpException(400, "User Id is empty");

        const findUser: User = await new userService().findUserById(userId);
        if (!findUser) throw new HttpException(404, "User not found");

        const boards: Boards[] = await this.boards
            .find({
                $or: [
                    { owner: new Types.ObjectId(userId) },
                    { members: new Types.ObjectId(userId) },
                ],
            })
            .populate("owner", "-password")
            .populate("members", "-password");

        return boards;
    }

    public async findBoardByUserId(userId: string): Promise<Boards> {
        if (isEmpty(userId)) throw new HttpException(400, "User Id is empty");

        const findUser: User = await new userService().findUserById(userId);
        if (!findUser) throw new HttpException(404, "User not found");

        const board: Boards = await this.boards
            .findOne({
                $or: [
                    { owner: new Types.ObjectId(userId) },
                    { members: new Types.ObjectId(userId) },
                ],
            })
            .populate("owner", "-password")
            .populate("members", "-password");

        return board;
    }

    public async findBoardByHostId(userId: string): Promise<Boards> {
        if (isEmpty(userId)) throw new HttpException(400, "User Id is empty");

        const findUser: User = await new userService().findUserById(userId);
        if (!findUser) throw new HttpException(404, "User not found");

        const board: Boards = await this.boards.findOne({ owner: findUser });
        return board;
    }

    public async findBoardById(boardId: string): Promise<Boards> {
        if (isEmpty(boardId))
            throw new HttpException(400, "Boards Id is empty");

        const findBoard: Boards = await this.boards
            .findOne({
                _id: boardId,
            })
            .populate("owner", "-password")
            .populate("members", "-password");
        if (!findBoard) throw new HttpException(404, "Boards not found");

        return findBoard;
    }

    public async createBoard(
        boardData: CreateBoardDto,
        ownerId: string
    ): Promise<Boards> {
        try {
            if (isEmpty(boardData)) {
                throw new HttpException(400, "Boards Data is empty");
            }

            const findUser: User = await new userService().findUserById(
                ownerId
            );
            if (!findUser) {
                throw new HttpException(404, "User not found");
            }

            // check how many boards the user has
            const userBoards: Boards[] = await this.boards.find({
                owner: findUser,
            });

            const boardOrder = userBoards.length;

            const boardWithOwnerId = {
                ...boardData,
                owner: findUser,
                members: [findUser],
                order: boardOrder,
            };

            const createBoardData: Boards = await this.boards.create(
                boardWithOwnerId
            );

            // Generate code after board creation
            const code = await this.generateBoardCode(createBoardData.id);
            await this.boards.findByIdAndUpdate(createBoardData.id, { code });

            // Create default timer for the board
            await new timerService().createTimer(
                {
                    type: "board",
                    workHours: 0,
                    workMinutes: 25,
                    workSeconds: 0,
                    breakHours: 0,
                    breakMinutes: 5,
                    breakSeconds: 0,
                    autoRestart: true,
                    board: createBoardData.id,
                },
                findUser.id
            );

            // Create default labels for the board
            await new labelService().createLabel({
                name: "",
                color: "#F2D600", // yellow
                board: createBoardData.id,
                user: findUser.id,
            });

            await new labelService().createLabel({
                name: "",
                color: "#61BD4F", // green
                board: createBoardData.id,
                user: findUser.id,
            });

            await new labelService().createLabel({
                name: "",
                color: "#FF9F1A", // orange
                board: createBoardData.id,
                user: findUser.id,
            });

            await new labelService().createLabel({
                name: "",
                color: "#EB5A46", // red
                board: createBoardData.id,
                user: findUser.id,
            });

            await new labelService().createLabel({
                name: "",
                color: "#C377E0", // purple
                board: createBoardData.id,
                user: findUser.id,
            });

            await new labelService().createLabel({
                name: "",
                color: "#0079BF", // blue
                board: createBoardData.id,
                user: findUser.id,
            });

            return createBoardData;
        } catch (error) {
            if (error instanceof HttpException) {
                throw error;
            }
            throw new HttpException(
                500,
                "An error occurred while creating board"
            );
        }
    }

    public async findBoardByCode(code: string): Promise<Boards> {
        const board: Boards = await this.boards
            .findOne({ code })
            .populate("owner", "-password")
            .populate("members", "-password");
        if (!board) throw new HttpException(404, "Board not found");
        return board;
    }

    public async generateBoardCode(boardId: string): Promise<string> {
        const code =
            Math.random().toString(36).substring(2, 15) +
            Math.random().toString(36).substring(2, 15);
        await this.boards.findByIdAndUpdate(boardId, { code });
        return code;
    }

    public async joinBoard(boardId: string, userId: string): Promise<Boards> {
        try {
            if (isEmpty(boardId)) {
                throw new HttpException(400, "Board ID is empty");
            }
            if (isEmpty(userId)) {
                throw new HttpException(400, "User ID is empty");
            }

            // Find board and populate members
            const board: Boards = await this.boards
                .findById(boardId)
                .populate("members");
            if (!board) {
                throw new HttpException(404, "Board not found");
            }

            const user: User = await new userService().findUserById(userId);
            if (!user) {
                throw new HttpException(404, "User not found");
            }

            // Check if user is already a member
            const isMember = board.members.some(
                (member) => member.id.toString() === userId.toString()
            );
            if (isMember) {
                throw new HttpException(
                    400,
                    "User is already a member of this board"
                );
            }

            // Add member
            const joinBoard: Boards = await this.boards
                .findByIdAndUpdate(
                    boardId,
                    { $push: { members: userId } },
                    { new: true }
                )
                .populate("members");

            return joinBoard;
        } catch (error) {
            if (error instanceof HttpException) {
                throw error;
            }
            throw new HttpException(
                500,
                "An error occurred while joining board"
            );
        }
    }

    public async updateBoard(
        boardId: string,
        boardData: CreateBoardDto
    ): Promise<Boards> {
        if (isEmpty(boardData))
            throw new HttpException(400, "Boards Data is empty");

        const updateBoardById: Boards = await this.boards.findByIdAndUpdate(
            boardId,
            boardData,
            { new: true }
        );

        if (!updateBoardById) throw new HttpException(404, "Boards not found");

        return updateBoardById;
    }

    public async updateBoardOrders(board: Boards): Promise<Boards[]> {
        try {
            const findUser: User = await new userService().findUserById(
                board.owner.id
            );

            if (!findUser) {
                throw new HttpException(404, "User not found");
            }

            const boards: Boards[] = await this.boards.find({
                owner: board.owner.id,
            });
            const findBoard: Boards = await this.boards.findById(board.id);

            if (!findBoard) {
                throw new HttpException(404, "Board not found");
            }

            // update the order of the boards
            if (findBoard.order < board.order) {
                const boardsToUpdateOrder = await this.boards.find({
                    owner: board.owner.id,
                    order: { $gt: findBoard.order, $lte: board.order },
                });
                boardsToUpdateOrder.forEach(async (b) => {
                    await this.boards.findByIdAndUpdate(b.id, {
                        order: b.order - 1,
                    });
                });
            } else if (findBoard.order > board.order) {
                const boardsToUpdateOrder = await this.boards.find({
                    order: { $gte: board.order, $lt: findBoard.order },
                });
                boardsToUpdateOrder.forEach(async (b) => {
                    await this.boards.findByIdAndUpdate(b.id, {
                        order: b.order + 1,
                    });
                });
            }

            // update the order of the board
            await this.boards.findByIdAndUpdate(board.id, {
                order: board.order,
            });

            return boards;
        } catch (error) {
            if (error instanceof HttpException) {
                throw error;
            }
            throw new HttpException(
                500,
                "An error occurred while updating board orders"
            );
        }
    }

    public async deleteBoard(boardId: string): Promise<Boards> {
        try {
            if (isEmpty(boardId)) {
                throw new HttpException(400, "Board ID is empty");
            }

            const deleteBoardById: Boards = await this.boards.findByIdAndDelete(
                boardId
            );

            if (!deleteBoardById) {
                throw new HttpException(404, "Board not found");
            }

            return deleteBoardById;
        } catch (error) {
            if (error instanceof HttpException) {
                throw error;
            }
            throw new HttpException(
                500,
                "An error occurred while deleting board"
            );
        }
    }
}

export default BoardService;
