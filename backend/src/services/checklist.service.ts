import { CreateChecklistDto, UpdateChecklistDto } from "@/dtos/checklist.dto";
import { Checklist } from "@/interfaces/checklist.interface";
import checklistModel from "@/models/checklist.model";
import { HttpException } from "@/exceptions/HttpException";
import { isEmpty } from "class-validator";

class ChecklistService {
    public checklists = checklistModel;

    public async findAllChecklistsByTaskId(
        taskId: string
    ): Promise<Checklist[]> {
        const checklists: Checklist[] = await this.checklists.find({
            task: taskId,
        });
        return checklists;
    }

    public async createChecklist(
        checklistData: CreateChecklistDto
    ): Promise<Checklist> {
        if (isEmpty(checklistData))
            throw new HttpException(400, "Checklist data is empty");
        const createChecklistData: Checklist = await this.checklists.create(
            checklistData
        );
        return createChecklistData;
    }

    public async updateChecklist(
        checklistId: string,
        checklistData: UpdateChecklistDto
    ): Promise<Checklist> {
        if (isEmpty(checklistData))
            throw new HttpException(400, "Checklist data is empty");
        const updateChecklistData: Checklist =
            await this.checklists.findByIdAndUpdate(checklistId, checklistData);
        return updateChecklistData;
    }

    public async deleteChecklist(checklistId: string): Promise<Checklist> {
        const deleteChecklistData: Checklist =
            await this.checklists.findByIdAndDelete(checklistId);
        return deleteChecklistData;
    }
}

export default ChecklistService;
