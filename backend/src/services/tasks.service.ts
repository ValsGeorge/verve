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
            created_at: new Date(),
            updated_at: new Date(),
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

    public async updateTaskOrder(task: Task): Promise<Task[]> {
        if (isEmpty(task)) throw new HttpException(400, "Task data is empty");

        // Here I should verify the new order and category, with the old one
        // if the category is the same, I have to update the order of this task
        // and if the new order is greater than the old one, this means that the task is going down, so I have to update the order of all the tasks that are between the old order and the new one to -1
        // if the new order is less than the old one, this means that the task is going up, so I have to update the order of all the tasks that are between the new order and the old one to +1
        // if the category is different, I have to update the order of all the tasks from the old category to -1 and update the order of all the tasks from the new category to +1

        console.log("task: ", task);

        const tasks: Task[] = [];
        return tasks;
    }

    public async deleteTask(taskId: string): Promise<Task> {
        const deleteTaskById: Task = await this.tasks.findByIdAndDelete(taskId);
        if (!deleteTaskById) throw new HttpException(409, "Task not found");

        return deleteTaskById;
    }
}

export default TaskService;
