import { CreateTaskDto } from "@/dtos/tasks.dto";
import { HttpException } from "@/exceptions/HttpException";
import { Task } from "@/interfaces/tasks.interface";
import taskModel from "@/models/tasks.model";
import { isEmpty } from "@/utils/util";
import { Types } from "mongoose";
import categoryService from "@/services/categories.service";
import userService from "@services/users.service";
import { Categories } from "@/interfaces/categories.interface";
import { Boards } from "@/interfaces/boards.interface";
import boardsService from "./boards.service";

class TaskService {
    public tasks = taskModel;

    public categoryService = categoryService;
    public userService = userService;

    public async findAllTask(boardId: string, userId: string): Promise<Task[]> {
        // find all tasks based on the board id
        // check if the user is a member of the board
        // if the user is a member of the board, find all the tasks of the board
        // if the user is not a member of the board, find all the tasks of the board that the user is a member of
        const board: Boards = await new boardsService().findBoardById(boardId);

        if (!board) throw new HttpException(404, "Board not found");

        const categories: Categories[] =
            await new categoryService().findAllCategoryByBoardId(
                boardId,
                userId
            );
        const categoryIds = categories.map((cat) => cat.id);

        const tasks: Task[] = await this.tasks.find({
            board: new Types.ObjectId(boardId),
            category: { $in: categoryIds },
        });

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

        let order;
        try {
            order = await this.tasks.find({ category: category }).count();
        } catch (error) {
            order = 0;
        }

        const creationValues = {
            title: taskData.title,
            description: taskData.description,
            createdAt: new Date(),
            updatedAt: new Date(),
            dueDate: taskData.dueDate ? new Date(taskData.dueDate) : null,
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

        const updateTaskById: Task = await this.tasks.findById(taskId);
        if (!updateTaskById) throw new HttpException(409, "Task not found");

        const updatedTask = await this.tasks.updateOne(
            { _id: updateTaskById.id },
            { ...taskData }
        );

        return updateTaskById;
    }

    /**
     * Here I should verify the new order and category, with the old one.
     * If the category is the same, I have to update the order of this task, and if the new order is greater than the old one, this means that the task is going down, so I have to update the order of all the tasks that are between the old order and the new one to -1.
     * If the new order is less than the old one, this means that the task is going up, so I have to update the order of all the tasks that are between the new order and the old one to +1.
     * If the category is different, I have to update the order of all the tasks from the old category to -1 and update the order of all the tasks from the new category to +1.
     */

    public async updateTaskOrder(task: Task): Promise<Task[]> {
        if (isEmpty(task)) throw new HttpException(400, "Task data is empty");

        const taskInDB: Task = await this.tasks.findById(task.id);

        if (!taskInDB) throw new HttpException(409, "Task not found");

        const category = await new categoryService().findCategoryById(
            task.category.toString()
        );

        if (!category) throw new HttpException(409, "Category not found");

        if (taskInDB.category.toString() === task.category.toString()) {
            if (taskInDB.order < task.order) {
                // update the order of all the tasks that are between the old order and the new one to -1
                const tasksToUpdateOrder = await this.tasks.find({
                    category: task.category,
                    order: { $gt: taskInDB.order, $lte: task.order },
                });

                tasksToUpdateOrder.forEach(async (taskToUpdateOrder) => {
                    await this.tasks.findByIdAndUpdate(taskToUpdateOrder.id, {
                        order: taskToUpdateOrder.order - 1,
                    });
                });
            } else if (taskInDB.order > task.order) {
                // update the order of all the tasks that are between the new order and the old one to +1
                const tasksToUpdateOrder = await this.tasks.find({
                    category: task.category,
                    order: { $gte: task.order, $lt: taskInDB.order },
                });

                tasksToUpdateOrder.forEach(async (taskToUpdateOrder) => {
                    await this.tasks.findByIdAndUpdate(taskToUpdateOrder.id, {
                        order: taskToUpdateOrder.order + 1,
                    });
                });
            }

            // update the order of the task
            await this.tasks.findByIdAndUpdate(task.id, {
                order: task.order,
            });

            // return the updated tasks
            const updatedTasks = await this.tasks
                .find({ category: task.category })
                .sort({ order: 1 })
                .populate("user")
                .exec();

            return updatedTasks;
        } else {
            // update the order of all the tasks from the old category to -1
            const tasksToUpdateOrderOldCategory = await this.tasks.find({
                category: taskInDB.category,
                order: { $gt: taskInDB.order },
            });

            tasksToUpdateOrderOldCategory.forEach(
                async (taskToUpdateOrderOldCategory) => {
                    await this.tasks.findByIdAndUpdate(
                        taskToUpdateOrderOldCategory.id,
                        {
                            order: taskToUpdateOrderOldCategory.order - 1,
                        }
                    );
                }
            );

            // update the order of all the tasks from the new category to +1
            const tasksToUpdateOrderNewCategory = await this.tasks.find({
                category: task.category,
                order: { $gte: task.order },
            });

            tasksToUpdateOrderNewCategory.forEach(
                async (taskToUpdateOrderNewCategory) => {
                    await this.tasks.findByIdAndUpdate(
                        taskToUpdateOrderNewCategory.id,
                        {
                            order: taskToUpdateOrderNewCategory.order + 1,
                        }
                    );
                }
            );

            // update the order and category of the task
            await this.tasks.findByIdAndUpdate(task.id, {
                order: task.order,
                category: task.category,
            });

            // return the updated tasks
            const updatedTasks = await this.tasks
                .find({ category: task.category })
                .sort({ order: 1 })
                .populate("user")
                .exec();

            return updatedTasks;
        }
    }

    public async deleteTask(taskId: string): Promise<Task> {
        const deleteTaskById: Task = await this.tasks.findByIdAndDelete(taskId);
        if (!deleteTaskById) throw new HttpException(409, "Task not found");

        return deleteTaskById;
    }
}

export default TaskService;
