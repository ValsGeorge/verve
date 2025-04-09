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

class ActivityService {
    public activities = activityModel;
    public labels = labelModel;

    public userService = userService;
    public taskService = taskService;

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
            .lean();

        // Populate details for member and label activities
        for (const activity of findActivity) {
            if (!activity.changes?.length) continue;

            switch (activity.type) {
                case "member_added":
                case "member_removed": {
                    const memberId =
                        activity.type === "member_added"
                            ? activity.changes[0].newValue
                            : activity.changes[0].oldValue;

                    if (memberId) {
                        const memberUser = await new userService().findUserById(
                            memberId
                        );
                        if (memberUser) {
                            activity.changes[0].displayValue =
                                memberUser.username;
                        }
                    }
                    break;
                }
                case "label_added":
                case "label_removed": {
                    const labelId =
                        activity.type === "label_added"
                            ? activity.changes[0].newValue
                            : activity.changes[0].oldValue;

                    if (labelId) {
                        const label = await this.labels.findById(labelId);
                        if (label) {
                            activity.changes[0].displayValue = label.name;
                        }
                    }
                    break;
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
