import { NextFunction, Response } from "express";
import { RequestWithUser } from "@interfaces/auth.interface";
import { CreateTaskDto } from "@dtos/tasks.dto";
import { Task } from "@interfaces/tasks.interface";
import taskService from "@services/tasks.service";
import { Categories } from "@/interfaces/categories.interface";

class TasksController {
    public taskService = new taskService();

    public getTasks = async (
        req: RequestWithUser,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const boardId: string = req.params.boardId;
            const userId: string = req.user.id;
            const findAllTasksData: Task[] = await this.taskService.findAllTask(
                boardId,
                userId
            );

            res.status(200).json(findAllTasksData);
        } catch (error) {
            next(error);
        }
    };

    public getTaskById = async (
        req: RequestWithUser,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const taskId: string = req.params.id;
            const findOneTaskData: Task = await this.taskService.findTaskById(
                taskId
            );

            res.status(200).json(findOneTaskData);
        } catch (error) {
            next(error);
        }
    };

    public createTask = async (
        req: RequestWithUser,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const taskData: CreateTaskDto = req.body;
            const createTaskData: Task = await this.taskService.createTask(
                taskData,
                req.user.id
            );

            res.status(201).json(createTaskData);
        } catch (error) {
            next(error);
        }
    };

    public updateTask = async (
        req: RequestWithUser,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const taskId: string = req.params.id;
            const taskData: CreateTaskDto = req.body;
            const updateTaskData: Task = await this.taskService.updateTask(
                taskId,
                taskData
            );

            res.status(200).json(updateTaskData);
        } catch (error) {
            next(error);
        }
    };

    public updateTaskOrder = async (
        req: RequestWithUser,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const tasksData: Task = req.body;
            const updateTaskOrderData: Task[] =
                await this.taskService.updateTaskOrder(tasksData);

            res.status(200).json(updateTaskOrderData);
        } catch (error) {
            next(error);
        }
    };

    public deleteTask = async (
        req: RequestWithUser,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const taskId: string = req.params.id;
            const deleteTaskData: Task = await this.taskService.deleteTask(
                taskId
            );

            res.status(200).json(deleteTaskData);
        } catch (error) {
            next(error);
        }
    };
}

export default TasksController;
