import { Router } from "express";
import TasksController from "@controllers/tasks.controller";
import { CreateTaskDto, UpdateTaskDto } from "@dtos/tasks.dto";
import { Routes } from "@interfaces/routes.interface";
import validationMiddleware from "@middlewares/validation.middleware";
import authMiddleware from "@/middlewares/auth.middleware";
import {
    uploadLimiter,
    handleRateLimit,
} from "@/middlewares/rateLimit.middleware";
import { validateFile } from "@/middlewares/fileValidation.middleware";

class TasksRoute implements Routes {
    public path = "/tasks";
    public router = Router();
    public tasksController = new TasksController();

    constructor() {
        this.initializeRoutes();
    }

    private initializeRoutes() {
        this.router.get(
            `${this.path}/:boardId`,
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
        this.router.put(
            `${this.path}/update-order`,
            authMiddleware,
            this.tasksController.updateTaskOrder
        );
        this.router.put(
            `${this.path}/:id`,
            authMiddleware,
            validationMiddleware(CreateTaskDto, "body", true),
            this.tasksController.updateTask
        );
        this.router.delete(
            `${this.path}/:id`,
            authMiddleware,
            this.tasksController.deleteTask
        );

        // Add new routes for file uploads with security middleware
        this.router.post(
            `${this.path}/:id/attachment`,
            authMiddleware,
            uploadLimiter,
            handleRateLimit,
            this.tasksController.upload.single("attachment"),
            validateFile,
            this.tasksController.uploadTaskAttachment
        );

        this.router.delete(
            `${this.path}/:id/attachment/:publicId`,
            authMiddleware,
            uploadLimiter,
            handleRateLimit,
            this.tasksController.deleteTaskAttachment
        );
    }
}

export default TasksRoute;
