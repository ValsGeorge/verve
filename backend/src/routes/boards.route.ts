import { Router } from "express";
import BoardsController from "@/controllers/boards.controller";
import { CreateBoardDto } from "@/dtos/boards.dto";
import { Routes } from "@interfaces/routes.interface";
import validationMiddleware from "@middlewares/validation.middleware";
import authMiddleware from "@/middlewares/auth.middleware";

class BoardsRoute implements Routes {
    public path = "/boards";
    public router = Router();
    public boardsController = new BoardsController();

    constructor() {
        this.initializeRoutes();
    }

    private initializeRoutes() {
        this.router.get(
            `${this.path}`,
            authMiddleware,
            this.boardsController.getBoards
        );
        this.router.get(
            `${this.path}/:id`,
            authMiddleware,
            this.boardsController.getBoardById
        );
        this.router.post(
            `${this.path}`,
            authMiddleware,
            validationMiddleware(CreateBoardDto, "body"),
            this.boardsController.createBoard
        );
        this.router.post(
            `${this.path}/join`,
            authMiddleware,
            this.boardsController.joinBoard
        );
        this.router.put(
            `${this.path}/update-order`,
            authMiddleware,
            this.boardsController.updateBoardOrders
        );
        this.router.put(
            `${this.path}/:id`,
            authMiddleware,
            this.boardsController.updateBoard
        );

        this.router.delete(
            `${this.path}/:id`,
            authMiddleware,
            this.boardsController.deleteBoard
        );

        this.router.get(
            `${this.path}/code/:code`,
            authMiddleware,
            this.boardsController.getBoardByCode
        );
    }
}

export default BoardsRoute;
