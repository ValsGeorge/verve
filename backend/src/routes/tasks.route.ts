import { Router } from "express";
import TasksController from "@controllers/tasks.controller";
import { CreateTaskDto } from "@dtos/tasks.dto";
import { Routes } from "@interfaces/routes.interface";
import validationMiddleware from "@middlewares/validation.middleware";
import authMiddleware from "@/middlewares/auth.middleware";

class TasksRoute implements Routes {
    public path = "/tasks";
    public router = Router();
    public tasksController = new TasksController();

    constructor() {
        this.initializeRoutes();
    }

    private initializeRoutes() {
        this.router.get(
            `${this.path}`,
            authMiddleware,
            this.tasksController.getTasks
        );
        this.router.post(
            `${this.path}`,
            authMiddleware,
            validationMiddleware(CreateTaskDto, "body"),
            this.tasksController.createTask
        );
        this.router.get(
            `${this.path}/:id`,
            authMiddleware,
            this.tasksController.getTaskById
        );
    }
}

export default TasksRoute;
