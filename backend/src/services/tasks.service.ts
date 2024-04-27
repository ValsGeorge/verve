import { CreateTaskDto } from "@/dtos/tasks.dto";
import { HttpException } from "@/exceptions/HttpException";
import { Task } from "@/interfaces/tasks.interface";
import taskModel from "@/models/tasks.model";
import { isEmpty } from "@/utils/util";
import { Types } from "mongoose";
import categoryService from "@/services/categories.service";
import userService from "@services/users.service";
import { Categories } from "@/interfaces/categories.interface";

class TaskService {
    public tasks = taskModel;

    public categoryService = categoryService;
    public userService = userService;

    public async findAllTask(): Promise<Task[]> {
        const tasks: Task[] = await this.tasks.find();
        return tasks;
    }

    public async findTaskById(taskId: string): Promise<Task> {
        if (isEmpty(taskId)) throw new HttpException(400, "TaskId is empty");

        const findTask: Task = await this.tasks.findOne({ _id: taskId });
        if (!findTask) throw new HttpException(409, "Task not found");

        return findTask;
    }

    public async createTask(
        taskData: CreateTaskDto,
        userID: string
    ): Promise<Task> {
        if (isEmpty(taskData))
            throw new HttpException(400, "Task data is empty");

        const user = await new userService().findUserById(userID);
        if (!user) throw new HttpException(409, "User not found");

        const category: Categories =
            await new categoryService().findCategoryById(taskData.categoryID);
        if (!category) throw new HttpException(409, "Category not found");

        const order =
            (await this.tasks.find({ category: category }).count()) + 1;

        const creationValues = {
            title: taskData.title,
            description: taskData.description || "a",
            creation_date: new Date(),
            update_date: new Date(),
            due_date: taskData.due_date || new Date(),
            category: category,
            order: order,
            user: user,
        };

        const createTaskData: Task = await this.tasks.create({
            ...creationValues,
        });

        return createTaskData;
    }

    public async updateTask(
        taskId: string,
        taskData: CreateTaskDto
    ): Promise<Task> {
        if (isEmpty(taskData))
            throw new HttpException(400, "Task data is empty");

        const updateTaskById: Task = await this.tasks.findByIdAndUpdate(
            taskId,
            { taskData }
        );
        if (!updateTaskById) throw new HttpException(409, "Task not found");

        return updateTaskById;
    }

    public async deleteTask(taskId: string): Promise<Task> {
        const deleteTaskById: Task = await this.tasks.findByIdAndDelete(taskId);
        if (!deleteTaskById) throw new HttpException(409, "Task not found");

        return deleteTaskById;
    }
}

export default TaskService;
