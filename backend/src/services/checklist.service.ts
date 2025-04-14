import { CreateChecklistDto, UpdateChecklistDto } from "@/dtos/checklist.dto";
import { Checklist } from "@/interfaces/checklist.interface";
import checklistModel from "@/models/checklist.model";
import { HttpException } from "@/exceptions/HttpException";
import { isEmpty } from "class-validator";
import activityModel from "@/models/activities.model";
import { ActivityType } from "@/interfaces/activities.interface";
import { Types } from "mongoose";

class ChecklistService {
    public checklists = checklistModel;
    public activities = activityModel;

    public async findChecklistById(checklistId: string): Promise<Checklist> {
        const checklist = await this.checklists.findById(checklistId);
        if (!checklist) throw new HttpException(404, "Checklist not found");
        return checklist;
    }

    public async findAllChecklistsByTaskId(
        taskId: string
    ): Promise<Checklist[]> {
        const checklists: Checklist[] = await this.checklists.find({
            task: taskId,
        });
        return checklists;
    }

    public async createChecklist(
        checklistData: CreateChecklistDto,
        userId: string
    ): Promise<Checklist> {
        if (isEmpty(checklistData))
            throw new HttpException(400, "Checklist data is empty");
        const createChecklistData: Checklist = await this.checklists.create(
            checklistData
        );

        // Create activity for checklist creation
        await this.activities.create({
            task: new Types.ObjectId(checklistData.task),
            type: ActivityType.CHECKLIST_ADDED,
            performedBy: new Types.ObjectId(userId),
            changes: [
                {
                    field: "checklist",
                    oldValue: null,
                    newValue: createChecklistData,
                },
            ],
        });

        return createChecklistData;
    }

    public async updateChecklist(
        checklistId: string,
        checklistData: UpdateChecklistDto,
        userId: string
    ): Promise<Checklist> {
        if (isEmpty(checklistData))
            throw new HttpException(400, "Checklist data is empty");

        const checklist = await this.checklists.findById(checklistId);
        if (!checklist) throw new HttpException(404, "Checklist not found");

        const wasCompleted = checklist.completed;

        const updateChecklistData: Checklist =
            await this.checklists.findByIdAndUpdate(checklistId, checklistData);

        // Create activity for checklist completion status change
        if (
            checklistData.completed !== undefined &&
            checklistData.completed !== wasCompleted
        ) {
            await this.activities.create({
                task: new Types.ObjectId(checklist.task.toString()),
                type: checklistData.completed
                    ? ActivityType.CHECKLIST_COMPLETED
                    : ActivityType.CHECKLIST_UNCOMPLETED,
                performedBy: new Types.ObjectId(userId),
                changes: [
                    {
                        field: "checklist",
                        oldValue: null,
                        newValue: updateChecklistData,
                    },
                ],
            });
        }

        return updateChecklistData;
    }

    public async deleteChecklist(
        checklistId: string,
        userId: string
    ): Promise<Checklist> {
        const checklist = await this.checklists.findById(checklistId);
        if (!checklist) throw new HttpException(404, "Checklist not found");

        const deleteChecklistData: Checklist =
            await this.checklists.findByIdAndDelete(checklistId);

        // Create activity for checklist deletion
        await this.activities.create({
            task: new Types.ObjectId(checklist.task.toString()),
            type: ActivityType.CHECKLIST_REMOVED,
            performedBy: new Types.ObjectId(userId),
            changes: [
                {
                    field: "checklist",
                    oldValue: deleteChecklistData,
                    newValue: null,
                },
            ],
        });

        return deleteChecklistData;
    }
}

export default ChecklistService;
