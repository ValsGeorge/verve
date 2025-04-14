import { CreateActivityDto } from "@/dtos/activities.dto";
import { HttpException } from "@/exceptions/HttpException";
import { Activities } from "@/interfaces/activities.interface";
import { Task } from "@/interfaces/tasks.interface";
import { User } from "@/interfaces/users.interface";
import activityModel from "@/models/activities.model";
import labelModel from "@/models/labels.model";
import userService from "@/services/users.service";
import taskService from "@/services/tasks.service";
import { isEmpty } from "class-validator";
import { Types } from "mongoose";
import checklistService from "./checklist.service";
import checklistModel from "@/models/checklist.model";
import categoryService from "./categories.service";
class ActivityService {
    public activities = activityModel;
    public labels = labelModel;

    public userService = userService;
    public taskService = taskService;

    public checklistService = checklistService;
    public checklistModel = checklistModel;

    public categoryService = categoryService;

    public async findAllActivitiesByUserId(
        userId: string
    ): Promise<Activities[]> {
        const activities: Activities[] = await this.activities.find();
        return activities;
    }

    public async findActivityById(activityId: string): Promise<Activities> {
        if (isEmpty(activityId))
            throw new HttpException(400, "Activity Id is empty");

        const findActivity: Activities = await this.activities.findById(
            activityId
        );
        if (!findActivity) throw new HttpException(404, "Activity not found");
        return findActivity;
    }

    public async findAllActivitiesByTaskId(
        taskId: string,
        userId: string
    ): Promise<Activities[]> {
        if (isEmpty(taskId)) throw new HttpException(400, "Task Id is empty");
        const user: User = await new userService().findUserById(userId);
        if (!user) throw new HttpException(404, "User not found");

        const findTask: Task = await new taskService().findTaskById(taskId);
        if (!findTask) throw new HttpException(404, "Task not found");

        const findActivity: Activities[] = await this.activities
            .find({
                task: new Types.ObjectId(taskId),
            })
            .populate("performedBy")
            .populate({
                path: "task",
                populate: {
                    path: "category labels members checklist",
                },
            })
            .lean();

        // Populate references in changes array
        for (const activity of findActivity) {
            if (!activity.changes?.length) continue;

            for (const change of activity.changes) {
                if (change.field === "label") {
                    if (change.newValue) {
                        const label = await this.labels
                            .findById(change.newValue)
                            .lean();
                        if (label) {
                            change.newValue = label;
                        }
                    }
                    if (change.oldValue) {
                        const label = await this.labels
                            .findById(change.oldValue)
                            .lean();
                        if (label) {
                            change.oldValue = label;
                        }
                    }
                } else if (change.field === "member") {
                    if (change.newValue) {
                        const member = await new userService().findUserById(
                            change.newValue
                        );
                        if (member) {
                            change.newValue = member;
                        }
                    }
                    if (change.oldValue) {
                        const member = await new userService().findUserById(
                            change.oldValue
                        );
                        if (member) {
                            change.oldValue = member;
                        }
                    }
                } else if (change.field === "checklist") {
                    if (change.newValue) {
                        const checklist = await this.checklistModel.findById(
                            change.newValue
                        );
                        if (checklist) {
                            change.newValue = checklist;
                        }
                    } else if (change.oldValue) {
                        const checklist = await this.checklistModel.findById(
                            change.oldValue
                        );
                        if (checklist) {
                            change.oldValue = checklist;
                        }
                    }
                } else if (change.field === "category") {
                    console.log("change.newValue:", change.newValue);
                    console.log("change.oldValue:", change.oldValue);
                    if (change.newValue) {
                        const category =
                            await new categoryService().findCategoryById(
                                change.newValue.toString()
                            );
                        if (category) {
                            change.newValue = category;
                        }
                    }
                    if (change.oldValue) {
                        const category =
                            await new categoryService().findCategoryById(
                                change.oldValue.toString()
                            );
                        if (category) {
                            change.oldValue = category;
                        }
                    }
                }
            }
        }

        return findActivity;
    }

    public async createActivity(
        activityData: CreateActivityDto,
        userId: string
    ): Promise<Activities> {
        console.log("activityData:", activityData);
        if (isEmpty(activityData))
            throw new HttpException(400, "Activity data is empty");

        const user: User = await new userService().findUserById(userId);
        if (!user) throw new HttpException(404, "User not found");

        const findTask: Task = await new taskService().findTaskById(
            activityData.taskId
        );
        if (!findTask) throw new HttpException(404, "Task not found");

        const createActivity: Activities = await this.activities.create(
            activityData
        );
        return createActivity;
    }

    public async updateActivity(
        activityId: string,
        activityData: CreateActivityDto,
        userId: string
    ): Promise<Activities> {
        const user: User = await new userService().findUserById(userId);
        if (!user) throw new HttpException(404, "User not found");

        const findActivity: Activities = await this.findActivityById(
            activityId
        );
        if (!findActivity) throw new HttpException(404, "Activity not found");

        const updateActivity: Activities =
            await this.activities.findByIdAndUpdate(activityId, activityData);
        return updateActivity;
    }

    public async deleteActivity(activityId: string): Promise<Activities> {
        const findActivity: Activities = await this.findActivityById(
            activityId
        );
        if (!findActivity) throw new HttpException(404, "Activity not found");

        const deleteActivity: Activities =
            await this.activities.findByIdAndDelete(activityId);
        return deleteActivity;
    }
}

export default ActivityService;
