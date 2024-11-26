import { NextFunction, Response } from "express";
import { Request } from "@interfaces/req.interface";
import { HttpException } from "@exceptions/HttpException";
import BoardService from "@services/boards.service";
import { Boards } from "@interfaces/boards.interface";
import { CreateBoardDto } from "@dtos/boards.dto";

class BoardsController {
    public boardService = new BoardService();

    public getBoards = async (
        req: Request,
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
        req: Request,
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
        req: Request,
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

    public updateBoard = async (
        req: Request,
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
        req: Request,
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
        req: Request,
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
}

export default BoardsController;
