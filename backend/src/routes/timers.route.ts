import { Router } from "express";
import TimersController from "@controllers/timers.controller";
import {
    CreatePersonalTimerDto,
    CreateBoardTimerDto,
    UpdatePersonalTimerDto,
    UpdateBoardTimerDto,
} from "@dtos/timers.dto";
import { Routes } from "@interfaces/routes.interface";
import validationMiddleware from "@middlewares/validation.middleware";
import authMiddleware from "@/middlewares/auth.middleware";

class TimersRoute implements Routes {
    public path = "/timers";
    public router = Router();
    public timersController = new TimersController();

    constructor() {
        this.initializeRoutes();
    }

    private initializeRoutes() {
        this.router.post(
            `${this.path}`,
            authMiddleware,
            validationMiddleware(CreatePersonalTimerDto, "body"),
            this.timersController.createTimer
        );
        this.router.get(
            `${this.path}/personal`,
            authMiddleware,
            this.timersController.getPersonalTimer
        );
        this.router.get(
            `${this.path}/board/:boardId`,
            authMiddleware,
            this.timersController.getBoardTimer
        );

        this.router.put(
            `${this.path}/personal/:id`,
            authMiddleware,
            validationMiddleware(UpdatePersonalTimerDto, "body"),
            this.timersController.updatePersonalTimer
        );
        this.router.put(
            `${this.path}/board/:id`,
            authMiddleware,
            validationMiddleware(UpdateBoardTimerDto, "body"),
            this.timersController.updateBoardTimer
        );
        this.router.delete(
            `${this.path}/personal/:id`,
            authMiddleware,
            this.timersController.deletePersonalTimer
        );
        this.router.delete(
            `${this.path}/board/:id`,
            authMiddleware,
            this.timersController.deleteBoardTimer
        );
    }
}

export default TimersRoute;
