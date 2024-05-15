import { Router } from "express";
import TimersController from "@controllers/timers.controller";
import { CreateTimerDto, UpdateTimerDto } from "@dtos/timers.dto";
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
        this.router.get(
            `${this.path}`,
            authMiddleware,
            this.timersController.getTimer
        );
        this.router.post(
            `${this.path}`,
            authMiddleware,
            validationMiddleware(CreateTimerDto, "body"),
            this.timersController.createTimer
        );
        this.router.get(
            `${this.path}/:id`,
            authMiddleware,
            this.timersController.getTimerById
        );
        this.router.put(
            `${this.path}/:id`,
            authMiddleware,
            validationMiddleware(UpdateTimerDto, "body", true),
            this.timersController.updateTimer
        );
        this.router.delete(
            `${this.path}/:id`,
            authMiddleware,
            this.timersController.deleteTimer
        );
    }
}

export default TimersRoute;
