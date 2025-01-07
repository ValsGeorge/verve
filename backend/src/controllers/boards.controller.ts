import { NextFunction, Response } from "express";
import { RequestWithUser } from "@interfaces/auth.interface";
import { HttpException } from "@exceptions/HttpException";
import BoardService from "@services/boards.service";
import { Boards } from "@interfaces/boards.interface";
import { CreateBoardDto } from "@dtos/boards.dto";
import UserService from "@/services/users.service";

class BoardsController {
    public boardService = new BoardService();
    public userService = new UserService();
    public getBoards = async (
        req: RequestWithUser,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const userId: string = req.user.id;
            const findAllBoardsData: Boards[] =
                await this.boardService.findBoardsByUserId(userId);

            res.status(200).json(findAllBoardsData);
        } catch (error) {
            next(error);
        }
    };

    public getBoardById = async (
        req: RequestWithUser,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const boardId: string = req.params.id;
            const findOneBoardData: Boards =
                await this.boardService.findBoardById(boardId);
            res.status(200).json(findOneBoardData);
        } catch (error) {
            next(error);
        }
    };

    public createBoard = async (
        req: RequestWithUser,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const boardData: CreateBoardDto = req.body;

            const ownerId: string = req.user.id;

            const createBoardData: Boards = await this.boardService.createBoard(
                boardData,
                ownerId
            );

            res.status(201).json(createBoardData);
        } catch (error) {
            next(error);
        }
    };

    public joinBoard = async (
        req: RequestWithUser,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const { code } = req.body;

            if (!code) throw new HttpException(400, "Code is required");

            const user = await this.userService.findUserById(req.user.id);

            if (!user) throw new HttpException(404, "User not found");

            const board: Boards = await this.boardService.findBoardByCode(code);

            if (!board) throw new HttpException(404, "Board not found");

            const updatedBoard: Boards = await this.boardService.joinBoard(
                board.id,
                user.id
            );

            res.status(200).json(updatedBoard);
        } catch (error) {
            next(error);
        }
    };

    public updateBoard = async (
        req: RequestWithUser,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const boardId: string = req.params.id;
            const boardData: CreateBoardDto = req.body;
            const updateBoardData: Boards = await this.boardService.updateBoard(
                boardId,
                boardData
            );

            res.status(200).json(updateBoardData);
        } catch (error) {
            next(error);
        }
    };

    public updateBoardOrders = async (
        req: RequestWithUser,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const boardData: Boards = req.body;
            const updateBoardOrdersData: Boards[] =
                await this.boardService.updateBoardOrders(boardData);

            res.status(200).json(updateBoardOrdersData);
        } catch (error) {
            next(error);
        }
    };

    public deleteBoard = async (
        req: RequestWithUser,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const boardId: string = req.params.id;
            const deleteBoardData: Boards = await this.boardService.deleteBoard(
                boardId
            );

            res.status(200).json(deleteBoardData);
        } catch (error) {
            next(error);
        }
    };

    public getBoardByCode = async (
        req: RequestWithUser,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const code: string = req.params.code;

            if (!code) throw new HttpException(400, "Code is required");

            const board: Boards = await this.boardService.findBoardByCode(code);

            res.status(200).json(board);
        } catch (error) {
            next(error);
        }
    };
}

export default BoardsController;
