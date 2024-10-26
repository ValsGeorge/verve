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

    public async findBoardById(boardId: string): Promise<Boards> {
        if (isEmpty(boardId))
            throw new HttpException(400, "Boards Id is empty");

        const findBoard: Boards = await this.boards.findOne({ _id: boardId });
        if (!findBoard) throw new HttpException(404, "Boards not found");

        return findBoard;
    }

    public async createBoard(boardData: CreateBoardDto): Promise<Boards> {
        if (isEmpty(boardData))
            throw new HttpException(400, "Boards Data is empty");

        const createBoardData: Boards = await this.boards.create({
            ...boardData,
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
