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
import activityModel from "@/models/activities.model";
import { ActivityType } from "@/interfaces/activities.interface";
import { Labels } from "@/interfaces/labels.interface";
import labelModel from "@/models/labels.model";
class TaskService {
    public tasks = taskModel;
    public activities = activityModel;
    public labels = labelModel;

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

        const tasks: Task[] = await this.tasks
            .find({
                board: new Types.ObjectId(boardId),
                category: { $in: categoryIds },
            })
            .populate("category");

        return tasks;
    }

    public async findTaskById(taskId: string): Promise<Task> {
        if (isEmpty(taskId)) throw new HttpException(400, "TaskId is empty");

        const findTask: Task = await this.tasks
            .findOne({ _id: taskId })
            .populate("members");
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

        // Create activity for task creation
        await this.activities.create({
            task: createTaskData.id,
            type: ActivityType.TASK_CREATED,
            performedBy: new Types.ObjectId(userID),
        });

        return createTaskData;
    }

    public async updateTask(
        taskId: string,
        taskData: CreateTaskDto,
        userId: string
    ): Promise<Task> {
        if (isEmpty(taskData))
            throw new HttpException(400, "Task data is empty");

        const updateTaskById: Task = await this.tasks
            .findById(taskId)
            .populate("labels members");
        if (!updateTaskById) throw new HttpException(409, "Task not found");

        // Store old values for activity logging
        const oldLabelIds = updateTaskById.labels.map((label: any) => label.id);
        const oldMemberIds = updateTaskById.members.map((member) => member.id);
        const wasCompleted = updateTaskById.completed;

        // Update the task first
        let updatedTask;
        if (taskData.completed) {
            const completedAt = new Date();
            updatedTask = await this.tasks.findByIdAndUpdate(
                { _id: updateTaskById.id },
                { ...taskData, completedAt, updatedAt: new Date() },
                { new: true }
            );
        } else {
            updatedTask = await this.tasks.findByIdAndUpdate(
                { _id: updateTaskById.id },
                { ...taskData, updatedAt: new Date() },
                { new: true }
            );
        }

        // Log activities after successful update
        const newLabelIds = taskData.labels || [];
        const newMemberIds = taskData.members || [];

        // Track basic changes
        const changes = [];
        if (taskData.title !== updateTaskById.title) {
            changes.push({
                field: "title",
                oldValue: updateTaskById.title,
                newValue: taskData.title,
            });
        }

        if (taskData.description !== updateTaskById.description) {
            changes.push({
                field: "description",
                oldValue: updateTaskById.description || "(empty)",
                newValue: taskData.description || "(removed)",
            });
        }

        // Fix due date comparison
        const oldDueDate = updateTaskById.dueDate?.toISOString() || null;
        const newDueDate = taskData.dueDate || null;
        if (oldDueDate !== newDueDate) {
            changes.push({
                field: "dueDate",
                oldValue: updateTaskById.dueDate,
                newValue: taskData.dueDate ? new Date(taskData.dueDate) : null,
            });
        }

        // Log general changes if any
        if (changes.length > 0) {
            await this.activities.create({
                task: new Types.ObjectId(taskId),
                type: ActivityType.TASK_UPDATED,
                performedBy: new Types.ObjectId(userId),
                changes: changes,
            });
        }

        // Log label changes
        const addedLabels = newLabelIds.filter(
            (id) => !oldLabelIds.includes(id)
        );
        const removedLabels = oldLabelIds.filter(
            (id) => !newLabelIds.includes(id)
        );

        for (const labelId of addedLabels) {
            await this.activities.create({
                task: new Types.ObjectId(taskId),
                type: ActivityType.LABEL_ADDED,
                performedBy: new Types.ObjectId(userId),
                changes: [
                    { field: "label", oldValue: null, newValue: labelId },
                ],
            });
        }

        for (const labelId of removedLabels) {
            await this.activities.create({
                task: new Types.ObjectId(taskId),
                type: ActivityType.LABEL_REMOVED,
                performedBy: new Types.ObjectId(userId),
                changes: [
                    { field: "label", oldValue: labelId, newValue: null },
                ],
            });
        }

        // Log member changes
        const addedMembers = newMemberIds.filter(
            (id) => !oldMemberIds.includes(id)
        );
        const removedMembers = oldMemberIds.filter(
            (id) => !newMemberIds.includes(id)
        );

        for (const memberId of addedMembers) {
            await this.activities.create({
                task: new Types.ObjectId(taskId),
                type: ActivityType.MEMBER_ADDED,
                performedBy: new Types.ObjectId(userId),
                changes: [
                    { field: "member", oldValue: null, newValue: memberId },
                ],
            });
        }

        for (const memberId of removedMembers) {
            await this.activities.create({
                task: new Types.ObjectId(taskId),
                type: ActivityType.MEMBER_REMOVED,
                performedBy: new Types.ObjectId(userId),
                changes: [
                    { field: "member", oldValue: memberId, newValue: null },
                ],
            });
        }

        // Log completion status change
        if (taskData.completed !== wasCompleted) {
            await this.activities.create({
                task: new Types.ObjectId(taskId),
                type: taskData.completed
                    ? ActivityType.TASK_COMPLETED
                    : ActivityType.TASK_UNCOMPLETED,
                performedBy: new Types.ObjectId(userId),
            });
        }

        return updatedTask;
    }

    /**
     * Here I should verify the new order and category, with the old one.
     * If the category is the same, I have to update the order of this task, and if the new order is greater than the old one, this means that the task is going down, so I have to update the order of all the tasks that are between the old order and the new one to -1.
     * If the new order is less than the old one, this means that the task is going up, so I have to update the order of all the tasks that are between the new order and the old one to +1.
     * If the category is different, I have to update the order of all the tasks from the old category to -1 and update the order of all the tasks from the new category to +1.
     */

    public async updateTaskOrder(taskData: any, userId: string): Promise<any> {
        const { taskId, order, sourceCategory, targetCategory } = taskData;

        const task = await this.tasks.findById(taskId);
        if (!task) throw new HttpException(409, "Task not found");

        try {
            if (sourceCategory === targetCategory) {
                // Same category reorder
                await this.handleSameCategoryReorder(
                    task,
                    order,
                    sourceCategory
                );

                // Return minimal task data
                const updatedTasks = await this.tasks
                    .find({ category: targetCategory })
                    .select("id order")
                    .sort({ order: 1 })
                    .lean()
                    .exec();

                // Create activity for task reorder
                await this.activities.create({
                    task: new Types.ObjectId(taskId),
                    type: ActivityType.TASK_MOVED,
                    performedBy: new Types.ObjectId(userId),
                    changes: [
                        {
                            field: "order",
                            oldValue: task.order,
                            newValue: order,
                        },
                        {
                            field: "category",
                            oldValue: task.category,
                            newValue: targetCategory,
                        },
                    ],
                });

                return { sourceTasks: updatedTasks, targetTasks: updatedTasks };
            } else {
                // Different category reorder
                await this.handleCategoryChange(task, order, targetCategory);

                // Return minimal task data
                const [sourceTasks, targetTasks] = await Promise.all([
                    this.tasks
                        .find({ category: sourceCategory })
                        .select("id order")
                        .sort({ order: 1 })
                        .lean()
                        .exec(),
                    this.tasks
                        .find({ category: targetCategory })
                        .select("id order")
                        .sort({ order: 1 })
                        .lean()
                        .exec(),
                ]);

                // Create activity for task reorder
                await this.activities.create({
                    task: new Types.ObjectId(taskId),
                    type: ActivityType.TASK_MOVED,
                    performedBy: new Types.ObjectId(userId),
                    changes: [
                        {
                            field: "order",
                            oldValue: task.order,
                            newValue: order,
                        },
                        {
                            field: "category",
                            oldValue: task.category,
                            newValue: targetCategory,
                        },
                    ],
                });

                return { sourceTasks, targetTasks };
            }
        } catch (error) {
            throw new HttpException(500, "Error updating task order");
        }
    }

    private async handleSameCategoryReorder(
        task: Task,
        newOrder: number,
        categoryId: string
    ) {
        const oldOrder = task.order;

        if (oldOrder < newOrder) {
            // Moving down - decrease order of tasks in between
            await this.tasks.updateMany(
                {
                    category: categoryId,
                    order: { $gt: oldOrder, $lte: newOrder },
                },
                { $inc: { order: -1 } }
            );
        } else {
            // Moving up - increase order of tasks in between
            await this.tasks.updateMany(
                {
                    category: categoryId,
                    order: { $gte: newOrder, $lt: oldOrder },
                },
                { $inc: { order: 1 } }
            );
        }

        // Update the task's order
        await this.tasks.findByIdAndUpdate(task.id, { order: newOrder });
    }

    private async handleCategoryChange(
        task: Task,
        newOrder: number,
        targetCategory: string
    ) {
        // Decrease orders in source category
        await this.tasks.updateMany(
            {
                category: task.category,
                order: { $gt: task.order },
            },
            { $inc: { order: -1 } }
        );

        // Increase orders in target category
        await this.tasks.updateMany(
            {
                category: targetCategory,
                order: { $gte: newOrder },
            },
            { $inc: { order: 1 } }
        );

        // Update task's category and order
        await this.tasks.findByIdAndUpdate(task.id, {
            category: targetCategory,
            order: newOrder,
        });
    }

    public async deleteTask(taskId: string): Promise<Task> {
        const deleteTaskById: Task = await this.tasks.findByIdAndDelete(taskId);
        if (!deleteTaskById) throw new HttpException(409, "Task not found");

        // before deleting the task, I have to update the order of the tasks in the same category
        await this.tasks.updateMany(
            {
                category: deleteTaskById.category,
                order: { $gt: deleteTaskById.order },
            },
            { $inc: { order: -1 } }
        );

        return deleteTaskById;
    }

    public async addTaskAttachment(
        taskId: string,
        attachmentData: any
    ): Promise<Task> {
        if (isEmpty(taskId)) throw new HttpException(400, "TaskId is empty");

        const updateTaskById: Task = await this.tasks.findById(taskId);
        if (!updateTaskById) throw new HttpException(409, "Task not found");

        // Add the new attachment to the array
        if (!updateTaskById.attachments) {
            updateTaskById.attachments = [];
        }

        updateTaskById.attachments.push(attachmentData);

        const updatedTask = await this.tasks.findByIdAndUpdate(
            { _id: updateTaskById.id },
            { attachments: updateTaskById.attachments, updatedAt: new Date() },
            { new: true }
        );

        return updatedTask;
    }

    public async removeTaskAttachment(
        taskId: string,
        publicId: string
    ): Promise<Task> {
        if (isEmpty(taskId)) throw new HttpException(400, "TaskId is empty");

        const task: Task = await this.tasks.findById(taskId);
        if (!task) throw new HttpException(409, "Task not found");

        // Remove the attachment with the given public_id
        if (!task.attachments) {
            throw new HttpException(404, "Attachment not found");
        }

        const filteredAttachments = task.attachments.filter(
            (attachment) => attachment.public_id !== publicId
        );

        if (filteredAttachments.length === task.attachments.length) {
            throw new HttpException(404, "Attachment not found");
        }

        const updatedTask = await this.tasks.findByIdAndUpdate(
            { _id: task.id },
            { attachments: filteredAttachments, updatedAt: new Date() },
            { new: true }
        );

        return updatedTask;
    }
}

export default TaskService;
