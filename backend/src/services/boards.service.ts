import { CreateBoardDto } from "@/dtos/boards.dto";
import { HttpException } from "@/exceptions/HttpException";
import { Boards } from "@/interfaces/boards.interface";
import boardModel from "@/models/boards.model";
import { isEmpty } from "@/utils/util";
import { Types } from "mongoose";
import { User } from "@/interfaces/users.interface";
import userService from "@/services/users.service";

class BoardService {
    public boards = boardModel;

    public userService = userService;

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
        if (isEmpty(boardData))
            throw new HttpException(400, "Boards Data is empty");
        const findUser: User = await new userService().findUserById(ownerId);
        console.log("findUser: ", findUser);
        if (!findUser) throw new HttpException(404, "User not found");

        const boardWithOwnerId = {
            ...boardData,
            owner: findUser,
            members: [findUser],
        };

        const createBoardData: Boards = await this.boards.create({
            ...boardWithOwnerId,
        });

        return createBoardData;
    }

    public async updateBoard(
        boardId: string,
        boardData: CreateBoardDto
    ): Promise<Boards> {
        if (isEmpty(boardData))
            throw new HttpException(400, "Boards Data is empty");

        const updateBoardById: Boards = await this.boards.findByIdAndUpdate(
            boardId,
            { boardData }
        );

        if (!updateBoardById) throw new HttpException(404, "Boards not found");

        return updateBoardById;
    }

    public async deleteBoard(boardId: string): Promise<Boards> {
        const deleteBoardById: Boards = await this.boards.findByIdAndDelete(
            boardId
        );

        if (!deleteBoardById) throw new HttpException(404, "Boards not found");

        return deleteBoardById;
    }
}

export default BoardService;
